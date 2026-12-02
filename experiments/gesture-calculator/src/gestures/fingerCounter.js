"use strict";

const WRIST_INDEX = 0;
const THUMB_IP_INDEX = 3;
const THUMB_TIP_INDEX = 4;
const INDEX_MCP_INDEX = 5;
const INDEX_PIP_INDEX = 6;
const INDEX_TIP_INDEX = 8;
const MIDDLE_PIP_INDEX = 10;
const MIDDLE_TIP_INDEX = 12;
const RING_PIP_INDEX = 14;
const RING_TIP_INDEX = 16;
const PINKY_PIP_INDEX = 18;
const PINKY_TIP_INDEX = 20;

const REQUIRED_LANDMARK_COUNT = 21;
const FINGER_EXTENSION_RATIO = 1.1;
const THUMB_EXTENSION_RATIO = 1.1;

const FINGER_TIP_AND_PIP_INDICES = [
  [INDEX_TIP_INDEX, INDEX_PIP_INDEX],
  [MIDDLE_TIP_INDEX, MIDDLE_PIP_INDEX],
  [RING_TIP_INDEX, RING_PIP_INDEX],
  [PINKY_TIP_INDEX, PINKY_PIP_INDEX],
];

const FINGER_NAME_TO_INDICES = {
  index: [INDEX_TIP_INDEX, INDEX_PIP_INDEX],
  middle: [MIDDLE_TIP_INDEX, MIDDLE_PIP_INDEX],
  ring: [RING_TIP_INDEX, RING_PIP_INDEX],
  pinky: [PINKY_TIP_INDEX, PINKY_PIP_INDEX],
};

function countFingers(landmarks, handedness) {
  validateInputs(landmarks, handedness);

  const wrist = landmarks[WRIST_INDEX];
  const raisedFingers = FINGER_TIP_AND_PIP_INDICES.reduce((count, [tipIndex, pipIndex]) => {
    return count + Number(isFingerPairExtended(landmarks, wrist, tipIndex, pipIndex));
  }, 0);

  return raisedFingers + Number(isThumbRaised(landmarks, handedness));
}

function isFingerExtended(landmarks, fingerName) {
  validateLandmarks(landmarks);
  const fingerIndices = FINGER_NAME_TO_INDICES[fingerName];

  if (!fingerIndices) {
    throw new TypeError('fingerName must be "index", "middle", "ring", or "pinky"');
  }

  return isFingerPairExtended(landmarks, landmarks[WRIST_INDEX], ...fingerIndices);
}

function isFingerPairExtended(landmarks, wrist, tipIndex, pipIndex) {
  const tipDistance = distanceFrom(wrist, landmarks[tipIndex]);
  const pipDistance = distanceFrom(wrist, landmarks[pipIndex]);
  return tipDistance >= FINGER_EXTENSION_RATIO * pipDistance;
}

function isThumbRaised(landmarks, handedness) {
  const indexMcp = landmarks[INDEX_MCP_INDEX];
  const tipDistance = distance2DFrom(indexMcp, landmarks[THUMB_TIP_INDEX]);
  const ipDistance = distance2DFrom(indexMcp, landmarks[THUMB_IP_INDEX]);

  return tipDistance >= THUMB_EXTENSION_RATIO * ipDistance;
}

function distanceFrom(first, second) {
  return Math.hypot(second.x - first.x, second.y - first.y, second.z - first.z);
}

function distance2DFrom(first, second) {
  return Math.hypot(second.x - first.x, second.y - first.y);
}

function validateInputs(landmarks, handedness) {
  validateLandmarks(landmarks);

  if (handedness !== "Left" && handedness !== "Right") {
    throw new TypeError('handedness must be "Left" or "Right"');
  }
}

function validateLandmarks(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length !== REQUIRED_LANDMARK_COUNT) {
    throw new TypeError(`landmarks must contain exactly ${REQUIRED_LANDMARK_COUNT} entries`);
  }
}

module.exports = { countFingers, isFingerExtended };
