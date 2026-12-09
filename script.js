// Mobile navigation: open and close the menu when the button is pressed.
const menuToggle = document.getElementById('menu-toggle');
const mainNav = document.getElementById('main-nav');

menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', isOpen);
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
});

// Close the mobile menu after someone chooses a navigation link.
document.querySelectorAll('.nav-link, .nav-cta').forEach((link) => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
  });
});

// Highlight the navigation link for the section currently being viewed.
const pageSections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  let currentSection = 'home';
  pageSections.forEach((section) => {
    if (window.scrollY >= section.offsetTop - 150) {
      currentSection = section.id;
    }
  });

  navLinks.forEach((link) => {
    const isCurrent = link.getAttribute('href') === `#${currentSection}`;
    link.classList.toggle('active', isCurrent);
  });
});

// Keep the copyright year current automatically.
document.getElementById('year').textContent = new Date().getFullYear();
