"use strict";

(() => {
const DEFAULT_CLEAR_HOLD_MS = 1_500;
const STATE_IDLE = "idle";
const STATE_HOLDING = "holding";
const STATE_CLEARED = "cleared";

function createFistTap({ clearHoldMs = DEFAULT_CLEAR_HOLD_MS } = {}) {
  let state = STATE_IDLE;
  let startedAt = null;

  function update(isFist, timestampMs) {
    if (typeof isFist !== "boolean") {
      throw new TypeError("isFist must be a boolean");
    }

    if (!Number.isFinite(timestampMs)) {
      throw new TypeError("timestampMs must be a finite number");
    }

    if (isFist) {
      if (state === STATE_IDLE) {
        state = STATE_HOLDING;
        startedAt = timestampMs;
        return null;
      }

      if (state === STATE_HOLDING && timestampMs - startedAt >= clearHoldMs) {
        state = STATE_CLEARED;
        return { type: "clear" };
      }

      return null;
    }

    if (state === STATE_HOLDING) {
      reset();
      return { type: "zero" };
    }

    if (state === STATE_CLEARED) {
      reset();
    }

    return null;
  }

  function reset() {
    state = STATE_IDLE;
    startedAt = null;
  }

  return { update, reset };
}

module.exports = { createFistTap };
})();
