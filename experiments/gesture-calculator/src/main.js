import { createCalculatorView } from "./ui/calculatorView.js";
import { bindKeyboard } from "./ui/keyboard.js";
import { startCamera, stopCamera, subscribeToCameraState } from "./camera/camera.js";
import { createCameraView } from "./ui/cameraView.js";
import { getLatestHands, startTracking, stopTracking } from "./tracking/handTracker.js";
import { createTrackingView } from "./ui/trackingView.js";
import { createGestureStatusView } from "./ui/gestureStatusView.js";

const engine = window.gestureCalculatorEngine;
const { countFingers } = window.gestureFingerCounter ?? {};
const { combineCounts } = window.gestureCountCombiner ?? {};

if (!engine || !countFingers || !combineCounts) {
  throw new Error("Required calculator modules failed to load");
}

const view = createCalculatorView();
const cameraView = createCameraView();
const trackingView = createTrackingView();
const gestureStatusView = createGestureStatusView();
const render = () => view.render(engine.getState());
let trackingAttempt = 0;
let gestureStatusFrame = null;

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

    gestureStatusView.render(combineCounts(hands));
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
}
