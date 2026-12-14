import assert from "node:assert/strict";
import { test } from "node:test";
import { formatClock, formatClockFine, scrubMove, scrubStep, scrubTier, settleAtEnd } from "./scrub";

test("scrub rate falls as the pointer leaves the track", () => {
  assert.equal(scrubTier(0).rate, 1);
  assert.equal(scrubTier(-60).rate, 0.5);
  assert.equal(scrubTier(120).rate, 0.25);
  assert.equal(scrubTier(400).rate, 0.1);
});

test("the same travel moves the playhead less at a finer rate", () => {
  const full = scrubStep(5, 0, 100, 400, 20, 1);
  const fine = scrubStep(5, 0, 100, 400, 20, 0.1);
  assert.equal(full.position, 10);
  assert.ok(Math.abs(fine.position - 5.5) < 1e-9);
});

test("travel past an end is resisted and capped, and unwinds before moving", () => {
  const past = scrubStep(19.5, 0, 200, 400, 20, 1);
  assert.equal(past.position, 20);
  assert.ok(past.overshootPx > 0 && past.overshootPx <= 8);

  const back = scrubStep(past.position, past.overshootPx, -20, 400, 20, 1);
  assert.equal(back.position, 20);
  assert.ok(back.overshootPx < past.overshootPx);

  const clear = scrubStep(past.position, past.overshootPx, -200, 400, 20, 1);
  assert.equal(clear.overshootPx, 0);
  assert.ok(clear.position < 20);
});

test("clock formatting", () => {
  assert.equal(formatClock(7.36), "0:07");
  assert.equal(formatClock(7.36, true), "0:07.4");
  assert.equal(formatClock(5.1, true), "0:05.1");
  assert.equal(formatClock(0.1 + 0.2 + 4.8, true), "0:05.1");
  assert.equal(formatClock(75), "1:15");
  assert.equal(formatClockFine(8.047), "0:08.05");
  assert.equal(formatClockFine(8.999), "0:09.00");
});

test("a position the clock would show as the end is the end", () => {
  assert.equal(settleAtEnd(17.979, 18, false), 18);
  assert.equal(settleAtEnd(17.95, 18, false), 18);
  assert.equal(settleAtEnd(17.94, 18, false), 17.94);
  assert.equal(formatClock(17.94, true), "0:17.9");
  // In hundredths the clock can tell them apart, so only the last half hundredth settles.
  assert.equal(settleAtEnd(17.979, 18, true), 17.979);
  assert.equal(settleAtEnd(17.996, 18, true), 18);
});

test("a move across a rate boundary is charged each rate for its own part", () => {
  // 100px across a 400px track of 20s is 5s at full speed.
  assert.equal(scrubMove(5, 0, 100, 10, 30, 400, 20).position, 10);
  assert.equal(scrubMove(5, 0, 100, 70, 70, 400, 20).position, 7.5);
  // 20 to 60: half the way at full speed, half at half speed.
  assert.equal(scrubMove(5, 0, 100, 20, 60, 400, 20).position, 8.75);
  assert.equal(scrubMove(5, 0, 100, -20, -60, 400, 20).position, 8.75);
  // Through the track and out the other side, all inside the first tier.
  assert.equal(scrubMove(5, 0, 100, -20, 30, 400, 20).position, 10);
});

test("one move or many, the same path lands in the same place, overshoot included", () => {
  const path = (moves: number) => {
    // Pressed near the end, pushed 22px past it, then 120px back while pulling 160px away.
    let step = { position: 19.5, overshootPx: 0 };
    const legs = [
      { dx: 22, from: 24, to: 24 },
      { dx: -120, from: 24, to: 184 },
    ];
    for (const leg of legs) {
      for (let i = 0; i < moves; i += 1) {
        const from = leg.from + ((leg.to - leg.from) * i) / moves;
        const to = leg.from + ((leg.to - leg.from) * (i + 1)) / moves;
        step = scrubMove(step.position, step.overshootPx, leg.dx / moves, from, to, 400, 20);
      }
    }
    return step.position;
  };
  assert.ok(Math.abs(path(1) - path(4)) < 1e-9);
  assert.ok(Math.abs(path(4) - path(48)) < 1e-9);
});
