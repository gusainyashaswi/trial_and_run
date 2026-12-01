import { createCalculatorView } from "./ui/calculatorView.js";
import { bindKeyboard } from "./ui/keyboard.js";
import { startCamera, stopCamera, subscribeToCameraState } from "./camera/camera.js";
import { createCameraView } from "./ui/cameraView.js";

const engine = window.gestureCalculatorEngine;

if (!engine) {
  throw new Error("Calculator engine failed to load");
}

const view = createCalculatorView();
const cameraView = createCameraView();
const render = () => view.render(engine.getState());

subscribeToCameraState((state) => cameraView.render(state));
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
