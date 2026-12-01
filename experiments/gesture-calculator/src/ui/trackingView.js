export function createTrackingView(root = document) {
  const message = root.querySelector(".tracking-message");

  if (!message) {
    throw new Error("Hand tracking status element is required");
  }

  return {
    setIdle() {
      message.textContent = "Hand tracking starts when the camera is active.";
    },
    setLoading() {
      message.textContent = "Loading hand model…";
    },
    setReady() {
      message.textContent = "Hand tracking is active.";
    },
    setFailure() {
      message.textContent = "Hand model failed to load. Check your connection and retry the camera.";
    },
  };
}
