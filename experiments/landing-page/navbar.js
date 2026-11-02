// Editorial Alpinism Navbar Interactions (Tailwind CSS)
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.editorial-nav');
  const navLinks = document.querySelectorAll('.nav-link');
  const scrollContainer = document.getElementById('scrollContainer');

  if (!nav) return;

  function handleScroll(scrollTop) {
    const isScrolled = scrollTop > 20;
    nav.classList.toggle('bg-mist/95', isScrolled);
    nav.classList.toggle('shadow-sm', isScrolled);
    nav.classList.toggle('bg-mist/85', !isScrolled);
  }

  // Listen to both window and container scroll
  window.addEventListener('scroll', () => handleScroll(window.scrollY), { passive: true });
  if (scrollContainer) {
    scrollContainer.addEventListener('scroll', () => handleScroll(scrollContainer.scrollTop), { passive: true });
  }

  // Interactive active link indicator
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
