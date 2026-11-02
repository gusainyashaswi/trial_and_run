// Editorial Alpinism Navbar Interactions (Tailwind CSS)
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.editorial-nav');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!nav) return;

  // 1. Elevation & background blur on scroll using Tailwind utilities
  window.addEventListener('scroll', () => {
    const isScrolled = window.scrollY > 20;
    nav.classList.toggle('bg-mist/95', isScrolled);
    nav.classList.toggle('shadow-sm', isScrolled);
    nav.classList.toggle('border-crimson/25', isScrolled);
    nav.classList.toggle('bg-mist/85', !isScrolled);
  }, { passive: true });

  // 2. Interactive active link indicator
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
