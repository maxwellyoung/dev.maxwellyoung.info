"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls } from "framer-motion";
import { spring, tap } from "@/lib/motion";
import { decideTriage, projectLanding, releaseVelocity, type TriageOutcome } from "@/lib/triage";
import { Readout, Study, studyButtonClass } from "./Study";

type Item = { id: string; text: string };
type Action = Exclude<TriageOutcome, "return">;

const ITEMS: Item[] = [
  { id: "venue", text: "Confirm load-in time with the venue" },
  { id: "master", text: "Listen to the new master on bad speakers" },
  { id: "invoice", text: "Send the invoice for the poster run" },
  { id: "strings", text: "Restring the acoustic before Friday" },
  { id: "notes", text: "Write up notes from the mix session" },
];

const CARD_WIDTH = 272;

type Live = { phase: "idle" | "dragging" | "returning" | "leaving"; velocity: number; landing: number; outcome: TriageOutcome };
const REST: Live = { phase: "idle", velocity: 0, landing: 0, outcome: "return" };

type CardHandle = { send: (action: Action) => void };

/**
 * The card in focus. It owns one horizontal position for its whole life, so a
 * drag, a throw, a return and a catch are all the same value changing hands.
 */
const FocusCard = forwardRef<
  CardHandle,
  {
    item: Item;
    /** Set when the card comes back from an undo: the side it left by. */
    enterFrom: Action | null;
    reduceMotion: boolean;
    stageWidth: () => number;
    onCommit: (action: Action) => void;
    onLive: (live: Live) => void;
  }
>(function FocusCard({ item, enterFrom, reduceMotion, stageWidth, onCommit, onLive }, ref) {
  const offscreen = () => stageWidth() / 2 + CARD_WIDTH;
  const x = useMotionValue(0);
  const opacity = useMotionValue(1);
  const rotate = useTransform(x, [-240, 240], [-5, 5]);
  const doneHint = useTransform(x, [24, 120], [0, 1]);
  const laterHint = useTransform(x, [-120, -24], [1, 0]);
  const motionRef = useRef<AnimationPlaybackControls | null>(null);
  const gesture = useRef<{ pointerId: number; grabOffset: number; samples: { t: number; x: number }[] } | null>(null);
  const leaving = useRef<Action | null>(null);
  const stillTimer = useRef<ReturnType<typeof setTimeout>>();
  const threshold = () => Math.min(120, stageWidth() * 0.3);

  const settle = (outcome: TriageOutcome, velocity: number) => {
    motionRef.current?.stop();
    if (outcome === "return") {
      leaving.current = null;
      onLive({ ...REST, phase: reduceMotion || x.get() === 0 ? "idle" : "returning" });
      motionRef.current = animate(x, 0, reduceMotion ? { duration: 0 } : { ...spring.default, velocity });
      motionRef.current.then(() => {
        if (!gesture.current && leaving.current === null) onLive(REST);
      });
      return;
    }
    leaving.current = outcome;
    onLive({ phase: "leaving", velocity, landing: projectLanding(x.get(), velocity), outcome });
    if (reduceMotion) {
      // No travel: the card fades where it is.
      motionRef.current = animate(opacity, 0, { duration: 0.15 });
      motionRef.current.then(() => {
        if (leaving.current === outcome) onCommit(outcome);
      });
      return;
    }
    // The release velocity carries into the throw; the card is committed once it has left the stage.
    const direction = outcome === "done" ? 1 : -1;
    motionRef.current = animate(x, direction * offscreen(), { ...spring.gentle, velocity });
  };

  // A thrown card commits when it crosses the edge, not when its spring finally rests.
  useEffect(
    () =>
      x.on("change", (latest) => {
        const action = leaving.current;
        if (!action || gesture.current) return;
        if (Math.abs(latest) >= offscreen() * 0.96) {
          leaving.current = null;
          motionRef.current?.stop();
          onCommit(action);
        }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- subscribes once for the card's life
    [],
  );

  // An undone card flies back in from the side it left by.
  useEffect(() => {
    if (!enterFrom) return;
    if (reduceMotion) {
      opacity.set(0);
      motionRef.current = animate(opacity, 1, { duration: 0.15 });
      return;
    }
    x.set((enterFrom === "done" ? 1 : -1) * offscreen());
    onLive({ ...REST, phase: "returning" });
    motionRef.current = animate(x, 0, spring.gentle);
    motionRef.current.then(() => {
      if (!gesture.current && leaving.current === null) onLive(REST);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once, on entry
  }, []);

  useEffect(
    () => () => {
      motionRef.current?.stop();
      clearTimeout(stillTimer.current);
    },
    [],
  );

  useImperativeHandle(ref, () => ({
    send: (action) => {
      if (gesture.current) return;
      settle(action, 0);
    },
  }));

  return (
    <motion.div
      role="group"
      aria-label={`In focus: ${item.text}`}
      style={{ x, rotate: reduceMotion ? 0 : rotate, opacity, width: CARD_WIDTH }}
      className="absolute left-1/2 top-3 -ml-[136px] flex h-28 cursor-grab touch-pan-y select-none flex-col justify-between rounded-lg border border-[hsl(var(--border))] bg-card p-4 shadow-sm active:cursor-grabbing"
      // A drag must not start or extend a text selection elsewhere on the page.
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        // One finger owns the card; a second touch is ignored.
        if (event.button !== 0 || gesture.current) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        // Catching: whatever the card was doing stops here and it continues from where it is.
        motionRef.current?.stop();
        leaving.current = null;
        opacity.set(1);
        gesture.current = {
          pointerId: event.pointerId,
          grabOffset: event.clientX - x.get(),
          samples: [{ t: event.timeStamp, x: event.clientX }],
        };
        onLive({ phase: "dragging", velocity: 0, landing: x.get(), outcome: decideTriage(x.get(), 0, threshold()) });
      }}
      onPointerMove={(event) => {
        const active = gesture.current;
        if (!active || event.pointerId !== active.pointerId) return;
        x.set(event.clientX - active.grabOffset);
        active.samples.push({ t: event.timeStamp, x: event.clientX });
        if (active.samples.length > 12) active.samples.shift();
        const velocity = releaseVelocity(active.samples);
        const report = (speed: number) =>
          onLive({
            phase: "dragging",
            velocity: speed,
            landing: projectLanding(x.get(), speed),
            outcome: decideTriage(x.get(), speed, threshold()),
          });
        report(velocity);
        // A card held still has no speed, even though no further move arrives to say so.
        clearTimeout(stillTimer.current);
        stillTimer.current = setTimeout(() => {
          if (gesture.current === active) report(0);
        }, 90);
      }}
      onPointerUp={(event) => {
        const active = gesture.current;
        if (!active || event.pointerId !== active.pointerId) return;
        gesture.current = null;
        // A pause before letting go is not a throw.
        const held = event.timeStamp - active.samples[active.samples.length - 1].t > 80;
        const velocity = held ? 0 : releaseVelocity(active.samples);
        settle(decideTriage(x.get(), velocity, threshold()), velocity);
      }}
      onPointerCancel={(event) => {
        // The browser took the gesture, usually to scroll the page: put the card back.
        if (event.pointerId !== gesture.current?.pointerId) return;
        gesture.current = null;
        settle("return", 0);
      }}
    >
      <p className="text-sm leading-snug text-foreground">{item.text}</p>
      <div aria-hidden="true" className="flex justify-between text-xs font-medium uppercase tracking-[0.08em]">
        <motion.span style={{ opacity: laterHint }} className="text-muted-foreground">
          Later
        </motion.span>
        <motion.span style={{ opacity: doneHint }} className="text-accent">
          Done
        </motion.span>
      </div>
    </motion.div>
  );
});

export function TriageStudy() {
  const reduceMotion = useReducedMotion() ?? false;
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<CardHandle>(null);
  const [queue, setQueue] = useState(ITEMS);
  const [history, setHistory] = useState<{ item: Item; action: Action }[]>([]);
  const [entering, setEntering] = useState<{ id: string; from: Action } | null>(null);
  const [live, setLive] = useState<Live>(REST);
  const [announcement, setAnnouncement] = useState("");

  const focus = queue[0];
  const stageWidth = () => stageRef.current?.clientWidth ?? 600;

  const commit = (action: Action) => {
    const [item, ...rest] = queue;
    if (!item) return;
    setQueue(action === "later" ? [...rest, item] : rest);
    setHistory((past) => [...past, { item, action }]);
    setEntering(null);
    setLive(REST);
    const left = action === "later" ? queue.length : rest.length;
    setAnnouncement(`${action === "done" ? "Done" : "Moved to later"}: ${item.text}. ${left} in the queue.`);
  };

  const undo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((past) => past.slice(0, -1));
    setQueue((current) => [last.item, ...current.filter((item) => item.id !== last.item.id)]);
    setEntering({ id: last.item.id, from: last.action });
    setAnnouncement(`Brought back: ${last.item.text}.`);
  };

  const readout =
    live.phase === "idle"
      ? focus
        ? `idle · ${queue.length - 1} waiting`
        : "queue clear"
      : live.phase === "dragging"
        ? `dragging · ${Math.round(live.velocity)} px/s · lands at ${Math.round(live.landing)} px · ${live.outcome === "return" ? "returns" : live.outcome}`
        : live.phase === "leaving"
          ? `thrown ${live.outcome} at ${Math.round(live.velocity)} px/s`
          : "returning · can be caught";

  return (
    <Study
      title="Throw, catch, undo"
      source="Holdspace"
      note="One item stays in focus while the rest wait. Drag it right when it is done, left to see it later. Where it would land at its release speed decides the outcome, so a flick counts as much as a long drag. A card on its way back can be caught mid-flight without a jump, and anything can be undone."
    >
      <div ref={stageRef} className="relative h-40 overflow-hidden">
        {queue.slice(1, 3).map((item, index) => (
          <div
            key={item.id}
            aria-hidden="true"
            className="absolute left-1/2 top-3 -ml-[136px] h-28 select-none rounded-lg border border-[hsl(var(--border))] bg-card p-4 text-sm leading-snug text-muted-foreground motion-safe:transition-transform motion-safe:duration-[250ms]"
            style={{
              width: CARD_WIDTH,
              zIndex: -index,
              transform: `translateY(${(index + 1) * 10}px) scale(${1 - (index + 1) * 0.06})`,
              opacity: 1 - (index + 1) * 0.3,
            }}
          >
            {/* The next item shows through as the card in focus is pulled aside. */}
            {index === 0 ? item.text : null}
          </div>
        ))}
        {focus ? (
          <FocusCard
            key={focus.id}
            ref={cardRef}
            item={focus}
            enterFrom={entering?.id === focus.id ? entering.from : null}
            reduceMotion={reduceMotion}
            stageWidth={stageWidth}
            onCommit={commit}
            onLive={setLive}
          />
        ) : (
          <p className="flex h-full items-center justify-center text-sm text-muted-foreground">Nothing left in the queue.</p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <motion.button
          type="button"
          className={studyButtonClass}
          aria-disabled={!focus}
          whileTap={reduceMotion ? undefined : tap.press}
          transition={spring.snappy}
          onClick={() => cardRef.current?.send("later")}
        >
          Later
        </motion.button>
        <motion.button
          type="button"
          className={studyButtonClass}
          aria-disabled={!focus}
          whileTap={reduceMotion ? undefined : tap.press}
          transition={spring.snappy}
          onClick={() => cardRef.current?.send("done")}
        >
          Done
        </motion.button>
        <motion.button
          type="button"
          className={studyButtonClass}
          aria-disabled={history.length === 0}
          whileTap={reduceMotion ? undefined : tap.press}
          transition={spring.snappy}
          onClick={undo}
        >
          Undo
        </motion.button>
        {!focus ? (
          <button
            type="button"
            className={studyButtonClass}
            onClick={() => {
              setQueue(ITEMS);
              setHistory([]);
              setEntering(null);
              setAnnouncement("Queue refilled.");
            }}
          >
            Refill
          </button>
        ) : null}
      </div>
      <div className="mt-3 text-center">
        <Readout>{readout}</Readout>
      </div>
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </Study>
  );
}
