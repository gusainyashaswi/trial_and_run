// Ambient Mountain Audio Player & Autoplay Handler
document.addEventListener('DOMContentLoaded', () => {
  const audio = document.getElementById('bgAudio');
  const toggleBtn = document.getElementById('audioToggle');
  const audioLabel = document.getElementById('audioLabel');
  const bars = document.querySelectorAll('.sound-bars .bar');

  if (!audio || !toggleBtn) return;

  // 1. Initially unmuted with full fidelity
  audio.muted = false;
  audio.volume = 0.85;
  let isSoundActive = true; // Default state: unmuted

  function updateUI(active) {
    isSoundActive = active;
    toggleBtn.setAttribute('aria-pressed', !active);

    if (active) {
      if (audioLabel) audioLabel.textContent = 'MUTE';
      bars.forEach((bar, i) => {
        bar.classList.add(`animate-wave-${i + 1}`);
      });
      toggleBtn.classList.remove('opacity-60');
      toggleBtn.classList.add('opacity-100');
    } else {
      if (audioLabel) audioLabel.textContent = 'UNMUTE';
      bars.forEach((bar, i) => {
        bar.classList.remove(`animate-wave-${i + 1}`);
      });
      toggleBtn.classList.remove('opacity-100');
      toggleBtn.classList.add('opacity-60');
    }
  }

  // Set default UI state to active / unmuted immediately
  updateUI(true);

  function startPlayback() {
    audio.muted = false;
    return audio.play();
  }

  // 2. Attempt immediate unmuted autoplay on load
  const playPromise = startPlayback();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        updateUI(true);
      })
      .catch(() => {
        // When browser autoplay policy requires user gesture,
        // keep the initial state unmuted and play on first click/touch/keypress
        const unlockAudio = () => {
          if (isSoundActive) {
            startPlayback().then(() => updateUI(true)).catch(() => {});
          }
        };

        const interactionEvents = ['click', 'pointerdown', 'keydown', 'scroll', 'touchstart'];
        interactionEvents.forEach(eventName => {
          window.addEventListener(eventName, unlockAudio, { once: true, passive: true });
        });
      });
  }

  // 3. User toggle on the Mute / Unmute button
  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (audio.paused || audio.muted) {
      audio.muted = false;
      audio.play().then(() => updateUI(true)).catch(() => {});
    } else {
      audio.pause();
      audio.muted = true;
      updateUI(false);
    }
  });
});
