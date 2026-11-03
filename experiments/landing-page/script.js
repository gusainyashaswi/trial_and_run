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

  // 2. Full-Page Scroll Navigation Elements
  const scrollIndicator = document.getElementById('scrollIndicator');
  const heroSection = document.getElementById('heroSection');
  const splitSection = document.getElementById('splitSection');
  const nandaDeviSection = document.getElementById('nandaDeviSection');
  const backToSplit = document.getElementById('backToSplit');
  const garhwaliCard = document.getElementById('garhwaliCard');
  const kumauniCard = document.getElementById('kumauniCard');

  // Scroll Down Indicator (Page 1 -> Page 2)
  if (scrollIndicator && splitSection) {
    scrollIndicator.addEventListener('click', (e) => {
      e.preventDefault();
      splitSection.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // 3. Smooth Transition from गढ़वाल to NANDA DEVI (Page 2 -> Page 3)
  function navigateToNandaDevi() {
    if (!nandaDeviSection) return;

    if (document.startViewTransition) {
      document.startViewTransition(() => {
        nandaDeviSection.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      nandaDeviSection.scrollIntoView({ behavior: 'smooth' });
    }

    // Accessible focus routing
    setTimeout(() => {
      document.getElementById('nandaDeviHeading')?.focus();
    }, 400);
  }

  if (garhwaliCard) {
    garhwaliCard.addEventListener('click', navigateToNandaDevi);
    garhwaliCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        navigateToNandaDevi();
      }
    });
  }

  // Return button from Nanda Devi back to Split page (Page 3 -> Page 2)
  if (backToSplit && splitSection) {
    backToSplit.addEventListener('click', (e) => {
      e.preventDefault();
      if (document.startViewTransition) {
        document.startViewTransition(() => {
          splitSection.scrollIntoView({ behavior: 'smooth' });
        });
      } else {
        splitSection.scrollIntoView({ behavior: 'smooth' });
      }
      setTimeout(() => garhwaliCard?.focus(), 400);
    });
  }

  // Keyboard navigation between 3 full-page sections
  window.addEventListener('keydown', (e) => {
    const modal = document.getElementById('regionModal');
    if (modal && modal.open) return;

    const currentScrollY = document.getElementById('scrollContainer')?.scrollTop || window.scrollY;
    const viewportHeight = window.innerHeight;

    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      if (currentScrollY < viewportHeight * 0.5) {
        splitSection?.scrollIntoView({ behavior: 'smooth' });
      } else if (currentScrollY < viewportHeight * 1.5) {
        nandaDeviSection?.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      if (currentScrollY > viewportHeight * 1.5) {
        splitSection?.scrollIntoView({ behavior: 'smooth' });
      } else if (currentScrollY > viewportHeight * 0.5) {
        heroSection?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });

  // 4. Kumaon Region Interactive Modal Dialog
  const modal = document.getElementById('regionModal');
  const modalClose = document.getElementById('modalClose');
  const modalTitle = document.getElementById('modalTitle');
  const modalMeta = document.getElementById('modalMeta');
  const modalDesc = document.getElementById('modalDesc');
  const modalPeaks = document.getElementById('modalPeaks');
  const modalDistricts = document.getElementById('modalDistricts');

  const kumaunData = {
    title: 'कुमाऊं',
    meta: '▲ REGION 02 · EASTERN HIMALAYAS',
    desc: 'The land of eternal deodar groves, ridge trails, and panoramic Himalayan vistas. Kumaon cradles the five peaks of Panchachuli and sacred high-altitude passes, where timeless folk ballads celebrate the cold mountain winds and clear glacier waters.',
    peaks: 'Trishul (7,120m), Panchachuli (6,904m), Nanda Kot, Om Parvat',
    districts: 'Almora, Nainital, Pithoragarh, Bageshwar, Champawat'
  };

  function openKumaunModal() {
    if (!modal) return;
    modalTitle.textContent = kumaunData.title;
    modalMeta.textContent = kumaunData.meta;
    modalDesc.textContent = kumaunData.desc;
    modalPeaks.textContent = kumaunData.peaks;
    modalDistricts.textContent = kumaunData.districts;
    modal.showModal();
  }

  if (kumauniCard) {
    kumauniCard.addEventListener('click', openKumaunModal);
    kumauniCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openKumaunModal();
      }
    });
  }

  if (modalClose && modal) {
    modalClose.addEventListener('click', () => modal.close());

    modal.addEventListener('click', (e) => {
      const rect = modal.getBoundingClientRect();
      const isInDialog = (
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width
      );
      if (!isInDialog) {
        modal.close();
      }
    });
  }
});
