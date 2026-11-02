// Ambient Mountain Audio Player & Autoplay Handler
document.addEventListener('DOMContentLoaded', () => {
  const audio = document.getElementById('bgAudio');
  const toggleBtn = document.getElementById('audioToggle');
  const audioLabel = document.getElementById('audioLabel');
  const bars = document.querySelectorAll('.sound-bars .bar');

  if (!audio || !toggleBtn) return;

  let isPlaying = false;

  function updateUI(playing) {
    isPlaying = playing;
    toggleBtn.setAttribute('aria-pressed', playing);

    if (playing) {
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

  // Attempt autoplay immediately upon entering the page
  function attemptPlay() {
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          updateUI(true);
        })
        .catch(() => {
          // Browser prevented unmuted autoplay:
          // Listen for the first user interaction to trigger playback smoothly
          updateUI(false);
          const startPlaybackOnInteraction = () => {
            audio.play().then(() => updateUI(true)).catch(() => {});
          };

          window.addEventListener('click', startPlaybackOnInteraction, { once: true });
          window.addEventListener('keydown', startPlaybackOnInteraction, { once: true });
          window.addEventListener('touchstart', startPlaybackOnInteraction, { once: true });
        });
    }
  }

  // User click on the Mute / Unmute button
  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Avoid duplicate trigger on window interaction listener
    if (audio.paused) {
      audio.play().then(() => updateUI(true)).catch(() => {});
    } else {
      audio.pause();
      updateUI(false);
    }
  });

  attemptPlay();
});
