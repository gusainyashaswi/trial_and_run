export function createInputStabilityView(root = document) {
  const stabilityValue = findStatusValue(root, "Input stability");
  const lastAcceptedValue = findStatusValue(root, "Last accepted");

  if (!stabilityValue || !lastAcceptedValue) {
    throw new Error("Input stability status elements are required");
  }

  const stateLabel = document.createElement("span");
  const progress = document.createElement("span");
  const progressFill = document.createElement("span");
  progress.className = "stability-progress";
  progress.setAttribute("role", "progressbar");
  progress.setAttribute("aria-valuemin", "0");
  progress.setAttribute("aria-valuemax", "100");
  progress.append(progressFill);
  stabilityValue.replaceChildren(stateLabel, progress);

  return {
    render({ state, progressFraction, lastAccepted }) {
      const percentage = Math.round(Math.min(1, Math.max(0, progressFraction)) * 100);
      stateLabel.textContent = state;
      stabilityValue.dataset.state = state;
      progress.hidden = state !== "pending";
      progress.setAttribute("aria-valuenow", String(percentage));
      progressFill.style.width = `${percentage}%`;
      lastAcceptedValue.textContent = lastAccepted === null ? "—" : String(lastAccepted);
    },
  };
}

function findStatusValue(root, label) {
  return Array.from(root.querySelectorAll(".status-list div"))
    .find((row) => row.querySelector("dt")?.textContent.trim() === label)
    ?.querySelector("dd");
}
