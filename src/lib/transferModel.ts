/**
 * A transfer is complete when the receiver acknowledges it, not when the
 * upload finishes. This models the phone's view of sending one note to a Mac.
 */
export type TransferPhase =
  | "saved" // on the phone only
  | "sending" // uploading; progress is measurable
  | "interrupted" // the phone lost its connection mid-upload
  | "waiting" // uploaded; the Mac has not confirmed yet
  | "delivering" // the relay is handing the upload to the Mac
  | "verifying" // the Mac is checking what it received
  | "returning" // the Mac's receipt is on its way back to the phone
  | "received"; // the Mac's receipt reached the phone

export type TransferState = {
  phase: TransferPhase;
  /** Upload progress, 0 to 1. Only meaningful while sending or interrupted. */
  progress: number;
  phoneOnline: boolean;
  macOnline: boolean;
  /** Each send is a new attempt, so a late receipt from an old one is ignored. */
  attempt: number;
  /** The upload has reached the Mac. It stays there if the Mac drops off before finishing its check. */
  atMac: boolean;
  /** The Mac has issued a receipt that the offline phone has not seen yet. */
  receiptHeld: boolean;
  /** The receipt in flight set out from the relay (after being held there), not from the Mac. */
  receiptFromRelay: boolean;
  /** Times a receipt on its way back was cut off. It is then at the relay again, without having travelled there. */
  receiptDrops: number;
  /** Why the last attempt stopped, for the status line. */
  notice: "cancelled" | "no-connection" | null;
};

export type TransferAction =
  | { type: "send" }
  | { type: "cancel" }
  | { type: "uploaded-more"; fraction: number }
  | { type: "phone"; online: boolean }
  | { type: "mac"; online: boolean }
  | { type: "delivered"; attempt: number }
  | { type: "receipt"; attempt: number }
  | { type: "receipt-landed"; attempt: number }
  | { type: "another" };

export const initialTransfer: TransferState = {
  phase: "saved",
  progress: 0,
  phoneOnline: true,
  macOnline: true,
  attempt: 0,
  atMac: false,
  receiptHeld: false,
  receiptFromRelay: false,
  receiptDrops: 0,
  notice: null,
};

export function transferReducer(state: TransferState, action: TransferAction): TransferState {
  switch (action.type) {
    case "send":
      // A repeated press while a transfer is in flight does nothing.
      if (state.phase !== "saved" && state.phase !== "interrupted") return state;
      if (!state.phoneOnline) return { ...state, notice: "no-connection" };
      return { ...state, phase: "sending", progress: 0, attempt: state.attempt + 1, atMac: false, receiptHeld: false, receiptFromRelay: false, notice: null };

    case "cancel":
      if (state.phase !== "sending" && state.phase !== "interrupted") return state;
      return { ...state, phase: "saved", progress: 0, notice: "cancelled" };

    case "uploaded-more": {
      if (state.phase !== "sending") return state;
      const progress = Math.min(1, state.progress + Math.max(0, action.fraction));
      if (progress < 1) return { ...state, progress };
      // The upload has reached the relay. The Mac has nothing until the relay hands it over.
      return { ...state, progress: 1, phase: state.macOnline ? "delivering" : "waiting" };
    }

    case "delivered":
      if (action.attempt !== state.attempt || state.phase !== "delivering") return state;
      return { ...state, phase: "verifying", atMac: true };

    case "phone": {
      const next = { ...state, phoneOnline: action.online };
      if (!action.online) {
        if (state.phase === "sending") return { ...next, phase: "interrupted" };
        // A receipt still on its way cannot be delivered to a phone that has just gone offline.
        if (state.phase === "returning") return { ...next, phase: "waiting", receiptHeld: true, receiptDrops: state.receiptDrops + 1 };
        return next;
      }
      if (state.receiptHeld) return { ...next, phase: "returning", receiptHeld: false, receiptFromRelay: true };
      return state.notice === "no-connection" ? { ...next, notice: null } : next;
    }

    case "mac": {
      const next = { ...state, macOnline: action.online };
      // A receipt already issued does not need the Mac again.
      if (state.receiptHeld) return next;
      // A hand-over cut short leaves the upload at the relay; a check cut short leaves it at the Mac.
      if (!action.online && (state.phase === "verifying" || state.phase === "delivering")) return { ...next, phase: "waiting" };
      if (action.online && state.phase === "waiting") return { ...next, phase: state.atMac ? "verifying" : "delivering" };
      return next;
    }

    case "receipt":
      // Late or duplicate receipts, and receipts for a cancelled attempt, change nothing.
      if (action.attempt !== state.attempt || state.phase !== "verifying") return state;
      if (!state.phoneOnline) return { ...state, phase: "waiting", receiptHeld: true };
      return { ...state, phase: "returning" };

    case "receipt-landed":
      // Only now does the phone know.
      if (action.attempt !== state.attempt || state.phase !== "returning") return state;
      return { ...state, phase: "received" };

    case "another":
      if (state.phase !== "received") return state;
      return { ...state, phase: "saved", progress: 0, atMac: false, notice: null };
  }
}

/** What the phone can honestly say right now. The first line is announced to screen readers. */
export function transferStatus(state: TransferState): { headline: string; detail: string } {
  switch (state.phase) {
    case "saved":
      if (state.notice === "cancelled") return { headline: "Cancelled", detail: "The original is still on this phone." };
      if (state.notice === "no-connection") return { headline: "No connection", detail: "Saved on this phone. Send when it is back online." };
      return { headline: "Saved on this phone", detail: "Nothing has been sent." };
    case "sending":
      return { headline: "Uploading", detail: "The original stays on this phone throughout." };
    case "interrupted":
      return {
        headline: "Upload interrupted",
        detail: state.phoneOnline
          ? "The phone went offline. The original is safe; retry when ready."
          : "The phone is offline. The original is safe; retry once it is back.",
      };
    case "waiting":
    case "delivering":
    case "verifying":
    case "returning":
      // The phone knows its upload finished and that no receipt has come. Whether the Mac is
      // checking, offline or already done is the Mac's business until the receipt says so.
      if (!state.phoneOnline) return { headline: "Uploaded, not confirmed", detail: "The phone is offline, so it cannot hear back from the Mac." };
      return { headline: "Uploaded, not confirmed", detail: "No receipt from the Mac yet. The original is safe on this phone." };
    case "received":
      return { headline: "Received by the Mac", detail: "Its receipt came back, so this is done." };
  }
}

export const TRANSFER_STEPS = ["Saved on phone", "Uploaded", "Checked by Mac", "Receipt returned"] as const;

/** How many of the four steps the phone knows are complete. */
export function transferStepsDone(state: TransferState): number {
  switch (state.phase) {
    case "saved":
    case "sending":
    case "interrupted":
      return 1;
    case "waiting":
    case "delivering":
    case "verifying":
    case "returning":
      // The phone cannot see the Mac's check until the receipt arrives.
      return 2;
    case "received":
      return 4;
  }
}

/**
 * Where things actually are, which is more than the phone can know. Positions run along
 * the link: 0 is the phone, 0.5 the relay that holds an upload, 1 the Mac.
 */
export function transferLink(state: TransferState): { note: number; receipt: number | null } {
  // A receipt exists once the Mac has issued one. It gets no further than the relay while the phone is offline.
  if (state.receiptHeld) return { note: 1, receipt: 0.5 };
  switch (state.phase) {
    case "saved":
      return { note: 0, receipt: null };
    case "sending":
    case "interrupted":
      return { note: state.progress / 2, receipt: null };
    case "waiting":
      // Held at the relay until the Mac has taken it; once there it does not come back.
      return { note: state.atMac ? 1 : 0.5, receipt: null };
    case "delivering":
    case "verifying":
      return { note: 1, receipt: null };
    case "returning":
    case "received":
      return { note: 1, receipt: 0 };
  }
}
