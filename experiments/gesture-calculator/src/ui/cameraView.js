const STATUS_COPY = {
  idle: "Camera is ready to start.",
  requesting: "Requesting camera access…",
  active: "Camera is active.",
  denied: "Camera access was denied. Allow it in your browser and retry.",
  unavailable: "A camera is unavailable or cannot be used.",
};

export function createCameraView(root = document) {
  const videoEl = root.querySelector(".camera-video");
  const canvasEl = root.querySelector(".hand-canvas");
  const placeholder = root.querySelector(".camera-placeholder");
  const stateLabel = root.querySelector(".camera-state");
  const message = root.querySelector(".camera-message");
  const startButton = root.querySelector(".camera-start");
  const retryButton = root.querySelector(".camera-retry");
  const stopButton = root.querySelector(".camera-stop");
  let currentState = "idle";
  let trackingFailed = false;

  if (!videoEl || !canvasEl || !placeholder || !stateLabel || !message || !startButton || !retryButton || !stopButton) {
    throw new Error("Camera view elements are required");
  }

  return {
    videoEl,
    canvasEl,
    render(state) {
      currentState = state;
      if (state !== "active") trackingFailed = false;
      const isActive = state === "active";
      const isRequesting = state === "requesting";

      stateLabel.textContent = state[0].toUpperCase() + state.slice(1);
      stateLabel.dataset.state = state;
      message.textContent = STATUS_COPY[state];
      message.dataset.state = state;
      videoEl.hidden = !isActive;
      canvasEl.hidden = !isActive;
      placeholder.hidden = isActive;
      startButton.hidden = state !== "idle";
      retryButton.hidden = state === "idle" || (isActive && !trackingFailed);
      retryButton.disabled = isRequesting;
      stopButton.hidden = !isActive;
    },
    showTrackingFailure() {
      trackingFailed = true;
      retryButton.hidden = false;
      retryButton.disabled = false;
    },
    clearTrackingFailure() {
      trackingFailed = false;
      if (currentState === "active") retryButton.hidden = true;
    },
    bindControls({ start, stop, retry = start }) {
      const requestCamera = () => start();
      startButton.addEventListener("click", requestCamera);
      retryButton.addEventListener("click", retry);
      stopButton.addEventListener("click", stop);
    },
  };
}
