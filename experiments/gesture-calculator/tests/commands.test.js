"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { detectCommand, detectOperator, createCommandHold } = require("../src/gestures/commands.js");
const { createHand, createPose, setPoint } = require("./helpers/landmarks.js");

test("recognizes a fist as clear", () => {
  assert.equal(detectCommand(createFist(), "Right"), "clear");
});

test("recognizes an OK sign as zero", () => {
  assert.equal(detectCommand(createOkSign(), "Right"), "zero");
});

test("recognizes a thumbs-up as equals", () => {
  assert.equal(detectCommand(createThumbsUp(), "Right"), "equals");
});

test("recognizes a thumbs-down as backspace", () => {
  assert.equal(detectCommand(createThumbsDown(), "Right"), "backspace");
});

test("does not treat an open palm as a command", () => {
  assert.equal(detectCommand(createOpenPalm(), "Right"), null);
});

test("does not treat a single raised index finger as a command", () => {
  assert.equal(detectCommand(createSingleIndex(), "Right"), null);
});

test("runs a held command once", () => {
  const hold = createCommandHold();

  assert.equal(hold.update("clear", 0), null);
  assert.equal(hold.update("clear", 999), null);
  assert.deepEqual(hold.update("clear", 1_000), { type: "run", command: "clear" });
  assert.equal(hold.update("clear", 2_000), null);
});

test("a null frame resets the command hold", () => {
  const hold = createCommandHold();

  hold.update("equals", 0);
  assert.equal(hold.update(null, 500), null);
  assert.equal(hold.update("equals", 600), null);
  assert.deepEqual(hold.update("equals", 1_600), { type: "run", command: "equals" });
});

test("recognizes a thumbs-down with folded fingers as backspace", () => {
  assert.equal(detectCommand(createPose("thumbsDown"), "Right"), "backspace");
});

test("does not treat a thumb below the wrist as equals", () => {
  assert.notEqual(detectCommand(createPose("thumbsDown"), "Right"), "equals");
});

test("rejects an OK sign just outside the pinch ratio", () => {
  const landmarks = createPose("okSign");
  setPoint(landmarks, 8, 0.57, 0.30);

  assert.equal(detectCommand(landmarks, "Right"), null);
});

test("runs a command at exactly holdMs", () => {
  const hold = createCommandHold();

  hold.update("equals", 0);
  assert.deepEqual(hold.update("equals", 1_000), { type: "run", command: "equals" });
});

test("recognizes the rock sign as plus", () => {
  assert.equal(detectOperator(createHand({ extendedFingers: ["index", "pinky"] }), "Right"), "+");
});

test("recognizes the call-me sign as minus", () => {
  assert.equal(detectOperator(createHand({ thumbExtended: true, extendedFingers: ["pinky"] }), "Right"), "-");
});

test("recognizes the L shape as multiply", () => {
  assert.equal(detectOperator(createHand({ thumbExtended: true, extendedFingers: ["index"] }), "Right"), "×");
});

test("does not treat a single index finger or open palm as an operator", () => {
  assert.equal(detectOperator(createHand({ extendedFingers: ["index"] }), "Right"), null);
  assert.equal(detectOperator(createHand({
    thumbExtended: true,
    extendedFingers: ["index", "middle", "ring", "pinky"],
  }), "Right"), null);
});

test("does not treat a thumbs-up as an operator", () => {
  assert.equal(detectOperator(createPose("thumbsUp"), "Right"), null);
});

test("runs a held operator once and restarts when the pose changes", () => {
  const hold = createCommandHold({ holdMs: 800 });

  assert.equal(hold.update("+", 0), null);
  assert.equal(hold.update("+", 400), null);
  assert.equal(hold.update("-", 500), null);
  assert.equal(hold.update("-", 1_299), null);
  assert.deepEqual(hold.update("-", 1_300), { type: "run", command: "-" });
  assert.equal(hold.update("-", 1_500), null);
});

function createFist() {
  const landmarks = createBaseHand();
  setThumb(landmarks, { x: 0.52, y: 0.67 }, { x: 0.53, y: 0.66 });
  setFoldedFingers(landmarks);
  return landmarks;
}

function createThumbsUp() {
  const landmarks = createBaseHand();
  setThumb(landmarks, { x: 0.55, y: 0.50 }, { x: 0.55, y: 0.20 });
  setFoldedFingers(landmarks);
  return landmarks;
}

function createThumbsDown() {
  const landmarks = createBaseHand();
  setThumb(landmarks, { x: 0.55, y: 0.80 }, { x: 0.55, y: 0.98 });
  setFoldedFingers(landmarks);
  return landmarks;
}

function createOpenPalm() {
  const landmarks = createBaseHand();
  setThumb(landmarks, { x: 0.30, y: 0.62 }, { x: 0.22, y: 0.58 });
  setExtendedFinger(landmarks, 6, 8, { x: 0.56, y: 0.52 }, { x: 0.58, y: 0.20 });
  setExtendedFinger(landmarks, 10, 12, { x: 0.50, y: 0.47 }, { x: 0.50, y: 0.13 });
  setExtendedFinger(landmarks, 14, 16, { x: 0.44, y: 0.50 }, { x: 0.42, y: 0.18 });
  setExtendedFinger(landmarks, 18, 20, { x: 0.38, y: 0.57 }, { x: 0.34, y: 0.30 });
  return landmarks;
}

function createOkSign() {
  const landmarks = createBaseHand();
  setThumb(landmarks, { x: 0.52, y: 0.36 }, { x: 0.50, y: 0.30 });
  setExtendedFinger(landmarks, 10, 12, { x: 0.50, y: 0.47 }, { x: 0.50, y: 0.13 });
  setExtendedFinger(landmarks, 14, 16, { x: 0.44, y: 0.50 }, { x: 0.42, y: 0.18 });
  setExtendedFinger(landmarks, 18, 20, { x: 0.38, y: 0.57 }, { x: 0.34, y: 0.30 });
  landmarks[8] = { x: 0.53, y: 0.32, z: 0.00 };
  return landmarks;
}

function createSingleIndex() {
  const landmarks = createBaseHand();
  setThumb(landmarks, { x: 0.52, y: 0.67 }, { x: 0.53, y: 0.66 });
  setFoldedFingers(landmarks);
  setExtendedFinger(landmarks, 6, 8, { x: 0.56, y: 0.52 }, { x: 0.58, y: 0.20 });
  return landmarks;
}

function createBaseHand() {
  const landmarks = Array.from({ length: 21 }, () => ({ x: 0.50, y: 0.65, z: 0.00 }));
  landmarks[0] = { x: 0.50, y: 0.90, z: 0.00 };
  landmarks[5] = { x: 0.55, y: 0.66, z: 0.00 };
  return landmarks;
}

function setThumb(landmarks, ip, tip) {
  landmarks[3] = { ...ip, z: 0.00 };
  landmarks[4] = { ...tip, z: 0.00 };
}

function setFoldedFingers(landmarks) {
  setExtendedFinger(landmarks, 6, 8, { x: 0.56, y: 0.55 }, { x: 0.54, y: 0.60 });
  setExtendedFinger(landmarks, 10, 12, { x: 0.50, y: 0.52 }, { x: 0.50, y: 0.60 });
  setExtendedFinger(landmarks, 14, 16, { x: 0.45, y: 0.55 }, { x: 0.45, y: 0.61 });
  setExtendedFinger(landmarks, 18, 20, { x: 0.40, y: 0.62 }, { x: 0.40, y: 0.66 });
}

function setExtendedFinger(landmarks, pipIndex, tipIndex, pip, tip) {
  landmarks[pipIndex] = { ...pip, z: 0.00 };
  landmarks[tipIndex] = { ...tip, z: 0.00 };
}
