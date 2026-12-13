/**
 * Variable-rate scrubbing: the further the pointer is pulled away from the
 * track, the less each pixel of travel moves the playhead.
 */
export const SCRUB_TIERS = [
  { within: 40, rate: 1, label: "full speed" },
  { within: 90, rate: 0.5, label: "half speed" },
  { within: 150, rate: 0.25, label: "quarter speed" },
  { within: Infinity, rate: 0.1, label: "tenth speed" },
] as const;

/** The distances at which the rate changes, for drawing them. */
export const SCRUB_BOUNDARIES = SCRUB_TIERS.map((tier) => tier.within).filter(Number.isFinite);

export function scrubTier(distanceFromTrack: number) {
  const distance = Math.abs(distanceFromTrack);
  return SCRUB_TIERS.find((tier) => distance <= tier.within) ?? SCRUB_TIERS[SCRUB_TIERS.length - 1];
}

/**
 * The rate for a move whose distance from the track went from one value to another. A move that
 * crosses a boundary is charged each rate for the part of it spent there, so where a drag lands
 * does not depend on how many pointer events it happened to arrive in.
 */
export function scrubRateAlong(fromDistance: number, toDistance: number) {
  const a = Math.abs(fromDistance);
  const b = Math.abs(toDistance);
  // Across the track itself, the path runs in to it and out again.
  const spans = Math.sign(fromDistance) * Math.sign(toDistance) < 0 ? [[0, a], [0, b]] : [[Math.min(a, b), Math.max(a, b)]];
  const length = spans.reduce((sum, [lo, hi]) => sum + hi - lo, 0);
  if (length === 0) return scrubTier(b).rate;
  let weighted = 0;
  let from = 0;
  for (const tier of SCRUB_TIERS) {
    for (const [lo, hi] of spans) weighted += Math.max(0, Math.min(hi, tier.within) - Math.max(lo, from)) * tier.rate;
    from = tier.within;
  }
  return weighted / length;
}

const MAX_OVERSHOOT_PX = 8;
const OVERSHOOT_RESISTANCE = 0.25;

/**
 * Moves the playhead by a pointer delta. Movement is relative, so changing
 * rate mid-drag never makes the playhead jump. Travel past either end is
 * returned as a small resisted overshoot for the track to lean into.
 */
export function scrubStep(
  position: number,
  overshootPx: number,
  deltaPx: number,
  trackWidthPx: number,
  duration: number,
  rate: number,
) {
  if (trackWidthPx <= 0) return { position, overshootPx: 0 };

  // Leaving an end first unwinds the overshoot, then moves the playhead.
  let remainingPx = deltaPx;
  let overshoot = overshootPx;
  if (overshoot !== 0 && Math.sign(remainingPx) !== Math.sign(overshoot)) {
    const unwind = Math.min(Math.abs(overshoot) / OVERSHOOT_RESISTANCE, Math.abs(remainingPx));
    overshoot -= Math.sign(overshoot) * unwind * OVERSHOOT_RESISTANCE;
    remainingPx -= Math.sign(remainingPx) * unwind;
    if (Math.abs(overshoot) < 0.01) overshoot = 0;
  }

  const wanted = position + (remainingPx / trackWidthPx) * duration * rate;
  const clamped = Math.min(duration, Math.max(0, wanted));
  if (wanted !== clamped) {
    const pastPx = ((wanted - clamped) / (duration * rate)) * trackWidthPx;
    overshoot = Math.max(
      -MAX_OVERSHOOT_PX,
      Math.min(MAX_OVERSHOOT_PX, overshoot + pastPx * OVERSHOOT_RESISTANCE),
    );
  }
  return { position: clamped, overshootPx: overshoot };
}

/**
 * A position so close to the end that the clock would read the end is the end: the clock never
 * says a clip is over while a press of Play would still run its last few milliseconds.
 */
export function settleAtEnd(position: number, duration: number, fine: boolean) {
  // The same rounding as the clock, so the two can never disagree.
  const scale = fine ? 100 : 10;
  return Math.round(position * scale) >= Math.round(duration * scale) ? duration : position;
}

/** Hundredths, for the slow tiers where a tenth is too coarse to show the playhead moving. */
export function formatClockFine(seconds: number) {
  const total = Math.round(Math.max(0, seconds) * 100);
  const whole = Math.floor(total / 100);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}.${String(total % 100).padStart(2, "0")}`;
}

export function formatClock(seconds: number, tenths = false) {
  // Rounded once to whole tenths, so 5.1 never reads as 5.0 and every display agrees.
  const totalTenths = Math.round(Math.max(0, seconds) * 10);
  const whole = Math.floor(totalTenths / 10);
  const base = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
  return tenths ? `${base}.${totalTenths % 10}` : base;
}
