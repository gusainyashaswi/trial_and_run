// Reusable Editorial Navbar Component Interactions (Tailwind CSS)
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.editorial-nav');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!nav) return;

  // Elevation & background blur on scroll (no border underneath)
  window.addEventListener('scroll', () => {
    const isScrolled = window.scrollY > 20;
    nav.classList.toggle('bg-[#edf2f4]/95', isScrolled);
    nav.classList.toggle('shadow-sm', isScrolled);
    nav.classList.toggle('bg-[#edf2f4]/85', !isScrolled);
  }, { passive: true });

  // Active link state handler
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.forEach(l => {
        l.classList.remove('opacity-100', 'font-bold');
        l.classList.add('opacity-75', 'font-normal');
        l.removeAttribute('aria-current');
      });
      link.classList.remove('opacity-75', 'font-normal');
      link.classList.add('opacity-100', 'font-bold');
      link.setAttribute('aria-current', 'page');
    });
  });
});
