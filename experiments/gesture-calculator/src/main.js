import { createCalculatorView } from "./ui/calculatorView.js";
import { bindKeyboard } from "./ui/keyboard.js";
import { startCamera, stopCamera, subscribeToCameraState } from "./camera/camera.js";
import { createCameraView } from "./ui/cameraView.js";
import { getLatestHands, startTracking, stopTracking } from "./tracking/handTracker.js";
import { createTrackingView } from "./ui/trackingView.js";
import { createGestureStatusView } from "./ui/gestureStatusView.js";
import { createInputStabilityView } from "./ui/inputStabilityView.js";

const engine = window.gestureCalculatorEngine;
const { countFingers } = window.gestureFingerCounter ?? {};
const { combineCounts } = window.gestureCountCombiner ?? {};
const { createStabilizer } = window.gestureStabilizer ?? {};
const STABLE_MS = 800;
const COOLDOWN_MS = 600;

if (!engine || !countFingers || !combineCounts || !createStabilizer) {
  throw new Error("Required calculator modules failed to load");
}

const view = createCalculatorView();
const cameraView = createCameraView();
const trackingView = createTrackingView();
const gestureStatusView = createGestureStatusView();
const inputStabilityView = createInputStabilityView();
const stabilizer = createStabilizer();
const render = () => view.render(engine.getState());
let trackingAttempt = 0;
let gestureStatusFrame = null;
const inputState = {
  state: "idle",
  pendingCount: null,
  pendingStartedAt: null,
  acceptedCount: null,
  acceptedAt: null,
  lastAccepted: null,
};

subscribeToCameraState((state) => {
  cameraView.render(state);

  if (state !== "active") {
    trackingAttempt += 1;
    stopGestureStatusLoop();
    stopTracking();
    trackingView.setIdle();
    return;
  }

  const attempt = ++trackingAttempt;
  startGestureStatusLoop();
  trackingView.setLoading();
  startTracking(cameraView.videoEl, cameraView.canvasEl)
    .then(() => {
      if (attempt === trackingAttempt) trackingView.setReady();
    })
    .catch(() => {
      if (attempt === trackingAttempt) trackingView.setFailure();
    });
});
cameraView.bindControls({
  start: () => startCamera(cameraView.videoEl),
  stop: stopCamera,
});
window.addEventListener("pagehide", stopCamera);

document.querySelector(".operation-row").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.operation) {
    engine.setOperation(button.dataset.operation);
  } else if (button.dataset.action === "equals") {
    engine.equals();
  } else if (button.dataset.action === "clear") {
    engine.clear();
  }

  render();
});

bindKeyboard(engine, render);
render();

function startGestureStatusLoop() {
  stopGestureStatusLoop();

  const renderGestureStatus = () => {
    const latestHands = getLatestHands();
    const handednesses = latestHands.handedness ?? latestHands.handednesses ?? [];
    const hands = latestHands.landmarks
      .map((landmarks, index) => ({
        landmarks,
        handedness: handednesses[index]?.[0]?.categoryName,
      }))
      .filter(({ handedness }) => handedness === "Left" || handedness === "Right")
      .map(({ landmarks, handedness }) => ({
        handedness,
        count: countFingers(landmarks, handedness),
      }));

    const combinedCounts = combineCounts(hands);
    gestureStatusView.render(combinedCounts);
    updateGestureInput(combinedCounts, performance.now());
    gestureStatusFrame = requestAnimationFrame(renderGestureStatus);
  };

  renderGestureStatus();
}

function stopGestureStatusLoop() {
  if (gestureStatusFrame !== null) {
    cancelAnimationFrame(gestureStatusFrame);
    gestureStatusFrame = null;
  }

  gestureStatusView.render(combineCounts([]));
  resetGestureInput();
}

function updateGestureInput(combinedCounts, timestampMs) {
  if (combinedCounts.perHand.length === 0) {
    resetGestureInput();
    return;
  }

  const { total } = combinedCounts;
  const result = stabilizer.update(total, timestampMs);

  if (inputState.state === "idle") {
    setPendingState(total, timestampMs);
  } else if (inputState.state === "pending") {
    if (total !== inputState.pendingCount) {
      setPendingState(total, timestampMs);
    } else if (result?.type === "accept") {
      inputState.state = "accepted";
      inputState.acceptedCount = result.count;
      inputState.acceptedAt = timestampMs;

      if (result.count >= 0 && result.count <= 9) {
        engine.enterDigit(result.count);
        inputState.lastAccepted = result.count;
        render();
      }
    }
  } else if (inputState.state === "accepted") {
    inputState.state = "cooldown";
  } else if (inputState.state === "cooldown") {
    const cooldownElapsed = timestampMs - inputState.acceptedAt >= COOLDOWN_MS;
    const hasNewCount = total !== inputState.acceptedCount || total === 0;
    if (cooldownElapsed && hasNewCount) {
      setPendingState(total, timestampMs);
    }
  }

  renderInputStability(timestampMs);
}

function setPendingState(count, timestampMs) {
  inputState.state = "pending";
  inputState.pendingCount = count;
  inputState.pendingStartedAt = timestampMs;
}

function resetGestureInput() {
  stabilizer.reset();
  inputState.state = "idle";
  inputState.pendingCount = null;
  inputState.pendingStartedAt = null;
  inputState.acceptedCount = null;
  inputState.acceptedAt = null;
  renderInputStability();
}

function renderInputStability(timestampMs = 0) {
  const progressFraction = inputState.state === "pending"
    ? (timestampMs - inputState.pendingStartedAt) / STABLE_MS
    : 0;

  inputStabilityView.render({
    state: inputState.state,
    progressFraction,
    lastAccepted: inputState.lastAccepted,
  });
}
