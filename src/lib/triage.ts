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

export function decideTriage(x: number, velocity: number, threshold: number): TriageOutcome {
  const landing = projectLanding(x, velocity);
  // Pulling back before letting go is a change of mind, however far the card travelled,
  // unless the pull is itself a throw that would carry the card across to the other side.
  const pullingBack = x !== 0 && Math.sign(velocity) === -Math.sign(x) && Math.abs(velocity) > REVERSAL_SPEED;
  if (pullingBack && Math.abs(landing) < threshold) return "return";
  if (pullingBack && Math.sign(landing) === Math.sign(x)) return "return";
  if (landing >= threshold) return "done";
  if (landing <= -threshold) return "later";
  return "return";
}

/** Velocity in px/s from recent pointer samples, ignoring anything older than the window. */
export function releaseVelocity(samples: readonly { t: number; x: number }[], windowMs = 100) {
  if (samples.length < 2) return 0;
  const last = samples[samples.length - 1];
  const first = samples.find((sample) => last.t - sample.t <= windowMs) ?? last;
  const elapsed = last.t - first.t;
  return elapsed > 0 ? ((last.x - first.x) / elapsed) * 1000 : 0;
}
