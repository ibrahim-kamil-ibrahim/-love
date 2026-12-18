(function () {
  "use strict";

  const loginSection = document.getElementById("admin-login-section");
  const dashboardSection = document.getElementById("admin-dashboard-section");
  const loginForm = document.getElementById("admin-login-form");
  const passwordInput = document.getElementById("admin-password");
  const loginError = document.getElementById("admin-login-error");

  const totalViewsEl = document.getElementById("stat-total-views");
  const uniqueVisitorsEl = document.getElementById("stat-unique-visitors");
  const todayViewsEl = document.getElementById("stat-today-views");
  const loggedCountEl = document.getElementById("stat-logged-count");

  const pagesList = document.getElementById("pages-list");
  const devicesList = document.getElementById("devices-list");
  const browsersList = document.getElementById("browsers-list");
  const visitsTbody = document.getElementById("visits-tbody");

  const refreshBtn = document.getElementById("refresh-btn");
  const clearBtn = document.getElementById("clear-btn");
  const logoutBtn = document.getElementById("logout-btn");

  function showLogin() {
    loginSection.hidden = false;
    dashboardSection.hidden = true;
  }

  function showDashboard() {
    loginSection.hidden = true;
    dashboardSection.hidden = false;
  }

  function renderBreakdown(el, items) {
    el.innerHTML = "";
    if (!items || items.length === 0) {
      const li = document.createElement("li");
      li.textContent = "No data yet";
      el.appendChild(li);
      return;
    }
    for (const item of items) {
      const li = document.createElement("li");
      const nameSpan = document.createElement("span");
      nameSpan.textContent = item.name;
      const countSpan = document.createElement("strong");
      countSpan.textContent = String(item.count);
      li.appendChild(nameSpan);
      li.appendChild(countSpan);
      el.appendChild(li);
    }
  }

  function formatTime(iso) {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso || "-";
    }
  }

  function renderVisitsTable(visits) {
    visitsTbody.innerHTML = "";
    if (!visits || visits.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 7;
      td.textContent = "No visits recorded yet.";
      tr.appendChild(td);
      visitsTbody.appendChild(tr);
      return;
    }

    for (const v of visits) {
      const tr = document.createElement("tr");

      const tdTime = document.createElement("td");
      tdTime.textContent = formatTime(v.timestamp);

      const tdPage = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = v.page || "/";
      tdPage.appendChild(badge);

      const tdDevice = document.createElement("td");
      tdDevice.textContent = v.device || "-";

      const tdBrowser = document.createElement("td");
      tdBrowser.textContent = `${v.browser || "-"} / ${v.os || "-"}`;

      const tdScreen = document.createElement("td");
      tdScreen.textContent = v.screen || "-";

      const tdIp = document.createElement("td");
      tdIp.textContent = v.ip || "-";

      const tdVisitor = document.createElement("td");
      tdVisitor.textContent = (v.visitorId || "").slice(0, 10);

      tr.append(tdTime, tdPage, tdDevice, tdBrowser, tdScreen, tdIp, tdVisitor);
      visitsTbody.appendChild(tr);
    }
  }

  async function loadStats() {
    try {
      const res = await fetch("/api/admin/stats", { credentials: "same-origin" });
      if (res.status === 401) {
        showLogin();
        return;
      }
      if (!res.ok) throw new Error("Failed to load stats");
      const data = await res.json();

      totalViewsEl.textContent = String(data.totalViews ?? 0);
      uniqueVisitorsEl.textContent = String(data.uniqueVisitors ?? 0);
      todayViewsEl.textContent = String(data.todayViews ?? 0);
      loggedCountEl.textContent = String(data.storedCount ?? 0);

      renderBreakdown(pagesList, data.pages);
      renderBreakdown(devicesList, data.devices);
      renderBreakdown(browsersList, data.browsers);
      renderVisitsTable(data.recentVisits);
      showDashboard();
    } catch (err) {
      console.error(err);
    }
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.textContent = "";
    const password = passwordInput.value;
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        loginError.textContent = data.error || "Login failed";
        return;
      }
      passwordInput.value = "";
      await loadStats();
    } catch {
      loginError.textContent = "Network error. Please try again.";
    }
  });

  refreshBtn.addEventListener("click", loadStats);

  clearBtn.addEventListener("click", async () => {
    if (!window.confirm("Clear all recorded visitor logs?")) return;
    await fetch("/api/admin/clear", {
      method: "POST",
      credentials: "same-origin"
    });
    await loadStats();
  });

  logoutBtn.addEventListener("click", async () => {
    await fetch("/api/admin/logout", {
      method: "POST",
      credentials: "same-origin"
    });
    showLogin();
  });

  loadStats();
})();

