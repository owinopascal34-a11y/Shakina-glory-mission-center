document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menu-toggle");
  const mainNav = document.getElementById("main-nav");
  const navLinks = Array.from(document.querySelectorAll(".main-nav .nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const yearEl = document.getElementById("year");
  const toastEl = document.getElementById("toast");
  const videos = Array.from(document.querySelectorAll("video.church-video"));

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3200);
  }

  function setMenuOpen(isOpen) {
    if (!menuToggle || !mainNav) return;
    mainNav.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      const isOpen = !mainNav.classList.contains("open");
      setMenuOpen(isOpen);
    });

    document.addEventListener("click", (event) => {
      if (
        mainNav.classList.contains("open") &&
        !mainNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mainNav.classList.contains("open")) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      setMenuOpen(false);
    });
  });

  // Pause other videos automatically if multiple videos are added later
  videos.forEach((video) => {
    video.addEventListener("play", () => {
      videos.forEach((other) => {
        if (other !== video && !other.paused) {
          other.pause();
        }
      });
    });
  });

  function updateActiveNav() {
    if (!sections.length || !navLinks.length) return;
    const scrollPos = window.scrollY + 130;
    let currentId = sections[0].id;

    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }

    navLinks.forEach((link) => {
      const targetId = (link.getAttribute("href") || "").replace("#", "");
      link.classList.toggle("active", targetId === currentId);
    });
  }

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  // Friendly feedback when visitors click direct contact links
  const mailLinks = document.querySelectorAll('a[href^="mailto:"]');
  mailLinks.forEach((el) => {
    el.addEventListener("click", () => {
      showToast("Opening your email app to reach Shakina Glory Mission Centre...");
    });
  });
});
