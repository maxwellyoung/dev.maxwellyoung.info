import assert from "node:assert/strict";
import { test } from "node:test";
import { resistLeft, rubberBand, rubberBandInverse, NO_REACH, decideTriage, hasLeftCatch, hasRetreated, heldOutcome, reachThroughRest, projectLanding, releaseVelocity, throwSoftness, trackReach } from "./triage";

test("a short flick commits where a slow short drag returns", () => {
  assert.equal(decideTriage(30, 900, 120), "done");
  assert.equal(decideTriage(-30, -900, 120), "later");
  assert.equal(decideTriage(30, 20, 120), "return");
});

test("a long slow drag commits without speed", () => {
  assert.equal(decideTriage(140, 0, 120), "done");
  assert.equal(decideTriage(-140, 0, 120), "later");
});

test("reversing before release returns the card even past the commit point", () => {
  assert.equal(decideTriage(200, -400, 120), "return");
  assert.equal(decideTriage(-200, 400, 120), "return");
});

test("a brisk pull back still returns; only a card carried across the centre can be thrown the other way", () => {
  assert.equal(decideTriage(64, -944, 120), "return");
  assert.equal(decideTriage(22, -1061, 120), "return");
  assert.equal(decideTriage(-10, -944, 120), "later");
});

test("projection and velocity sampling", () => {
  assert.equal(projectLanding(10, 500), 110);
  const samples = [
    { t: 0, x: 0 },
    { t: 300, x: 5 },
    { t: 350, x: 30 },
    { t: 400, x: 55 },
  ];
  assert.equal(releaseVelocity(samples), 500);
  assert.equal(releaseVelocity([{ t: 0, x: 0 }]), 0);
});

test("an out-and-back reads as the way back, not the average", () => {
  const samples = [
    { t: 0, x: 0 },
    { t: 16, x: 80 },
    { t: 32, x: 160 },
    { t: 48, x: 122 },
    { t: 64, x: 84 },
  ];
  const velocity = releaseVelocity(samples);
  assert.equal(velocity, -2375);
  assert.equal(decideTriage(84, velocity, 120), "return");
});

const reachOf = (path: number[]) => path.reduce(trackReach, NO_REACH);

test("a card pulled back stays, however slowly and however long it is then held", () => {
  const reach = reachOf([0, 130, 260, 220, 160]);
  assert.equal(hasRetreated(reach, 160), true);
  // Held still past the commit point, with no speed left to read.
  assert.equal(decideTriage(160, 0, 120, hasRetreated(reach, 160)), "return");
  assert.equal(hasRetreated(reachOf([0, 260, 250, 245]), 245), false);
});

test("heading out again after a pull back is a fresh throw", () => {
  const reach = reachOf([0, 260, 160, 170, 200]);
  assert.equal(hasRetreated(reach, 200), false);
  assert.equal(decideTriage(200, 0, 120, hasRetreated(reach, 200)), "done");
});

test("crossing to the other side starts a new reach", () => {
  const reach = reachOf([0, 200, 60, -40, -150]);
  assert.equal(hasRetreated(reach, -150), false);
});

test("a card brought back to rest stays, whichever side it came from and however fast", () => {
  for (const side of [1, -1]) {
    const path = [0, 20, 40, 20, 0].map((value) => value * side);
    const samples = path.map((x, index) => ({ t: index * 16, x }));
    const reach = reachOf(path);
    assert.equal(decideTriage(0, releaseVelocity(samples), 120, hasRetreated(reach, 0)), "return");
    // A pixel either side of rest is the same gesture.
    assert.equal(hasRetreated(trackReach(reach, -side), -side), true);
    assert.equal(hasRetreated(trackReach(reach, side), side), true);
  }
});

test("a sample with no sideways movement does not undo a reversal", () => {
  for (const side of [1, -1]) {
    const path = [0, 20, 40, 60, 42, 42].map((value) => value * side);
    const samples = path.map((x, index) => ({ t: index * 16, x }));
    assert.equal(Math.sign(releaseVelocity(samples)), -side);
    assert.equal(decideTriage(42 * side, releaseVelocity(samples), 120), "return");
  }
});

test("a small wobble one way does not cancel a flick the other way", () => {
  const reach = reachOf([0, 10, -20]);
  assert.equal(hasRetreated(reach, -20), false);
  assert.equal(decideTriage(-20, -506, 120, hasRetreated(reach, -20)), "later");
});

test("a card caught and let go without being moved carries on as it was", () => {
  // Caught on its way home while still past the threshold: position alone would commit it.
  assert.equal(heldOutcome("home", false, decideTriage(149, 0, 120)), "return");
  // Caught on its way out before the threshold: it was thrown, and it still is.
  assert.equal(heldOutcome("done", false, decideTriage(60, 0, 120)), "done");
  assert.equal(heldOutcome("later", false, decideTriage(-60, 0, 120)), "later");
});

test("once a caught card is moved, the drag decides", () => {
  assert.equal(heldOutcome("home", true, decideTriage(149, 0, 120)), "done");
  assert.equal(heldOutcome("done", true, decideTriage(60, 0, 120)), "return");
  assert.equal(heldOutcome(null, false, decideTriage(149, 0, 120)), "done");
});

test("helping a caught card along is not a new decision", () => {
  // Caught at 171 on its way home and moved 8, 20 or 150 further home: still the catch.
  for (const x of [163, 151, 21, 0]) assert.equal(hasLeftCatch("home", 171, x, 6), false);
  assert.equal(hasLeftCatch("home", -171, -151, 6), false);
  // Guided exactly onto rest, it is caught at 0: taking it out either way is a new decision.
  assert.equal(hasLeftCatch("home", 0, 3, 6), false);
  assert.equal(hasLeftCatch("home", 0, 300, 6), true);
  assert.equal(hasLeftCatch("home", 0, -300, 6), true);
  // Caught at 78 on its way out to done and pushed further out: still thrown.
  assert.equal(hasLeftCatch("done", 78, 88, 6), false);
  assert.equal(hasLeftCatch("later", -78, -88, 6), false);
});

test("a caught card taken against its heading is a new drag", () => {
  assert.equal(hasLeftCatch("home", 171, 177, 6), true);
  assert.equal(hasLeftCatch("home", 171, 174, 6), false);
  assert.equal(hasLeftCatch("home", 171, -7, 6), true);
  assert.equal(hasLeftCatch("home", -171, -177, 6), true);
  assert.equal(hasLeftCatch("done", 300, 292, 6), true);
  assert.equal(hasLeftCatch("done", 300, 298, 6), false);
  assert.equal(hasLeftCatch("later", -300, -292, 6), true);
});

test("past a boundary, the more it is pulled the less it moves", () => {
  const steps = [100, 200, 300, 400, 500].map((pull) => rubberBand(pull, 240));
  for (let index = 1; index < steps.length; index += 1) {
    assert.ok(steps[index] > steps[index - 1]);
    // Each further hundred pixels of pull buys less travel than the one before.
    if (index > 1) assert.ok(steps[index] - steps[index - 1] < steps[index - 1] - steps[index - 2]);
  }
  assert.ok(rubberBand(100000, 240) < 240);
  assert.equal(rubberBand(0, 240), 0);
});

test("resistance can be undone exactly, so a resisting card is caught where it is", () => {
  for (const pull of [0, 12, 100, 350, 800]) {
    assert.ok(Math.abs(rubberBandInverse(rubberBand(pull, 240), 240) - pull) < 1e-6);
  }
});

test("the last card resists from where it was picked up and never passes the limit", () => {
  // From rest it is the plain rubber band.
  assert.equal(resistLeft(-200, 0, 240), -rubberBand(200, 240));
  assert.equal(resistLeft(80, 0, 240), 80);
  // Caught on its way back: home is one to one, with no jump at the catch.
  assert.equal(resistLeft(-209, -209, 240), -209);
  assert.equal(resistLeft(-109, -209, 240), -109);
  assert.equal(resistLeft(91, -209, 240), 91);
  // Further out it resists inside the room that is left.
  const out = resistLeft(-1209, -209, 240);
  assert.ok(out < -209 && out > -240);
  // Already past the limit: it goes no further.
  assert.equal(resistLeft(-500, -300, 240), -300);
  assert.equal(resistLeft(-200, -300, 240), -200);
});

test("a caught card brought home briskly and let go just past rest returns", () => {
  // Carried from +60 to -12 in one move at speed: it is the return, not a throw to later.
  let reach = reachThroughRest(-12);
  assert.equal(hasRetreated(reach, -12), true);
  assert.equal(decideTriage(-12, -1415, 120, hasRetreated(reach, -12)), "return");
  // A few more pixels the same way is still the return.
  reach = trackReach(reach, -20);
  assert.equal(hasRetreated(reach, -20), true);
  // Clearly carried across, it is a decision again.
  reach = trackReach(reach, -60);
  assert.equal(hasRetreated(reach, -60), false);
  assert.equal(decideTriage(-60, -1415, 120, hasRetreated(reach, -60)), "later");
});

test("a slow release leaves on a softer spring and a flick on the full one", () => {
  assert.equal(throwSoftness(0), 0.5);
  assert.equal(throwSoftness(600), 0.75);
  assert.equal(throwSoftness(-600), 0.75);
  assert.equal(throwSoftness(1200), 1);
  assert.equal(throwSoftness(4000), 1);
});
