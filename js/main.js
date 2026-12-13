"use strict";

const config = window.SITE_CONFIG;

if (!config) {
  throw new Error("Site configuration is missing. Load js/site-config.js before js/main.js.");
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function isSafeUrl(value) {
  if (typeof value !== "string" || value.trim() === "") return false;
  const url = value.trim();
  return /^(https?:\/\/|mailto:|tel:|\/|\.{1,2}\/|assets\/)/i.test(url);
}

function attachUrl(element, url) {
  element.href = url.trim();
  if (/^https?:\/\//i.test(url.trim())) {
    element.target = "_blank";
    element.rel = "noopener noreferrer";
  }
}

function disableAction(element, message) {
  const placeholder = document.createElement("span");
  const isButton = element.classList.contains("button");
  placeholder.className = `${element.className} ${isButton ? "button-disabled" : "link-unavailable"}`;
  placeholder.setAttribute("aria-disabled", "true");
  placeholder.setAttribute("aria-label", `${element.textContent.trim()} — ${message}`);
  placeholder.textContent = element.textContent.trim();
  element.replaceWith(placeholder);

  const note = document.createElement("small");
  note.className = "unavailable-note";
  note.textContent = message;
  placeholder.append(note);
}

function configureLinks() {
  document.querySelectorAll("[data-config-link]").forEach((element) => {
    const key = element.dataset.configLink;
    const url = config.links[key];

    if (typeof url === "string" && url.trim() !== "") {
      if (isSafeUrl(url)) {
        attachUrl(element, url);
      } else {
        console.error(`Invalid URL configured for ${key}.`);
        disableAction(element, "الرابط غير صالح؛ راجع js/site-config.js.");
      }
      return;
    }

    disableAction(element, key === "LINK-01"
      ? "يضاف رابط الشراكة بعد تزويدنا بالرابط الفعلي."
      : `الرابط ${key} غير متوفر حالياً.`);
  });

  document.querySelectorAll("[data-config-social]").forEach((element) => {
    const url = config.social[element.dataset.configSocial];
    if (typeof url === "string" && url.trim() !== "" && isSafeUrl(url)) {
      attachUrl(element, url);
    } else {
      disableAction(element, `رابط ${element.dataset.configSocial} غير متوفر حالياً.`);
    }
  });
}

function configureImages() {
  document.querySelectorAll("[data-config-image]").forEach((image) => {
    const path = config.assets[image.dataset.configImage];
    if (typeof path !== "string" || path.trim() === "") return;

    image.addEventListener("load", () => {
      image.hidden = false;
      image.parentElement.classList.add("media-loaded");
      const placeholder = image.parentElement.querySelector(".media-placeholder");
      if (placeholder) placeholder.hidden = true;
    }, { once: true });

    image.addEventListener("error", () => {
      image.hidden = true;
      console.error(`Could not load configured image ${image.dataset.configImage}: ${path}`);
    }, { once: true });

    image.src = path.trim();
  });
}

function configureVideos() {
  document.querySelectorAll("[data-config-video-player]").forEach((player) => {
    const key = player.dataset.configVideoPlayer;
    const path = config.videos[key];
    if (typeof path !== "string" || path.trim() === "") return;

    player.addEventListener("loadedmetadata", () => {
      player.hidden = false;
      const placeholder = player.parentElement.querySelector(".media-placeholder");
      if (placeholder) placeholder.hidden = true;
    }, { once: true });

    player.addEventListener("error", () => {
      player.hidden = true;
      console.error(`Could not load configured video ${key}: ${path}`);
    }, { once: true });

    player.src = path.trim();
    player.load();
  });

  let unavailableTutorials = 0;
  document.querySelectorAll("[data-config-video]").forEach((element) => {
    const key = element.dataset.configVideo;
    const path = config.videos[key];

    if (typeof path === "string" && path.trim() !== "" && isSafeUrl(path)) {
      attachUrl(element, path);
      element.target = "_blank";
      element.rel = "noopener noreferrer";
      return;
    }

    if (typeof path === "string" && path.trim() !== "") {
      console.error(`Invalid video URL configured for ${key}.`);
    }
    unavailableTutorials += 1;
    disableAction(element, "يضاف الفيديو عند توفره.");
  });

  const status = document.querySelector("#tutorial-status");
  if (status && unavailableTutorials > 0) {
    status.hidden = false;
    status.textContent = "روابط الشروحات غير متوفرة حالياً؛ ستظهر هنا عند إضافتها في js/site-config.js.";
  }
}

function configureStats() {
  document.querySelectorAll("[data-count]").forEach((element) => {
    const key = element.dataset.count;
    const value = config.stats[key];
    if (Number.isFinite(value) && value >= 0) {
      element.dataset.countValue = String(value);
      element.textContent = value.toLocaleString("en-US");
    } else {
      console.error(`Invalid statistic configured for ${key}.`);
    }
  });
}

function animateCount(element) {
  if (element.dataset.counted === "true") return;
  element.dataset.counted = "true";
  const target = Number(element.dataset.countValue);
  if (!Number.isFinite(target)) return;
  if (reducedMotion) {
    element.textContent = target.toLocaleString("en-US");
    return;
  }

  const duration = 1250;
  const start = performance.now();
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(target * eased).toLocaleString("en-US");
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function configureRevealsAndStats() {
  const revealElements = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
    document.querySelectorAll("[data-count-value]").forEach((element) => animateCount(element));
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      entry.target.querySelectorAll("[data-count-value]").forEach(animateCount);
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.14 });

  revealElements.forEach((element) => observer.observe(element));
  document.querySelectorAll("[data-count-value]").forEach((element) => {
    if (!element.closest(".reveal")) animateCount(element);
  });
}

function configureNavigation() {
  const menuToggle = document.querySelector(".menu-toggle");
  const primaryNav = document.querySelector("#primary-nav");
  if (!menuToggle || !primaryNav) return;

  function closeMenu() {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "فتح قائمة التنقل");
    primaryNav.classList.remove("is-open");
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "فتح قائمة التنقل" : "إغلاق قائمة التنقل");
    primaryNav.classList.toggle("is-open", !isOpen);
  });

  primaryNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  document.addEventListener("click", (event) => {
    if (!primaryNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });
}

function configureStickyHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const syncHeaderState = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
  syncHeaderState();
  window.addEventListener("scroll", syncHeaderState, { passive: true });
}

function configureFloatingCta() {
  const floating = document.querySelector(".mobile-cta");
  if (!floating) return;
  const protectedContent = document.querySelectorAll(".market-visual, .coach-visual, .event-frame, .platform-shell, .conditions-steps, .beginner-warning, .journey-card, .video-frame");
  let scheduled = false;

  function updateVisibility() {
    scheduled = false;
    const button = floating.getBoundingClientRect();
    const overlaps = Array.from(protectedContent).some((element) => {
      const box = element.getBoundingClientRect();
      return button.left < box.right && button.right > box.left && button.top < box.bottom && button.bottom > box.top;
    });
    floating.classList.toggle("is-obscured", overlaps);
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateVisibility);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  updateVisibility();
}

function configureBackToTop() {
  const button = document.querySelector(".back-to-top");
  if (!button) return;
  button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));
  window.addEventListener("scroll", () => {
    button.classList.toggle("is-visible", window.scrollY > 500);
  }, { passive: true });
}

configureLinks();
configureImages();
configureVideos();
configureStats();
configureRevealsAndStats();
configureNavigation();
configureStickyHeader();
configureFloatingCta();
configureBackToTop();

const yearElement = document.querySelector("#current-year");
if (yearElement) yearElement.textContent = String(new Date().getFullYear());
