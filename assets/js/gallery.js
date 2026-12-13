/* ==========================================================================
   gallery.js — secret-code gate, image grid, categories, fullscreen viewer,
   zoom, slideshow, keyboard + touch navigation.

   ── HOW TO ADD YOUR MEMORIES ──────────────────────────────────────────────
   1. Drop photos into the  image/  folder, videos into the  video/  folder.
   2. Add an entry to  galleryImages  below (one object per file).
      type: "image" for photos, "video" for mp4/webm.
   3. Categories: "favorite" | "beautiful" | "special".
   4. Replace the demo code in  GATE_CODE  with your own secret word.

   NOTE (honest by design): this is a client-side code gate for a
   frontend-only site — it is a charming "closed door", not real security.
   ========================================================================== */

(function () {
  "use strict";

  /* ======================================================================
     CONFIGURATION — edit these two things
     ====================================================================== */

  // Demo secret code (case-insensitive after trimming).
  const GATE_CODE = "FIRDOWSA2026";

  // How long the unlocked state is remembered (session only — closes with tab).
  const UNLOCK_KEY = "ibrahim-firdowsa-gallery-unlocked";

  // The media array - every photo from image/ and every video from video/.
  // Edit titles, descriptions and categories freely.
  const galleryImages = [
    { src: "image/photo_2026-12-13_10-32-02.jpg", type: "image", category: "favorite", title: "A Beautiful Memory", description: "A moment worth remembering." },
    { src: "image/photo_2026-12-13_10-32-18.jpg", type: "image", category: "beautiful", title: "Forever In My Heart", description: "Every memory has a special place." },
    { src: "image/photo_2026-12-13_10-32-35.jpg", type: "image", category: "special", title: "Golden Hours", description: "Light, laughter and you." },
    { src: "image/photo_2026-12-13_10-32-46.jpg", type: "image", category: "favorite", title: "The Way You Smile", description: "My favourite view in the world." },
    { src: "image/photo_2026-12-13_10-32-59.jpg", type: "image", category: "beautiful", title: "Our Quiet Moments", description: "Silence has never sounded so sweet." },
    { src: "image/photo_2026-12-13_14-45-43.jpg", type: "image", category: "special", title: "Under One Sky", description: "Different paths, one story." },
    { src: "image/photo_2026-12-13_14-45-46.jpg", type: "image", category: "favorite", title: "Your Laugh", description: "Where time slows down." },
    { src: "image/photo_2026-12-13_14-45-52.jpg", type: "image", category: "beautiful", title: "Held Close", description: "Made beautiful by love." },
    { src: "image/photo_2026-12-13_14-45-54.jpg", type: "image", category: "special", title: "Evening Glow", description: "A moment worth remembering." },
    { src: "image/photo_2026-12-13_14-45-56.jpg", type: "image", category: "favorite", title: "Just Us Two", description: "Every memory has a special place." },
    { src: "image/photo_2026-12-13_14-45-59.jpg", type: "image", category: "beautiful", title: "A Promise Kept", description: "Light, laughter and you." },
    { src: "image/photo_2026-12-13_14-46-01.jpg", type: "image", category: "special", title: "Still Beginning", description: "My favourite view in the world." },
    { src: "image/photo_2026-12-13_14-46-03.jpg", type: "image", category: "favorite", title: "First Light", description: "Silence has never sounded so sweet." },
    { src: "image/photo_2026-12-13_14-46-07.jpg", type: "image", category: "beautiful", title: "Softly, Always", description: "Different paths, one story." },
    { src: "image/photo_2026-12-13_14-46-10.jpg", type: "image", category: "special", title: "The Sweetest Day", description: "Where time slows down." },
    { src: "image/photo_2026-12-13_14-46-13.jpg", type: "image", category: "favorite", title: "Hand in Hand", description: "Made beautiful by love." },
    { src: "image/photo_2026-12-13_14-46-15.jpg", type: "image", category: "beautiful", title: "Where I Belong", description: "A moment worth remembering." },
    { src: "image/photo_2026-12-13_14-46-19.jpg", type: "image", category: "special", title: "Little Everyday Magic", description: "Every memory has a special place." },
    { src: "image/photo_2026-12-13_14-46-22.jpg", type: "image", category: "favorite", title: "Hearts Aligned", description: "Light, laughter and you." },
    { src: "image/photo_2026-12-13_14-46-30.jpg", type: "image", category: "beautiful", title: "Sunset Promise", description: "My favourite view in the world." },
    { src: "image/photo_2026-12-13_14-46-35.jpg", type: "image", category: "special", title: "Quiet Joy", description: "Silence has never sounded so sweet." },
    { src: "image/photo_2026-12-13_14-46-37.jpg", type: "image", category: "favorite", title: "Always You", description: "Different paths, one story." },
    { src: "image/photo_2026-12-13_14-46-38.jpg", type: "image", category: "beautiful", title: "Close to You", description: "Where time slows down." },
    { src: "image/photo_2026-12-13_14-46-39.jpg", type: "image", category: "special", title: "Wrapped In Love", description: "Made beautiful by love." },
    { src: "image/photo_2026-12-13_14-46-41.jpg", type: "image", category: "favorite", title: "A Gentle Kind Of Forever", description: "A moment worth remembering." },
    { src: "image/photo_2026-12-13_14-46-43.jpg", type: "image", category: "beautiful", title: "Dreaming Together", description: "Every memory has a special place." },
    { src: "image/photo_2026-12-13_14-46-45.jpg", type: "image", category: "special", title: "Our Kind Of Beautiful", description: "Light, laughter and you." },
    { src: "image/photo_2026-12-13_14-46-47.jpg", type: "image", category: "favorite", title: "Yours, Always", description: "My favourite view in the world." },
    { src: "video/First Dance.mp4", type: "video", category: "special", title: "First Dance", description: "Our first dance - forever in motion." },
    { src: "video/video_2026-12-13_14-46-59.mp4", type: "video", category: "special", title: "A Moment Together", description: "Nothing scripted, everything real." },
    { src: "video/video_2026-12-13_14-47-47.mp4", type: "video", category: "special", title: "Laughing With You", description: "My favourite sound in the world." },
    { src: "video/video_2026-12-13_14-48-00.mp4", type: "video", category: "special", title: "The Day We Played", description: "Joy, exactly as it happened." },
    { src: "video/video_2026-12-13_14-48-04.mp4", type: "video", category: "special", title: "Us, Simply Us", description: "A little film of our love." },
  ];

  const CATEGORY_LABELS = {
    favorite: "Favorite",
    beautiful: "Beautiful",
    special: "Special",
  };

  /* ======================================================================
     ELEMENTS
     ====================================================================== */
  const gate = document.getElementById("gallery-gate");
  const gateForm = document.getElementById("gate-form");
  const gateInput = document.getElementById("gate-code");
  const gateMessage = document.getElementById("gate-message");
  const gateUnlockBtn = document.getElementById("gate-unlock-btn");

  const shell = document.getElementById("gallery-shell");
  const grid = document.getElementById("gallery-grid");
  const emptyMsg = document.getElementById("gallery-empty");
  const countEl = document.getElementById("gallery-count");
  const filtersRoot = document.getElementById("gallery-filters");
  const slideshowStartBtn = document.getElementById("slideshow-start");
  const lockBtn = document.getElementById("gallery-lock-btn");

  const viewer = document.getElementById("viewer");
  const viewerImage = document.getElementById("viewer-image");
  const viewerVideo = document.getElementById("viewer-video");
  const viewerImageWrap = document.getElementById("viewer-image-wrap");
  const viewerTitle = document.getElementById("viewer-title");
  const viewerDescription = document.getElementById("viewer-description");
  const viewerCounter = document.getElementById("viewer-counter");
  const viewerClose = document.getElementById("viewer-close");
  const viewerPrev = document.getElementById("viewer-prev");
  const viewerNext = document.getElementById("viewer-next");
  const viewerZoom = document.getElementById("viewer-zoom");
  const viewerSlideshow = document.getElementById("viewer-slideshow");
  const viewerBackdrop = document.getElementById("viewer-backdrop");

  // Nothing to do outside the gallery page.
  if (!gate || !shell || !grid) return;

  /* ======================================================================
     STATE
     ====================================================================== */
  let currentCategory = "all";
  let visibleImages = [];   // images in the current category
  let currentIndex = 0;     // position inside visibleImages
  let slideshowTimer = null;
  let lastFocusedElement = null; // for restoring focus when the viewer closes

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ======================================================================
     1. GATE — client-side code check (demonstration, not real security)
     ====================================================================== */
  function isUnlocked() {
    try {
      return sessionStorage.getItem(UNLOCK_KEY) === "1";
    } catch {
      return false; // storage blocked → ask again each visit
    }
  }

  function rememberUnlock() {
    try {
      sessionStorage.setItem(UNLOCK_KEY, "1");
    } catch {
      /* storage blocked — the gate simply shows again next visit */
    }
  }

  function forgetUnlock() {
    try {
      sessionStorage.removeItem(UNLOCK_KEY);
    } catch {
      /* ignore */
    }
  }

  function showGallery(animate) {
    gate.hidden = true;
    shell.hidden = false;

    if (animate && !reduceMotion) {
      shell.classList.add("is-entering");
      shell.addEventListener(
        "animationend",
        () => shell.classList.remove("is-entering"),
        { once: true }
      );
      burstHearts();
    }

    renderGallery();
  }

  function showGate() {
    shell.hidden = true;
    gate.hidden = false;
    if (gateInput) {
      gateInput.value = "";
      gateInput.focus();
    }
  }

  // A little celebration of floating hearts when the gallery unlocks.
  function burstHearts() {
    const emojis = ["❤️", "💕", "✨", "💗", "🌹"];
    for (let i = 0; i < 14; i++) {
      const heart = document.createElement("span");
      heart.className = "unlock-heart";
      heart.textContent = emojis[i % emojis.length];
      heart.style.left = 10 + Math.random() * 80 + "vw";
      heart.style.top = 55 + Math.random() * 35 + "vh";
      heart.style.animationDelay = Math.random() * 0.5 + "s";
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 2400);
    }
  }

  if (gateForm) {
    gateForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const value = (gateInput.value || "").trim();

      gateForm.classList.remove("is-error", "is-success");

      if (!value) {
        gateForm.classList.add("is-error");
        gateMessage.textContent = "Please enter the secret code first.";
        return;
      }

      if (value.toUpperCase() === GATE_CODE.toUpperCase()) {
        // Correct code → celebrate and open.
        gateForm.classList.add("is-success");
        gateMessage.textContent = "Unlocked with love ❤️";
        rememberUnlock();
        if (gateUnlockBtn) gateUnlockBtn.disabled = true;

        setTimeout(() => {
          if (gateUnlockBtn) gateUnlockBtn.disabled = false;
          showGallery(true);
          window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        }, reduceMotion ? 0 : 550);
      } else {
        gateForm.classList.add("is-error");
        gateMessage.textContent =
          "That's not the right code, my love. Hint: your name + this year. ❤️";
        gateInput.select();
      }
    });
  }

  if (lockBtn) {
    lockBtn.addEventListener("click", () => {
      forgetUnlock();
      stopSlideshow();
      closeViewer();
      showGate();
    });
  }

  /* ======================================================================
     2. GRID RENDERING + CATEGORIES
     ====================================================================== */
  function createGalleryItem(image, index) {
    const isVideo = image.type === "video";
    const item = document.createElement("button");
    item.type = "button";
    item.className = "gallery-item";
    item.setAttribute(
      "aria-label",
      `${isVideo ? "Open video" : "Open photo"}: ${image.title}`
    );

    let media;
    if (isVideo) {
      // Video preview: shows only the first frame (metadata, not the whole file).
      media = document.createElement("video");
      media.src = image.src;
      media.preload = "metadata";
      media.muted = true;
      media.playsInline = true;
      media.setAttribute("aria-hidden", "true");
      media.className = "img-loading";
      media.addEventListener("loadeddata", () => {
        media.classList.remove("img-loading");
        media.classList.add("is-loaded");
      });
    } else {
      media = document.createElement("img");
      media.src = image.src;
      media.alt = `${image.title} — ${image.description}`;
      media.loading = "lazy"; // lazy-load: only fetch near the viewport
      media.decoding = "async";
      media.className = "img-loading";
      media.addEventListener("load", () => {
        media.classList.remove("img-loading");
        media.classList.add("is-loaded");
      });
    }

    // Graceful fallback: a missing file shows a styled tile, never a broken icon.
    media.addEventListener("error", () => {
      media.classList.remove("img-loading");
      media.classList.add("is-loaded");
      item.classList.add("is-broken");
      if (!isVideo) media.alt = "File not found — add it to image/ or video/";
    });

    const overlay = document.createElement("span");
    overlay.className = "gallery-item-overlay";
    overlay.innerHTML =
      `<span class="gallery-item-title"></span>` +
      `<span class="gallery-item-desc"></span>`;
    overlay.querySelector(".gallery-item-title").textContent = image.title;
    overlay.querySelector(".gallery-item-desc").textContent = image.description;

    const badge = document.createElement("span");
    badge.className = "gallery-item-badge";
    badge.textContent = CATEGORY_LABELS[image.category] || image.category;

    item.append(media, overlay, badge);

    if (isVideo) {
      const play = document.createElement("span");
      play.className = "gallery-item-play";
      play.textContent = "▶";
      play.setAttribute("aria-hidden", "true");
      item.appendChild(play);
    }

    item.addEventListener("click", () => openViewer(index));
    return item;
  }

  function renderGallery() {
    visibleImages =
      currentCategory === "all"
        ? galleryImages.slice()
        : galleryImages.filter((img) => img.category === currentCategory);

    grid.innerHTML = "";
    visibleImages.forEach((image, index) => {
      grid.appendChild(createGalleryItem(image, index));
    });

    if (emptyMsg) emptyMsg.hidden = visibleImages.length > 0;

    if (countEl) {
      countEl.textContent =
        visibleImages.length === 0
          ? "No memories yet"
          : `${visibleImages.length} ${visibleImages.length === 1 ? "memory" : "memories"}` +
            (currentCategory === "all"
              ? ""
              : ` in “${filterLabel(currentCategory)}”`);
    }
  }

  function filterLabel(category) {
    const btn = filtersRoot && filtersRoot.querySelector(`[data-category="${category}"]`);
    return btn ? btn.textContent.trim() : category;
  }

  if (filtersRoot) {
    filtersRoot.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;

      currentCategory = btn.dataset.category || "all";

      filtersRoot.querySelectorAll(".filter-btn").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      renderGallery();
    });
  }

  /* ======================================================================
     3. FULLSCREEN VIEWER
     ====================================================================== */
  function openViewer(index) {
    if (!viewer || !visibleImages.length) return;

    lastFocusedElement = document.activeElement;
    currentIndex = index;
    viewer.hidden = false;
    document.body.style.overflow = "hidden"; // freeze the page behind

    showSlide(currentIndex);
    viewerClose.focus();
  }

  function closeViewer() {
    if (!viewer || viewer.hidden) return;

    stopSlideshow();

    // Release the video so it stops playing and frees bandwidth.
    if (viewerVideo && !viewerVideo.hidden) {
      viewerVideo.pause();
      viewerVideo.removeAttribute("src");
      viewerVideo.load();
      viewerVideo.hidden = true;
    }

    viewer.hidden = true;
    document.body.style.overflow = "";

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function showSlide(index) {
    if (!visibleImages.length) return;

    // Wrap around.
    currentIndex = (index + visibleImages.length) % visibleImages.length;
    const image = visibleImages[currentIndex];
    const isVideo = image.type === "video";

    viewerTitle.textContent = image.title;
    viewerDescription.textContent = image.description;
    viewerCounter.textContent = `${currentIndex + 1} / ${visibleImages.length}`;

    // Leaving a zoomed state when changing slides feels much better.
    setZoom(false);

    if (isVideo) {
      // Never auto-advance past a film that is on screen.
      stopSlideshow();
      viewerImage.hidden = true;
      viewerImageWrap.classList.add("is-video");
      if (viewerZoom) viewerZoom.hidden = true; // zoom applies to photos only
      if (viewerVideo) {
        viewerVideo.hidden = false;
        viewerVideo.src = image.src;
        viewerVideo.load();
      }
      return;
    }

    // Photo slide — release any video and crossfade the image in.
    if (viewerVideo && !viewerVideo.hidden) {
      viewerVideo.pause();
      viewerVideo.removeAttribute("src");
      viewerVideo.load(); // frees the buffer
      viewerVideo.hidden = true;
    }
    viewerImage.hidden = false;
    viewerImageWrap.classList.remove("is-video");
    if (viewerZoom) viewerZoom.hidden = false;

    viewerImage.classList.add("is-switching");

    const apply = () => {
      viewerImage.src = image.src;
      viewerImage.alt = `${image.title} — ${image.description}`;
      viewerImage.classList.remove("is-switching");
    };

    if (reduceMotion) {
      apply();
    } else {
      setTimeout(apply, 160);
    }
  }

  function nextSlide() {
    showSlide(currentIndex + 1);
  }

  function prevSlide() {
    showSlide(currentIndex - 1);
  }

  /* --- Zoom --- */
  function setZoom(on) {
    if (!viewerImageWrap) return;
    viewerImageWrap.classList.toggle("is-zoomed", on);
    if (viewerZoom) viewerZoom.classList.toggle("is-active", on);
    if (viewerZoom) viewerZoom.setAttribute("aria-pressed", String(on));
  }

  function toggleZoom() {
    setZoom(!viewerImageWrap.classList.contains("is-zoomed"));
  }

  /* --- Slideshow --- */
  const SLIDESHOW_MS = 3800;

  function startSlideshow() {
    if (slideshowTimer) return;

    // The slideshow shows photos only — step past any film slide first.
    let guard = 0;
    while (
      guard < visibleImages.length &&
      visibleImages[currentIndex] &&
      visibleImages[currentIndex].type === "video"
    ) {
      currentIndex = (currentIndex + 1) % visibleImages.length;
      guard += 1;
    }
    if (guard > 0 && guard < visibleImages.length) showSlide(currentIndex);

    slideshowTimer = setInterval(nextSlide, SLIDESHOW_MS);
    if (viewerSlideshow) {
      viewerSlideshow.classList.add("is-active");
      viewerSlideshow.querySelector(".slideshow-icon").textContent = "❚❚";
      viewerSlideshow.setAttribute("aria-label", "Pause slideshow");
    }
    if (slideshowStartBtn) slideshowStartBtn.textContent = "⏸ Pause slideshow";
  }

  function stopSlideshow() {
    if (slideshowTimer) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
    }
    if (viewerSlideshow) {
      viewerSlideshow.classList.remove("is-active");
      viewerSlideshow.querySelector(".slideshow-icon").textContent = "▶";
      viewerSlideshow.setAttribute("aria-label", "Start slideshow");
    }
    if (slideshowStartBtn) slideshowStartBtn.textContent = "▶ Start slideshow";
  }

  function toggleSlideshow() {
    slideshowTimer ? stopSlideshow() : startSlideshow();
  }

  /* --- Wire viewer controls --- */
  if (viewer) {
    if (viewerClose) viewerClose.addEventListener("click", closeViewer);
    if (viewerBackdrop) viewerBackdrop.addEventListener("click", closeViewer);
    if (viewerNext) viewerNext.addEventListener("click", nextSlide);
    if (viewerPrev) viewerPrev.addEventListener("click", prevSlide);
    if (viewerZoom) viewerZoom.addEventListener("click", toggleZoom);
    if (viewerSlideshow) viewerSlideshow.addEventListener("click", toggleSlideshow);

    // Honest fallback: if a file fails to load in the viewer, say so.
    viewerImage.addEventListener("error", () => {
      if (viewerImage.src) {
        viewerDescription.textContent = "This file could not be loaded.";
      }
    });

    if (viewerImageWrap) {
      viewerImageWrap.addEventListener("click", toggleZoom);
    }

    // Pause the slideshow when the tab is hidden (battery + politeness).
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopSlideshow();
    });
  }

  if (slideshowStartBtn) {
    slideshowStartBtn.addEventListener("click", () => {
      // Start the slideshow from the first photo of the current category.
      if (!viewer || viewer.hidden) {
        if (visibleImages.length) {
          openViewer(0);
          startSlideshow();
        }
      } else {
        toggleSlideshow();
      }
    });
  }

  /* --- Keyboard navigation --- */
  document.addEventListener("keydown", (e) => {
    if (!viewer || viewer.hidden) return;

    // While focus is on the video's own controls, only Escape is ours —
    // space/arrows belong to the player (play/pause, seek).
    if (e.target && e.target.tagName === "VIDEO" && e.key !== "Escape") return;

    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        nextSlide();
        break;
      case "ArrowLeft":
        e.preventDefault();
        prevSlide();
        break;
      case "Escape":
        e.preventDefault();
        closeViewer();
        break;
      case " ": // space toggles the slideshow
      case "Spacebar":
        e.preventDefault();
        toggleSlideshow();
        break;
      case "z":
      case "Z":
        e.preventDefault();
        toggleZoom();
        break;
      case "Home":
        e.preventDefault();
        showSlide(0);
        break;
      case "End":
        e.preventDefault();
        showSlide(visibleImages.length - 1);
        break;
      default:
        break;
    }
  });

  /* --- Touch swipe navigation (mobile) --- */
  let touchStartX = 0;
  let touchStartY = 0;

  if (viewer) {
    viewer.addEventListener(
      "touchstart",
      (e) => {
        const t = e.changedTouches[0];
        touchStartX = t.clientX;
        touchStartY = t.clientY;
      },
      { passive: true }
    );

    viewer.addEventListener(
      "touchend",
      (e) => {
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStartX;
        const dy = t.clientY - touchStartY;

        // Only treat it as a swipe if horizontal movement dominates.
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
          dx < 0 ? nextSlide() : prevSlide();
        }
      },
      { passive: true }
    );
  }

  /* ======================================================================
     4. BOOT
     ====================================================================== */
  function boot() {
    // Returning visitor in this tab session → straight to the gallery.
    if (isUnlocked()) {
      showGallery(false);
    } else {
      showGate();
      if (gateInput) gateInput.focus();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
