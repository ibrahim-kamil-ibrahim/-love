# Ibrahim ❤️ Firdowsa — Our Love Story

A private, cinematic, romantic website — **Ibrahim's little world of love,
created especially for Firdowsa.**

Frontend-only: plain **HTML5 + CSS3 + vanilla JavaScript**. No frameworks, no
build tools, no backend, no database, no API. It runs directly in any browser
and deploys to any static hosting service.

---

## 1. Pages

| Page | What it contains |
| --- | --- |
| `index.html` | Cinematic hero, love letter (with letter-opening animation), love-story timeline, private-gallery entrance, "Why I love you" 3D flip cards, "Our future", final love message |
| `gallery.html` | Secret-code gate → private gallery of photos **and** videos: category filters, masonry grid, fullscreen viewer, zoom, slideshow, keyboard + touch navigation |

---

## 2. Project structure

```
ibrahim-firdowsa/
│
├── index.html
├── gallery.html
├── README.md
│
├── image/                          ← put ALL photos here (jpg/png/webp)
│   └── photo_2026-12-13_*.jpg
│
├── video/                          ← put ALL videos here (mp4/webm)
│   ├── First Dance.mp4
│   └── video_2026-12-13_*.mp4
│
└── assets/
    ├── css/
    │   ├── style.css               ← design system + homepage sections
    │   ├── gallery.css             ← gate, grid, fullscreen viewer
    │   └── animations.css          ← keyframes, reveals, reduced-motion
    │
    ├── js/
    │   ├── main.js                 ← nav, header, letter, flip cards
    │   ├── gallery.js              ← code gate, grid, viewer, slideshow
    │   ├── animations.js           ← hearts/particles canvas, parallax
    │   └── music.js                ← optional background music
    │
    ├── images/
    │   ├── hero/hero-bg.svg
    │   ├── backgrounds/            ← decorative section backgrounds
    │   └── gallery/                ← (reserved — real photos live in image/)
    │
    └── music/
        └── romantic.mp3            ← add this file to enable music
```

> Photos and videos stay in the top-level `image/` and `video/` folders and are
> referenced from there directly — nothing is copied or duplicated.

---

## 3. Run it locally

Any static server works. For example:

```bash
# Python
python -m http.server 8080

# or Node
npx serve .

# or simply double-click index.html (some browsers restrict local files)
```

Then open <http://localhost:8080>.

---

## 4. The private gallery

* **Demo secret code:** `FIRDOWSA2026` (case-insensitive, trimmed).
  Change it in `assets/js/gallery.js` → `const GATE_CODE = "..."`.
* The gate is a **client-side demonstration**, exactly as intended for a
  frontend-only site — it is a charming closed door, *not* real security
  (anyone can read page source). Never describe it as authentication.
* The unlocked state is remembered for the browser tab session only
  (`sessionStorage`); **🔒 Lock gallery** re-locks it immediately.

### 4.1 Gallery features

* All photos + videos, responsive masonry grid
* Hover captions, category badges, lazy-loaded images
* Fullscreen viewer: prev/next, counter, captions
* Image zoom (button or `Z`), click image to toggle
* Slideshow mode (auto-advance; photos only — it pauses at films)
* Keyboard: `←` `→` navigate · `Esc` close · `Space` slideshow · `Z` zoom ·
  `Home`/`End` first/last
* Touch: swipe left/right on mobile
* Videos play with native controls (never autoplay with sound)
* Missing files degrade gracefully (styled placeholder, honest message)

### 4.2 Categories

`All Memories` · `My Favorite Moments` · `Beautiful Memories` · `Special Moments`

### 4.3 Adding photos or videos

1. Drop the file into `image/` or `video/`.
2. Open `assets/js/gallery.js` and add one entry to `galleryImages`:

```js
{
  src: "image/your-photo.jpg",       // or "video/your-clip.mp4"
  type: "image",                     // "image" or "video"
  category: "favorite",              // "favorite" | "beautiful" | "special"
  title: "A Beautiful Memory",
  description: "A moment worth remembering."
},
```

Titles, descriptions and category assignments are already filled in for the
28 photos and 5 videos currently included — edit them freely.

---

## 5. Music

* Place your file at `assets/music/romantic.mp3`.
* The music button (bottom-left) appears on every page.
* **Never autoplays** — playback starts only after a click.
* Play/pause + volume control included.
* **If the file is missing the site still works perfectly** — the control
  shows a friendly note instead of an error.

---

## 6. Design

* **Colors:** background `#100B16` · secondary `#1C1222` · romantic pink
  `#F5A6C8` · rose `#E85D83` · burgundy `#702D4B` · gold `#E7C58A` ·
  white `#FFF8FC` · muted text `#C5B5C1`
* **Typography:** Playfair Display (headings) · Poppins (body) ·
  Cormorant Garamond (quotes) — via Google Fonts with system fallbacks
* **Effects:** floating hearts + glowing particles (canvas), parallax hero,
  scroll-triggered reveals, 3D flip cards, letter-opening animation,
  gallery unlock celebration, glassmorphism
* **`prefers-reduced-motion`:** all animation is disabled and content is
  shown statically
* **Responsive:** Android, iPhone, tablet, laptop, desktop — no horizontal
  overflow, touch-friendly controls, mobile navigation

---

## 7. Privacy

* `noindex` meta + no tracking of any kind
* No microphone, camera or location access
* No data is ever sent anywhere — everything runs in the browser

---

## 8. Deploy

Upload the whole folder as-is to any static host (Netlify, Vercel static,
GitHub Pages, Cloudflare Pages, Amazon S3, or any plain web server).
Remember to include the `image/` and `video/` folders.

> Note: `video/First Dance.mp4` is ~53 MB. For faster loading on phones,
> consider compressing large videos (e.g. with `ffmpeg -i in.mp4 -crf 28 out.mp4`).

---

## 9. Browser support

Modern evergreen browsers (Chrome, Edge, Firefox, Safari). Graceful
degradation: without JavaScript the pages still render their content, and
without WebAudio/animation support the site remains fully readable.
