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

  // 2. Full-Page Scroll Navigation (Dynamic across all snap-start sections)
  const snapSections = Array.from(document.querySelectorAll('main > section.snap-start'));
  const splitSection = document.getElementById('splitSection');

  // Handle initial URL hash navigation for any snapped section or element
  if (window.location.hash) {
    try {
      const targetElement = document.querySelector(window.location.hash);
      if (targetElement) {
        requestAnimationFrame(() => {
          targetElement.scrollIntoView({ behavior: 'instant' });
        });
      }
    } catch (_) {}
  }

  // Smooth scroll for all internal anchor links (#heroSection, #nandaHero, #nandaStory, #rajJatStory, etc.)
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId && targetId !== '#') {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  // Track scroll progress if progress bar element is present
  const mainScroller = document.querySelector('main');
  const progressBar = document.getElementById('scrollProgress');
  if (mainScroller && progressBar) {
    mainScroller.addEventListener('scroll', () => {
      const maxScroll = mainScroller.scrollHeight - mainScroller.clientHeight;
      if (maxScroll > 0) {
        const pct = (mainScroller.scrollTop / maxScroll) * 100;
        progressBar.style.width = `${pct}%`;
      }
    }, { passive: true });
  }

  // Helper to determine the currently visible snapped section
  function getCurrentSectionIndex() {
    const vh = window.innerHeight;
    const idx = snapSections.findIndex(sec => {
      const rect = sec.getBoundingClientRect();
      return rect.top >= -vh / 2 && rect.top < vh / 2;
    });
    return idx === -1 ? 0 : idx;
  }

  // Keyboard navigation strictly across snapped sections
  window.addEventListener('keydown', (e) => {
    if (snapSections.length === 0) return;
    const currentIndex = getCurrentSectionIndex();

    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      if (currentIndex < snapSections.length - 1) {
        e.preventDefault();
        snapSections[currentIndex + 1].scrollIntoView({ behavior: 'smooth' });
      }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      if (currentIndex > 0) {
        e.preventDefault();
        snapSections[currentIndex - 1].scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});
