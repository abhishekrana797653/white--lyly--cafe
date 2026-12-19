/* ==========================================================================
   WHITE LILY CAFÉ — Shared Interactive Behaviors
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initStickyHeader();
  initMobileNav();
  initScrollReveal();
  initMenuFilterAndModal();
  initGalleryAndLightbox();
  initImageFallbacks();
});

/**
 * Provides local White Lily photography fallbacks if any external image fails to load.
 */
function initImageFallbacks() {
  const categoryFallbacks = {
    coffee: "images/latte-art.jpg",
    "non-coffee": "images/coffee-preparation.jpg",
    breakfast: "images/aesthetic-table.jpg",
    desserts: "images/dessert-counter.jpg",
    food: "images/dessert-counter.jpg",
    interiors: "images/hero-cafe-interior.jpg",
    moments: "images/aesthetic-table.jpg",
  };

  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      if (img.dataset.fallbackApplied === "true") return;
      img.dataset.fallbackApplied = "true";
      const container = img.closest("[data-category]");
      const category = container ? container.dataset.category : "";
      img.src = categoryFallbacks[category] || "images/aesthetic-table.jpg";
    });
  });
}

/**
 * Adds subtle visual state to header on scroll.
 */
function initStickyHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const updateHeaderState = () => {
    if (window.scrollY > 24) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  };

  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });
}

/**
 * Mobile hamburger navigation drawer with Escape & resize handling.
 */
function initMobileNav() {
  const toggleBtn = document.querySelector(".nav-toggle");
  const mobileDrawer = document.querySelector(".nav-mobile");
  if (!toggleBtn || !mobileDrawer) return;

  const mobileLinks = mobileDrawer.querySelectorAll("a");

  const setMenuState = (open) => {
    toggleBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    mobileDrawer.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  toggleBtn.addEventListener("click", () => {
    const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
    setMenuState(!isExpanded);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => {
      setMenuState(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
      setMenuState(false);
      toggleBtn.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 900 && mobileDrawer.classList.contains("is-open")) {
      setMenuState(false);
    }
  });
}

/**
 * Subtle fade-in reveal on scroll using IntersectionObserver.
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal");
  if (!revealElements.length) return;

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      root: null,
      threshold: 0.08,
      rootMargin: "0px 0px -30px 0px",
    }
  );

  revealElements.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      el.classList.add("is-visible");
    } else {
      observer.observe(el);
    }
  });
}

/**
 * Home Page: Menu category filters & Full Menu Sheet modal.
 */
function initMenuFilterAndModal() {
  const menuSection = document.getElementById("menu");
  if (!menuSection) return;

  const filterButtons = menuSection.querySelectorAll(".filter-pill[data-filter]");
  const menuCards = menuSection.querySelectorAll(".menu-card[data-category]");
  const viewFullMenuBtn = document.getElementById("view-full-menu-btn");
  const fullMenuModal = document.getElementById("full-menu-modal");

  const applyFilter = (category) => {
    filterButtons.forEach((btn) => {
      const isMatch = btn.dataset.filter === category;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });

    menuCards.forEach((card) => {
      const cardCat = card.dataset.category;
      const shouldShow =
        category === "all"
          ? true
          : cardCat === category;

      card.classList.toggle("is-hidden", !shouldShow);
      if (shouldShow && card.classList.contains("reveal")) {
        card.classList.add("is-visible");
      }
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.dataset.filter || "all");
    });
  });

  if (viewFullMenuBtn && fullMenuModal) {
    const closeBtn = fullMenuModal.querySelector(".menu-modal__close");
    let lastTrigger = null;

    const openModal = () => {
      lastTrigger = document.activeElement;
      applyFilter("all");
      fullMenuModal.classList.add("is-open");
      fullMenuModal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
      fullMenuModal.classList.remove("is-open");
      fullMenuModal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    };

    viewFullMenuBtn.addEventListener("click", openModal);

    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    fullMenuModal.addEventListener("click", (event) => {
      if (event.target === fullMenuModal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && fullMenuModal.classList.contains("is-open")) {
        closeModal();
      }
    });
  }
}

/**
 * Gallery Page: Category filters and responsive accessible Lightbox.
 */
function initGalleryAndLightbox() {
  const gallerySection = document.getElementById("gallery-showcase");
  if (!gallerySection) return;

  const filterButtons = gallerySection.querySelectorAll(".filter-pill[data-filter]");
  const galleryItems = Array.from(gallerySection.querySelectorAll(".gallery-item"));
  const countLabel = document.getElementById("gallery-visible-count");

  const lightbox = document.getElementById("gallery-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const closeBtn = lightbox ? lightbox.querySelector(".lightbox__close") : null;
  const prevBtn = lightbox ? lightbox.querySelector(".lightbox__nav--prev") : null;
  const nextBtn = lightbox ? lightbox.querySelector(".lightbox__nav--next") : null;

  let activeIndex = 0;
  let lastFocusedTrigger = null;

  const getVisibleItems = () =>
    galleryItems.filter((item) => !item.classList.contains("is-hidden"));

  const updateCount = () => {
    if (!countLabel) return;
    const count = getVisibleItems().length;
    countLabel.textContent = `Showing ${count} ${count === 1 ? "moment" : "moments"}`;
  };

  const applyGalleryFilter = (category) => {
    filterButtons.forEach((btn) => {
      const isMatch = btn.dataset.filter === category;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });

    galleryItems.forEach((item) => {
      const show = category === "all" || item.dataset.category === category;
      item.classList.toggle("is-hidden", !show);
      if (show && item.classList.contains("reveal")) {
        item.classList.add("is-visible");
      }
    });

    updateCount();
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyGalleryFilter(btn.dataset.filter || "all");
    });
  });

  updateCount();

  if (!lightbox || !lightboxImg) return;

  const renderLightboxSlide = (index) => {
    const visible = getVisibleItems();
    if (!visible.length) return;

    activeIndex = (index + visible.length) % visible.length;
    const currentItem = visible[activeIndex];
    const sourceImg = currentItem.querySelector("img");
    const title = currentItem.dataset.title || sourceImg?.alt || "White Lily Moment";

    if (sourceImg) {
      lightboxImg.src = sourceImg.src;
      lightboxImg.alt = sourceImg.alt;
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = title;
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${activeIndex + 1} / ${visible.length}`;
    }
  };

  const openLightbox = (itemElement) => {
    const visible = getVisibleItems();
    const index = visible.indexOf(itemElement);
    if (index === -1) return;

    lastFocusedTrigger = document.activeElement;
    renderLightboxSlide(index);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  };

  galleryItems.forEach((item) => {
    const btn = item.querySelector(".gallery-item__btn");
    if (btn) {
      btn.addEventListener("click", () => openLightbox(item));
    }
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => renderLightboxSlide(activeIndex - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => renderLightboxSlide(activeIndex + 1));
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", closeLightbox);
  }

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox || event.target.classList.contains("lightbox__dialog")) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      renderLightboxSlide(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      renderLightboxSlide(activeIndex + 1);
    }
  });
}
