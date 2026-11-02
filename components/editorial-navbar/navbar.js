// Reusable Editorial Navbar Component Interactions
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.editorial-nav');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!nav) return;

  // Elevation blur on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }, { passive: true });

  // Active link state handler
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.forEach(l => {
        l.classList.remove('active');
        l.removeAttribute('aria-current');
      });
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    });
  });
});
