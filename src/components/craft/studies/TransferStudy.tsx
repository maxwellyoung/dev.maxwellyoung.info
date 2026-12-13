"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { spring, tap } from "@/lib/motion";
import { useHydrated } from "@/lib/useHydrated";
import {
  TRANSFER_STEPS,
  initialTransfer,
  transferLink,
  transferReducer,
  transferStatus,
  transferStepsDone,
} from "@/lib/transferModel";
import { Study, StudyToggle, studyButtonClass, oncePerPress } from "./Study";

const UPLOAD_MS = 2600;
const VERIFY_MS = 1500;
// One crossing of half the link, either way. Matches the link's transition below.
const RECEIPT_TRAVEL_MS = 300;
const SLOW_FACTOR = 4;
// Longer than the slowest crossing of one half.
const ARRIVAL_FALLBACK_MS = RECEIPT_TRAVEL_MS * SLOW_FACTOR + 500;

function ConnectionSwitch({ device, online, onChange }: { device: string; online: boolean; onChange: (online: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={online}
      // The name carries the word on show, so "click Offline" finds it by voice.
      aria-label={`${device} connection: ${online ? "Online" : "Offline"}`}
      onClick={() => onChange(!online)}
      className="group inline-flex min-h-11 items-center gap-2 rounded-sm text-xs text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
    >
      <span
        aria-hidden="true"
        className={`relative h-4 w-7 rounded-full border transition-colors duration-150 ${
          online ? "border-foreground/40 bg-foreground/10" : "border-[hsl(var(--border))] bg-transparent"
        }`}
      >
        <span
          className={`absolute left-[2px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full transition-[transform,background-color] duration-150 ease-out-strong motion-reduce:transition-none ${
            online ? "translate-x-[11px] bg-foreground" : "bg-muted-foreground/60"
          }`}
        />
      </span>
      {online ? "Online" : "Offline"}
    </button>
  );
}

export function TransferStudy() {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [state, dispatch] = useReducer(transferReducer, initialTransfer);
  const { phase, attempt, receiptFromRelay } = state;
  const [slow, setSlow] = useState(false);
  const [plain, setPlain] = useState(false);
  const hydrated = useHydrated();
  // Only the two crossings of the link are slowed: they are the part too quick to watch.
  const travelMs = shouldReduceMotion ? 0 : RECEIPT_TRAVEL_MS * (slow ? SLOW_FACTOR : 1);

  // Upload progress is the one thing here that can be measured, so it is the only thing drawn as a bar.
  useEffect(() => {
    if (phase !== "sending") return;
    let last = performance.now();
    let frame = requestAnimationFrame(function advance(now) {
      dispatch({ type: "uploaded-more", fraction: (now - last) / UPLOAD_MS });
      last = now;
      frame = requestAnimationFrame(advance);
    });
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  // The Mac's check takes as long as it takes. Leaving this phase (the Mac going offline) abandons the check.
  useEffect(() => {
    if (phase !== "verifying") return;
    const timer = setTimeout(() => dispatch({ type: "receipt", attempt }), VERIFY_MS);
    return () => clearTimeout(timer);
  }, [phase, attempt]);

  // The upload has to cross from the relay before the Mac has anything to check, and the receipt
  // has to cross back before the phone can know. Each arrival is the mark itself finishing its
  // trip (see the link below), so changing speed mid-crossing cannot separate the two. These
  // timers only cover a mark that does not travel (reduced motion) or never reports arriving.
  useEffect(() => {
    if (phase !== "delivering" && phase !== "returning") return;
    const arrived = () =>
      dispatch({ type: phase === "delivering" ? "delivered" : receiptFromRelay ? "receipt-landed" : "receipt-at-relay", attempt });
    const timer = setTimeout(arrived, shouldReduceMotion ? 0 : ARRIVAL_FALLBACK_MS);
    return () => clearTimeout(timer);
  }, [phase, receiptFromRelay, attempt, shouldReduceMotion]);

  // The plain version, for comparison: it calls the transfer done the moment the upload ends,
  // whatever the Mac has or has not done, and never hears the receipt because it never waits
  // for one. Everything else on screen stays true.
  const optimistic = plain && state.progress >= 1 && phase !== "saved" && phase !== "sending" && phase !== "interrupted";
  const status = optimistic
    ? {
        headline: "Sent",
        detail:
          phase === "received"
            ? "It happened to be right this time. Start over with the Mac offline."
            : "The upload finished, so this version says done. Compare the Mac.",
      }
    : transferStatus(state);
  // It ticks what it did itself and claims nothing about the Mac: it never asks.
  const stepsDone = optimistic ? 2 : transferStepsDone(state);
  const confirmed = phase === "received" && !optimistic;
  // Done, by its own account, so it can start again without the Mac.
  const restartable = confirmed || optimistic;
  const inFlight = phase === "sending" || phase === "waiting" || phase === "delivering" || phase === "verifying" || phase === "returning";
  // Sending needs a connection. Offline, a retry would do nothing, and neither would a second
  // press once the first has said so.
  const blocked = !restartable && (inFlight || (!state.phoneOnline && (phase === "interrupted" || state.notice === "no-connection")));
  const onMac = phase === "received" || phase === "returning" || state.receiptHeld || state.receiptAtMac;
  const cancellable = phase === "sending" || phase === "interrupted";
  // Only a stalled transfer can be put back: the Mac is away, or the receipt is held somewhere.
  // A send with nothing wrong never shows it.
  const resettable = !restartable && phase === "waiting";
  // What the second button said when the pointer went down on it. If the upload ends under a
  // press, the release must not run an action the press never saw.
  const pressedAs = useRef<"reset" | "cancel" | null>(null);
  const drawn = transferLink(state);
  // Under reduced motion the note does not ride the upload: it is at the phone until the upload
  // has finished, then at the relay. The bar and the percentage still show the progress.
  const link = shouldReduceMotion && (phase === "sending" || phase === "interrupted") ? { ...drawn, note: 0 } : drawn;
  // Never 100 until the upload has actually finished.
  const percent = state.progress >= 1 ? 100 : Math.min(99, Math.floor(state.progress * 100));
  const primaryLabel =
    restartable ? "Start over" : phase === "interrupted" ? "Retry" : phase === "sending" ? "Sending" : inFlight ? "Waiting" : "Send to Mac";

  return (
    <Study
      title="Sent is not received"
      source="Margin"
      href="/case-study/margin"
      note="An upload finishing does not mean the other device has the note. Send it, then take either device offline at any point; take the phone offline just after the upload and the Mac imports a note the phone cannot confirm until it is back. The percentage stops when measuring stops, and only the Mac's receipt produces the check."
      controls={
        <>
          <StudyToggle
            label="Slow motion"
            pressed={slow}
            onChange={setSlow}
            explains={hydrated && shouldReduceMotion ? "Reduced motion is on, so nothing travels to slow down." : "The hand-over to the Mac and the receipt's trip back play four times slower."}
          />
          <StudyToggle
            label="Plain version"
            pressed={plain}
            onChange={setPlain}
            explains="The phone says done when the upload ends, without waiting for the receipt."
          />
        </>
      }
    >
      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <section aria-label="Phone" className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">Phone</h4>
            <ConnectionSwitch device="Phone" online={state.phoneOnline} onChange={(online) => dispatch({ type: "phone", online })} />
          </div>
          <div className="mt-1 min-h-[5.25rem] rounded-md border border-[hsl(var(--border))] p-3">
            <p className="text-sm text-foreground">Voice note, 0:42</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Original kept on this phone</p>
            {/* Present only while there is something to measure. */}
            <div
              className={`mt-3 h-1 overflow-hidden rounded-full ${phase === "sending" || phase === "interrupted" ? "bg-muted-foreground/15" : ""}`}
              aria-hidden="true"
            >
              <div
                className={`h-full origin-left ${phase === "interrupted" ? "bg-muted-foreground/50" : "bg-foreground"} ${phase === "sending" || phase === "interrupted" ? "" : "opacity-0"}`}
                style={{ transform: `scaleX(${state.progress})` }}
              />
            </div>
          </div>
        </section>

        <section aria-label="Mac" className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">Mac</h4>
            <ConnectionSwitch device="Mac" online={state.macOnline} onChange={(online) => dispatch({ type: "mac", online })} />
          </div>
          {/* An empty slot until the Mac has the note. */}
          <div className={`mt-1 flex min-h-[5.25rem] rounded-md border border-[hsl(var(--border))] p-3 ${onMac ? "items-start" : "items-center border-dashed"}`}>
            {onMac ? (
              <div>
                <p className="text-sm text-foreground">Voice note, 0:42</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {/* Only what the Mac can know: it sent a receipt, or it could not. Never whether it arrived. */}
                  {state.receiptAtMac ? "Checked and imported. Offline, so the receipt has not left." : "Checked and imported. Receipt sent."}
                </p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                {phase === "verifying"
                  ? "Checking a package from the phone"
                  : state.macOnline
                    ? "Nothing received"
                    : state.atMac
                      ? "Offline. Package here, not checked yet"
                      : "Offline"}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* The whole picture, which neither device has: where the note is, and where its receipt is. */}
      <div aria-hidden="true" className="mt-5">
        <p className="flex items-baseline justify-between gap-3 text-xs text-muted-foreground">
          <span className="whitespace-nowrap font-medium uppercase tracking-[0.08em]">Where it actually is</span>
          {/* The ring is named only while it is stopped somewhere, which is when it needs explaining.
              Short enough to share the line at 320px, so its arrival moves nothing below it. */}
          <span className="whitespace-nowrap">
            {state.receiptHeld ? "Receipt at the relay" : state.receiptAtMac ? "Receipt at the Mac" : ""}
          </span>
        </p>
        <div data-link-row className="relative mx-1 mt-3 h-2">
          <span
            className={`absolute left-0 top-1/2 w-1/2 -translate-y-1/2 border-t ${state.phoneOnline ? "border-foreground/30" : "border-dashed border-muted-foreground/40"}`}
          />
          <span
            className={`absolute left-1/2 top-1/2 w-1/2 -translate-y-1/2 border-t ${state.macOnline ? "border-foreground/30" : "border-dashed border-muted-foreground/40"}`}
          />
          {[0, 50, 100].map((stop) => (
            <span
              key={stop}
              className="absolute top-1/2 h-2 w-px -translate-x-1/2 -translate-y-1/2 bg-muted-foreground/50"
              style={{ left: `${stop}%` }}
            />
          ))}
          {/* The note. It follows the upload exactly while sending, and eases forward between stops
              otherwise. A hand-over cut short puts it back at the relay at once: it never travels backwards.
              Each mark rides a carrier as wide as the link, so its position is a transform, not layout. */}
          {/* The carriers reach a full link-width past the Mac when they are there; this window keeps
              that out of the page's width while leaving room for the marks at either end. */}
          <div className="absolute -inset-x-2 -inset-y-1 overflow-hidden">
          {/* The original. It never leaves the phone: what travels is a copy. */}
          <span data-link="original" className="absolute left-2 top-1/2 z-20 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" />
          <span
            key={phase === "saved" ? "resting" : `attempt-${attempt}`}
            className={`absolute inset-x-2 top-1/2 z-10 h-0 motion-reduce:transition-none ${
              phase === "sending" || phase === "waiting" ? "" : "transition-transform ease-in-out-strong"
            }`}
            // No duration without the transition: the note must follow the upload exactly, and go back at once.
            style={{
              transform: `translateX(${link.note * 100}%)`,
              transitionDuration: `${phase === "sending" || phase === "waiting" ? 0 : travelMs}ms`,
            }}
            onTransitionEnd={(event) => {
              if (event.target === event.currentTarget && event.propertyName === "transform") dispatch({ type: "delivered", attempt });
            }}
          >
            <span
              data-link="note"
              className={`absolute left-0 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-150 ${
                phase === "interrupted" ? "bg-muted-foreground" : "bg-foreground"
              }`}
            />
          </span>
          {/* The receipt, the only accent in the study. It starts at the Mac and has to make it back. */}
          <span
            // A receipt cut off on its way back is a new mark at the last stop it reached: it never travels backwards.
            key={`receipt-${attempt}-${state.receiptDrops}`}
            className={`absolute inset-x-2 top-1/2 h-0 ease-in-out-strong motion-reduce:transition-none ${
              // A cleared receipt simply goes; only a live one travels. It is whole from its first
              // frame at the Mac and starts slowly, so it is seen leaving. It crosses in two legs,
              // Mac to relay and relay to phone, each as long as the note's hand-over.
              link.receipt === null ? "opacity-0" : "opacity-100 transition-transform"
            }`}
            style={{
              transform: `translateX(${(link.receipt ?? 1) * 100}%)`,
              transitionDuration: `${link.receipt === null ? 0 : travelMs}ms`,
            }}
            onTransitionEnd={(event) => {
              if (event.target === event.currentTarget && event.propertyName === "transform")
                dispatch({ type: receiptFromRelay ? "receipt-landed" : "receipt-at-relay", attempt });
            }}
          >
            <span
              data-link="receipt"
              // A ring, wider than the note, so the note still shows inside it while both are at the Mac.
              // Filled, so the link and its ticks never show through it. Both notes are drawn above
              // it, so it closes around the copy at the Mac and around the original at the phone.
              className="absolute left-0 top-0 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent bg-background"
            />
          </span>
          </div>
        </div>
        <div className="mt-1.5 grid grid-cols-3 text-xs text-muted-foreground">
          <span>Phone</span>
          <span className="text-center">Relay</span>
          <span className="text-right">Mac</span>
        </div>
      </div>

      <p id="transfer-known" className="mt-5 text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
        What the phone knows
      </p>
      <ol className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4" aria-labelledby="transfer-known">
        {TRANSFER_STEPS.map((step, index) => {
          const done = index < stepsDone;
          return (
            <li key={step} className={`flex items-center gap-2 text-xs ${done ? "text-foreground" : "text-muted-foreground"}`}>
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-150 ${
                  done ? (index === TRANSFER_STEPS.length - 1 ? "bg-accent" : "bg-foreground") : "bg-muted-foreground/30"
                }`}
              />
              {step}
              <span className="sr-only">{done ? ", confirmed" : ", not confirmed"}</span>
            </li>
          );
        })}
      </ol>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex gap-2">
          <motion.button
            type="button"
            onKeyDown={oncePerPress}
            className={`${studyButtonClass} min-w-[7.5rem]`}
            aria-disabled={blocked}
            whileTap={shouldReduceMotion || blocked ? undefined : tap.press}
            transition={spring.snappy}
            onClick={() => {
              if (!blocked) dispatch(restartable ? { type: "another" } : { type: "send" });
            }}
          >
            {primaryLabel}
          </motion.button>
          {/* Always present, so the status beside it never moves and focus is never left on a button that has gone. */}
          <motion.button
            type="button"
            onKeyDown={oncePerPress}
            className={`${studyButtonClass} min-w-[5.5rem]`}
            aria-disabled={!cancellable && !resettable}
            whileTap={shouldReduceMotion || (!cancellable && !resettable) ? undefined : tap.press}
            transition={spring.snappy}
            onPointerDown={() => {
              pressedAs.current = resettable ? "reset" : "cancel";
            }}
            onClick={() => {
              const now = resettable ? "reset" : "cancel";
              const pressed = pressedAs.current ?? now;
              pressedAs.current = null;
              if (pressed !== now) return;
              dispatch(resettable ? { type: "another" } : { type: "cancel" });
            }}
          >
            {/* An upload can be cancelled. Once it has ended there is nothing to cancel, only this
                demonstration to put back, so a wait on an absent Mac is never a dead end. */}
            {resettable ? "Reset" : "Cancel"}
          </motion.button>
        </div>
        <p className="min-w-0 flex-1 basis-56 text-sm">
          <span className="font-medium text-foreground">
            {/* The one check in the study, and it belongs to the phone: it appears when the receipt arrives.
                The plain version draws it as soon as the upload ends, which is the mistake on show. */}
            {confirmed || optimistic ? <Check className="mr-1.5 inline h-3.5 w-3.5 -translate-y-px text-accent" aria-hidden="true" /> : null}
            {status.headline}
            {phase === "sending" ? <span className="ml-1.5 font-mono text-xs font-normal text-muted-foreground">{percent}%</span> : null}
          </span>
          {/* Room for two lines always, so a longer detail does not move the page. */}
          <span className="block min-h-10 text-muted-foreground">{status.detail}</span>
        </p>
      </div>
      <span className="sr-only" aria-live="polite">
        {status.headline}. {status.detail}
      </span>
    </Study>
  );
}
