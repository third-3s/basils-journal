/* ============================================================================
   SITE SETTINGS, PAGE BUILD & STARTUP
   Loaded last after js/shared.js and all per-tab scripts:
     js/shared.js     — helpers, image rules, pop-up window, theme & music
     js/home.js       — Home tab text
     js/mechanics.js  — Mechanic guide cards & card pop-ups
     js/structures.js — Structure cards & NPC lists
     js/bosses.js     — Boss entries, search/realm filters, boss page, saved ticks
     js/players.js    — Server strength leaderboard, profiles & PebbleHost sync
     js/photos.js     — Photo notebook: ruled pages, zig-zag photo rows, page turns
     js/updates.js    — Expandable update cards
     js/app.js        — Site settings, tabs, event wiring & startup (this file)

   PICTURES: every picture path is relative to index.html, uses forward slashes (img/structures/market.png, never
   backslashes) and must match the file name exactly (hosting is case-sensitive). Give an item an `image:` line to use
   any path you like; without one, a naming rule picks a default path (explained in js/shared.js, "CARD PICTURES").
   ============================================================================ */

/* ============================================================================
   SITE SETTINGS
   Header, footer, music, and the tabs.
   ============================================================================ */

const SITE = {
  name: "BASIL's Journal",
  logo: "img/mainlogo.png",
  logoAlt: "img/mainlogoalt.png",
  ip: "artblk.my.pebble.host",
  footer: "BASIL's Journal. Information updated from time to time.",
  music: {
    src: "audio/theme.mp3",
    title: "Pause, Bond",
    volume: 0.01,
  },
};

// TABS: the index tabs on the left edge of the book, in this order.
//   id    : unique short name, also used in the URL (#mechanics). Letters, numbers and dashes only.
//   label : text on the tab.
//   type  : "home" | "bosses" | "players" | "structures" | "photos" | "updates" | "cards"
//   title / intro : heading and sentence shown above the cards (not used by "home", "bosses" and "photos").
// A "cards" tab (Mechanics) needs a list with the SAME id inside CARDS in js/mechanics.js.
const TABS = [
  {
    id: "home",
    label: "Home",
    type: "home",
  },
  {
    id: "mechanics",
    label: "Mechanics",
    type: "cards",
    title: "Mechanics",
    intro: "Essential survival notes and combat tips for fellow players.",
  },
  {
    id: "structures",
    label: "Structures and NPCs",
    type: "structures",
    title: "Structures and NPCs",
    intro: "Locations of structures where NPCs reside.",
  },
  {
    id: "bosses",
    label: "Bosses",
    type: "bosses",
  },
  {
    id: "players",
    label: "Players",
    type: "players",
  },
  {
    id: "photos",
    label: "Photos",
    type: "photos",
  },
  {
    id: "updates",
    label: "Updates",
    type: "updates",
    title: "Updates",
    intro: "Notes on how the world has changed over time.",
  },
];

/* ============================================================================
   PAGE BUILD & START
   Builds the tabs, switches between them, handles clicks and typing, and starts everything.
   ============================================================================ */

// POP-UP KINDS: a button with data-open="<kind>" data-key="<key>" opens the builder listed here. Each builder lives in its
// tab file and returns HTML (or "" if the key is unknown). To add a kind: write xxxPopup(key) in your
// tab file, then add one line here.
Object.assign(POPUPS, { boss: bossPopup, image: bossImagePopup, player: playerPopup, stats: statBreakdownPopup, classes: classesPopup, structure: structurePopup, photo: photoPopup, card: cardPopup, tiers: tiersPopup });

// HOW EACH TAB TYPE IS DRAWN (the `type` of an entry in TABS). To add a new type: write its render function in its own
// section, add one line here, and use the new type name in TABS.
const TAB_TYPES = {
  home: () => renderHome(),
  bosses: () => renderBossPanel(),
  players: () => renderPlayersPanel(),
  structures: () => `<div class="grid">${STRUCTURES.map(renderStructure).join("")}</div>`,
  photos: () => renderPhotoBook(),
  updates: () => renderUpdates(),
  cards: (tab) => `<div class="grid">${(CARDS[tab.id] || []).map((it, i) => renderCard(it, tab.id, i)).join("")}</div>`,
};

// Fills the header and footer, then creates one tab button + one panel for every entry in TABS.
function build() {
  $("server-name").textContent = SITE.name;
  $("footer-text").textContent = SITE.footer;
  document.title = SITE.name;
  if (SITE.logo) {
    const lg = $("server-logo");
    lg.classList.add("has-img");
    const img = document.createElement("img");
    img.src = SITE.logo;
    img.alt = "";
    img.addEventListener("error", () => {
      if (SITE.logoAlt && !img.dataset.triedAlt) {
        img.dataset.triedAlt = "1";
        img.src = SITE.logoAlt;
      } else {
        lg.classList.remove("has-img");
        lg.textContent = "Logo";
      }
    });
    lg.replaceChildren(img);
  }
  if (SITE.ip) $("footer-ip").textContent = SITE.ip; else $("footer-ip").parentNode.hidden = true;   // IP hidden when empty
  initTheme();
  initMusic();

  TABS.forEach((tab) => {
    const btn = document.createElement("button");
    btn.className = "tab"; btn.id = `tab-${tab.id}`; btn.type = "button";
    btn.setAttribute("role", "tab"); btn.setAttribute("aria-controls", `panel-${tab.id}`);
    btn.dataset.tab = tab.id;
    btn.textContent = tab.label;
    tablist.appendChild(btn);

    const body = (TAB_TYPES[tab.type] || TAB_TYPES.cards)(tab);
    const hasHeading = !["home", "bosses", "players", "photos", "updates"].includes(tab.type);   // title + intro above the cards
    const panel = document.createElement("section");
    panel.className = "panel" + (tab.type === "bosses" || tab.type === "players" || tab.type === "updates" ? " fit" : "") + (tab.type === "photos" || tab.type === "updates" ? " nb-panel" : "") + (tab.type === "home" ? " home-panel" : "");
    panel.id = `panel-${tab.id}`;
    panel.setAttribute("role", "tabpanel"); panel.setAttribute("aria-labelledby", btn.id);
    panel.tabIndex = 0; panel.hidden = true;
    panel.innerHTML = (hasHeading ? `<div class="panel-head"><h2 class="col-title">${esc(tab.title)}</h2><p>${esc(tab.intro)}</p></div>` : "") + body;
    main.appendChild(panel);
  });
  const flapInner = $("book-flap-inner");
  if (flapInner) flapInner.innerHTML = renderHome();
  const leaf = document.createElement("div");
  leaf.className = "page-leaf"; leaf.id = "page-leaf"; leaf.setAttribute("aria-hidden", "true"); leaf.hidden = true;
  main.appendChild(leaf);
  if (BOSSES.length) setRealm("All");
  loadPlayers();
  showPhotoSpread();   // first photo spread
  showUpdatePage();    // latest update notebook page
}

let activeTabId = null;
let bookAnimTimer = null;

function clearBookAnim() {
  if (bookAnimTimer) { clearTimeout(bookAnimTimer); bookAnimTimer = null; }
  const flap = $("book-flap"), leaf = $("page-leaf");
  if (flap) { flap.hidden = true; flap.classList.remove("is-opening", "is-closing"); }
  if (leaf) { leaf.hidden = true; leaf.classList.remove("flip-next", "flip-prev"); }
  main.querySelectorAll(".panel.is-entering").forEach((p) => p.classList.remove("is-entering"));
}

function showOnlyPanel(id) {
  const frame = $("book-frame");
  if (frame) frame.classList.toggle("is-closed", id === "home");
  main.querySelectorAll(".panel").forEach((p) => (p.hidden = p.id !== `panel-${id}`));
}

function activate(id, { focus = false, updateHash = true, animate = true } = {}) {
  const tabs = [...tablist.querySelectorAll(".tab")];
  if (!tabs.some((t) => t.dataset.tab === id)) id = TABS[0].id;
  tabs.forEach((t) => {
    const on = t.dataset.tab === id;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    if (on && focus) t.focus();
  });
  if (updateHash) history.replaceState(null, "", `#${id}`);

  const prevId = activeTabId;
  if (prevId === id) {
    clearBookAnim();
    showOnlyPanel(id);
    return;
  }

  clearBookAnim();
  activeTabId = id;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shouldAnim = animate && prevId !== null && !reduced;
  const flap = $("book-flap"), leaf = $("page-leaf"), frame = $("book-frame");

  if (!shouldAnim) {
    showOnlyPanel(id);
    window.scrollTo({ top: 0 });
    return;
  }

  if (id === "home" && flap) {
    // Keep the open page visible underneath while the leather cover swings shut
    if (frame) frame.classList.remove("is-closed");
    flap.hidden = false;
    void flap.offsetWidth;
    flap.classList.add("is-closing");
    bookAnimTimer = setTimeout(() => {
      bookAnimTimer = null;
      showOnlyPanel("home");
      flap.hidden = true;
      flap.classList.remove("is-closing");
    }, 520);
  } else if (prevId === "home" && flap) {
    // Unveil the destination page underneath while the leather cover swings open
    showOnlyPanel(id);
    flap.hidden = false;
    void flap.offsetWidth;
    flap.classList.add("is-opening");
    bookAnimTimer = setTimeout(() => {
      bookAnimTimer = null;
      flap.hidden = true;
      flap.classList.remove("is-opening");
    }, 560);
  } else {
    // Flip a paper leaf forward or backward between open pages
    const prevIdx = TABS.findIndex((t) => t.id === prevId);
    const nextIdx = TABS.findIndex((t) => t.id === id);
    showOnlyPanel(id);
    const panel = $(`panel-${id}`);
    if (panel) panel.classList.add("is-entering");
    if (leaf) {
      leaf.hidden = false;
      void leaf.offsetWidth;
      leaf.classList.add(nextIdx >= prevIdx ? "flip-next" : "flip-prev");
    }
    bookAnimTimer = setTimeout(() => {
      bookAnimTimer = null;
      if (leaf) { leaf.hidden = true; leaf.classList.remove("flip-next", "flip-prev"); }
      if (panel) panel.classList.remove("is-entering");
    }, 460);
  }
  window.scrollTo({ top: 0 });
}
tablist.addEventListener("click", (e) => { const t = e.target.closest(".tab"); if (t) activate(t.dataset.tab); });
tablist.addEventListener("keydown", (e) => {
  const tabs = [...tablist.querySelectorAll(".tab")];
  const i = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
  const fwd = (i + 1) % tabs.length, back = (i - 1 + tabs.length) % tabs.length;   // arrow keys move between tabs
  const next = { ArrowRight: fwd, ArrowDown: fwd, ArrowLeft: back, ArrowUp: back, Home: 0, End: tabs.length - 1 }[e.key];
  if (next !== undefined) { e.preventDefault(); activate(tabs[next].dataset.tab, { focus: true }); }
});

main.addEventListener("click", (e) => {
  const turn = e.target.closest("[data-photo-turn]");   // photo notebook Previous / Next
  if (turn) return turnPhotoPage(Number(turn.dataset.photoTurn));
  const updTurn = e.target.closest("[data-update-turn]");   // updates notebook Previous / Next
  if (updTurn) return turnUpdatePage(Number(updTurn.dataset.updateTurn));
  const chk = e.target.closest("[data-check]");       // tick boxes (Contents list and entry page)
  if (chk) return toggleDefeated(chk.dataset.check);
  const open = e.target.closest("[data-open]");
  if (open) {
    if (open.disabled) return;
    if (open.dataset.open === "image") {   // only enlarge when a real picture loaded (not placeholder4)
      const im = open.querySelector("img");
      if (!im || im.hidden || !im.complete || !im.naturalWidth || im.dataset.fb) return;
    }
    return openModal(open.dataset.open, open.dataset.key);
  }
  const boss = e.target.closest("[data-boss]");
  if (boss) return selectBoss(boss.dataset.boss);
  const realm = e.target.closest("[data-realm]");
  if (realm) return setRealm(realm.dataset.realm);
  const pl = e.target.closest("[data-player]");
  if (pl) return selectPlayer(pl.dataset.player);
  const psort = e.target.closest("[data-player-sort]");
  if (psort) setPlayerSort(psort.dataset.playerSort);
});
main.addEventListener("input", (e) => {   // boss search box
  if (e.target.id !== "boss-search") return;
  state.query = e.target.value.trim().toLowerCase();
  applyFilters();
});

main.addEventListener("change", (e) => {   // notebook page jump & category dropdowns
  if (e.target.id === "photo-jump") jumpPhotoPage(e.target.value);
  if (e.target.id === "update-jump") jumpUpdatePage(e.target.value);
  if (e.target.id === "boss-realm-select") setRealm(e.target.value);
  if (e.target.id === "player-sort-select") setPlayerSort(e.target.value);
});
main.addEventListener("keydown", (e) => {   // notebook: left / right arrow keys turn the page
  if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest("select") || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  const panel = e.target.closest(".panel");
  if (panel?.querySelector(".notebook")) return turnPhotoPage(e.key === "ArrowRight" ? 1 : -1);
  if (panel?.querySelector(".updates-notebook")) return turnUpdatePage(e.key === "ArrowRight" ? 1 : -1);
});
window.addEventListener("hashchange", () => activate(location.hash.slice(1), { updateHash: false }));

build();
activate(location.hash.slice(1) || TABS[0].id, { updateHash: false, animate: false });
