import assert from "node:assert/strict";
import { test } from "node:test";
import {
  initialTransfer,
  transferLink,
  transferReducer,
  transferStatus,
  transferStepsDone,
  type TransferAction,
  type TransferState,
} from "./transferModel";

const run = (actions: TransferAction[], from: TransferState = initialTransfer) =>
  actions.reduce(transferReducer, from);
const upload: TransferAction = { type: "uploaded-more", fraction: 1 };
const handOver: TransferAction = { type: "delivered", attempt: 1 };
const atRelay: TransferAction = { type: "receipt-at-relay", attempt: 1 };

test("only the receipt completes a transfer", () => {
  const uploaded = run([{ type: "send" }, upload, handOver]);
  assert.equal(uploaded.phase, "verifying");
  assert.equal(transferStepsDone(uploaded), 2);
  // Issued is not delivered either: the receipt has to reach the phone.
  const issued = run([{ type: "receipt", attempt: 1 }], uploaded);
  assert.equal(issued.phase, "returning");
  assert.equal(transferStepsDone(issued), 2);
  // It cannot land before it has crossed to the relay.
  assert.deepEqual(run([{ type: "receipt-landed", attempt: 1 }], issued), issued);
  const done = run([atRelay, { type: "receipt-landed", attempt: 1 }], issued);
  assert.equal(done.phase, "received");
  assert.equal(transferStepsDone(done), 4);
});

test("an offline Mac leaves the upload waiting until it returns", () => {
  const waiting = run([{ type: "mac", online: false }, { type: "send" }, upload]);
  assert.equal(waiting.phase, "waiting");
  // The phone has no way to know why: it only knows no receipt has come.
  assert.match(transferStatus(waiting).detail, /No receipt from the Mac yet/);
  assert.equal(transferStatus(waiting).detail, transferStatus(run([{ type: "send" }, upload])).detail);
  assert.equal(run([{ type: "mac", online: true }], waiting).phase, "delivering");
});

test("the Mac dropping out mid-check discards that check", () => {
  const dropped = run([{ type: "send" }, upload, handOver, { type: "mac", online: false }]);
  assert.equal(dropped.phase, "waiting");
  assert.equal(run([{ type: "receipt", attempt: 1 }], dropped).phase, "waiting");
});

test("the phone going offline mid-upload is a retryable failure that keeps the original", () => {
  const stopped = run([{ type: "send" }, { type: "uploaded-more", fraction: 0.4 }, { type: "phone", online: false }]);
  assert.equal(stopped.phase, "interrupted");
  assert.equal(run([{ type: "send" }], stopped).notice, "no-connection");
  const retried = run([{ type: "phone", online: true }, { type: "send" }], stopped);
  assert.equal(retried.phase, "sending");
  assert.equal(retried.progress, 0);
  assert.equal(retried.attempt, 2);
});

test("a receipt the offline phone cannot hear is held until it reconnects", () => {
  const held = run([{ type: "send" }, upload, handOver, { type: "phone", online: false }, { type: "receipt", attempt: 1 }, atRelay]);
  assert.equal(held.phase, "waiting");
  assert.equal(held.receiptHeld, true);
  assert.match(transferStatus(held).detail, /phone is offline/);
  const back = run([{ type: "mac", online: false }, { type: "phone", online: true }], held);
  assert.equal(back.phase, "returning");
  assert.equal(run([{ type: "receipt-landed", attempt: 1 }], back).phase, "received");
});

test("an offline phone never reports on the Mac", () => {
  const bothOff = run([{ type: "mac", online: false }, { type: "send" }, upload, { type: "phone", online: false }]);
  assert.match(transferStatus(bothOff).detail, /phone is offline/);
  const macBack = run([{ type: "mac", online: true }], bothOff);
  assert.equal(macBack.phase, "delivering");
  assert.match(transferStatus(macBack).detail, /phone is offline/);
});

test("repeated presses, cancelled attempts and late receipts change nothing", () => {
  const sending = run([{ type: "send" }, { type: "uploaded-more", fraction: 0.5 }]);
  assert.deepEqual(run([{ type: "send" }], sending), sending);

  const cancelled = run([{ type: "cancel" }], sending);
  assert.equal(cancelled.phase, "saved");
  assert.equal(cancelled.notice, "cancelled");
  assert.deepEqual(run([{ type: "receipt", attempt: 1 }], cancelled), cancelled);

  const second = run([{ type: "send" }, upload, { type: "delivered", attempt: 2 }], cancelled);
  assert.deepEqual(run([{ type: "receipt", attempt: 1 }], second), second);
  const done = run([{ type: "receipt", attempt: 2 }], second);
  assert.deepEqual(run([{ type: "receipt", attempt: 2 }], done), done);
});

test("the link shows where the note and the receipt actually are", () => {
  assert.deepEqual(transferLink(initialTransfer), { note: 0, receipt: null });
  const half = run([{ type: "send" }, { type: "uploaded-more", fraction: 0.5 }]);
  assert.deepEqual(transferLink(half), { note: 0.25, receipt: null });
  // An offline Mac leaves the upload at the relay.
  assert.deepEqual(transferLink(run([{ type: "mac", online: false }, { type: "send" }, upload])), { note: 0.5, receipt: null });
  const checking = run([{ type: "send" }, upload, handOver]);
  assert.deepEqual(transferLink(checking), { note: 1, receipt: null });
  // A receipt the offline phone cannot hear stops at the relay, then completes the trip.
  const held = run([{ type: "phone", online: false }, { type: "receipt", attempt: 1 }, atRelay], checking);
  assert.deepEqual(transferLink(held), { note: 1, receipt: 0.5 });
  assert.deepEqual(transferLink(run([{ type: "phone", online: true }], held)), { note: 1, receipt: 0 });
});

test("a package the Mac has taken stays at the Mac when it drops off mid-check", () => {
  const dropped = run([{ type: "send" }, upload, handOver, { type: "mac", online: false }]);
  assert.equal(dropped.phase, "waiting");
  assert.deepEqual(transferLink(dropped), { note: 1, receipt: null });
  assert.equal(run([{ type: "mac", online: true }], dropped).phase, "verifying");
});

test("a phone that drops off while the receipt is on its way does not receive it", () => {
  const leaving = run([{ type: "send" }, upload, handOver, { type: "receipt", attempt: 1 }]);
  // Short of the relay it carries on to it, and is held there.
  const early = run([{ type: "phone", online: false }], leaving);
  assert.equal(early.phase, "returning");
  assert.equal(run([atRelay], early).receiptHeld, true);
  const returning = run([atRelay], leaving);
  const dropped = run([{ type: "phone", online: false }], returning);
  assert.equal(dropped.phase, "waiting");
  assert.equal(dropped.receiptHeld, true);
  assert.equal(run([{ type: "receipt-landed", attempt: 1 }], dropped).phase, "waiting");
  assert.equal(transferStepsDone(dropped), 2);
});

test("the Mac has nothing to check until the relay hands the upload over", () => {
  const uploaded = run([{ type: "send" }, upload]);
  assert.equal(uploaded.phase, "delivering");
  assert.equal(uploaded.atMac, false);
  // A receipt cannot come from a Mac that has not got the package yet.
  assert.deepEqual(run([{ type: "receipt", attempt: 1 }], uploaded), uploaded);
  // Cut short, the upload is still at the relay, and the hand-over starts again when the Mac is back.
  const cut = run([{ type: "mac", online: false }], uploaded);
  assert.deepEqual(transferLink(cut), { note: 0.5, receipt: null });
  assert.equal(run([{ type: "mac", online: true }], cut).phase, "delivering");
  assert.equal(run([handOver], uploaded).phase, "verifying");
});

test("a receipt cut off on the Mac's side of the link waits at the Mac", () => {
  const leaving = run([{ type: "send" }, upload, handOver, { type: "receipt", attempt: 1 }]);
  const cut = run([{ type: "mac", online: false }], leaving);
  assert.equal(cut.phase, "waiting");
  assert.deepEqual(transferLink(cut), { note: 1, receipt: 1 });
  // It never reached the relay, so nothing can land.
  assert.deepEqual(run([atRelay, { type: "receipt-landed", attempt: 1 }], cut), cut);
  // The check is not repeated: the receipt leaves again.
  const back = run([{ type: "mac", online: true }], cut);
  assert.equal(back.phase, "returning");
  assert.deepEqual(transferLink(back), { note: 1, receipt: 0.5 });
  // Past the relay, the Mac no longer matters.
  const past = run([atRelay, { type: "mac", online: false }], leaving);
  assert.equal(past.phase, "returning");
  assert.equal(run([{ type: "receipt-landed", attempt: 1 }], past).phase, "received");
});

test("starting over abandons a transfer that is still in flight", () => {
  const held = run([{ type: "send" }, upload, handOver, { type: "phone", online: false }, { type: "receipt", attempt: 1 }, atRelay]);
  const again = run([{ type: "another" }], held);
  assert.equal(again.phase, "saved");
  assert.deepEqual(transferLink(again), { note: 0, receipt: null });
  // The old attempt's receipt means nothing to the new one.
  const resent = run([{ type: "phone", online: true }, { type: "send" }, upload, { type: "delivered", attempt: 3 }], again);
  assert.deepEqual(run([{ type: "receipt", attempt: 1 }], resent), resent);
  // Nothing to start over while the upload is still running.
  const sending = run([{ type: "send" }, { type: "uploaded-more", fraction: 0.5 }]);
  assert.deepEqual(run([{ type: "another" }], sending), sending);
});
