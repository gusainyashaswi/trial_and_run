const TASKS_VISION_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm";
const WASM_ROOT_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const HAND_LANDMARKER_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

const EMPTY_HANDS = { landmarks: [], handedness: [] };

let handLandmarker = null;
let loadPromise = null;
let animationFrameId = null;
let activeVideo = null;
let activeCanvas = null;
let latestHands = EMPTY_HANDS;
let trackingId = 0;

export async function startTracking(videoEl, canvasEl) {
  if (!videoEl || !canvasEl) {
    throw new TypeError("Video and canvas elements are required to start hand tracking");
  }

  const currentTrackingId = ++trackingId;
  cancelDetectionLoop();
  latestHands = EMPTY_HANDS;

  const landmarker = await loadHandLandmarker();
  if (currentTrackingId !== trackingId) return;

  handLandmarker = landmarker;
  activeVideo = videoEl;
  activeCanvas = canvasEl;
  canvasEl.hidden = false;
  runDetectionLoop(currentTrackingId);
}

export function stopTracking() {
  trackingId += 1;
  cancelDetectionLoop();

  if (activeCanvas) {
    activeCanvas.getContext("2d")?.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
    activeCanvas.hidden = true;
  }

  activeVideo = null;
  activeCanvas = null;
  latestHands = EMPTY_HANDS;
}

export function getLatestHands() {
  return latestHands;
}

function runDetectionLoop(currentTrackingId) {
  if (currentTrackingId !== trackingId || !activeVideo || !activeCanvas || !handLandmarker) return;

  if (activeVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
    resizeCanvasToVideo(activeVideo, activeCanvas);
    latestHands = handLandmarker.detectForVideo(activeVideo, performance.now());
    drawHands(activeCanvas, latestHands);
  }

  animationFrameId = requestAnimationFrame(() => runDetectionLoop(currentTrackingId));
}

async function loadHandLandmarker() {
  if (handLandmarker) return handLandmarker;

  if (!loadPromise) {
    loadPromise = import(TASKS_VISION_URL)
      .then(async ({ FilesetResolver, HandLandmarker }) => {
        const vision = await FilesetResolver.forVisionTasks(WASM_ROOT_URL);
        return HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: HAND_LANDMARKER_MODEL_URL },
          runningMode: "VIDEO",
          numHands: 2,
        });
      })
      .catch((error) => {
        loadPromise = null;
        throw error;
      });
  }

  return loadPromise;
}

function cancelDetectionLoop() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
}

function resizeCanvasToVideo(videoEl, canvasEl) {
  const { videoWidth, videoHeight } = videoEl;
  if (canvasEl.width !== videoWidth || canvasEl.height !== videoHeight) {
    canvasEl.width = videoWidth;
    canvasEl.height = videoHeight;
  }
}

function drawHands(canvasEl, result) {
  const context = canvasEl.getContext("2d");
  if (!context) return;

  context.clearRect(0, 0, canvasEl.width, canvasEl.height);
  result.landmarks.forEach((landmarks, index) => {
    drawConnections(context, landmarks, canvasEl);
    drawLandmarks(context, landmarks, canvasEl);
    drawHandednessLabel(context, landmarks[0], result.handedness[index]?.[0]?.categoryName, canvasEl);
  });
}

function drawConnections(context, landmarks, canvasEl) {
  context.strokeStyle = "#83b6ff";
  context.lineWidth = 4;
  HAND_CONNECTIONS.forEach(([fromIndex, toIndex]) => {
    const from = landmarks[fromIndex];
    const to = landmarks[toIndex];
    context.beginPath();
    context.moveTo(from.x * canvasEl.width, from.y * canvasEl.height);
    context.lineTo(to.x * canvasEl.width, to.y * canvasEl.height);
    context.stroke();
  });
}

function drawLandmarks(context, landmarks, canvasEl) {
  context.fillStyle = "#f4f6f8";
  landmarks.forEach((landmark) => {
    context.beginPath();
    context.arc(landmark.x * canvasEl.width, landmark.y * canvasEl.height, 5, 0, Math.PI * 2);
    context.fill();
  });
}

function drawHandednessLabel(context, wrist, handedness, canvasEl) {
  const label = handedness === "Left" ? "Left" : "Right";
  const x = wrist.x * canvasEl.width + 10;
  const y = Math.max(22, wrist.y * canvasEl.height - 10);

  context.font = "700 20px system-ui";
  context.fillStyle = "#10151d";
  context.fillRect(x - 6, y - 22, context.measureText(label).width + 12, 28);
  context.fillStyle = "#f4f6f8";
  context.fillText(label, x, y);
}
