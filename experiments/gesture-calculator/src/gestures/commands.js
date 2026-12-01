"use strict";

(() => {
const fingerCounter = typeof require === "function"
  ? require("./fingerCounter.js")
  : window.gestureFingerCounter;

const DEFAULT_HOLD_MS = 1_000;
const CLEAR_HOLD_MS = 1_000;
const THUMB_IP_INDEX = 3;
const THUMB_TIP_INDEX = 4;
const INDEX_MCP_INDEX = 5;
const INDEX_TIP_INDEX = 8;
const MIDDLE_MCP_INDEX = 9;
const WRIST_INDEX = 0;
const THUMB_EXTENSION_RATIO = 1.1;
const THUMB_UP_Y_OFFSET = 0;
const THUMBS_DOWN_MIN_DROP = 0.05;
const OK_PINCH_RATIO = 0.25;
const COMMAND_CLEAR = "clear";
const COMMAND_EQUALS = "equals";
const COMMAND_BACKSPACE = "backspace";
const COMMAND_ZERO = "zero";
const FINGER_NAMES = ["index", "middle", "ring", "pinky"];
const OK_FINGER_NAMES = ["middle", "ring", "pinky"];

function detectCommand(landmarks, handedness) {
  if (isOkSign(landmarks)) {
    return COMMAND_ZERO;
  }

  const allFourFingersFolded = FINGER_NAMES.every((fingerName) => !fingerCounter.isFingerExtended(landmarks, fingerName));
  const thumbExtended = isThumbExtended(landmarks);

  if (allFourFingersFolded && !thumbExtended) {
    return COMMAND_CLEAR;
  }

  const thumbTipIsBelowWrist = landmarks[THUMB_TIP_INDEX].y > landmarks[WRIST_INDEX].y + THUMBS_DOWN_MIN_DROP;
  if (allFourFingersFolded && thumbExtended && thumbTipIsBelowWrist) {
    return COMMAND_BACKSPACE;
  }

  const thumbTipIsAboveWrist = landmarks[THUMB_TIP_INDEX].y < landmarks[WRIST_INDEX].y - THUMB_UP_Y_OFFSET;
  if (allFourFingersFolded && thumbExtended && thumbTipIsAboveWrist) {
    return COMMAND_EQUALS;
  }

  return null;
}

function createCommandHold({ holdMs = DEFAULT_HOLD_MS } = {}) {
  let heldCommand = null;
  let startedAt = null;
  let hasRun = false;

  function update(command, timestampMs) {
    validateCommand(command, timestampMs);

    if (command === null) {
      reset();
      return null;
    }

    if (command !== heldCommand) {
      heldCommand = command;
      startedAt = timestampMs;
      hasRun = false;
      return null;
    }

    if (!hasRun && timestampMs - startedAt >= holdMs) {
      hasRun = true;
      return { type: "run", command };
    }

    return null;
  }

  function reset() {
    heldCommand = null;
    startedAt = null;
    hasRun = false;
  }

  return { update, reset };
}

function isThumbExtended(landmarks) {
  const indexMcp = landmarks[INDEX_MCP_INDEX];
  const tipDistance = distance2DFrom(indexMcp, landmarks[THUMB_TIP_INDEX]);
  const ipDistance = distance2DFrom(indexMcp, landmarks[THUMB_IP_INDEX]);
  return tipDistance >= THUMB_EXTENSION_RATIO * ipDistance;
}

function isOkSign(landmarks) {
  const pinchDistance = distance2DFrom(landmarks[THUMB_TIP_INDEX], landmarks[INDEX_TIP_INDEX]);
  const handSize = distance2DFrom(landmarks[WRIST_INDEX], landmarks[MIDDLE_MCP_INDEX]);
  const supportingFingersExtended = OK_FINGER_NAMES.every((fingerName) => fingerCounter.isFingerExtended(landmarks, fingerName));

  return pinchDistance < OK_PINCH_RATIO * handSize && supportingFingersExtended;
}

function distance2DFrom(first, second) {
  return Math.hypot(second.x - first.x, second.y - first.y);
}

function validateCommand(command, timestampMs) {
  if (command !== null && command !== COMMAND_CLEAR && command !== COMMAND_EQUALS && command !== COMMAND_BACKSPACE && command !== COMMAND_ZERO) {
    throw new TypeError('command must be "clear", "equals", "backspace", "zero", or null');
  }

  if (!Number.isFinite(timestampMs)) {
    throw new TypeError("timestampMs must be a finite number");
  }
}

module.exports = { detectCommand, createCommandHold, CLEAR_HOLD_MS };
})();
