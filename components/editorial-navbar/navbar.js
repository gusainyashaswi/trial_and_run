// Reusable Editorial Navbar Component Interactions (Tailwind CSS)
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.editorial-nav');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!nav) return;

  // Elevation & background blur on scroll using Tailwind utilities
  window.addEventListener('scroll', () => {
    const isScrolled = window.scrollY > 20;
    nav.classList.toggle('bg-[#edf2f4]/95', isScrolled);
    nav.classList.toggle('shadow-sm', isScrolled);
    nav.classList.toggle('border-[#ef233c]/25', isScrolled);
    nav.classList.toggle('bg-[#edf2f4]/85', !isScrolled);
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
