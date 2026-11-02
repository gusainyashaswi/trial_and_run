// Mountaineering Concept Switcher (Powered by Syne Modern Font)
document.addEventListener('DOMContentLoaded', () => {
  const views = document.querySelectorAll('.concept-view');
  const pills = document.querySelectorAll('.switcher-pill');
  const totalConcepts = views.length;
  let currentConcept = 1;

  function setConcept(num) {
    num = parseInt(num, 10);
    if (isNaN(num) || num < 1 || num > totalConcepts) return;
    currentConcept = num;

    // Toggle active view
    views.forEach(view => {
      const match = parseInt(view.dataset.concept, 10) === num;
      view.classList.toggle('active', match);
      view.setAttribute('aria-hidden', !match);
    });

    // Toggle active pill
    pills.forEach(pill => {
      const match = parseInt(pill.dataset.target, 10) === num;
      pill.classList.toggle('active', match);
      pill.setAttribute('aria-selected', match);
    });
  }

  // Pill click listeners
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      setConcept(pill.dataset.target);
    });
  });

  // Clicking the text stages cycles to the next mountaineering idea
  views.forEach(view => {
    const stage = view.querySelector('.text-stage');
    if (stage) {
      stage.addEventListener('click', () => {
        const next = (currentConcept % totalConcepts) + 1;
        setConcept(next);
      });
    }
  });

  // Keyboard navigation: 1-4, Space, or Arrow keys
  window.addEventListener('keydown', (e) => {
    if (['1', '2', '3', '4'].includes(e.key)) {
      setConcept(e.key);
    } else if (e.key === 'ArrowRight' || e.key === ' ') {
      const next = (currentConcept % totalConcepts) + 1;
      setConcept(next);
    } else if (e.key === 'ArrowLeft') {
      const prev = currentConcept === 1 ? totalConcepts : currentConcept - 1;
      setConcept(prev);
    }
  });
});
