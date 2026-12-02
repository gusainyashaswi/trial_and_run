export function createLiveAnnouncer(root = document) {
  const region = root.querySelector("#live-announcer");

  if (!region) {
    throw new Error("Live announcement region is required");
  }

  return {
    announce(message) {
      region.textContent = "";
      requestAnimationFrame(() => {
        region.textContent = message;
      });
    },
  };
}
