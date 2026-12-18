"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const PORT = Number(process.env.PORT) || 8080;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const VISITS_FILE = path.join(DATA_DIR, "visits.json");
const MAX_STORED_VISITS = 2000;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const COOKIE_NAME = "if_admin_session";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "FIRDOWSA-ADMIN-2026";
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8"
};

const BLOCKED_FILES = new Set([
  "server.js",
  "package.json",
  "package-lock.json",
  "render.yaml",
  "readme.md"
]);

/** Load persisted visit state or initialize an empty store. */
function loadStore() {
  try {
    if (fs.existsSync(VISITS_FILE)) {
      const raw = JSON.parse(fs.readFileSync(VISITS_FILE, "utf8"));
      return {
        totalViews: Number(raw.totalViews) || 0,
        uniqueVisitors: Array.isArray(raw.uniqueVisitors) ? raw.uniqueVisitors : [],
        visits: Array.isArray(raw.visits) ? raw.visits : []
      };
    }
  } catch (err) {
    console.warn("Could not load visits.json, starting fresh:", err.message);
  }
  return { totalViews: 0, uniqueVisitors: [], visits: [] };
}

const store = loadStore();
const uniqueSet = new Set(store.uniqueVisitors);
let saveTimer = null;

/** Debounced persistence to data/visits.json. */
function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const payload = JSON.stringify({
        totalViews: store.totalViews,
        uniqueVisitors: Array.from(uniqueSet).slice(-5000),
        visits: store.visits
      });
      fs.writeFileSync(VISITS_FILE, payload, "utf8");
    } catch (err) {
      console.error("Failed to save visits.json:", err.message);
    }
  }, 500);
}

/** Timing-safe string comparison. */
function safeEqual(a, b) {
  const bufA = Buffer.from(String(a), "utf8");
  const bufB = Buffer.from(String(b), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signSession(expMs) {
  const payload = String(expMs);
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifySession(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [expStr, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(expStr)
    .digest("hex");
  return safeEqual(sig, expected);
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function isAdminAuthenticated(req) {
  const cookies = parseCookies(req);
  return verifySession(cookies[COOKIE_NAME]);
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 8192) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "unknown";
}

function parseUserAgent(ua = "") {
  const s = ua.toLowerCase();
  let device = "Desktop";
  if (/ipad|tablet|playbook|silk/.test(s) || (/android/.test(s) && !/mobile/.test(s))) {
    device = "Tablet";
  } else if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/.test(s)) {
    device = "Mobile";
  }

  let browser = "Other";
  if (/edg\//.test(s)) browser = "Edge";
  else if (/opr\/|opera/.test(s)) browser = "Opera";
  else if (/chrome|crios/.test(s) && !/edg\//.test(s)) browser = "Chrome";
  else if (/safari/.test(s) && !/chrome|crios/.test(s)) browser = "Safari";
  else if (/firefox|fxios/.test(s)) browser = "Firefox";

  let os = "Other";
  if (/iphone|ipad|ipod/.test(s)) os = "iOS";
  else if (/android/.test(s)) os = "Android";
  else if (/windows/.test(s)) os = "Windows";
  else if (/mac os x|macintosh/.test(s)) os = "macOS";
  else if (/linux/.test(s)) os = "Linux";

  return { device, browser, os };
}

function sanitizeText(val, maxLen = 120) {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

function countBy(items, key) {
  const counts = {};
  for (const item of items) {
    const k = item[key] || "Unknown";
    counts[k] = (counts[k] || 0) + 1;
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));
}

function buildStats() {
  const todayPrefix = new Date().toISOString().slice(0, 10);
  let todayViews = 0;
  for (const v of store.visits) {
    if (typeof v.timestamp === "string" && v.timestamp.startsWith(todayPrefix)) {
      todayViews++;
    }
  }
  return {
    totalViews: store.totalViews,
    uniqueVisitors: uniqueSet.size,
    todayViews,
    storedCount: store.visits.length,
    pages: countBy(store.visits, "page"),
    devices: countBy(store.visits, "device"),
    browsers: countBy(store.visits, "browser"),
    osList: countBy(store.visits, "os"),
    recentVisits: store.visits.slice(-150).reverse()
  };
}

function serveStaticFile(req, res, urlPath) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(urlPath);
  } catch {
    res.writeHead(400);
    res.end("Bad Request");
    return;
  }

  let relPath = decodedPath.replace(/^\/+/, "");
  if (!relPath || relPath.endsWith("/")) {
    relPath = path.join(relPath, "index.html");
  }

  // Block dotfiles, internal data directory, and server/config files.
  const segments = relPath.split(/[\\/]/).filter(Boolean);
  if (
    segments.some((seg) => seg.startsWith(".")) ||
    segments[0] === "data" ||
    BLOCKED_FILES.has(relPath.toLowerCase())
  ) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }

  const filePath = path.resolve(ROOT_DIR, relPath);
  if (!filePath.startsWith(ROOT_DIR + path.sep) && filePath !== ROOT_DIR) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const totalSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const match = /bytes=(\d*)-(\d*)/.exec(range);
      if (!match) {
        res.writeHead(416, { "Content-Range": `bytes */${totalSize}` });
        res.end();
        return;
      }
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), totalSize - 1) : totalSize - 1;
      if (start > end || start >= totalSize) {
        res.writeHead(416, { "Content-Range": `bytes */${totalSize}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${totalSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": end - start + 1,
        "Content-Type": contentType
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, {
      "Content-Length": totalSize,
      "Content-Type": contentType,
      "Accept-Ranges": "bytes"
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = reqUrl.pathname;

  if (req.method === "GET" && pathname === "/api/health") {
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === "POST" && pathname === "/api/track") {
    try {
      const body = await readJsonBody(req);
      const ua = sanitizeText(req.headers["user-agent"] || "", 300);
      const parsed = parseUserAgent(ua);
      const visitorId = sanitizeText(body.visitorId, 64) || crypto.randomUUID();
      const page = sanitizeText(body.page, 120) || "/";

      // Skip tracking admin page views so the owner's checks don't inflate visitor stats.
      if (page.includes("admin.html")) {
        res.writeHead(204);
        return res.end();
      }

      const visit = {
        id: crypto.randomUUID().slice(0, 8),
        timestamp: new Date().toISOString(),
        page,
        visitorId,
        ip: getClientIp(req),
        device: parsed.device,
        browser: parsed.browser,
        os: parsed.os,
        screen: sanitizeText(body.screen, 32),
        language: sanitizeText(body.language, 32),
        referrer: sanitizeText(body.referrer, 200) || "Direct"
      };

      store.totalViews += 1;
      uniqueSet.add(visitorId);
      store.visits.push(visit);
      if (store.visits.length > MAX_STORED_VISITS) {
        store.visits.splice(0, store.visits.length - MAX_STORED_VISITS);
      }
      scheduleSave();

      res.writeHead(204);
      return res.end();
    } catch {
      return sendJson(res, 400, { error: "Invalid tracking payload" });
    }
  }

  if (req.method === "POST" && pathname === "/api/admin/login") {
    try {
      const body = await readJsonBody(req);
      const password = typeof body.password === "string" ? body.password : "";
      if (!password || !safeEqual(password, ADMIN_PASSWORD)) {
        return sendJson(res, 401, { error: "Incorrect admin password" });
      }
      const exp = Date.now() + SESSION_TTL_MS;
      const token = signSession(exp);
      const isHttps = req.headers["x-forwarded-proto"] === "https";
      const cookieFlags = [
        `${COOKIE_NAME}=${encodeURIComponent(token)}`,
        "HttpOnly",
        "SameSite=Lax",
        "Path=/",
        `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
      ];
      if (isHttps) cookieFlags.push("Secure");

      return sendJson(res, 200, { ok: true }, { "Set-Cookie": cookieFlags.join("; ") });
    } catch {
      return sendJson(res, 400, { error: "Invalid request" });
    }
  }

  if (req.method === "POST" && pathname === "/api/admin/logout") {
    return sendJson(
      res,
      200,
      { ok: true },
      { "Set-Cookie": `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0` }
    );
  }

  if (req.method === "GET" && pathname === "/api/admin/stats") {
    if (!isAdminAuthenticated(req)) {
      return sendJson(res, 401, { error: "Unauthorized" });
    }
    return sendJson(res, 200, buildStats());
  }

  if (req.method === "POST" && pathname === "/api/admin/clear") {
    if (!isAdminAuthenticated(req)) {
      return sendJson(res, 401, { error: "Unauthorized" });
    }
    store.totalViews = 0;
    store.visits = [];
    uniqueSet.clear();
    scheduleSave();
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === "GET" || req.method === "HEAD") {
    return serveStaticFile(req, res, pathname);
  }

  res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Method Not Allowed");
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Ibrahim ❤️ Firdowsa server running on http://0.0.0.0:${PORT}`);
});

