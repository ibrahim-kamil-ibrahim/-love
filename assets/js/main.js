/* ==========================================================================
   main.js — navigation, header state, scroll progress, love-letter opening,
   reason-card flips, footer year. Works on both index.html and gallery.html.
   ========================================================================== */

(function () {
  "use strict";

  /* ----------------------------------------------------------------------
     1. Mobile navigation
     ---------------------------------------------------------------------- */
  function initNav() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;

    function close() {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    }

    function open() {
      nav.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
    }

    toggle.addEventListener("click", () => {
      nav.classList.contains("is-open") ? close() : open();
    });

    // Close after choosing a link.
    nav.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", close);
    });

    // Close on Escape.
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) close();
    });

    // Close when tapping outside the menu.
    document.addEventListener("click", (e) => {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        close();
      }
    });
  }

  /* ----------------------------------------------------------------------
     2. Header shadow + scroll progress bar + active nav link
     ---------------------------------------------------------------------- */
  function initScrollUi() {
    const header = document.getElementById("site-header");
    const bar = document.getElementById("scroll-progress-bar");
    let ticking = false;

    function update() {
      const y = window.scrollY;

      if (header) header.classList.toggle("is-scrolled", y > 24);

      if (bar) {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const pct = max > 0 ? (y / max) * 100 : 0;
        bar.style.width = pct + "%";
      }

      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );

    update();

    // Highlight the section currently in view (homepage only).
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".site-nav .nav-link[href^='#']");
    if (!sections.length || !navLinks.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        });
      },
      { threshold: 0.45 }
    );

    sections.forEach((s) => observer.observe(s));
  }

  /* ----------------------------------------------------------------------
     3. Love letter opening / folding
     ---------------------------------------------------------------------- */
  function initLetter() {
    const envelope = document.getElementById("envelope");
    const openBtn = document.getElementById("open-letter-btn");
    const closeBtn = document.getElementById("close-letter-btn");
    const paper = document.getElementById("letter-paper");
    if (!envelope || !openBtn) return;

    openBtn.addEventListener("click", () => {
      envelope.classList.add("is-open");
      if (paper) paper.setAttribute("aria-hidden", "false");

      // Move focus into the letter for keyboard/screen-reader users.
      const salutation = envelope.querySelector(".letter-salutation");
      if (salutation) {
        salutation.setAttribute("tabindex", "-1");
        salutation.focus({ preventScroll: false });
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        envelope.classList.remove("is-open");
        if (paper) paper.setAttribute("aria-hidden", "true");
        openBtn.focus();
        // Bring the envelope back into view after folding.
        envelope.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }

  /* ----------------------------------------------------------------------
     4. "Why I love you" cards — tap / keyboard flip (hover handled in CSS)
     ---------------------------------------------------------------------- */
  function initReasonCards() {
    const cards = document.querySelectorAll(".reason-card");
    cards.forEach((card) => {
      const flip = () => card.classList.toggle("is-flipped");

      card.addEventListener("click", flip);

      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          flip();
        }
      });
    });
  }

  /* ----------------------------------------------------------------------
     5. Footer year — always correct, no hardcoding
     ---------------------------------------------------------------------- */
  function initYear() {
    const el = document.getElementById("current-year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  /* ----------------------------------------------------------------------
     Boot
     ---------------------------------------------------------------------- */
  function boot() {
    initNav();
    initScrollUi();
    initLetter();
    initReasonCards();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
