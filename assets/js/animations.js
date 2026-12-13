/* ==========================================================================
   animations.js — ambient hearts/particles canvas, scroll reveals, parallax.
   Pure vanilla JS. Everything degrades gracefully:
   - no canvas support        → nothing is drawn
   - prefers-reduced-motion   → canvas stays off, reveals are instant
   ========================================================================== */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------------------
     1. Scroll reveal — adds .is-visible when elements enter the viewport.
     ---------------------------------------------------------------------- */
  function initReveals() {
    const targets = document.querySelectorAll("[data-reveal], [data-reveal-stagger]");
    if (!targets.length) return;

    // No IntersectionObserver (very old browser): show everything.
    if (!("IntersectionObserver" in window) || reduceMotion) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target); // reveal once
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ----------------------------------------------------------------------
     2. Hero parallax — the background drifts slower than the page scroll.
     ---------------------------------------------------------------------- */
  function initParallax() {
    const bg = document.getElementById("hero-bg");
    if (!bg || reduceMotion) return;

    let ticking = false;

    function update() {
      const y = window.scrollY;
      // Only work while the hero is on screen.
      if (y < window.innerHeight * 1.2) {
        bg.style.transform = `translate3d(0, ${y * 0.28}px, 0) scale(1.06)`;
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
  }

  /* ----------------------------------------------------------------------
     3. Ambient canvas — floating hearts + glowing particles.
     ---------------------------------------------------------------------- */
  function initAmbientCanvas() {
    const canvas = document.getElementById("ambient-canvas");
    if (!canvas || reduceMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return; // canvas unsupported → skip silently

    let width = 0;
    let height = 0;
    let dpr = 1;
    let hearts = [];
    let particles = [];
    let rafId = 0;

    const HEART_COUNT = window.innerWidth < 768 ? 9 : 16;
    const PARTICLE_COUNT = window.innerWidth < 768 ? 26 : 48;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2); // cap for perf
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makeHeart() {
      return {
        x: Math.random() * width,
        y: height + Math.random() * height * 0.4,
        size: 8 + Math.random() * 16,
        speed: 0.25 + Math.random() * 0.55,
        sway: Math.random() * Math.PI * 2,
        swayAmp: 0.4 + Math.random() * 0.9,
        alpha: 0.12 + Math.random() * 0.3,
        color: Math.random() > 0.5 ? "232, 93, 131" : "245, 166, 200",
      };
    }

    function makeParticle() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.6 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.08 - Math.random() * 0.3,
        alpha: 0.15 + Math.random() * 0.5,
        twinkle: Math.random() * Math.PI * 2,
        color: Math.random() > 0.35 ? "231, 197, 138" : "245, 166, 200",
      };
    }

    function drawHeart(x, y, size, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size / 20, size / 20);
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(-10, -4, -6, -12, 0, -6);
      ctx.bezierCurveTo(6, -12, 10, -4, 0, 6);
      ctx.closePath();
      ctx.fillStyle = `rgba(${color}, ${alpha})`;
      ctx.shadowColor = `rgba(${color}, ${alpha})`;
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.restore();
    }

    function frame(time) {
      ctx.clearRect(0, 0, width, height);

      // Floating hearts (rise upward with a gentle sway)
      hearts.forEach((h) => {
        h.y -= h.speed;
        h.sway += 0.012;
        const x = h.x + Math.sin(h.sway) * 18 * h.swayAmp;
        if (h.y < -40) {
          Object.assign(h, makeHeart(), { y: height + 30 });
        }
        drawHeart(x, h.y, h.size, h.color, h.alpha);
      });

      // Glowing particles (slow drift + twinkle)
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.twinkle += 0.03;
        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const tw = 0.55 + Math.sin(p.twinkle) * 0.45;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha * tw})`;
        ctx.shadowColor = `rgba(${p.color}, ${p.alpha * tw})`;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      rafId = requestAnimationFrame(frame);
    }

    function start() {
      if (!rafId) rafId = requestAnimationFrame(frame);
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    resize();
    hearts = Array.from({ length: HEART_COUNT }, makeHeart);
    particles = Array.from({ length: PARTICLE_COUNT }, makeParticle);
    start();

    // Pause when the tab is hidden — saves battery and CPU.
    document.addEventListener("visibilitychange", () => {
      document.hidden ? stop() : start();
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 180);
    });
  }

  /* ----------------------------------------------------------------------
     Boot
     ---------------------------------------------------------------------- */
  function boot() {
    initReveals();
    initParallax();
    initAmbientCanvas();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
