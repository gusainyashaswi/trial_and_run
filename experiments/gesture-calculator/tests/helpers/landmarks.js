"use strict";

const FINGER_INDICES = {
  index: [6, 8],
  middle: [10, 12],
  ring: [14, 16],
  pinky: [18, 20],
};

function createHand({ extendedFingers = [], thumbExtended = false } = {}) {
  const landmarks = Array.from({ length: 21 }, () => ({ x: 0.50, y: 0.65, z: 0 }));
  landmarks[0] = point(0.50, 0.90);
  landmarks[5] = point(0.55, 0.66);
  landmarks[9] = point(0.50, 0.65);
  landmarks[13] = point(0.45, 0.66);
  landmarks[17] = point(0.40, 0.70);

  setThumb(landmarks, thumbExtended);
  Object.entries(FINGER_INDICES).forEach(([finger, [pipIndex, tipIndex]]) => {
    setFinger(landmarks, finger, pipIndex, tipIndex, extendedFingers.includes(finger));
  });

  return landmarks;
}

function createPose(name) {
  switch (name) {
    case "fist":
      return createHand();
    case "openPalm":
      return createHand({
        thumbExtended: true,
        extendedFingers: ["index", "middle", "ring", "pinky"],
      });
    case "singleIndex":
      return createHand({ extendedFingers: ["index"] });
    case "thumbsUp": {
      const landmarks = createHand({ thumbExtended: true });
      landmarks[4] = point(0.55, 0.20);
      return landmarks;
    }
    case "thumbsDown": {
      const landmarks = createHand({ thumbExtended: true });
      landmarks[3] = point(0.55, 0.80);
      landmarks[4] = point(0.55, 0.98);
      return landmarks;
    }
    case "okSign": {
      const landmarks = createHand({ extendedFingers: ["middle", "ring", "pinky"] });
      landmarks[3] = point(0.52, 0.36);
      landmarks[4] = point(0.50, 0.30);
      landmarks[8] = point(0.53, 0.32);
      return landmarks;
    }
    default:
      throw new TypeError(`Unknown landmark pose: ${name}`);
  }
}

function setPoint(landmarks, index, x, y, z = 0) {
  landmarks[index] = point(x, y, z);
  return landmarks;
}

function setThumb(landmarks, extended) {
  landmarks[3] = extended ? point(0.30, 0.62) : point(0.52, 0.67);
  landmarks[4] = extended ? point(0.22, 0.58) : point(0.53, 0.66);
}

function setFinger(landmarks, finger, pipIndex, tipIndex, extended) {
  const folded = {
    index: [point(0.56, 0.55), point(0.54, 0.60)],
    middle: [point(0.50, 0.52), point(0.50, 0.60)],
    ring: [point(0.45, 0.55), point(0.45, 0.61)],
    pinky: [point(0.40, 0.62), point(0.40, 0.66)],
  };
  const raised = {
    index: [point(0.56, 0.52), point(0.58, 0.20)],
    middle: [point(0.50, 0.47), point(0.50, 0.13)],
    ring: [point(0.44, 0.50), point(0.42, 0.18)],
    pinky: [point(0.38, 0.57), point(0.34, 0.30)],
  };
  const [pip, tip] = (extended ? raised : folded)[finger];
  landmarks[pipIndex] = pip;
  landmarks[tipIndex] = tip;
}

function point(x, y, z = 0) {
  return { x, y, z };
}

module.exports = { createHand, createPose, setPoint };
