// Editorial Alpinism & Full-Page Snapping Interactions
document.addEventListener('DOMContentLoaded', () => {
  // 1. Subtle parallax on Hero & Nanda Devi Stages
  const stages = document.querySelectorAll('.editorial-stage');
  if (window.matchMedia('(pointer: fine)').matches && stages.length > 0) {
    window.addEventListener('mousemove', (e) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 8;
      const y = (e.clientY / innerHeight - 0.5) * 8;
      stages.forEach(stage => {
        stage.style.transform = `translate(${x}px, ${y}px)`;
      });
    }, { passive: true });
  }

  // 2. Full-Page Scroll Navigation (Strictly between Page 1 and Page 2)
  const scrollIndicator = document.getElementById('scrollIndicator');
  const heroSection = document.getElementById('heroSection');
  const splitSection = document.getElementById('splitSection');

  // Handle returning to Split Section if URL has hash #splitSection
  if (window.location.hash === '#splitSection' && splitSection) {
    requestAnimationFrame(() => {
      splitSection.scrollIntoView({ behavior: 'instant' });
    });
  }

  // Scroll Down Indicator (Page 1 -> Page 2)
  if (scrollIndicator && splitSection) {
    scrollIndicator.addEventListener('click', (e) => {
      e.preventDefault();
      splitSection.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Keyboard navigation strictly between Page 1 and Page 2
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      splitSection?.scrollIntoView({ behavior: 'smooth' });
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      heroSection?.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
