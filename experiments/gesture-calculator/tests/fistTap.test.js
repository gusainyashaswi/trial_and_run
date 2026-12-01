"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createFistTap } = require("../src/gestures/fistTap.js");

test("a short fist tap returns zero on release", () => {
  const fistTap = createFistTap();

  assert.equal(fistTap.update(true, 0), null);
  assert.equal(fistTap.update(true, 1_000), null);
  assert.deepEqual(fistTap.update(false, 1_200), { type: "zero" });
});

test("a long fist hold returns clear once and no zero on release", () => {
  const fistTap = createFistTap();

  fistTap.update(true, 0);
  assert.deepEqual(fistTap.update(true, 1_500), { type: "clear" });
  assert.equal(fistTap.update(false, 1_600), null);
});

test("a clear is not repeated while the fist remains held", () => {
  const fistTap = createFistTap();

  fistTap.update(true, 0);
  assert.deepEqual(fistTap.update(true, 1_500), { type: "clear" });
  assert.equal(fistTap.update(true, 3_000), null);
});

test("reset returns the fist tap to idle", () => {
  const fistTap = createFistTap();

  fistTap.update(true, 0);
  fistTap.reset();
  assert.equal(fistTap.update(false, 1_000), null);
  fistTap.update(true, 1_100);
  assert.deepEqual(fistTap.update(false, 1_200), { type: "zero" });
});
