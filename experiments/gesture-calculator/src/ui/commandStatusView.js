export function createCommandStatusView(root = document) {
  const statusNote = root.querySelector(".status-note");

  if (!statusNote) {
    throw new Error("Gesture status note is required");
  }

  const commandMessage = document.createElement("span");
  commandMessage.className = "command-status";
  commandMessage.hidden = true;
  statusNote.append(" ", commandMessage);

  return {
    render(command, message = command === null ? "" : `Command: ${command}`) {
      commandMessage.hidden = command === null;
      commandMessage.textContent = message;
    },
  };
}
