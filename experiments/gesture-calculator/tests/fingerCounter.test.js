"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { countFingers, isFingerExtended } = require("../src/gestures/fingerCounter.js");
const { createHand } = require("./helpers/landmarks.js");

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

test("counts each individual raised finger from shared landmark poses", () => {
  const fingers = ["index", "middle", "ring", "pinky"];

  assert.equal(countFingers(createHand({ thumbExtended: true }), "Right"), 1, "thumb");

  for (const finger of fingers) {
    const landmarks = createHand({ extendedFingers: [finger] });
    assert.equal(countFingers(landmarks, "Right"), 1, finger);
    assert.equal(isFingerExtended(landmarks, finger), true, `${finger} helper`);

    for (const otherFinger of fingers.filter((candidate) => candidate !== finger)) {
      assert.equal(isFingerExtended(landmarks, otherFinger), false, `${otherFinger} stays folded`);
    }
  }
});

test("rejects unknown finger names", () => {
  assert.throws(
    () => isFingerExtended(createHand(), "thumb"),
    /fingerName must be/,
  );
});
