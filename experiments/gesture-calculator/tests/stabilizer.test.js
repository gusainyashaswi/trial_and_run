"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createStabilizer } = require("../src/gestures/stabilizer.js");

test("accepts a steady count once it has held for stableMs", () => {
  const stabilizer = createStabilizer();

  assert.equal(stabilizer.update(3, 0), null);
  assert.equal(stabilizer.update(3, 799), null);
  assert.deepEqual(stabilizer.update(3, 800), { type: "accept", count: 3 });
});

test("never accepts a flickering count", () => {
  const stabilizer = createStabilizer();

  assert.equal(stabilizer.update(2, 0), null);
  assert.equal(stabilizer.update(3, 300), null);
  assert.equal(stabilizer.update(2, 600), null);
  assert.equal(stabilizer.update(3, 900), null);
  assert.equal(stabilizer.update(2, 1_199), null);
});

test("does not repeat an accepted pose while it is held", () => {
  const stabilizer = createStabilizer();

  stabilizer.update(4, 0);
  assert.deepEqual(stabilizer.update(4, 800), { type: "accept", count: 4 });
  assert.equal(stabilizer.update(4, 801), null);
  assert.equal(stabilizer.update(4, 1_500), null);
  assert.equal(stabilizer.update(4, 3_000), null);
});

test("re-arms a changed pose after the cooldown", () => {
  const stabilizer = createStabilizer();

  stabilizer.update(2, 0);
  stabilizer.update(2, 800);
  stabilizer.update(2, 801);
  assert.equal(stabilizer.update(5, 1_400), null);
  assert.deepEqual(stabilizer.update(5, 2_200), { type: "accept", count: 5 });
});

test("returning to zero re-arms the input after the cooldown", () => {
  const stabilizer = createStabilizer();

  stabilizer.update(2, 0);
  stabilizer.update(2, 800);
  stabilizer.update(2, 801);
  assert.equal(stabilizer.update(0, 1_400), null);
  assert.equal(stabilizer.update(4, 1_401), null);
  assert.deepEqual(stabilizer.update(4, 2_201), { type: "accept", count: 4 });
});

test("reset returns the stabilizer to idle", () => {
  const stabilizer = createStabilizer();

  stabilizer.update(1, 0);
  stabilizer.reset();
  assert.equal(stabilizer.update(1, 100), null);
  assert.equal(stabilizer.update(1, 899), null);
  assert.deepEqual(stabilizer.update(1, 900), { type: "accept", count: 1 });
});

test("accepts when a count remains unchanged exactly at stableMs", () => {
  const stabilizer = createStabilizer();

  stabilizer.update(2, 0);
  assert.deepEqual(stabilizer.update(2, 800), { type: "accept", count: 2 });
});

test("reset cancels pending and cooldown state", () => {
  const stabilizer = createStabilizer();

  stabilizer.update(3, 0);
  stabilizer.reset();
  assert.equal(stabilizer.update(3, 800), null);

  stabilizer.update(3, 1_600);
  stabilizer.update(3, 1_601);
  stabilizer.reset();
  assert.equal(stabilizer.update(4, 2_000), null);
  assert.deepEqual(stabilizer.update(4, 2_800), { type: "accept", count: 4 });
});

test("rapid alternation never satisfies the stable duration", () => {
  const stabilizer = createStabilizer();

  for (let timestamp = 0; timestamp < 2_400; timestamp += 200) {
    assert.equal(stabilizer.update(timestamp % 400 === 0 ? 1 : 2, timestamp), null);
  }
});
