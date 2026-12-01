"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { countFingers } = require("../src/gestures/fingerCounter.js");

function loadFixture(name) {
  const fixturePath = path.join(__dirname, "fixtures", name);
  return JSON.parse(fs.readFileSync(fixturePath, "utf8"));
}

test("counts fingers for the supplied pose fixtures", () => {
  const cases = [
    ["fist.json", 0],
    ["open-palm.json", 5],
    ["peace-sign.json", 2],
  ];

  for (const [name, expectedCount] of cases) {
    const { landmarks, handedness } = loadFixture(name);
    assert.equal(countFingers(landmarks, handedness), expectedCount, name);
  }
});

test("counts mirrored thumbs equally for Left and Right hands", () => {
  const rightHand = loadFixture("open-palm.json");
  const leftHand = {
    handedness: "Left",
    landmarks: rightHand.landmarks.map((landmark) => ({
      ...landmark,
      x: 1 - landmark.x,
    })),
  };

  assert.equal(countFingers(rightHand.landmarks, rightHand.handedness), 5);
  assert.equal(countFingers(leftHand.landmarks, leftHand.handedness), 5);
});
