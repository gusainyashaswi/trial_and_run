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
    if (!isSoundActive) return;
    audio.muted = false;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          updateUI(true);
        })
        .catch(() => {
          // When browser autoplay policy requires user gesture,
          // keep the initial state unmuted and play on first user interaction
          const unlockAudio = () => {
            if (isSoundActive && audio.paused) {
              audio.muted = false;
              audio.play().then(() => updateUI(true)).catch(() => {});
            }
          };

          const interactionEvents = ['click', 'pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove'];
          interactionEvents.forEach(eventName => {
            window.addEventListener(eventName, unlockAudio, { once: true, passive: true });
          });
        });
    }
  }

  // Attempt immediate unmuted playback
  startPlayback();

  // Also trigger if canplay fires after DOMContentLoaded
  audio.addEventListener('canplay', () => {
    if (audio.paused && isSoundActive) {
      startPlayback();
    }
  }, { once: true });

  // Handle bfcache page restoration (pageshow)
  window.addEventListener('pageshow', () => {
    if (isSoundActive && audio.paused) {
      startPlayback();
    }
  });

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
