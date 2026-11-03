// Editorial Alpinism & Full-Page Navigation Interactions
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

  // Scroll Down Indicator (Page 1 -> Page 2)
  if (scrollIndicator && splitSection) {
    scrollIndicator.addEventListener('click', (e) => {
      e.preventDefault();
      splitSection.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Keyboard navigation strictly between Page 1 and Page 2
  window.addEventListener('keydown', (e) => {
    const modal = document.getElementById('regionModal');
    const nandaView = document.getElementById('nandaDeviView');
    
    // Ignore if modal or Nanda Devi view is open
    if ((modal && modal.open) || (nandaView && !nandaView.classList.contains('pointer-events-none'))) {
      if (e.key === 'Escape' && nandaView && !nandaView.classList.contains('pointer-events-none')) {
        closeNandaDevi();
      }
      return;
    }

    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      splitSection?.scrollIntoView({ behavior: 'smooth' });
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      heroSection?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  // 3. Dedicated Nanda Devi Page Transition (ONLY triggered when clicking "गढ़वाल")
  const garhwaliCard = document.getElementById('garhwaliCard');
  const nandaDeviView = document.getElementById('nandaDeviView');
  const backToSplit = document.getElementById('backToSplit');
  const nandaHeading = document.getElementById('nandaDeviHeading');

  function openNandaDevi() {
    if (!nandaDeviView) return;

    const showView = () => {
      nandaDeviView.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-full');
      nandaDeviView.classList.add('opacity-100', 'pointer-events-auto', 'translate-y-0');
      nandaDeviView.setAttribute('aria-hidden', 'false');
    };

    if (document.startViewTransition) {
      document.startViewTransition(showView);
    } else {
      showView();
    }

    setTimeout(() => {
      nandaHeading?.focus();
    }, 350);
  }

  function closeNandaDevi() {
    if (!nandaDeviView) return;

    const hideView = () => {
      nandaDeviView.classList.remove('opacity-100', 'pointer-events-auto', 'translate-y-0');
      nandaDeviView.classList.add('opacity-0', 'pointer-events-none', 'translate-y-full');
      nandaDeviView.setAttribute('aria-hidden', 'true');
    };

    if (document.startViewTransition) {
      document.startViewTransition(hideView);
    } else {
      hideView();
    }

    setTimeout(() => {
      garhwaliCard?.focus();
    }, 350);
  }

  if (garhwaliCard) {
    garhwaliCard.addEventListener('click', (e) => {
      e.preventDefault();
      openNandaDevi();
    });

    garhwaliCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openNandaDevi();
      }
    });
  }

  if (backToSplit) {
    backToSplit.addEventListener('click', (e) => {
      e.preventDefault();
      closeNandaDevi();
    });
  }

  // 4. Kumaon Region Interactive Modal Dialog
  const kumauniCard = document.getElementById('kumauniCard');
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
