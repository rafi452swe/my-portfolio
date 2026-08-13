"use strict";
emailjs.init("_LOZz3U0Is0gTdWHK");

/* ============================================================
   UTILITIES
   ============================================================ */
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

/* ============================================================
   1. LOADING SCREEN
   Injects the overlay described in style.css (.loading-screen,
   .loading-mark, .loading-bar) and fades it out once the window
   has fully loaded.
   ============================================================ */
function initLoadingScreen() {
  const loadingScreen = document.createElement("div");
  loadingScreen.className = "loading-screen";
  loadingScreen.setAttribute("data-js", "loading-screen");
  loadingScreen.innerHTML = `
    <div class="loading-mark">RA</div>
    <div class="loading-bar"><span></span></div>
  `;
  document.body.prepend(loadingScreen);

  const hideLoadingScreen = () => {
    loadingScreen.classList.add("is-hidden");
    window.setTimeout(() => loadingScreen.remove(), 800);
  };

  if (document.readyState === "complete") {
    window.setTimeout(hideLoadingScreen, 400);
  } else {
    window.addEventListener("load", () => {
      window.setTimeout(hideLoadingScreen, 400);
    });
  }
}

/* ============================================================
   2. TYPING ANIMATION
   Types out the existing .console-body markup character by
   character while preserving its syntax-token <span> classes
   (.tok-kw, .tok-str, .tok-comment, .tok-key), then flags the
   element with .is-typed when finished.
   ============================================================ */
function initTypingEffect() {
  const consoleBody = $('[data-js="theme-console"] .console-body');
  if (!consoleBody) return;

  const codeEl = $("code", consoleBody);
  if (!codeEl) return;

  const escapeHTML = (str) =>
    str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // Flatten the original nodes (text + syntax-highlighted spans) into
  // an ordered list of { character, className } tokens.
  const tokens = [];
  codeEl.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent.split("").forEach((ch) => tokens.push({ ch, cls: null }));
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const cls = node.className;
      node.textContent.split("").forEach((ch) => tokens.push({ ch, cls }));
    }
  });

  if (!tokens.length) return;

  codeEl.textContent = "";

  const renderUpTo = (count) => {
    let html = "";
    let i = 0;
    while (i < count) {
      const cls = tokens[i].cls;
      let chunk = "";
      while (i < count && tokens[i].cls === cls) {
        chunk += escapeHTML(tokens[i].ch);
        i += 1;
      }
      html += cls ? `<span class="${cls}">${chunk}</span>` : chunk;
    }
    codeEl.innerHTML = html;
  };

  let index = 0;
  const speed = prefersReducedMotion ? 0 : 14;

  const typeNextChar = () => {
    index += 1;
    renderUpTo(index);
    if (index < tokens.length) {
      window.setTimeout(typeNextChar, speed);
    } else {
      consoleBody.classList.add("is-typed");
    }
  };

  if (prefersReducedMotion) {
    renderUpTo(tokens.length);
    consoleBody.classList.add("is-typed");
  } else {
    window.setTimeout(typeNextChar, 600);
  }
}

/* ============================================================
   3. SCROLL REVEAL ANIMATION (Intersection Observer)
   Adds .is-visible to every [data-js="reveal"] element once it
   enters the viewport. This is also what triggers the CSS-driven
   "skill bar" tag fill inside the Skills section.
   ============================================================ */
function initScrollReveal() {
  const revealEls = $$('[data-js="reveal"]');
  if (!revealEls.length) return;

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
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
    { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* ============================================================
   4. STICKY NAVBAR
   Toggles .is-scrolled on .site-header (already position: sticky
   in CSS) to raise it visually once the page has scrolled.
   ============================================================ */
function initStickyNavbar() {
  const header = $(".site-header");
  if (!header) return;

  const updateHeaderState = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  };

  window.addEventListener("scroll", updateHeaderState, { passive: true });
  updateHeaderState();
}

/* ============================================================
   5. ACTIVE NAVIGATION HIGHLIGHT
   Watches the sections targeted by .nav-list [data-js="nav-link"]
   and toggles .is-active on the matching nav link.
   ============================================================ */
function initActiveNavHighlight() {
  const navLinks = $$('.nav-list [data-js="nav-link"]');
  if (!navLinks.length) return;

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!sections.length) return;

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ============================================================
   6. MOBILE NAVIGATION TOGGLE
   Drives the real aria-expanded attribute on [data-js="nav-toggle"]
   (CSS animates the hamburger off this attribute) and toggles
   .is-open on #main-nav for the slide-in mobile panel.
   ============================================================ */
function initMobileNav() {
  const toggle = $('[data-js="nav-toggle"]');
  const nav = document.getElementById("main-nav");
  if (!toggle || !nav) return;

  const closeNav = () => {
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  };

  const openNav = () => {
    toggle.setAttribute("aria-expanded", "true");
    nav.classList.add("is-open");
  };

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeNav();
    } else {
      openNav();
    }
  });

  $$('[data-js="nav-link"]', nav).forEach((link) => {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("click", (event) => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    if (isOpen && !nav.contains(event.target) && !toggle.contains(event.target)) {
      closeNav();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
  });
}

/* ============================================================
   7. SMOOTH SCROLLING
   Handles every [data-js="nav-link"] element (nav items, hero
   CTAs, and the scroll cue all share this hook), offsetting the
   scroll target by the sticky header's height.
   ============================================================ */
function initSmoothScroll() {
  const header = $(".site-header");
  const links = $$('[data-js="nav-link"]');
  if (!links.length) return;

  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return;

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();

      const headerHeight = header ? header.offsetHeight : 0;
      const top =
        target.getBoundingClientRect().top + window.scrollY - headerHeight - 12;

      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  });
}

/* ============================================================
   8. ANIMATED SKILL BARS
   The actual "fill" animation lives in style.css, keyed off the
   Skills section's [data-js="reveal"].is-visible state (see
   initScrollReveal). Here we stagger each existing .tag element's
   transition-delay so the pills fill in sequence rather than all
   at once.
   ============================================================ */
function initSkillBars() {
  const tags = $$(".skill-card .tag");
  if (!tags.length) return;

  tags.forEach((tag, index) => {
    tag.style.transitionDelay = prefersReducedMotion
      ? "0ms"
      : `${(index % 10) * 70}ms`;
  });
}

/* ============================================================
   9. ANIMATED COUNTERS
   Counts each [data-js="counter"] element up to its data-target,
   respecting data-decimals, once it scrolls into view.
   ============================================================ */
function initCounters() {
  const counters = $$('[data-js="counter"]');
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.target || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);

    if (prefersReducedMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }

    const duration = 1500;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toFixed(decimals);
      }
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach((el) => observer.observe(el));
}

/* ============================================================
   10. PROJECT CARD 3D HOVER EFFECT
   Tracks the pointer over each .project-card to drive the CSS
   custom properties --rx/--ry (tilt) and --mx/--my (local glow
   position) already wired up in style.css.
   ============================================================ */
function initProjectTilt() {
  if (prefersReducedMotion) return;

  const cards = $$(".project-card");
  if (!cards.length) return;

  cards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;

      const tiltX = (py - 0.5) * -14; // feeds rotateX via --ry
      const tiltY = (px - 0.5) * 14; // feeds rotateY via --rx

      card.style.setProperty("--ry", `${tiltX}deg`);
      card.style.setProperty("--rx", `${tiltY}deg`);
      card.style.setProperty("--mx", `${px * 100}%`);
      card.style.setProperty("--my", `${py * 100}%`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
    });
  });
}

/* ============================================================
   11. MOUSE GLOW EFFECT
   Injects the fixed .mouse-glow element described in style.css
   and updates its --mx/--my custom properties to follow the
   cursor across the whole page.
   ============================================================ */
function initMouseGlow() {
  if (prefersReducedMotion) return;
  if (window.matchMedia("(pointer: coarse)").matches) return; // no cursor on touch

  const glow = document.createElement("div");
  glow.className = "mouse-glow";
  glow.setAttribute("data-js", "mouse-glow");
  glow.setAttribute("aria-hidden", "true");
  document.body.appendChild(glow);

  window.addEventListener(
    "pointermove",
    (event) => {
      glow.style.setProperty("--mx", `${event.clientX}px`);
      glow.style.setProperty("--my", `${event.clientY}px`);
    },
    { passive: true }
  );
}

/* ============================================================
   12. SCROLL PROGRESS BAR
   Injects the .scroll-progress / .scroll-progress-bar elements
   described in style.css and updates --scroll-percent as the
   page is scrolled.
   ============================================================ */
function initScrollProgress() {
  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("data-js", "scroll-progress");

  const bar = document.createElement("span");
  bar.className = "scroll-progress-bar";
  progress.appendChild(bar);
  document.body.prepend(progress);

  const updateProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.setProperty("--scroll-percent", `${percent}%`);
  };

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();
}

/* ============================================================
   13. BACK TO TOP BUTTON
   Pins [data-js="back-to-top"] to the viewport (via the existing
   .is-fixed CSS variant) once the user has scrolled down, and
   scrolls smoothly to the top on click.
   ============================================================ */
function initBackToTop() {
  const button = $('[data-js="back-to-top"]');
  if (!button) return;

  const updateVisibility = () => {
    button.classList.toggle("is-fixed", window.scrollY > 480);
  };

  window.addEventListener("scroll", updateVisibility, { passive: true });
  updateVisibility();

  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });
}

/* ============================================================
   14. CONTACT FORM VALIDATION
   Validates #name, #email, #message inside [data-js="contact-form"]
   and reports results through [data-js="form-status"].
   ============================================================ */
function initContactForm() {
  const form = $('[data-js="contact-form"]');
  if (!form) return;

  const status = $('[data-js="form-status"]', form);
  const nameField = $("#name", form);
  const emailField = $("#email", form);
  const messageField = $("#message", form);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setStatus = (message, state) => {
    if (!status) return;
    status.textContent = message;
    if (state) {
      status.setAttribute("data-state", state);
    } else {
      status.removeAttribute("data-state");
    }
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!nameField || !nameField.value.trim()) {
        setStatus("Please enter your name.", "error");
        nameField?.focus();
        return;
    }

    if (!emailField || !emailPattern.test(emailField.value.trim())) {
        setStatus("Please enter a valid email address.", "error");
        emailField?.focus();
        return;
    }

    if (!messageField || !messageField.value.trim()) {
        setStatus("Please add a short message.", "error");
        messageField?.focus();
        return;
    }

    setStatus("Sending...", null);

    emailjs.sendForm(
    "service_z6zj0yj",
    "template_80e0gy3",
    form
)
    .then(() => {
        setStatus("✅ Message sent successfully!", "success");
        form.reset();
    })
    .catch((error) => {
    console.log(error);
    console.log(JSON.stringify(error));
    setStatus("❌ Failed to send message. Please try again.", "error");
});
});
}

/* ============================================================
   15. INTERSECTION OBSERVER ANIMATIONS (shared bootstrap)
   Central entry point wiring up every module above. Scroll reveal
   and animated counters are themselves powered by
   IntersectionObserver instances created in their own modules.
   ============================================================ */
function initPortfolio() {
  initLoadingScreen();
  initTypingEffect();
  initScrollReveal();
  initStickyNavbar();
  initActiveNavHighlight();
  initMobileNav();
  initSmoothScroll();
  initSkillBars();
  initCounters();
  initProjectTilt();
  initMouseGlow();
  initScrollProgress();
  initBackToTop();
  initContactForm();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPortfolio);
} else {
  initPortfolio();
}