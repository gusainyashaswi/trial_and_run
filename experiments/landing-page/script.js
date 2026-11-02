// Editorial Alpinism — Dehradun Edition
document.addEventListener('DOMContentLoaded', () => {
  const stage = document.querySelector('.editorial-stage');

  // Subtle interactive parallax tilt on mouse move
  if (window.matchMedia('(pointer: fine)').matches && stage) {
    window.addEventListener('mousemove', (e) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 8; // subtle ±4px
      const y = (e.clientY / innerHeight - 0.5) * 8; // subtle ±4px

      stage.style.transform = `translate(${x}px, ${y}px)`;
    }, { passive: true });
  }
});
