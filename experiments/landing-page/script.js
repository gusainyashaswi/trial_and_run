// Editorial Alpinism & Full-Page Snapping Interactions
document.addEventListener('DOMContentLoaded', () => {
  // 1. Subtle parallax on Hero
  const stage = document.querySelector('.editorial-stage');
  if (window.matchMedia('(pointer: fine)').matches && stage) {
    window.addEventListener('mousemove', (e) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 8;
      const y = (e.clientY / innerHeight - 0.5) * 8;
      stage.style.transform = `translate(${x}px, ${y}px)`;
    }, { passive: true });
  }

  // 2. Full-Page Scroll Navigation (Scroll Down Indicator)
  const scrollContainer = document.getElementById('scrollContainer');
  const scrollIndicator = document.getElementById('scrollIndicator');
  const splitSection = document.getElementById('splitSection');

  if (scrollIndicator && splitSection) {
    scrollIndicator.addEventListener('click', (e) => {
      e.preventDefault();
      splitSection.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Keyboard navigation between full pages (ArrowUp / ArrowDown / Space)
  window.addEventListener('keydown', (e) => {
    // Only handle if no dialog is open
    const modal = document.getElementById('regionModal');
    if (modal && modal.open) return;

    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      splitSection.scrollIntoView({ behavior: 'smooth' });
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      const heroSection = document.getElementById('heroSection');
      if (heroSection) heroSection.scrollIntoView({ behavior: 'smooth' });
    }
  });

  // 3. Clickable Garhwali & Kumauni Regions Dialog
  const garhwaliCard = document.getElementById('garhwaliCard');
  const kumauniCard = document.getElementById('kumauniCard');
  const modal = document.getElementById('regionModal');
  const modalClose = document.getElementById('modalClose');

  const modalTitle = document.getElementById('modalTitle');
  const modalMeta = document.getElementById('modalMeta');
  const modalDesc = document.getElementById('modalDesc');
  const modalPeaks = document.getElementById('modalPeaks');
  const modalDistricts = document.getElementById('modalDistricts');

  const regionData = {
    garhwali: {
      title: 'GARHWAL // गढ़वाल',
      meta: '▲ REGION 01 · WESTERN HIMALAYAS',
      desc: 'The domain of jagged granite massifs, sacred confluence rivers, and raw mountain grit. From the deep gorges of the Bhagirathi to the high alpine walls of Nanda Devi, Garhwal represents the unyielding spirit of Himalayan exploration.',
      peaks: 'Nanda Devi (7,816m), Kamet (7,756m), Chaukhamba, Shivling',
      districts: 'Dehradun, Tehri, Chamoli, Pauri, Uttarkashi, Rudraprayag'
    },
    kumauni: {
      title: 'KUMAON // कुमाऊं',
      meta: '▲ REGION 02 · EASTERN HIMALAYAS',
      desc: 'The land of eternal deodar groves, ridge trails, and panoramic Himalayan vistas. Kumaon cradles the five peaks of Panchachuli and sacred high-altitude passes, where timeless folk ballads celebrate the cold mountain winds and clear glacier waters.',
      peaks: 'Trishul (7,120m), Panchachuli (6,904m), Nanda Kot, Om Parvat',
      districts: 'Almora, Nainital, Pithoragarh, Bageshwar, Champawat'
    }
  };

  function openRegionModal(regionKey) {
    const data = regionData[regionKey];
    if (!data || !modal) return;

    modalTitle.textContent = data.title;
    modalMeta.textContent = data.meta;
    modalDesc.textContent = data.desc;
    modalPeaks.textContent = data.peaks;
    modalDistricts.textContent = data.districts;

    modal.showModal();
  }

  if (garhwaliCard) {
    garhwaliCard.addEventListener('click', () => openRegionModal('garhwali'));
    garhwaliCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openRegionModal('garhwali');
      }
    });
  }

  if (kumauniCard) {
    kumauniCard.addEventListener('click', () => openRegionModal('kumauni'));
    kumauniCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openRegionModal('kumauni');
      }
    });
  }

  if (modalClose && modal) {
    modalClose.addEventListener('click', () => modal.close());

    // Close when clicking outside the modal box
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
