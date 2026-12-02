"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { combineCounts } = require("../src/gestures/combineCounts.js");

test("returns an empty result when no hands are present", () => {
  assert.deepEqual(combineCounts([]), { total: 0, perHand: [] });
});

test("returns one hand unchanged", () => {
  assert.deepEqual(combineCounts([{ handedness: "Left", count: 3 }]), {
    total: 3,
    perHand: [{ handedness: "Left", count: 3 }],
  });
});

test("combines two hand counts in their original order", () => {
  assert.deepEqual(combineCounts([
    { handedness: "Left", count: 3 },
    { handedness: "Right", count: 2 },
  ]), {
    total: 5,
    perHand: [
      { handedness: "Left", count: 3 },
      { handedness: "Right", count: 2 },
    ],
  });
});

test("allows a total of ten", () => {
  assert.deepEqual(combineCounts([
    { handedness: "Left", count: 5 },
    { handedness: "Right", count: 5 },
  ]), {
    total: 10,
    perHand: [
      { handedness: "Left", count: 5 },
      { handedness: "Right", count: 5 },
    ],
  });
});

test("rejects more than two hands", () => {
  assert.throws(
    () => combineCounts([{ handedness: "Left", count: 1 }, { handedness: "Right", count: 2 }, { handedness: "Left", count: 3 }]),
    /cannot contain more than 2 entries/,
  );
});

test("documents count normalization for negative and fractional values", () => {
  assert.deepEqual(combineCounts([{ handedness: "Left", count: -2 }]), {
    total: 0,
    perHand: [{ handedness: "Left", count: -2 }],
  });
  assert.deepEqual(combineCounts([{ handedness: "Left", count: 1.5 }]), {
    total: 1.5,
    perHand: [{ handedness: "Left", count: 1.5 }],
  });
});
