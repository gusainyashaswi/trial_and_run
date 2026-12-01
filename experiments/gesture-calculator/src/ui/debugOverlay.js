export function createDebugOverlay(root = document) {
  const cameraVisual = root.querySelector(".camera-visual");

  if (!cameraVisual) {
    throw new Error("Camera visual element is required for debug overlay");
  }

  const overlay = document.createElement("pre");
  overlay.className = "debug-overlay";
  overlay.setAttribute("aria-hidden", "true");
  cameraVisual.append(overlay);

  return {
    render({ hands, total, stabilizer, command }) {
      const perHand = hands.length === 0
        ? "none"
        : hands.map(({ handedness, count }) => `${handedness} ${count}`).join(" · ");
      const progress = Math.round(Math.max(0, Math.min(1, stabilizer.progress)) * 100);
      const states = [
        `fist=${command === "clear"}`,
        `ok=${command === "zero"}`,
        `thumb-up=${command === "equals"}`,
        `thumb-down=${command === "backspace"}`,
      ].join(" ");

      overlay.textContent = [
        `hands: ${perHand}`,
        `total: ${total}`,
        `stabilizer: ${stabilizer.state} ${progress}%`,
        `command: ${command ?? "none"}`,
        states,
      ].join("\n");
    },
  };
}
