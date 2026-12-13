/* ==========================================================================
   music.js — optional romantic background music.
   Rules:
   - NEVER autoplay. Playback starts only on an explicit user click.
   - If assets/music/romantic.mp3 is missing, the site keeps working and
     a friendly note is shown instead of an error.
   ========================================================================== */

(function () {
  "use strict";

  const MUSIC_SRC = "assets/music/romantic.mp3";

  const toggleBtn = document.getElementById("music-toggle");
  const volumeInput = document.getElementById("music-volume");
  const controlsRoot = document.getElementById("music-controls");
  const missingNote = document.getElementById("music-missing");

  // Page without music UI → nothing to do.
  if (!toggleBtn || !controlsRoot) return;

  /* --- The audio element (created in JS so no request happens until now) --- */
  const audio = new Audio();
  audio.src = MUSIC_SRC;
  audio.loop = true;          // seamless romantic loop
  audio.preload = "metadata"; // only fetch metadata, never auto-start
  audio.volume = 0.7;

  let fileAvailable = true;   // flipped to false if the file 404s
  let userWantsPlay = false;  // remembered so a late-loading file still starts

  function setState(state) {
    controlsRoot.dataset.state = state; // "idle" | "playing" | "unavailable"
    const playing = state === "playing";
    toggleBtn.setAttribute(
      "aria-label",
      playing ? "Pause romantic background music" : "Play romantic background music"
    );
    toggleBtn.title = playing ? "Pause music" : "Play music";
  }

  function showMissingFile() {
    fileAvailable = false;
    userWantsPlay = false;
    setState("unavailable");
    if (missingNote) missingNote.hidden = false;
    toggleBtn.disabled = true;
    toggleBtn.style.opacity = "0.55";
    toggleBtn.style.cursor = "not-allowed";
  }

  async function play() {
    if (!fileAvailable) return;
    try {
      await audio.play();
      userWantsPlay = true;
      setState("playing");
    } catch (err) {
      // Autoplay policy blocked us (shouldn't happen after a click) or the
      // file is missing — either way, never throw into the console.
      if (audio.error) {
        showMissingFile();
      } else {
        setState("idle");
      }
    }
  }

  function pause() {
    audio.pause();
    userWantsPlay = false;
    setState("idle");
  }

  function toggle() {
    if (!fileAvailable) return;
    audio.paused ? play() : pause();
  }

  /* --- Events --- */
  toggleBtn.addEventListener("click", toggle);

  if (volumeInput) {
    volumeInput.addEventListener("input", () => {
      audio.volume = Number(volumeInput.value) / 100;
    });
  }

  // The file could not be loaded (404 / decode error) → degrade gracefully.
  audio.addEventListener("error", showMissingFile);

  // If playback stops on its own (end of file, interruption), reset the UI.
  audio.addEventListener("pause", () => {
    if (fileAvailable && !userWantsPlay) setState("idle");
  });

  audio.addEventListener("play", () => setState("playing"));

  // If the loop restarts, keep state consistent.
  audio.addEventListener("ended", () => {
    if (fileAvailable && userWantsPlay) setState("playing");
  });

  setState("idle");
})();
