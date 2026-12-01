export function createGestureStatusView(root = document) {
  const detectedNumber = root.querySelector(".detected-number strong");
  const detectedNumberCard = root.querySelector(".detected-number");
  const handsVisible = Array.from(root.querySelectorAll(".status-list div"))
    .find((row) => row.querySelector("dt")?.textContent.trim() === "Hands visible")
    ?.querySelector("dd");

  if (!detectedNumber || !detectedNumberCard || !handsVisible) {
    throw new Error("Gesture status elements are required");
  }

  return {
    render({ total, perHand }) {
      detectedNumber.textContent = perHand.length === 0 ? "—" : String(total);
      detectedNumberCard.setAttribute(
        "aria-label",
        perHand.length === 0 ? "Detected number: waiting for hands" : `Detected number: ${total}`,
      );
      handsVisible.textContent = perHand.length === 0
        ? "Waiting"
        : perHand.map(({ handedness, count }) => `${handedness} ${count}`).join(" · ");
    },
  };
}
