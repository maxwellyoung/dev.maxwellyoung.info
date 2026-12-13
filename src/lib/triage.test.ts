import assert from "node:assert/strict";
import { test } from "node:test";
import { decideTriage, projectLanding, releaseVelocity } from "./triage";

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
