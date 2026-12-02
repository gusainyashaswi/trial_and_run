const CAMERA_STATES = new Set(["idle", "requesting", "active", "denied", "unavailable"]);
const subscribers = new Set();

let state = "idle";
let stream = null;
let activeVideo = null;
let requestId = 0;

export async function startCamera(videoEl) {
  if (!videoEl) {
    throw new TypeError("A video element is required to start the camera");
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    setState("unavailable");
    return null;
  }

  if (state === "active" && stream) {
    return stream;
  }

  const currentRequest = ++requestId;
  setState("requesting");

  try {
    const nextStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });

    if (currentRequest !== requestId) {
      stopTracks(nextStream);
      return null;
    }

    stream = nextStream;
    activeVideo = videoEl;
    videoEl.srcObject = stream;
    await videoEl.play();
    setState("active");
    return stream;
  } catch (error) {
    if (currentRequest !== requestId) return null;

    stopTracks(stream);
    if (activeVideo) activeVideo.srcObject = null;
    stream = null;
    activeVideo = null;
    setState(error?.name === "NotAllowedError" || error?.name === "SecurityError" ? "denied" : "unavailable");
    return null;
  }
}

export function stopCamera() {
  requestId += 1;
  stopTracks(stream);

  if (activeVideo) {
    activeVideo.srcObject = null;
  }

  stream = null;
  activeVideo = null;
  setState("idle");
}

export function getCameraState() {
  return state;
}

export function subscribeToCameraState(callback) {
  if (typeof callback !== "function") {
    throw new TypeError("Camera state subscriber must be a function");
  }

  subscribers.add(callback);
  callback(state);
  return () => subscribers.delete(callback);
}

function setState(nextState) {
  if (!CAMERA_STATES.has(nextState)) {
    throw new TypeError(`Unsupported camera state: ${nextState}`);
  }

  state = nextState;
  subscribers.forEach((callback) => callback(state));
}

function stopTracks(mediaStream) {
  mediaStream?.getTracks().forEach((track) => track.stop());
}
