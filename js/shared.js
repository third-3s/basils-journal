/* ============================================================================
   SHARED CODE
   Helpers, the pop-up window, and the dark-mode + music buttons. Used by every tab.
   ============================================================================ */

// Escape text so entries can safely contain symbols like < or &.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (id) => document.getElementById(id);
const roman = (n) => ["", "I", "II", "III", "IV", "V"][n] || n;
const slug = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");   // "Update 1.0" -> "update-1-0"
const toParas = (t) => (Array.isArray(t) ? t : [t]).filter(Boolean).map((p) => `<p>${rich(p)}</p>`).join("");   // one string or a list -> <p> tags

const rich = (s) => esc(s).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/==(.+?)==/g, '<mark class="hl">$1</mark>').replace(/~~(.+?)~~/g, "<del>$1</del>").replace(/\*(.+?)\*/g, '<em class="cursive">$1</em>');

// Click-to-enlarge standard image box (shows a placeholder until the picture file exists).
const picButton = (src, alt) => `
  <button class="zoom" type="button"${src ? ` data-zoom="${esc(src)}"` : ""} data-alt="${esc(alt)}" aria-label="Enlarge picture${alt ? ": " + esc(alt) : ""}" disabled>
    <span class="pic-frame">${src ? `<img src="${esc(src)}" alt="${esc(alt)}" onload="this.parentNode.classList.add('has-img'); this.closest('button').disabled = false" onerror="this.remove()">` : ""}</span>
  </button>`;

// Standard rectangle image (optional caption under it, optional text below/above via `textPosition: "below" | "above"`),
// OR a square image beside text when `side` is "left" or "right" (caption also sits under the square picture). Click to enlarge.
const pictureHtml = (p) => {
  const alt = p.caption || p.title || "";
  const body = (p.title ? `<h4>${rich(p.title)}</h4>` : "") + (p.text ? richBlocks(p.text, "p") : "");
  if (p.side === "left" || p.side === "right") {
    return `
      <div class="pic-row${p.side === "right" ? " pic-row-right" : ""}">
        <figure class="pic-row-media">
          ${picButton(p.image, alt)}
          ${p.caption ? `<figcaption class="pic-caption">${rich(p.caption)}</figcaption>` : ""}
        </figure>
        ${body ? `<div class="pic-row-text">${body}</div>` : ""}
      </div>`;
  }
  const fig = `
    <figure class="pic">
      ${picButton(p.image, alt)}
      ${p.caption ? `<figcaption class="pic-caption">${rich(p.caption)}</figcaption>` : ""}
    </figure>`;
  if (!body) return fig;
  const textBlock = `<div class="pic-text">${body}</div>`;
  return `<div class="pic-block">${p.textPosition === "above" ? textBlock + fig : fig + textBlock}</div>`;
};

// Turns a list of lines (strings, { image, caption } images, and { image, side, title, text } square-image rows) into HTML. defaultKind: "p" = paragraphs (cards), "li" = bullets (boss notes).
function richBlocks(lines, defaultKind = "p") {
  const out = [];
  let list = null;
  const flush = () => { if (list) { out.push(`<${list.tag}>${list.items.map((x) => `<li>${x}</li>`).join("")}</${list.tag}>`); list = null; } };
  const item = (tag, html) => { if (!list || list.tag !== tag) { flush(); list = { tag, items: [] }; } list.items.push(html); };
  [].concat(lines || []).forEach((raw) => {
    if (raw && typeof raw === "object") { flush(); if (raw.image || raw.text || raw.title || raw.side) out.push(pictureHtml(raw)); return; }
    const t = String(raw);
    let m;
    if ((m = t.match(/^#\s+(.*)/))) { flush(); out.push(`<h4>${rich(m[1])}</h4>`); }
    else if ((m = t.match(/^-\s+(.*)/))) item("ul", rich(m[1]));
    else if ((m = t.match(/^\d+[.)]\s+(.*)/))) item("ol", rich(m[1]));
    else if ((m = t.match(/^>\s+(.*)/))) { flush(); out.push(`<p>${rich(m[1])}</p>`); }
    else if (defaultKind === "li") item("ul", rich(t));
    else { flush(); out.push(`<p>${rich(t)}</p>`); }
  });
  flush();
  return out.join("");
}

// BOSS PICTURES: small Contents icon falls back to placeholder3; large boss display falls back to placeholder4 (unclickable).
const BOSS_PLACEHOLDER = "img/structures/placeholder3.webp";
const BOSS_DISPLAY_PLACEHOLDER = "img/structures/placeholder4.webp";
const isBossPlaceholder = (b) => !b.image || b.image === BOSS_PLACEHOLDER || b.image === BOSS_DISPLAY_PLACEHOLDER;
const bossImg = (b) => b.image || BOSS_PLACEHOLDER;
const bossDisplayImg = (b) => (isBossPlaceholder(b) ? BOSS_DISPLAY_PLACEHOLDER : b.image);
const BOSS_IMG_ERR = `if(!this.dataset.fb){this.dataset.fb='1';this.src='${BOSS_PLACEHOLDER}';}else{this.hidden=true;}`;
const BOSS_DISPLAY_ERR = `if(!this.dataset.fb){this.dataset.fb='1';this.src='${BOSS_DISPLAY_PLACEHOLDER}';var btn=this.closest('button.zoom');if(btn)btn.disabled=true;}else{this.hidden=true;}`;
// Loot icon: img/icons/<boss id>/<item name>.png
const lootImg = (b, l) => l.image || `img/icons/${slug(b.id)}/${slug(l.item)}.png`;
const lootIcon = (b, l, cls) => (l.quantity === "—" ? "" : `<img class="${cls}" src="${esc(lootImg(b, l))}" alt="" onerror="this.hidden=true">`);
const art = (b) => `<div class="art"><img src="${esc(bossDisplayImg(b))}" alt="${esc(b.name)}" loading="lazy" onerror="${BOSS_DISPLAY_ERR}"></div>`;

// CARD PICTURES (Structures, Mechanics, Updates, Photos). A card uses its `image` path if it has one.
// If it has none, the default is  img/<tab id>/<card name, lowercase with dashes>.png
//   e.g. the "Market" card on the "structures" tab -> img/structures/market.png, "Update 1.0" on "updates" -> img/updates/update-1-0.png
const cardImg = (item, folder, name) => item.image || `img/${folder}/${slug(name)}.png`;
// zoom = true (used inside pop-ups) makes the banner click-to-enlarge once its picture has loaded.
const cardBanner = (src, alt, zoom = false) => `<div class="card-banner"><img src="${esc(src)}" alt="${esc(alt)}" onload="this.parentNode.classList.add('has-img')${zoom ? "; this.nextElementSibling.disabled = false" : ""}" onerror="this.remove()">${zoom ? `<button class="zoom-hit" type="button" data-zoom="${esc(src)}" data-alt="${esc(alt)}" aria-label="Enlarge picture: ${esc(alt)}" disabled></button>` : ""}</div>`;

const tablist = $("tablist"), main = $("main"), modal = $("modal");
const modalWindow = modal.querySelector(".modal-window"), modalContent = $("modal-content");

// POP-UP KINDS: populated in js/app.js once every tab script has loaded.
// Each builder takes a key and returns HTML (or "" if the key is unknown).
const POPUPS = {};
const COMPACT_POPUPS = ["stats"];            // small pop-up window (stat breakdown)
const MEDIUM_POPUPS = ["boss", "player"];    // boss & player full entries: a bit wider than normal so tables fit
const BARE_POPUPS = ["photo", "image"]; // Photos & Boss pictures: only the zoomed picture, no window, title or X

let lastFocus = null;
function openModal(kind, key) {
  const html = POPUPS[kind]?.(key);
  if (!html) return;
  modalWindow.classList.toggle("compact", COMPACT_POPUPS.includes(kind));
  modalWindow.classList.toggle("medium", MEDIUM_POPUPS.includes(kind));
  modalWindow.classList.toggle("bare", BARE_POPUPS.includes(kind));
  modalContent.innerHTML = html;
  lastFocus = document.activeElement;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  modalContent.scrollTop = 0;
  modalWindow.focus();
}
function closeModal() {
  if (modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove("modal-open");
  lastFocus?.focus();
}

// PICTURE ZOOM: a picture inside a pop-up (data-zoom="<src>") opens large on top of it; closing it returns to the pop-up.
let zoomLayer = null, zoomFrom = null;
function openZoom(src, alt, from) {
  if (!zoomLayer) {   // created the first time it is needed
    zoomLayer = document.createElement("div");
    zoomLayer.className = "zoom-layer"; zoomLayer.tabIndex = -1; zoomLayer.hidden = true;
    zoomLayer.innerHTML = '<img class="zoom-img" alt="">';
    zoomLayer.addEventListener("click", closeZoom);
    document.body.appendChild(zoomLayer);
  }
  const img = zoomLayer.querySelector("img");
  img.src = src; img.alt = alt || "";
  zoomFrom = from;
  zoomLayer.hidden = false;
  zoomLayer.focus();
}
function closeZoom() {   // returns true if a zoomed picture was open
  if (!zoomLayer || zoomLayer.hidden) return false;
  zoomLayer.hidden = true;
  zoomFrom?.focus();
  return true;
}

modal.addEventListener("click", (e) => {
  const z = e.target.closest("[data-zoom]");
  if (z) return openZoom(z.dataset.zoom, z.dataset.alt, z);
  if (e.target.closest("[data-close]")) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (modal.hidden) return;
  if (e.key === "Escape") return closeZoom() || closeModal();   // Esc closes a zoomed picture first, then the pop-up
  if (zoomLayer && !zoomLayer.hidden) { if (e.key === "Tab") e.preventDefault(); return; }
  if (e.key === "Tab") { // keep keyboard focus inside the window
    const f = [...modalWindow.querySelectorAll("button, [href], summary")];
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === modalWindow)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

// Lucide SVG icons for the dark-mode and music tool buttons.
const TOOL_ICONS = {
  sun: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sun preview-icon"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
  moon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-moon preview-icon"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/></svg>',
  musicOn: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2 preview-icon"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/></svg>',
  musicOff: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-off preview-icon"><path d="M16 9a5 5 0 0 1 .95 2.293"/><path d="M19.364 5.636a9 9 0 0 1 1.889 9.96"/><path d="m2 2 20 20"/><path d="m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11"/><path d="M9.828 4.172A.686.686 0 0 1 11 4.657v.686"/></svg>',
};

// Dark mode: light by default; a visitor's choice is remembered in their browser.
function initTheme() {
  const root = document.documentElement, themeBtn = $("theme-toggle");
  const paintTheme = () => {
    const dark = root.dataset.theme === "dark";
    themeBtn.querySelector("span").innerHTML = dark ? TOOL_ICONS.sun : TOOL_ICONS.moon;
    themeBtn.setAttribute("aria-label", "Toggle color theme");
    const logo = $("server-logo")?.querySelector("img");
    if (logo) logo.src = dark && SITE.logoAlt ? SITE.logoAlt : SITE.logo;
    const favicon = document.getElementById("favicon");
    if (favicon) favicon.href = dark && SITE.logoAlt ? SITE.logoAlt : SITE.logo;
  };
  themeBtn.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("artblk-theme", root.dataset.theme); } catch (_) { /* storage blocked */ }
    paintTheme();
  });
  paintTheme();
}

// Theme music: plays by default until the visitor turns it off (remembered). File, title and volume: SITE.music.
function initMusic() {
  const mu = SITE.music, musicBtn = $("music-toggle"), audio = $("theme-audio");
  if (!mu || !mu.src) musicBtn.hidden = true;
  else {
    audio.src = mu.src; audio.volume = mu.volume ?? 0.2; audio.preload = "auto";
    const MUSIC_KEY = "artblk-music";
    let missing = false, chosen = false;
    const paintMusic = () => {
      const on = !audio.paused;
      musicBtn.setAttribute("aria-pressed", on);
      musicBtn.classList.toggle("playing", on);
      musicBtn.querySelector("span").innerHTML = on ? TOOL_ICONS.musicOn : TOOL_ICONS.musicOff;
      musicBtn.dataset.tip = missing ? `Theme file not found: add ${mu.src}`
        : on ? `Now playing: ${mu.title}` : `Click to play: ${mu.title}`;
    };
    const tryPlay = async () => { missing = false; try { await audio.play(); return true; } catch (_) { return false; } };
    audio.addEventListener("play", paintMusic);
    audio.addEventListener("pause", paintMusic);
    audio.addEventListener("error", () => { missing = true; paintMusic(); });
    musicBtn.addEventListener("click", async () => {
      chosen = true;
      if (!audio.paused) {
        audio.pause();
        try { localStorage.setItem(MUSIC_KEY, "off"); } catch (_) { /* storage blocked */ }
        return;
      }
      try { localStorage.removeItem(MUSIC_KEY); } catch (_) { /* storage blocked */ }
      await tryPlay(); paintMusic();
    });
    paintMusic();

    // Browsers block sound until the visitor interacts with the page. So: try to play right away, and if that
    // is blocked, start the music on the first click, tap or key press anywhere on the page.
    let off = false; try { off = localStorage.getItem(MUSIC_KEY) === "off"; } catch (_) { /* storage blocked */ }
    if (!off) tryPlay().then((ok) => {
      if (ok) return;
      // Blocked: keep trying on every kind of "real" interaction (mouse, touch, keyboard) and stop once it plays.
      const events = ["pointerdown", "pointerup", "touchend", "keydown", "click"];
      let busy = false;
      const kick = async (e) => {
        if (chosen || busy) return;
        if (musicBtn.contains(e.target)) return;   // the music button handles its own press
        busy = true;
        const started = await tryPlay();
        busy = false;
        if (started) { events.forEach((ev) => document.removeEventListener(ev, kick, true)); paintMusic(); }
      };
      events.forEach((ev) => document.addEventListener(ev, kick, true));
    });
  }
}
