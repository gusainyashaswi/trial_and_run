import { createCalculatorView } from "./ui/calculatorView.js";
import { bindKeyboard } from "./ui/keyboard.js";
import { getCameraState, startCamera, stopCamera, subscribeToCameraState } from "./camera/camera.js";
import { createCameraView } from "./ui/cameraView.js";
import { getLatestHands, startTracking, stopTracking } from "./tracking/handTracker.js";
import { createTrackingView } from "./ui/trackingView.js";
import { createGestureStatusView } from "./ui/gestureStatusView.js";
import { createInputStabilityView } from "./ui/inputStabilityView.js";
import { createCommandStatusView } from "./ui/commandStatusView.js";
import { createLiveAnnouncer } from "./ui/liveAnnouncer.js";
import { createDebugOverlay } from "./ui/debugOverlay.js";

const engine = window.gestureCalculatorEngine;
const { countFingers } = window.gestureFingerCounter ?? {};
const { combineCounts } = window.gestureCountCombiner ?? {};
const { createStabilizer } = window.gestureStabilizer ?? {};
const { detectCommand, detectOperator, createCommandHold, CLEAR_HOLD_MS } = window.gestureCommands ?? {};
const STABLE_MS = 800;
const COOLDOWN_MS = 600;
const ZERO_HOLD_MS = 800;
const OPERATOR_HOLD_MS = 800;
const DEBUG = false;

if (!engine || !countFingers || !combineCounts || !createStabilizer || !detectCommand || !detectOperator || !createCommandHold || !CLEAR_HOLD_MS) {
  throw new Error("Required calculator modules failed to load");
}

const view = createCalculatorView();
const cameraView = createCameraView();
const trackingView = createTrackingView();
const gestureStatusView = createGestureStatusView();
const inputStabilityView = createInputStabilityView();
const commandStatusView = createCommandStatusView();
const liveAnnouncer = createLiveAnnouncer();
const debugOverlay = DEBUG ? createDebugOverlay() : null;
const stabilizer = createStabilizer();
const commandHold = createCommandHold({ holdMs: CLEAR_HOLD_MS });
const zeroCommandHold = createCommandHold({ holdMs: ZERO_HOLD_MS });
const operatorHold = createCommandHold({ holdMs: OPERATOR_HOLD_MS });
let lastEngineError = null;
const render = () => {
  const state = engine.getState();
  view.render(state);

  if (state.error && state.error !== lastEngineError) {
    liveAnnouncer.announce(`Error: ${state.error}`);
  }

  lastEngineError = state.error;
};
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
    if (state === "denied" || state === "unavailable") {
      liveAnnouncer.announce(`Camera error: ${state === "denied" ? "access denied" : "camera unavailable"}`);
    }
    return;
  }

  startGestureStatusLoop();
  startHandTracking();
});
cameraView.bindControls({
  start: () => startCamera(cameraView.videoEl),
  stop: stopCamera,
  retry: () => (getCameraState() === "active" ? startHandTracking() : startCamera(cameraView.videoEl)),
});
window.addEventListener("pagehide", stopCamera);

document.querySelector(".operation-row").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.operation) {
    engine.setOperation(button.dataset.operation);
  } else if (button.dataset.action === "equals") {
    engine.equals();
  } else if (button.dataset.action === "backspace") {
    engine.backspace();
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
    const detectedHands = latestHands.landmarks
      .map((landmarks, index) => ({
        landmarks,
        handedness: handednesses[index]?.[0]?.categoryName,
      }))
      .filter(({ handedness }) => handedness === "Left" || handedness === "Right");
    const hands = detectedHands.map(({ landmarks, handedness }) => ({
        handedness,
        count: countFingers(landmarks, handedness),
      }));

    const combinedCounts = combineCounts(hands);
    gestureStatusView.render(combinedCounts);
    const timestampMs = performance.now();
    const command = updateGestureInput(combinedCounts, detectedHands[0], timestampMs, DEBUG);

    if (DEBUG) {
      debugOverlay.render({
        hands,
        total: combinedCounts.total,
        stabilizer: {
          state: inputState.state,
          progress: getStabilizerProgress(timestampMs),
        },
        command,
      });
    }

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
  commandHold.reset();
  zeroCommandHold.reset();
  operatorHold.reset();
  commandStatusView.render(null);
  resetGestureInput();
}

function updateGestureInput(combinedCounts, firstHand, timestampMs, includeDebugCommand) {
  const command = firstHand ? detectCommand(firstHand.landmarks, firstHand.handedness) : null;
  const operator = firstHand ? detectOperator(firstHand.landmarks, firstHand.handedness) : null;
  const isZeroCommand = command === "zero";

  if (isZeroCommand) {
    commandHold.update(null, timestampMs);
    operatorHold.update(null, timestampMs);
    const zeroResult = zeroCommandHold.update("zero", timestampMs);
    commandStatusView.render("zero", "Hold OK for 0");
    resetGestureInput();

    if (zeroResult?.type === "run") {
      engine.enterDigit(0);
      inputState.lastAccepted = 0;
      render();
      liveAnnouncer.announce("Entered 0");
    }

    return includeDebugCommand ? command : null;
  }

  zeroCommandHold.update(null, timestampMs);
  const commandResult = commandHold.update(command, timestampMs);
  commandStatusView.render(command, command === "clear" ? "Hold for clear" : undefined);

  if (command !== null) {
    resetGestureInput();

    if (commandResult?.type === "run") {
      if (commandResult.command === "clear") {
        engine.clear();
      } else if (commandResult.command === "equals") {
        engine.equals();
      } else if (commandResult.command === "backspace") {
        engine.backspace();
      }
      render();
      liveAnnouncer.announce({
        clear: "Cleared",
        equals: "Calculated",
        backspace: "Deleted last digit",
      }[commandResult.command]);
    }

    return includeDebugCommand ? command : null;
  }

  commandHold.update(null, timestampMs);
  const operatorResult = operatorHold.update(operator, timestampMs);

  if (operator !== null) {
    commandStatusView.render(operator, `Hold for ${operator}`);
    resetGestureInput();

    if (operatorResult?.type === "run") {
      engine.setOperation(operatorResult.command === "×" ? "*" : operatorResult.command);
      render();
      liveAnnouncer.announce(`Selected ${operatorResult.command}`);
    }

    return includeDebugCommand ? operator : null;
  }

  operatorHold.update(null, timestampMs);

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
        liveAnnouncer.announce(`Entered ${result.count}`);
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
  return includeDebugCommand ? command : null;
}

function startHandTracking() {
  const attempt = ++trackingAttempt;
  cameraView.clearTrackingFailure();
  trackingView.setLoading();
  startTracking(cameraView.videoEl, cameraView.canvasEl)
    .then(() => {
      if (attempt === trackingAttempt) trackingView.setReady();
    })
    .catch(() => {
      if (attempt === trackingAttempt) {
        trackingView.setFailure();
        cameraView.showTrackingFailure();
        liveAnnouncer.announce("Hand tracking error: model failed to load");
      }
    });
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
  const progressFraction = getStabilizerProgress(timestampMs);

  inputStabilityView.render({
    state: inputState.state,
    progressFraction,
    lastAccepted: inputState.lastAccepted,
  });
}

function getStabilizerProgress(timestampMs) {
  return inputState.state === "pending"
    ? (timestampMs - inputState.pendingStartedAt) / STABLE_MS
    : 0;
}
