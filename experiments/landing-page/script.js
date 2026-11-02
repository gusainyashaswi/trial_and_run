// Minimal Font Switcher & Interactive Typography
document.addEventListener('DOMContentLoaded', () => {
  const headline = document.getElementById('headline');
  const pills = document.querySelectorAll('.font-pill');
  const styles = ['instrument', 'italiana', 'syne', 'cinzel'];

  function setFontStyle(styleName) {
    if (!styles.includes(styleName)) return;

    headline.setAttribute('data-font', styleName);

    pills.forEach(pill => {
      if (pill.dataset.style === styleName) {
        pill.classList.add('active');
        pill.setAttribute('aria-pressed', 'true');
      } else {
        pill.classList.remove('active');
        pill.setAttribute('aria-pressed', 'false');
      }
    });
  }

  // Click on pill buttons
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      setFontStyle(pill.dataset.style);
    });
  });

  // Click on headline to cycle to next font style
  headline.addEventListener('click', () => {
    const current = headline.getAttribute('data-font');
    const nextIndex = (styles.indexOf(current) + 1) % styles.length;
    setFontStyle(styles[nextIndex]);
  });

  // Keyboard number keys 1-4 for quick font preview
  window.addEventListener('keydown', (e) => {
    const keyMap = { '1': 'instrument', '2': 'italiana', '3': 'syne', '4': 'cinzel' };
    if (keyMap[e.key]) {
      setFontStyle(keyMap[e.key]);
    }
  });
});
