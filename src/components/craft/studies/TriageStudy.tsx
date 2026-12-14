"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls } from "framer-motion";
import { slowSpring, spring, tap } from "@/lib/motion";
import { useHydrated } from "@/lib/useHydrated";
import {
  NO_REACH,
  decideTriage,
  hasLeftCatch,
  hasRetreated,
  heldOutcome,
  resistLeft,
  isReversing,
  projectLanding,
  throwSoftness,
  releaseVelocity,
  reachThroughRest, trackReach,
  type Heading,
  type Reach,
  type TriageOutcome,
} from "@/lib/triage";
import { Readout, Study, StudyToggle, studyButtonClass, oncePerPress, useSamePress } from "./Study";

type Item = { id: string; text: string };
type Action = Exclude<TriageOutcome, "return">;
/** `order` rises with each commit, so the newest card still in the air can be told from the rest. */
/** `own` marks a commit by button: no hand let go of the card, so it keeps whatever speed it already has. */
type Flight = { item: Item; action: Action; velocity: number; order: number; own: boolean };

const ITEMS: Item[] = [
  { id: "venue", text: "Confirm load-in time with the venue" },
  { id: "master", text: "Listen to the new master on bad speakers" },
  { id: "invoice", text: "Send the invoice for the poster run" },
  { id: "strings", text: "Restring the acoustic before Friday" },
  { id: "notes", text: "Write up notes from the mix session" },
];

const CARD_WIDTH = 272;
const VISIBLE = 3;

type Live = {
  phase: "idle" | "dragging" | "returning" | "leaving";
  velocity: number;
  landing: number;
  outcome: TriageOutcome;
  /** The card is staying because it was pulled back, whatever its landing point says. */
  pulledBack: boolean;
  /** Caught on the move and not yet taken anywhere: it will carry on as it was, whatever its landing point says. */
  caught: boolean;
  /** The last card is being taken left, where there is nowhere to send it: it is resisting, not deciding. */
  resisted: boolean;
};
const REST: Live = { phase: "idle", velocity: 0, landing: 0, outcome: "return", pulledBack: false, caught: false, resisted: false };

const HINT_START = 24;
const DRAG_SLOP = 6;
const FRAME_MS = 16;
// A card that has not moved for this long has no speed: the readout, the hints and the release all agree on it.
const STILL_MS = 80;
// A card that would stay shows its hint only faintly, however far out it is held.
const HINT_STAYING = 0.4;
// Close enough to rest, and slow enough, that the card reads as home.
const LANDED_PX = 0.5;
const LANDED_SPEED = 15;
const HINT_EASE_SECONDS = 0.1;
// The spec's "out" curve, so the hints fade on a curve the page lists.
const HINT_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];
// The furthest the last card can be pulled towards an outcome it does not have.
const LAST_CARD_LIMIT = 240;
const SLOW_FACTOR = 4;

/** Where a card sits in the stack: 0 is in focus, each step back is lower and smaller. */
// Waiting cards stay opaque, so the ones behind never show through; their text recedes instead.
const stackPose = (depth: number) => ({ y: depth * 10, scale: 1 - depth * 0.06, opacity: 1 });

/**
 * One card for an item's whole time on stage. Waiting, in focus, thrown,
 * caught and returning are the same element with the same position value, so
 * nothing snaps when a card changes role.
 */
function QueueCard({
  item,
  depth,
  flight,
  enterFrom,
  canLater,
  reduceMotion,
  slow,
  plain,
  stageWidth,
  onRelease,
  onCatch,
  onFront,
  onBack,
  onHoming,
  onExited,
  onLive,
  onHold,
  isHeld,
}: {
  item: Item;
  /** Position in the visible stack, or null for a thrown card that is no longer in it. */
  depth: number | null;
  /** Set once the card has been committed and is on its way out. */
  flight: Flight | null;
  /** Set when an undo brings back a card that had already left: the side it left by. */
  enterFrom: Action | null;
  canLater: boolean;
  reduceMotion: boolean;
  /** How many times slower the springs play, so the handoff from hand to spring can be watched. */
  slow: number;
  /** The ordinary version, for comparison: distance alone decides and release speed is thrown away. */
  plain: boolean;
  stageWidth: () => number;
  /** `resumed`: a caught card let go unmoved, carrying on with the throw it already had. */
  onRelease: (action: Action, velocity: number, resumed?: boolean) => void;
  onCatch: () => void;
  /** A card still coming home behind the one in focus has been picked up, and is in focus again. */
  onFront: (live: Live) => void;
  /** The card was let go without a decision and is going back to where it was. */
  onBack: () => void;
  /** Told while the card is in the queue but not yet home, so it stays on stage however deep it has been pushed. */
  onHoming: (homing: boolean) => void;
  onExited: () => void;
  onLive: (live: Live) => void;
  /** Told the moment a pointer takes or lets go of the card, before any state has had time to render. */
  onHold: (held: boolean) => void;
  /** Whether a pointer already holds any card. One hand at a time: a second touch is ignored until release. */
  isHeld: () => boolean;
}) {
  // The point at which the whole card is past the stage edge.
  const offscreen = () => stageWidth() / 2 + CARD_WIDTH / 2 + 12;
  const side = (action: Action) => (action === "done" ? 1 : -1);
  const threshold = () => Math.min(120, stageWidth() * 0.3);
  const x = useMotionValue(enterFrom && !reduceMotion ? side(enterFrom) * offscreen() : 0);
  const rotate = useTransform(x, [-240, 240], [-5, 5]);
  // Each hint sits on the trailing edge, so it stays on stage as the card leaves.
  // They are fully lit exactly where a slow release would commit, and dim when the card is far enough
  // out but being pulled back, so the card itself says what letting go would do.
  const commitment = useMotionValue(0);
  const committedTo = useRef(0);
  // The same value as state, for colour: a hint darkens when a release would commit. Both use the
  // foreground, since red on a swipe card reads as delete.
  const [committed, setCommitted] = useState(0);
  // The dim hint is about what a hand could still do, so it is there only while a hand has the
  // card: one coming home by itself, let go or undone, carries no stamp.
  const inHand = useMotionValue(0);
  const setInHand = (value: 0 | 1) => {
    if (reduceMotion || value === 1) inHand.set(value);
    else animate(inHand, value, { duration: HINT_EASE_SECONDS, ease: HINT_EASE });
  };
  const hint = (distance: number, committed: number, held: number) => {
    const reach = Math.min(1, Math.max(0, (distance - HINT_START) / (threshold() - HINT_START))) * HINT_STAYING * held;
    return reach + Math.max(0, committed) * (1 - reach);
  };
  const doneHint = useTransform([x, commitment, inHand], ([position, committed, held]: number[]) => hint(position, committed, held));
  const laterHint = useTransform([x, commitment, inHand], ([position, committed, held]: number[]) => hint(-position, -committed, held));
  /** Tells the hints what letting go would do: 1 for done, -1 for later, 0 for staying. Eased, as the outcome can flicker in a slow flick. */
  const showOutcome = (outcome: TriageOutcome) => {
    const target = outcome === "done" ? 1 : outcome === "later" ? -1 : 0;
    if (target === committedTo.current) return;
    committedTo.current = target;
    setCommitted(target);
    if (reduceMotion) commitment.set(target);
    else animate(commitment, target, { duration: HINT_EASE_SECONDS, ease: HINT_EASE });
  };
  const travel = useRef<AnimationPlaybackControls | null>(null);
  const gesture = useRef<{
    pointerId: number;
    grabOffset: number;
    /** False until the pointer has clearly moved sideways, so a vertical scroll that starts here does not nudge the card. */
    engaged: boolean;
    /** When the pointer was last seen without having engaged the card. */
    idleAt: number;
    /** How far out this drag has been, so a pull back is known even after the card is held still. */
    reach: Reach;
    samples: { t: number; x: number }[];
    /** What the card was doing when it was caught, which a still release continues. */
    heading: Heading;
    caughtAt: number;
    /** Where the card was when it was picked up, if left of rest: the last card resists from here. */
    origin: number;
    /** The card has been taken somewhere new since the catch, so the drag now decides. */
    moved: boolean;
  } | null>(null);
  const stillTimer = useRef<ReturnType<typeof setTimeout>>();
  // Kept in refs for the listeners below, which outlive any one render.
  const flightRef = useRef(flight);
  const exitedRef = useRef(onExited);
  const holdRef = useRef(onHold);
  // A card that has since been moved back into the stack must report to whoever listens now.
  const liveRef = useRef(onLive);
  useEffect(() => {
    flightRef.current = flight;
    exitedRef.current = onExited;
    holdRef.current = onHold;
    liveRef.current = onLive;
  });

  const decide = (position: number, velocity: number, retreated = false): TriageOutcome => {
    const outcome = plain ? decideTriage(position, 0, threshold()) : decideTriage(position, velocity, threshold(), retreated);
    // With nothing else waiting there is no "later" to send the last card to.
    return outcome === "later" && !canLater ? "return" : outcome;
  };

  // With nothing else waiting the last card cannot go left, and it resists being taken there.
  // Resistance is measured from where the card was picked up, so one caught on its way back
  // comes home with the hand one to one and only resists being taken further out.
  const resisted = (raw: number, origin: number) => (canLater ? raw : resistLeft(raw, origin, LAST_CARD_LIMIT));

  // A spring home can finish a fraction of a pixel short of rest (its length is estimated in coarse
  // steps), and a card that is not at rest still counts as returning. Home means exactly rest.
  // Stopping a run also resolves it, so only the run that is still the current one may land the card.
  // It is also home as soon as it looks home: under half a pixel out and all but still. The spring's
  // own tail runs on for a few hundred milliseconds past that, with the readout still saying returning.
  const landed = (run: AnimationPlaybackControls) => {
    const unwatch = x.on("change", (value) => {
      if (travel.current === run && Math.abs(value) < LANDED_PX && Math.abs(x.getVelocity()) < LANDED_SPEED) run.stop();
    });
    run.then(() => {
      unwatch();
      if (travel.current !== run || gesture.current) return;
      if (Math.abs(x.get()) < 1) x.set(0);
      if (!flightRef.current) liveRef.current(REST);
    });
    return run;
  };

  const goHome = (velocity: number) => {
    travel.current?.stop();
    showOutcome("return");
    setInHand(0);
    if (x.get() === 0) {
      onLive(REST);
      return onBack();
    }
    onLive({ ...REST, phase: reduceMotion ? "idle" : "returning" });
    travel.current = landed(animate(x, 0, reduceMotion ? { duration: 0 } : { ...slowSpring(spring.default, slow), velocity: velocity / slow }));
    onBack();
  };

  // Committed: the release velocity carries into the throw. Uncommitted while away from rest
  // (an undo mid-flight, or an undone card entering): come back from wherever the card is.
  const flightAction = flight?.action ?? null;
  useEffect(() => {
    if (gesture.current) return;
    showOutcome(flight?.action ?? "return");
    setInHand(0);
    if (flight) {
      if (reduceMotion) return;
      travel.current?.stop();
      // Let go already past the edge, it has left: there is no crossing left to wait for.
      if (side(flight.action) * x.get() >= offscreen()) return exitedRef.current();
      // Aimed well past the edge so the card is still moving when it leaves.
      // A button's throw leaves on the spring as written. A hand's leaves on a softer one the slower
      // it was let go, so the release speed shows; the damping follows to keep the same shape.
      const soft = flight.own ? 1 : throwSoftness(flight.velocity);
      const exit = { ...spring.gentle, stiffness: spring.gentle.stiffness * soft, damping: spring.gentle.damping * Math.sqrt(soft) };
      const thrown = animate(x, side(flight.action) * (offscreen() + 160), {
        ...slowSpring(exit, slow),
        // A button pressed while the card is still coming home must not stop it dead before it turns.
        ...(flight.own ? {} : { velocity: flight.velocity / slow }),
      });
      travel.current = thrown;
      // The edge can move while the card is in the air (the window was resized). A throw that
      // comes to rest short of it has still gone: carry it over, so no card is left in flight.
      thrown.then(() => {
        if (travel.current !== thrown || !flightRef.current || gesture.current) return;
        if (Math.abs(x.get()) < offscreen()) x.set(side(flightRef.current.action) * offscreen());
      });
    } else {
      // Stopped even at rest: an undo in the same frame as the commit finds the throw started but
      // not yet moved, and it must not be left to run with no flight to end it.
      travel.current?.stop();
      if (x.get() === 0) {
        onLive(REST);
        return;
      }
      onLive({ ...REST, phase: reduceMotion ? "idle" : "returning" });
      travel.current = landed(animate(x, 0, reduceMotion ? { duration: 0 } : slowSpring(spring.gentle, slow)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reacts to the card being committed or uncommitted
  }, [flightAction]);

  // A thrown card has left once it crosses the edge, not when its spring finally rests.
  useEffect(
    () =>
      x.on("change", (latest) => {
        if (!flightRef.current || gesture.current) return;
        // Past the edge it was sent to: a card sent left from beyond the right edge still has the stage to cross.
        if (side(flightRef.current.action) * latest >= offscreen()) {
          travel.current?.stop();
          exitedRef.current();
        }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- subscribes once for the card's life
    [],
  );

  useEffect(
    () => () => {
      travel.current?.stop();
      clearTimeout(stillTimer.current);
      if (gesture.current) holdRef.current(false);
    },
    [],
  );

  // Escape gives a held card up, as it does a scrub: the card goes back and nothing is decided.
  // A gesture the browser takes away (to scroll the page, say) is different: it decided nothing
  // either, so a card that was caught on its way out and never moved carries on out.
  const cancelRef = useRef<(taken?: boolean) => void>(() => undefined);
  useEffect(() => {
    cancelRef.current = (taken = false) => {
      const active = gesture.current;
      if (!active) return;
      gesture.current = null;
      onHold(false);
      clearTimeout(stillTimer.current);
      if (taken && !active.moved && (active.heading === "done" || active.heading === "later")) onRelease(active.heading, 0, true);
      else goHome(0);
    };
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && gesture.current) cancelRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // A card still travelling home can be caught even after another has taken the focus from it
  // (two undos in a row), and catching it puts it in focus.
  const [away, setAway] = useState(() => x.get() !== 0);
  useEffect(() => x.on("change", (latest) => setAway(latest !== 0)), [x]);
  const interactive = depth === 0 || flight !== null || (away && depth !== null);
  const homing = away && flight === null;
  const homingRef = useRef(onHoming);
  useEffect(() => {
    homingRef.current = onHoming;
  });
  useEffect(() => {
    homingRef.current(homing);
    return () => homingRef.current(false);
  }, [homing]);
  // A card pushed deeper than the stack shows while it was still coming home tucks in behind the last one.
  const pose = flight ? { y: 0, scale: 1, opacity: reduceMotion ? 0 : 1 } : stackPose(Math.min(depth ?? 0, VISIBLE - 1));

  return (
    <motion.div
      role={depth === 0 && !flight ? "group" : undefined}
      aria-label={depth === 0 && !flight ? `In focus: ${item.text}` : undefined}
      aria-hidden={depth === 0 && !flight ? undefined : true}
      style={{ x, rotate: reduceMotion ? 0 : rotate, width: CARD_WIDTH, zIndex: flight ? 10 : VISIBLE - (depth ?? 0) }}
      // A new card rises into the back of the stack; one that is already on stage moves between poses.
      initial={enterFrom ? false : { ...stackPose(depth ?? 0), y: stackPose(depth ?? 0).y + 8, opacity: 0 }}
      animate={pose}
      transition={reduceMotion ? { duration: flight ? 0.15 : 0 } : slowSpring(spring.default, slow)}
      onAnimationComplete={() => {
        // Without travel, a committed card has left once it has faded.
        if (reduceMotion && flightRef.current) exitedRef.current();
      }}
      className={`absolute left-1/2 top-3 -ml-[136px] flex h-28 select-none flex-col justify-between rounded-lg border border-[hsl(var(--border))] bg-card p-4 dark:border-foreground/20 ${
        interactive ? "cursor-grab touch-pan-y shadow-sm active:cursor-grabbing" : "pointer-events-none"
      }`}
      // A drag must not start or extend a text selection elsewhere on the page.
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        // One pointer owns the queue; a second touch, on this card or another, is ignored.
        // Ctrl+click is the Mac's context menu, and a menu can swallow the release.
        if (!interactive || event.button !== 0 || (event.pointerType === "mouse" && event.ctrlKey) || gesture.current || isHeld()) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        // Catching: whatever the card was doing stops here and it continues from where it is.
        travel.current?.stop();
        // A card caught on the move is already being dragged; one at rest waits for sideways intent.
        const engaged = flightRef.current !== null || x.get() !== 0;
        // The plain version has no memory of what a caught card was doing.
        const heading: Heading = plain ? null : flightRef.current ? flightRef.current.action : x.get() !== 0 ? "home" : null;
        const outcome = heldOutcome(heading, false, decide(x.get(), 0));
        gesture.current = {
          pointerId: event.pointerId,
          grabOffset: event.clientX - x.get(),
          origin: Math.min(0, x.get()),
          engaged,
          idleAt: event.timeStamp,
          reach: trackReach(NO_REACH, x.get()),
          // Samples are the card's own position, so speed is what the card did, resistance included.
          samples: [{ t: event.timeStamp, x: x.get() }],
          heading,
          caughtAt: x.get(),
          moved: false,
        };
        showOutcome(engaged ? outcome : "return");
        setInHand(1);
        onHold(true);
        const first: Live = { phase: "dragging", velocity: 0, landing: x.get(), outcome, pulledBack: false, caught: heading !== null, resisted: false };
        if (flightRef.current) onCatch();
        // Nobody is listening to a card behind the focus yet, so its first report goes with it.
        else if (depth !== 0) onFront(first);
        if (engaged) onLive(first);
      }}
      onPointerMove={(event) => {
        const active = gesture.current;
        if (!active || event.pointerId !== active.pointerId) return;
        // A mouse moving with no button down has let go somewhere the release never reached us.
        if (event.pointerType === "mouse" && event.buttons === 0) return cancelRef.current(true);
        if (!active.engaged) {
          const travelled = event.clientX - active.grabOffset;
          if (Math.abs(travelled) < DRAG_SLOP) {
            active.idleAt = event.timeStamp;
            return;
          }
          active.engaged = true;
          // Only the slop itself is given up: from here the card follows the pointer one to one.
          active.grabOffset += Math.sign(travelled) * DRAG_SLOP;
          // The throw starts at the last moment the card was still. A longer wait before moving
          // is not part of it and must not slow the measured speed.
          active.samples = [{ t: Math.max(active.idleAt, event.timeStamp - FRAME_MS), x: 0 }];
        }
        const last = active.samples[active.samples.length - 1];
        const raw = event.clientX - active.grabOffset;
        // As the card comes home the point it resists from comes with it, so a card brought
        // partway back and pushed out again resists at once, and from rest once it is there.
        if (raw > active.origin) active.origin = Math.min(0, raw);
        // Resisting only while it is being taken further out than it was: coming home it follows the hand.
        const resisting = !canLater && raw < active.origin;
        x.set(resisted(raw, active.origin));
        // A throw starts at the last moment the card was still, here as at the first move: a pause
        // mid-drag is not part of the flick that follows it. A twitch of a few pixels after the
        // pause is not a flick at all, and starts the measurement afresh with no speed.
        if (event.timeStamp - last.t > STILL_MS) {
          active.samples = Math.abs(x.get() - last.x) >= DRAG_SLOP ? [{ t: event.timeStamp - FRAME_MS, x: last.x }] : [];
        }
        // Helped home, the point a returning card was caught at comes home with it: guiding it in is
        // never a new decision, and taking it back out from anywhere along the way is.
        if (active.heading === "home" && !active.moved) {
          const from = Math.sign(active.caughtAt);
          if (from * x.get() >= 0 && from * x.get() < from * active.caughtAt) {
            active.caughtAt = x.get();
            // How far out it had been before is no longer a pull back to measure against: a
            // flick back out from here counts like any other. Exactly at rest, it has come home.
            active.reach = x.get() === 0 ? reachThroughRest(0) : trackReach(NO_REACH, x.get());
          } else if (from * x.get() < 0) {
            // Carried across rest: it has been home, so the catch is at rest and going back out is a
            // new decision. Brought home briskly and let go a little past rest is still the return,
            // not a throw out the other side, until it is clearly carried across.
            active.caughtAt = 0;
            active.reach = reachThroughRest(x.get());
          }
        }
        // Pushed further out, the catch goes out with it, so turning back from there is a new decision too.
        if ((active.heading === "done" || active.heading === "later") && !active.moved) {
          const out = active.heading === "done" ? 1 : -1;
          if (out * x.get() > out * active.caughtAt) active.caughtAt = x.get();
        }
        if (hasLeftCatch(active.heading, active.caughtAt, x.get(), DRAG_SLOP)) active.moved = true;
        active.samples.push({ t: event.timeStamp, x: x.get() });
        if (active.samples.length > 12) active.samples.shift();
        active.reach = trackReach(active.reach, x.get());
        // Carried further and then clearly brought back is a change of mind, whatever the card was doing when caught.
        if (active.heading !== "home" && hasRetreated(active.reach, x.get())) active.moved = true;
        const report = (speed: number) => {
          const retreated = hasRetreated(active.reach, x.get());
          const outcome = heldOutcome(active.heading, active.moved, decide(x.get(), speed, retreated));
          showOutcome(outcome);
          onLive({
            phase: "dragging",
            velocity: speed,
            landing: plain ? x.get() : projectLanding(x.get(), speed),
            outcome,
            // Said only when it is also what will happen.
            pulledBack: !plain && outcome === "return" && (retreated || isReversing(x.get(), speed)),
            caught: active.heading !== null && !active.moved,
            resisted: resisting,
          });
        };
        report(releaseVelocity(active.samples));
        // A card held still has no speed, even though no further move arrives to say so.
        clearTimeout(stillTimer.current);
        stillTimer.current = setTimeout(() => {
          if (gesture.current === active) report(0);
        }, STILL_MS);
      }}
      onPointerUp={(event) => {
        const active = gesture.current;
        if (!active || event.pointerId !== active.pointerId) return;
        gesture.current = null;
        onHold(false);
        clearTimeout(stillTimer.current);
        // A pause before letting go is not a throw.
        const held = event.timeStamp - active.samples[active.samples.length - 1].t > STILL_MS;
        const velocity = held || plain ? 0 : releaseVelocity(active.samples);
        if (!active.engaged) return;
        const outcome = heldOutcome(active.heading, active.moved, decide(x.get(), velocity, hasRetreated(active.reach, x.get())));
        if (outcome === "return") goHome(velocity);
        // A caught card let go without a new decision carries on out, and a twitch the other way is not its speed.
        else {
          const resumed = !active.moved && active.heading !== null;
          onRelease(outcome, !resumed || velocity * (outcome === "done" ? 1 : -1) > 0 ? velocity : 0, resumed);
        }
      }}
      // If the capture goes without a release (the card was moved in the document, say), the
      // gesture is over: a card must never stay held by a pointer that can no longer let go.
      onLostPointerCapture={(event) => {
        if (event.pointerId === gesture.current?.pointerId) cancelRef.current(true);
      }}
      onPointerCancel={(event) => {
        // The browser took the gesture, usually to scroll the page: the card goes back to what it was doing.
        if (event.pointerId === gesture.current?.pointerId) cancelRef.current(true);
      }}
    >
      <p className={`text-sm leading-snug ${depth === 0 || flight ? "text-foreground" : "text-muted-foreground"}`}>
        {/* A card deep in the stack is blank, unless it is still on its way there and can be caught. */}
        {depth !== null && depth > 1 && !flight && !away ? null : item.text}
      </p>
      <div aria-hidden="true" className="flex justify-between text-xs font-medium uppercase tracking-[0.08em]">
        <motion.span
          data-hint="done"
          style={{ opacity: doneHint }}
          className={`transition-colors duration-150 ${committed === 1 ? "text-foreground" : "text-muted-foreground"}`}
        >
          Done
        </motion.span>
        {/* No hint for an outcome that is not on offer. */}
        <motion.span
          data-hint="later"
          style={{ opacity: laterHint }}
          className={`transition-colors duration-150 ${committed === -1 ? "text-foreground" : "text-muted-foreground"} ${canLater ? "" : "invisible"}`}
        >
          Later
        </motion.span>
      </div>
    </motion.div>
  );
}


const without = <T,>(record: Record<string, T>, id: string) => {
  const next = { ...record };
  delete next[id];
  return next;
};

export function TriageStudy() {
  const reduceMotion = useReducedMotion() ?? false;
  const hydrated = useHydrated();
  const stageRef = useRef<HTMLDivElement>(null);
  const [queue, setQueue] = useState(ITEMS);
  const [history, setHistory] = useState<{ item: Item; action: Action; slot?: number }[]>([]);
  // Cards that have been committed and are still on their way out. The queue has already moved on.
  const [flights, setFlights] = useState<Record<string, Flight>>({});
  // The one card an undo is bringing back from off stage, and the side it left by.
  const [entering, setEntering] = useState<{ id: string; from: Action } | null>(null);
  // Bumped to give a card a fresh element when it must re-enter the stage instead of moving within it.
  const [epochs, setEpochs] = useState<Record<string, number>>({});
  const [live, setLive] = useState<Live>(REST);
  const [announcement, setAnnouncement] = useState("");
  const [slow, setSlow] = useState(false);
  const [plain, setPlain] = useState(false);

  // While a card is in the hand the hand decides: a button or key press must not act on the queue underneath it.
  // A ref, because the press can arrive in the same frame as the grab.
  const held = useRef(false);
  const focus: Item | undefined = queue[0];
  const canLater = queue.length > 1;
  const stageWidth = () => stageRef.current?.clientWidth ?? 600;
  const [homing, setHoming] = useState<Record<string, true>>({});
  const setHomingFor = (id: string, value: boolean) =>
    setHoming((current) => (Boolean(current[id]) === value ? current : value ? { ...current, [id]: true } : without(current, id)));
  const bump = (id: string) => setEpochs((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
  const settleOnly = (next: Live) => {
    if (next.phase === "idle") setLive((current) => (current.phase === "returning" ? next : current));
  };
  const toFront = (item: Item) => setQueue((current) => [item, ...current.filter((other) => other.id !== item.id)]);
  // A card caught from behind the focus comes to the front only while it is held. Let go with
  // nothing decided, it goes back to the place it was caught from, so a touch never reorders the queue.
  const promoted = useRef<{ id: string; index: number } | null>(null);
  const backToPlace = (item: Item) => {
    const from = promoted.current;
    if (from?.id !== item.id) return;
    promoted.current = null;
    setQueue((current) => {
      const rest = current.filter((other) => other.id !== item.id);
      if (rest.length === current.length) return current;
      const index = Math.min(from.index, rest.length);
      return [...rest.slice(0, index), item, ...rest.slice(index)];
    });
    // It reports to nobody once it is behind the focus again, so the readout is handed back here.
    setLive(REST);
  };

  // The queue changes at the moment of release, so the next card is ready for the next input at once.
  const commits = useRef(0);
  const commit = (item: Item, action: Action, velocity: number, own = false, resumed = false) => {
    // A card caught from behind the focus and then thrown was never the focus: Undo puts it back where it was.
    const slot = promoted.current?.id === item.id ? promoted.current.index : undefined;
    promoted.current = null;
    // A throw that was only touched is the same decision it was, so it keeps its place in what Undo takes back.
    const from = resumed && caught.current?.id === item.id ? caught.current : null;
    const place = from ? from.index : null;
    caught.current = null;
    const rest = queue.filter((other) => other.id !== item.id);
    // Sent to later, it also keeps the place it had among the cards sent after it.
    const back = from && from.queueIndex >= 0 ? Math.min(from.queueIndex, rest.length) : rest.length;
    const later = [...rest.slice(0, back), item, ...rest.slice(back)];
    setQueue(action === "later" ? later : rest);
    setHistory((past) => (place === null ? [...past, { item, action, slot }] : [...past.slice(0, place), { item, action, slot: from?.slot }, ...past.slice(place)]));
    const nextQueue = action === "later" ? later : rest;
    const order = (commits.current += 1);
    setFlights((current) => {
      const next = { ...current, [item.id]: { item, action, velocity, order, own } };
      // A card still on its way to "later" that is now the one in focus turns round instead of leaving and coming back.
      const nextFocus = nextQueue[0];
      if (nextFocus && nextFocus.id !== item.id) delete next[nextFocus.id];
      return next;
    });
    setEntering(null);
    setLive({ ...REST, phase: "leaving", velocity, outcome: action });
    const left = action === "later" ? rest.length + 1 : rest.length;
    setAnnouncement(`${action === "done" ? "Done" : "Moved to later"}: ${item.text}. ${left} in the queue.`);
  };

  // Catching a thrown card takes back exactly that card's action.
  const caught = useRef<{ id: string; index: number; queueIndex: number; slot?: number } | null>(null);
  const catchFlight = (item: Item) => {
    toFront(item);
    setFlights((current) => without(current, item.id));
    const index = history.map((entry) => entry.item.id).lastIndexOf(item.id);
    const slot = index < 0 ? undefined : history[index].slot;
    caught.current = index < 0 ? null : { id: item.id, index, queueIndex: queue.findIndex((other) => other.id === item.id), slot };
    // A card that was thrown from behind the focus still belongs there: let go undecided it goes
    // back to that slot, and thrown again it remembers it.
    promoted.current = slot === undefined ? null : { id: item.id, index: slot };
    if (index >= 0) setHistory((past) => [...past.slice(0, index), ...past.slice(index + 1)]);
    setAnnouncement(`Caught: ${item.text}.`);
  };

  const exited = (item: Item) => {
    const flight = flights[item.id];
    setFlights((current) => without(current, item.id));
    // A card sent to later rejoins at the back as a new arrival.
    if (flight?.action === "later") bump(item.id);
  };

  const undo = () => {
    const last = history[history.length - 1];
    if (!last || held.current) return;
    setHistory((past) => past.slice(0, -1));
    promoted.current = null;
    const slot = last.slot ?? 0;
    setQueue((current) => {
      const rest = current.filter((other) => other.id !== last.item.id);
      const index = Math.min(slot, rest.length);
      return [...rest.slice(0, index), last.item, ...rest.slice(index)];
    });
    if (flights[last.item.id]) {
      // Still in the air: it turns round from where it is.
      setFlights((current) => without(current, last.item.id));
      // Said at once, so the readout never reads idle between the throw and the turn.
      setLive(reduceMotion ? REST : { ...REST, phase: "returning" });
    } else if (homing[last.item.id]) {
      // Already on its way home from an earlier undo: it carries on from where it is, now in front.
      setLive(reduceMotion ? REST : { ...REST, phase: "returning" });
    } else {
      setEntering({ id: last.item.id, from: last.action });
      bump(last.item.id);
      // It is on its way in from the first frame, so the readout says so from the first frame.
      if (!reduceMotion) setLive({ ...REST, phase: "returning" });
    }
    setAnnouncement(`Brought back: ${last.item.text}.`);
  };

  const flightList = Object.values(flights);
  const visible = queue.slice(0, VISIBLE);
  const cards = [
    ...visible.map((item, depth) => ({ item, depth: depth as number | null })),
    // Several undos in a row can push a card past the visible stack before it is home. It stays until it is.
    ...queue
      .map((item, depth) => ({ item, depth: depth as number | null }))
      .slice(VISIBLE)
      .filter(({ item }) => (homing[item.id] || entering?.id === item.id) && !flights[item.id]),
    ...flightList.filter((flight) => !visible.some((item) => item.id === flight.item.id)).map((flight) => ({ item: flight.item, depth: null })),
  ];
  const empty = queue.length === 0 && flightList.length === 0;

  // The readout stays on a throw exactly as long as a card is in the air. Read from the flights
  // themselves, so two cards leaving at once cannot each think the other is still going.
  // While more than one is going, it describes the newest of those still in the air, not the last one thrown.
  const newest = flightList.reduce<Flight | null>((latest, flight) => (latest && latest.order > flight.order ? latest : flight), null);
  // Once the last throw has gone, a card still coming home, in front or behind, is what there is to describe.
  // Under reduced motion nothing travels home, so there is nothing returning to describe.
  const settled: Live = !reduceMotion && Object.keys(homing).length > 0 ? { ...REST, phase: "returning" } : REST;
  // A hand on a card comes first, then a throw in the air, then a card coming home: a card sent
  // to the back and still settling must not speak over the next card's throw.
  const shown =
    live.phase === "dragging"
      ? live
      : newest
        ? { ...REST, phase: "leaving" as const, velocity: newest.velocity, outcome: newest.action }
        : live.phase === "returning"
          ? live
          : settled;
  // Slowed down, there is time to catch a card on its way out, so the readout says so.
  const catchable = slow && !reduceMotion ? " · can be caught" : "";
  const readout =
    shown.phase === "dragging"
      ? shown.resisted
        ? "last card · resists · returns"
: shown.caught
        ? `caught · ${shown.outcome === "return" ? "returns" : shown.outcome}`
        : plain
        ? `distance only · ${Math.round(shown.landing)} px · ${shown.outcome === "return" ? "returns" : shown.outcome}`
        : shown.pulledBack
        ? `${Math.round(shown.velocity)} px/s · pulled back · returns`
        : `${Math.round(shown.velocity)} px/s → ${Math.round(shown.landing)} px · ${shown.outcome === "return" ? "returns" : shown.outcome}`
      : shown.phase === "leaving"
        ? shown.velocity === 0
          ? `${shown.outcome === "done" ? "done" : "moved to later"}${catchable}`
          : // The shorter form leaves room for the rest on a narrow phone.
            catchable
            ? `${shown.outcome} · ${Math.round(shown.velocity)} px/s${catchable}`
            : `thrown ${shown.outcome} at ${Math.round(shown.velocity)} px/s`
        : shown.phase === "returning"
          ? "returning · can be caught"
          : focus
            ? `idle · ${queue.length - 1} waiting`
            : "queue clear";

  const firstPress = useSamePress(empty ? "Refill" : "Later");

  return (
    <Study
      title="Throw, catch, undo"
      source="Holdspace"
      href="https://apps.apple.com/nz/app/holdspace/id6758010909"
      note="Throw the card in focus right when it is done, left to see it later; the rest wait behind it. Where it would land at its release speed decides the outcome, so a flick counts as much as a long drag; pull back before letting go and it stays. Anything can be undone, and a card on its way back can be caught without a jump."
      controls={
        <>
          <StudyToggle
            label="Slow motion"
            pressed={slow}
            onChange={setSlow}
            explains={hydrated && reduceMotion ? "Reduced motion is on, so nothing travels to slow down." : "Springs play four times slower. The hand is not slowed."}
          />
          <StudyToggle
            label="Plain version"
            pressed={plain}
            onChange={setPlain}
            explains="Distance alone decides. A flick is ignored."
          />
        </>
      }
    >
      {/* The stage ends where a card can be seen to leave: at the screen's own edge on a phone, and
          into a short fade on wider screens, never at an edge that is not drawn. */}
      <div
        ref={stageRef}
        className="relative isolate -mx-6 h-40 overflow-hidden sm:mx-0 sm:[mask-image:linear-gradient(to_right,transparent,black_2.5rem,black_calc(100%-2.5rem),transparent)]"
      >
        {cards.map(({ item, depth }) => (
          <QueueCard
            key={`${item.id}:${epochs[item.id] ?? 0}`}
            item={item}
            depth={depth}
            flight={flights[item.id] ?? null}
            enterFrom={entering?.id === item.id ? entering.from : null}
            onHoming={(value) => setHomingFor(item.id, value)}
            canLater={canLater}
            reduceMotion={reduceMotion}
            slow={slow ? SLOW_FACTOR : 1}
            plain={plain}
            stageWidth={stageWidth}
            onRelease={(action, velocity, resumed) => commit(item, action, velocity, false, resumed)}
            onCatch={() => catchFlight(item)}
            onBack={() => backToPlace(item)}
            onFront={(live) => {
              promoted.current = { id: item.id, index: queue.findIndex((other) => other.id === item.id) };
              toFront(item);
              setLive(live);
              setAnnouncement(`Caught: ${item.text}.`);
            }}
            onExited={() => exited(item)}
            onHold={(value) => {
              held.current = value;
            }}
            isHeld={() => held.current}
            // Only the card being handled reports. A card behind it may only say that it has come to rest,
            // and only to end a "returning" that was said on its behalf: it must not overwrite anything else.
            onLive={depth === 0 || flights[item.id] ? setLive : settleOnly}
          />
        ))}
        {empty ? (
          <p className="flex h-full items-center justify-center text-sm text-muted-foreground">Nothing left in the queue.</p>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {/* Three fixed slots, so nothing shifts and focus is never left on a button that has gone. */}
        <motion.button
          type="button"
          {...firstPress.handlers}
          className={`${studyButtonClass} min-w-[4.75rem]`}
          aria-disabled={!empty && !canLater}
          whileTap={reduceMotion || (!empty && !canLater) ? undefined : tap.press}
          transition={spring.snappy}
          onClick={() => {
            // Held while the last card leaves, a press that began on Later must not refill the queue.
            if (!firstPress.same()) return;
            if (empty) {
              setQueue(ITEMS);
              setHistory([]);
              setEntering(null);
              setLive(REST);
              setAnnouncement("Queue refilled.");
            } else if (focus && canLater && !held.current) commit(focus, "later", 0, true);
          }}
        >
          {empty ? "Refill" : "Later"}
        </motion.button>
        <motion.button
          type="button"
          onKeyDown={oncePerPress}
          className={`${studyButtonClass} min-w-[4.75rem]`}
          aria-disabled={!focus}
          whileTap={reduceMotion || !focus ? undefined : tap.press}
          transition={spring.snappy}
          onClick={() => focus && !held.current && commit(focus, "done", 0, true)}
        >
          Done
        </motion.button>
        <motion.button
          type="button"
          onKeyDown={oncePerPress}
          className={`${studyButtonClass} min-w-[4.75rem]`}
          aria-disabled={history.length === 0}
          whileTap={reduceMotion || history.length === 0 ? undefined : tap.press}
          transition={spring.snappy}
          onClick={undo}
        >
          Undo
        </motion.button>
      </div>
      <div className="mt-3 flex justify-center">
        <Readout>{readout}</Readout>
      </div>
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </Study>
  );
}
