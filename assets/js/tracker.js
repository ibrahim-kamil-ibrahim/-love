/* ==========================================================================
   Lightweight visitor tracker (sends page view to /api/track)
   ========================================================================== */
(function () {
  "use strict";

  var KEY = "if_visitor_id";
  var visitorId = "";

  try {
    visitorId = localStorage.getItem(KEY) || "";
    if (!visitorId) {
      visitorId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : "v_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(KEY, visitorId);
    }
  } catch (e) {
    visitorId = "anon";
  }

  var payload = JSON.stringify({
    visitorId: visitorId,
    page: window.location.pathname || "/",
    screen: window.screen ? window.screen.width + "x" + window.screen.height : "",
    language: navigator.language || "",
    referrer: document.referrer || ""
  });

  if (navigator.sendBeacon) {
    try {
      var blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/track", blob)) return;
    } catch (e) {
      // Fallback to fetch below
    }
  }

  if (typeof fetch === "function") {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true
    }).catch(function () {});
  }
})();

