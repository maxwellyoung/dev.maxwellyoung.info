import assert from "node:assert/strict";
import { test } from "node:test";
import { slowSpring, spring } from "./motion";

const dampingRatio = (s: { stiffness: number; damping: number; mass: number }) => s.damping / (2 * Math.sqrt(s.stiffness * s.mass));
const naturalPeriod = (s: { stiffness: number; mass: number }) => (2 * Math.PI) / Math.sqrt(s.stiffness / s.mass);

test("a slowed spring keeps its shape and takes proportionally longer", () => {
  for (const config of [spring.snappy, spring.default, spring.gentle]) {
    const slowed = slowSpring(config, 4);
    assert.ok(Math.abs(dampingRatio(slowed) - dampingRatio(config)) < 1e-9);
    assert.ok(Math.abs(naturalPeriod(slowed) - 4 * naturalPeriod(config)) < 1e-9);
  }
});

test("a factor of one leaves a spring as it was", () => {
  assert.deepEqual(slowSpring(spring.default, 1), spring.default);
});
