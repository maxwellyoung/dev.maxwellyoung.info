/**
 * Decides where a released card goes. The outcome comes from where the card
 * would land if it kept its release velocity, not from where it was let go,
 * so a short flick and a long slow drag can both commit.
 */
export const PROJECTION_SECONDS = 0.2;
const REVERSAL_SPEED = 200;

export type TriageOutcome = "done" | "later" | "return";

export function projectLanding(x: number, velocity: number) {
  return x + velocity * PROJECTION_SECONDS;
}

/** True when the card is being pulled back toward rest fast enough to mean it. */
export function isReversing(x: number, velocity: number) {
  return x !== 0 && Math.sign(velocity) === -Math.sign(x) && Math.abs(velocity) > REVERSAL_SPEED;
}

/**
 * The path of a drag on one side of rest: how far out it has been, and how far back it has
 * come since. A pull back is a change of mind however slowly it is made and however long the
 * card is then held, which release velocity alone cannot see.
 */
export type Reach = { side: number; peak: number; trough: number; /** The card has been out and come back through rest. */ crossed: boolean };
export const NO_REACH: Reach = { side: 0, peak: 0, trough: 0, crossed: false };
export const RETREAT_PX = 24;

export function trackReach(reach: Reach, x: number): Reach {
  const side = Math.sign(x);
  const distance = Math.abs(x);
  // Only a real trip out counts: a pixel of wobble on one side must not swallow a flick to the other.
  const crossed = reach.crossed || (side !== reach.side && reach.peak > RETREAT_PX);
  if (side === 0 || side !== reach.side) return { side, peak: distance, trough: distance, crossed };
  if (distance > reach.peak) return { side, peak: distance, trough: distance, crossed };
  // Heading out again after a pull back is a new decision to go; the earlier retreat no longer counts.
  if (distance > reach.trough + RETREAT_PX) return { side, peak: distance, trough: distance, crossed };
  return { side, peak: reach.peak, trough: Math.min(reach.trough, distance), crossed };
}

/**
 * The reach of a card that has just been brought home through rest. It has made its trip out and
 * back, so whatever speed it came home with is not a throw out the other side.
 */
export function reachThroughRest(x: number): Reach {
  return { side: Math.sign(x), peak: Math.abs(x), trough: Math.abs(x), crossed: true };
}

export function hasRetreated(reach: Reach, x: number) {
  // Brought back to rest, or barely past it, is still the pull back: the speed of the return is
  // not a throw the other way until the card has clearly been carried across.
  if (reach.crossed && Math.abs(x) <= RETREAT_PX) return true;
  return Math.sign(x) === reach.side && reach.peak - Math.abs(x) > RETREAT_PX;
}

export function decideTriage(x: number, velocity: number, threshold: number, retreated = false): TriageOutcome {
  if (retreated) return "return";
  const landing = projectLanding(x, velocity);
  // Pulling back before letting go is a change of mind, however far the card travelled and
  // however briskly it is pulled: a firmer "no" must never turn into the opposite action.
  // A card that has actually been carried across the centre is no longer pulling back.
  if (isReversing(x, velocity)) return "return";
  if (landing >= threshold) return "done";
  if (landing <= -threshold) return "later";
  return "return";
}

/**
 * What a card was already doing when it was caught: coming home, or leaving for an outcome.
 * Null for a card picked up at rest.
 */
export type Heading = "home" | "done" | "later" | null;

/**
 * True once a caught card has been taken against what it was doing, so the drag decides and not
 * the catch. Helping a card along is not a new decision: one caught on its way home has to be
 * carried back out past where it was caught, or across rest, and one caught on its way out has
 * to be pulled back in.
 */
export function hasLeftCatch(heading: Heading, caughtAt: number, x: number, slop: number) {
  if (heading === null) return true;
  if (heading === "home") {
    const side = Math.sign(caughtAt);
    // Guided all the way to rest, there is no side left to come from: any move out is a new one.
    if (side === 0) return Math.abs(x) >= slop;
    return side * (x - caughtAt) >= slop || side * x < -slop;
  }
  const out = heading === "done" ? 1 : -1;
  return out * (x - caughtAt) <= -slop;
}

/**
 * A caught card that is let go without being moved carries on as it was. Catching is not a
 * decision: only moving the card is, and from then on the drag is judged like any other.
 */
export function heldOutcome(heading: Heading, moved: boolean, decided: TriageOutcome): TriageOutcome {
  if (heading === null || moved) return decided;
  return heading === "home" ? "return" : heading;
}

/** Velocity in px/s from recent pointer samples, ignoring anything older than the window. */
export function releaseVelocity(samples: readonly { t: number; x: number }[], windowMs = 100) {
  if (samples.length < 2) return 0;
  const last = samples[samples.length - 1];
  // Only the final stretch in one direction counts: averaging across a turn would report
  // an out-and-back as slow travel in the old direction and miss the change of mind.
  let start = samples.length - 1;
  // The direction of the last sideways movement. Samples with none (the pointer moving only up or
  // down, or resting) say nothing about direction and must not erase it.
  let heading = 0;
  for (let index = samples.length - 1; index > 0 && heading === 0; index -= 1) {
    heading = Math.sign(samples[index].x - samples[index - 1].x);
  }
  while (start > 0 && last.t - samples[start - 1].t <= windowMs) {
    const step = Math.sign(samples[start].x - samples[start - 1].x);
    if (step !== 0 && heading !== 0 && step !== heading) break;
    start -= 1;
  }
  const first = samples[start];
  const elapsed = last.t - first.t;
  return elapsed > 0 ? ((last.x - first.x) / elapsed) * 1000 : 0;
}

/**
 * Resistance past a boundary: the further the pull, the less each extra pixel moves, and the
 * card never passes `limit`. `rubberBandInverse` is its exact inverse.
 */
export function rubberBand(distance: number, limit: number, stiffness = 0.55) {
  return (1 - 1 / ((distance * stiffness) / limit + 1)) * limit;
}

export function rubberBandInverse(moved: number, limit: number, stiffness = 0.55) {
  const fraction = Math.min(moved / limit, 0.999);
  return (limit / stiffness) * (1 / (1 - fraction) - 1);
}

/**
 * The last card's resistance to being taken left, measured from where it was picked up
 * (`origin`, at or left of rest). Towards home it follows the hand one to one. Further out it
 * rubber-bands inside whatever room is left before `limit`, so it never passes the limit however
 * many times it is caught, and a card already past it goes no further.
 */
export function resistLeft(raw: number, origin: number, limit: number) {
  if (raw >= origin) return raw;
  const room = limit + origin;
  if (room < 1) return origin;
  return origin - rubberBand(origin - raw, room);
}

/** Release speed at and above which a throw leaves on the full spring. */
export const FULL_THROW_SPEED = 1200;
const SOFT_THROW = 0.5;

/**
 * How much of the exit spring's stiffness a throw gets, from its release speed (px/s).
 * A card let go slowly leaves on a softer spring, so the spring does not drown out the hand:
 * a slow release and a flick then leave visibly differently. Flicks are unchanged.
 */
export function throwSoftness(releaseSpeed: number) {
  const share = Math.min(1, Math.abs(releaseSpeed) / FULL_THROW_SPEED);
  return SOFT_THROW + (1 - SOFT_THROW) * share;
}
