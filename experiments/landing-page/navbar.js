// Editorial Alpinism Navbar Interactions
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.editorial-nav');
  const navLinks = document.querySelectorAll('.nav-link');

  // 1. Subtle elevation on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }, { passive: true });

  // 2. Interactive active link indicator
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      navLinks.forEach(l => {
        l.classList.remove('active');
        l.removeAttribute('aria-current');
      });
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    });
  });
});
