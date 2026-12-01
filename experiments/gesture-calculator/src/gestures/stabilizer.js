"use strict";

const DEFAULT_STABLE_MS = 800;
const DEFAULT_COOLDOWN_MS = 600;

const STATE_IDLE = "idle";
const STATE_PENDING = "pending";
const STATE_ACCEPTED = "accepted";
const STATE_COOLDOWN = "cooldown";

function createStabilizer({ stableMs = DEFAULT_STABLE_MS, cooldownMs = DEFAULT_COOLDOWN_MS } = {}) {
  let state = STATE_IDLE;
  let pendingCount = null;
  let pendingStartedAt = null;
  let acceptedCount = null;
  let acceptedAt = null;

  function update(count, timestampMs) {
    validateUpdate(count, timestampMs);

    if (state === STATE_IDLE) {
      beginPending(count, timestampMs);
      return null;
    }

    if (state === STATE_PENDING) {
      if (count !== pendingCount) {
        beginPending(count, timestampMs);
        return null;
      }

      if (timestampMs - pendingStartedAt >= stableMs) {
        state = STATE_ACCEPTED;
        acceptedCount = count;
        acceptedAt = timestampMs;
        return { type: "accept", count };
      }

      return null;
    }

    if (state === STATE_ACCEPTED) {
      state = STATE_COOLDOWN;
      return null;
    }

    if (state === STATE_COOLDOWN) {
      const cooldownElapsed = timestampMs - acceptedAt >= cooldownMs;
      const hasNewCount = count !== acceptedCount || count === 0;

      if (cooldownElapsed && hasNewCount) {
        state = STATE_IDLE;
        return update(count, timestampMs);
      }

      return null;
    }

    throw new Error(`Unknown stabilizer state: ${state}`);
  }

  function reset() {
    state = STATE_IDLE;
    pendingCount = null;
    pendingStartedAt = null;
    acceptedCount = null;
    acceptedAt = null;
  }

  function beginPending(count, timestampMs) {
    state = STATE_PENDING;
    pendingCount = count;
    pendingStartedAt = timestampMs;
  }

  return { update, reset };
}

function validateUpdate(count, timestampMs) {
  if (!Number.isInteger(count) || count < 0) {
    throw new TypeError("count must be a non-negative integer");
  }

  if (!Number.isFinite(timestampMs)) {
    throw new TypeError("timestampMs must be a finite number");
  }
}

module.exports = { createStabilizer };
