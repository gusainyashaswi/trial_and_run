"use strict";

const MAX_HANDS = 2;
const MIN_TOTAL = 0;
const MAX_TOTAL = 10;

function combineCounts(hands) {
  if (!Array.isArray(hands)) {
    throw new TypeError("hands must be an array");
  }

  if (hands.length > MAX_HANDS) {
    throw new TypeError(`hands cannot contain more than ${MAX_HANDS} entries`);
  }

  const perHand = hands.map(({ handedness, count }) => ({ handedness, count }));
  const sum = perHand.reduce((total, hand) => total + hand.count, 0);

  return {
    total: Math.min(MAX_TOTAL, Math.max(MIN_TOTAL, sum)),
    perHand,
  };
}

module.exports = { combineCounts };
