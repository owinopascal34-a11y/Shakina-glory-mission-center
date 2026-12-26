document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menu-toggle");
  const mainNav = document.getElementById("main-nav");
  const navLinks = Array.from(document.querySelectorAll(".main-nav .nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const yearEl = document.getElementById("year");
  const toastEl = document.getElementById("toast");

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
    }, 3500);
  }


  // ---- Media resilience: tolerate .jpg/.jpeg/.png/.webp and capitalised extensions,
  // ---- and show a friendly placeholder instead of a broken icon if a file is missing.
  const IMG_EXTS = ["jpeg", "jpg", "png", "webp", "JPG", "JPEG", "PNG", "WEBP"];

  function markMissing(img) {
    const holder = img.closest(".hero-card-main, .image-card, .gallery-card");
    if (holder) holder.classList.add("media-missing");
    img.style.visibility = "hidden";
    img.dataset.missing = "true";
  }

  function handleImgError(img) {
    if (img.dataset.missing === "true") return;
    const original = img.getAttribute("src") || "";
    const base = original.replace(/\.[A-Za-z0-9]+(\?.*)?$/, "");
    const tried = (img.dataset.tried || "").split(",").filter(Boolean);
    const currentExt = (original.match(/\.([A-Za-z0-9]+)(\?.*)?$/) || [])[1];
    if (currentExt && !tried.includes(currentExt)) tried.push(currentExt);
    const next = IMG_EXTS.find((ext) => !tried.includes(ext));
    if (next) {
      tried.push(next);
      img.dataset.tried = tried.join(",");
      img.src = base + "." + next;
    } else {
      markMissing(img);
    }
  }

  document.querySelectorAll("img[src]").forEach((img) => {
    if (img.id === "lightbox-img") return;
    img.addEventListener("error", () => handleImgError(img));
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) {
      handleImgError(img);
    }
  });

  document.querySelectorAll("video.church-video").forEach((video) => {
    const wrap = video.closest(".video-player-wrap");
    const showMissing = () => { if (wrap) wrap.classList.add("media-missing"); };
    video.addEventListener("error", showMissing, true);
    const src = video.querySelector("source");
    if (src) src.addEventListener("error", showMissing);
    const check = () => { if (video.error || video.networkState === 3) showMissing(); };
    [500, 1500, 4000].forEach((ms) => setTimeout(check, ms));
  });

  // Mobile Menu
  function setMenuOpen(isOpen) {
    if (!menuToggle || !mainNav) return;
    mainNav.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setMenuOpen(!mainNav.classList.contains("open"));
    });
    document.addEventListener("click", (e) => {
      if (mainNav.classList.contains("open") && !mainNav.contains(e.target) && !menuToggle.contains(e.target)) {
        setMenuOpen(false);
      }
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  // Active Navigation Highlight on Scroll
  function updateActiveNav() {
    const scrollPos = window.scrollY + 130;
    let currentId = sections[0]?.id || "home";
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) currentId = sec.id;
    }
    navLinks.forEach((link) => {
      const target = (link.getAttribute("href") || "").replace("#", "");
      link.classList.toggle("active", target === currentId);
    });
  }
  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  // Gallery filters + Lightbox (with previous/next, arrow keys and swipe)
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCount = document.getElementById("lightbox-count");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const galleryCards = Array.from(document.querySelectorAll(".gallery-card"));
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  let currentIndex = 0;
  let lastFocused = null;

  const visibleCards = () => galleryCards.filter((c) => !c.classList.contains("is-hidden"));

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      galleryCards.forEach((card) => {
        card.classList.toggle("is-hidden", filter !== "all" && card.dataset.category !== filter);
      });
    });
  });

  function showLightbox(index) {
    const list = visibleCards();
    if (!list.length || !lightbox) return;
    currentIndex = (index + list.length) % list.length;
    const card = list[currentIndex];
    const img = card.querySelector("img");
    if (!img || img.dataset.missing === "true") return;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = card.dataset.caption || img.alt;
    if (lightboxCount) lightboxCount.textContent = (currentIndex + 1) + " / " + list.length;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImg.removeAttribute("src");
    document.body.classList.remove("no-scroll");
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  galleryCards.forEach((card) => {
    const openCard = () => {
      lastFocused = card;
      const idx = visibleCards().indexOf(card);
      showLightbox(idx < 0 ? 0 : idx);
    };
    card.addEventListener("click", openCard);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openCard();
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", (e) => { e.stopPropagation(); showLightbox(currentIndex - 1); });
  if (lightboxNext) lightboxNext.addEventListener("click", (e) => { e.stopPropagation(); showLightbox(currentIndex + 1); });
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    let touchStartX = null;
    lightbox.addEventListener("touchstart", (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    lightbox.addEventListener("touchend", (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 50) showLightbox(currentIndex + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  // Plan a Visit Modal
  const visitModal = document.getElementById("visit-modal");
  const visitClose = document.getElementById("visit-modal-close");
  const visitBtns = [
    document.getElementById("open-visit-btn"),
    document.getElementById("open-visit-btn-2"),
  ].filter(Boolean);

  function openVisitModal() {
    if (!visitModal) return;
    visitModal.classList.add("open");
    visitModal.setAttribute("aria-hidden", "false");
  }
  function closeVisitModal() {
    if (!visitModal) return;
    visitModal.classList.remove("open");
    visitModal.setAttribute("aria-hidden", "true");
  }

  visitBtns.forEach((btn) => btn.addEventListener("click", openVisitModal));
  if (visitClose) visitClose.addEventListener("click", closeVisitModal);
  if (visitModal) {
    visitModal.addEventListener("click", (e) => {
      if (e.target === visitModal) closeVisitModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (lightbox && lightbox.classList.contains("open")) {
      if (e.key === "ArrowRight") showLightbox(currentIndex + 1);
      if (e.key === "ArrowLeft") showLightbox(currentIndex - 1);
    }
    if (e.key === "Escape") {
      closeLightbox();
      closeVisitModal();
      setMenuOpen(false);
    }
  });

  const openEmail = (subject, body) => {
    window.location.href = "mailto:Agnesmakungu45@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  };

  // Visit Form Submission
  const visitForm = document.getElementById("visit-form");
  if (visitForm) {
    visitForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("visit-name").value.trim();
      const service = document.getElementById("visit-date").value;
      if (!name) {
        showToast("Please enter your name so we can welcome you.");
        return;
      }
      const phone = document.getElementById("visit-phone").value.trim();
      openEmail("Planned visit: " + name, `Name: ${name}\nPhone: ${phone}\nService: ${service}`);
      visitForm.reset();
      closeVisitModal();
      showToast("Your email app is opening. Press Send to complete.");
    });
  }

  // Contact Form Submission
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("sender-name").value.trim();
      if (!name) {
        showToast("Please fill in your name before sending.");
        return;
      }
      const reply = document.getElementById("sender-phone").value.trim();
      const msg = document.getElementById("sender-message").value.trim();
      openEmail("Website message from " + name, `${msg}\n\nName: ${name}\nContact: ${reply}`);
      contactForm.reset();
      showToast("Your email app is opening. Press Send to complete.");
    });
  }
});

// Play one video at a time
document.addEventListener("play", (e) => {
  document.querySelectorAll("video").forEach((v) => { if (v !== e.target) v.pause(); });
}, true);
