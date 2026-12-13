"use client";

import { useEffect, useReducer } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { spring, tap } from "@/lib/motion";
import {
  TRANSFER_STEPS,
  initialTransfer,
  transferReducer,
  transferStatus,
  transferStepsDone,
} from "@/lib/transferModel";
import { Study, studyButtonClass } from "./Study";

const UPLOAD_MS = 2600;
const VERIFY_MS = 1500;

function ConnectionSwitch({ device, online, onChange }: { device: string; online: boolean; onChange: (online: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={online}
      aria-label={`${device} online`}
      onClick={() => onChange(!online)}
      className="group inline-flex min-h-11 items-center gap-2 rounded-sm text-xs text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
    >
      <span
        aria-hidden="true"
        className={`relative h-4 w-7 rounded-full border transition-colors duration-150 ${
          online ? "border-accent/50 bg-accent/20" : "border-[hsl(var(--border))] bg-transparent"
        }`}
      >
        <span
          className={`absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full transition-[left,background-color] duration-150 motion-reduce:transition-none ${
            online ? "left-[13px] bg-accent" : "left-[2px] bg-muted-foreground/60"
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
  const { phase, attempt } = state;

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

  const status = transferStatus(state);
  const stepsDone = transferStepsDone(state);
  const inFlight = phase === "sending" || phase === "waiting" || phase === "verifying";
  // Retrying needs a connection; pressing it offline would do nothing.
  const blocked = inFlight || (phase === "interrupted" && !state.phoneOnline);
  const onMac = phase === "received" || state.receiptHeld;
  const percent = Math.round(state.progress * 100);
  const primaryLabel =
    phase === "received" ? "Send another" : phase === "interrupted" ? "Retry" : phase === "sending" ? "Sending" : inFlight ? "Waiting" : "Send to Mac";

  return (
    <Study
      title="Sent is not received"
      source="Margin"
      note="An upload finishing does not mean the other device has the note. Send it, then take either device offline at any point. The percentage stops when measuring stops, and only the Mac's receipt produces the check."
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
                className={`h-full origin-left ${phase === "interrupted" ? "bg-muted-foreground/50" : "bg-accent"} ${phase === "sending" || phase === "interrupted" ? "" : "opacity-0"}`}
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
          <div className="mt-1 flex min-h-[5.25rem] items-center rounded-md border border-dashed border-[hsl(var(--border))] p-3">
            {onMac ? (
              <div>
                <p className="text-sm text-foreground">Voice note, 0:42</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {state.receiptHeld ? "Checked and imported. Receipt sent; the phone has not seen it." : "Checked and imported"}
                </p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                {phase === "verifying" ? "Checking a package from the phone" : state.macOnline ? "Nothing received" : "Offline"}
              </p>
            )}
          </div>
        </section>
      </div>

      <ol className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4" aria-label="What the phone knows">
        {TRANSFER_STEPS.map((step, index) => {
          const done = index < stepsDone;
          return (
            <li key={step} className={`flex items-center gap-2 text-xs ${done ? "text-foreground" : "text-muted-foreground"}`}>
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-150 ${done ? "bg-accent" : "bg-muted-foreground/30"}`}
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
            className={`${studyButtonClass} min-w-[7.5rem]`}
            aria-disabled={blocked}
            whileTap={shouldReduceMotion || blocked ? undefined : tap.press}
            transition={spring.snappy}
            onClick={() => dispatch(phase === "received" ? { type: "another" } : { type: "send" })}
          >
            {primaryLabel}
          </motion.button>
          {phase === "sending" || phase === "interrupted" ? (
            <button type="button" className={studyButtonClass} onClick={() => dispatch({ type: "cancel" })}>
              Cancel
            </button>
          ) : null}
        </div>
        <p className="min-w-0 flex-1 basis-56 text-sm">
          <span className="font-medium text-foreground">
            {/* The one check in the study, and it belongs to the phone: it appears when the receipt arrives. */}
            {phase === "received" ? <Check className="mr-1.5 inline h-3.5 w-3.5 -translate-y-px text-accent" aria-hidden="true" /> : null}
            {status.headline}
            {phase === "sending" ? <span className="ml-1.5 font-mono text-xs font-normal text-muted-foreground">{percent}%</span> : null}
          </span>
          <span className="block text-muted-foreground">{status.detail}</span>
        </p>
      </div>
      <span className="sr-only" aria-live="polite">
        {status.headline}. {status.detail}
      </span>
    </Study>
  );
}
