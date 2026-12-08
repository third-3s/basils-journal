/* ============================================================================
   PLAYERS
   Server strength leaderboard & player profiles, synced from PebbleHost SFTP (/api/players)
   with automatic fallback to the local players.json snapshot.
   ============================================================================ */

const PLAYERS_API = "/api/players";
const PLAYERS_FALLBACK = "players.json";

// Optional custom portrait overrides (key = lowercase Minecraft username, slug, or display name).
// By default every player looks for img/players/<slug(mcName)>.webp (e.g. img/players/third-iii.webp)
// so changing /fakename in-game never breaks portraits.
// Recommended picture size: 600 × 900 px (or 800 × 1200 px for extra sharpness) — 2:3 vertical portrait in .webp format
const PLAYER_IMAGES = {
};

const playerImg = (p) => {
  const mcSlug = slug(p.mcName || p.name);
  const mcRaw = String(p.mcName || "").toLowerCase();
  const nameSlug = slug(p.name);
  const nameRaw = String(p.name || "").toLowerCase();
  return PLAYER_IMAGES[mcRaw] || PLAYER_IMAGES[mcSlug] || PLAYER_IMAGES[nameRaw] || PLAYER_IMAGES[nameSlug] || `img/players/${mcSlug}.webp`;
};

const playerState = {
  list: [],
  source: "",
  updatedAt: "",
  loaded: false,
  loading: false,
  error: "",
  sort: "tier",
  selected: null,
};

const PLAYER_SORTS = [
  { id: "tier", label: "Boss Tier" },
  { id: "passives", label: "Passives" },
  { id: "hp", label: "Max HP" },
  { id: "armor", label: "Armor" },
  { id: "mana", label: "Mana" },
];

// Class ranks (best first). Within a rank, rules are checked top to bottom; the highest rank that matches wins.
const CLASS_RANKS = [
  { key: "S", label: "S-Rank" },
  { key: "A", label: "A-Rank" },
  { key: "B", label: "B-Rank" },
  { key: "C", label: "C-Rank" },
];

// High skill = 40+ (max 50) · Moderate skill = 25+ · High crit = 25%+ crit chance
// Magic Utility = Magic 30+ with low Magic Damage and more buff/debuff spells than damage spells
const PLAYER_CLASSES = [
  { key: "prodigy", name: "Prodigy", rank: "S", rule: "All passives = 50" },

  { key: "spellsword", name: "Spellsword", rank: "A", rule: "Attack ≥ 40, Magic Utility" },
  { key: "archmage", name: "Archmage", rank: "A", rule: "Max Mana ≥ 800, Magic Damage ≥ 400" },
  { key: "duelist", name: "Duelist", rank: "A", rule: "Attack ≥ 40, Haste ≥ 40" },
  { key: "arcane-archer", name: "Arcane Archer", rank: "A", rule: "Archery ≥ 40, Magic Utility" },
  { key: "berserker", name: "Berserker", rank: "A", rule: "Attack ≥ 40, Lifesteal ≥ 40, Defense ≤ 35" },
  { key: "gunslinger", name: "Gunslinger", rank: "A", rule: "Gunsmith ≥ 30" },
  { key: "juggernaut", name: "Juggernaut", rank: "A", rule: "Max HP ≥ 100, Defense ≥ 40" },
  { key: "sharpshooter", name: "Sharpshooter", rank: "A", rule: "Archery ≥ 40, Crit ≥ 25%" },
  { key: "champion", name: "Champion", rank: "A", rule: "Max HP ≥ 100, Attack ≥ 40" },

  { key: "mage", name: "Mage", rank: "B", rule: "Max Mana ≥ 250 & Magic Damage ≥ 100 (or Magic ≥ 45)" },
  { key: "assassin", name: "Assassin", rank: "B", rule: "Attack ≥ 25, Crit ≥ 25%" },
  { key: "ranger", name: "Ranger", rank: "B", rule: "Archery ≥ 25, Agility or Haste ≥ 20" },
  { key: "gunner", name: "Gunner", rank: "B", rule: "Gunsmith ≥ 15" },
  { key: "warrior", name: "Warrior", rank: "B", rule: "Max HP ≥ 50, Attack ≥ 25" },
  { key: "knight", name: "Knight", rank: "B", rule: "Defense ≥ 25, Max HP ≥ 50" },

  { key: "adventurer", name: "Adventurer", rank: "C", rule: "Passives > 30" },
  { key: "novice", name: "Novice", rank: "C", rule: "No special requirements" },
];

const playerRank = (p) => String(p.roleRank || PLAYER_CLASSES.find((c) => c.key === (p.roleKey || slug(p.role || "")))?.rank || "C").toLowerCase();

function playerClassReason(p) {
  return p.classReason || PLAYER_CLASSES.find((c) => c.key === p.roleKey)?.rule || "No special attributes";
}

const playerById = (uuid) => playerState.list.find((p) => p.uuid === uuid);
const fmtNum = (n) => (n === null || n === undefined ? "—" : Number(n).toLocaleString("en-US"));
const fmtUpdatedAt = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

function visiblePlayers() {
  const metric = (p) => {
    switch (playerState.sort) {
      case "passives": return p.totalPassives || 0;
      case "hp": return p.maxHp || 0;
      case "armor": return p.armorPoints || 0;
      case "mana": return p.maxMana || 0;
      default: return p.bossTier || 0;
    }
  };
  return [...playerState.list].sort(
    (a, b) => metric(b) - metric(a) || (b.bossTier || 0) - (a.bossTier || 0) || (b.power || 0) - (a.power || 0) || a.name.localeCompare(b.name)
  );
}

function renderPlayersPanel() {
  const sortBtns = PLAYER_SORTS.map(
    (s) => `<button type="button" data-player-sort="${esc(s.id)}" aria-pressed="${s.id === playerState.sort}">${esc(s.label)}</button>`
  ).join("");
  return `
  <div class="boss-browser player-browser">
    <aside class="contents" aria-label="Player rankings">
      <h2 class="col-title">Players</h2>
      <p class="progress" id="player-meta">Loading player data…</p>
      <div class="seg" role="group" aria-label="Sort players by">${sortBtns}</div>
      <ul class="contents-list" id="player-list"></ul>
    </aside>
    <section class="boss-page" aria-label="Player profile">
      <h2 class="col-title">Player profile</h2>
      <article class="boss-detail" id="player-detail" aria-live="polite"></article>
    </section>
  </div>`;
}

let shownPlayerId = null;

function renderPlayerMeta() {
  const meta = $("player-meta");
  if (!meta) return;
  if (playerState.loading && !playerState.loaded) { meta.textContent = "Loading player data…"; return; }
  if (playerState.error && !playerState.list.length) { meta.textContent = playerState.error; return; }
  const when = fmtUpdatedAt(playerState.updatedAt);
  meta.textContent = when ? `Player Stats as of ${when}` : "Player Stats";
}

function renderPlayerList() {
  const ul = $("player-list");
  if (!ul) return;
  if (playerState.loading && !playerState.loaded) {
    ul.innerHTML = `<li class="no-results">Fetching server playerdata…</li>`;
    return;
  }
  const shown = visiblePlayers();
  if (!shown.length) {
    ul.innerHTML = `<li class="no-results">No playerdata found yet.</li>`;
    return;
  }
  const subText = (p) => {
    const role = p.role || "Adventurer";
    const tierTxt = p.bossTier ? `Tier ${roman(p.bossTier)}` : "Unready";
    switch (playerState.sort) {
      case "passives": return `Passives ${fmtNum(p.totalPassives)} · ${role}`;
      case "hp": return `${fmtNum(p.maxHp)} HP · ${role}`;
      case "armor": return `${fmtNum(p.armorPoints ?? 0)} Armor · ${role}`;
      case "mana": return `${fmtNum(p.maxMana ?? 100)} Mana · ${role}`;
      default: return `${role} · ${tierTxt}`;
    }
  };
  ul.innerHTML = shown.map((p, idx) => {
    const faceBackup = `https://vzge.me/face/128/${encodeURIComponent(p.uuid)}.png`;
    return `
    <li>
      <button class="contents-item player-item" type="button" data-player="${esc(p.uuid)}" aria-current="${p.uuid === playerState.selected}">
        <span class="player-pos" aria-hidden="true">#${idx + 1}</span>
        <span class="thumb player-head" aria-hidden="true">
          <img src="${esc(p.avatar)}" alt="" loading="lazy" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${esc(faceBackup)}';}else{this.remove();}">
          <span class="avatar-fallback">${esc((p.name || "?").slice(0, 1).toUpperCase())}</span>
        </span>
        <span class="player-item-text">
          <b>${esc(p.name)}</b>
          <em>${esc(subText(p))}</em>
        </span>
      </button>
    </li>`;
  }).join("");
}

function renderPlayerEntry(animate = false) {
  const el = $("player-detail");
  if (!el) return;
  if (playerState.loading && !playerState.loaded) {
    el.innerHTML = `<p class="empty">Loading player profiles…</p>`;
    return;
  }
  const shown = visiblePlayers();
  const p = playerById(playerState.selected);
  if (!p || !shown.includes(p)) {
    shownPlayerId = null;
    el.innerHTML = `<p class="empty">No player profiles available yet.</p>`;
    return;
  }
  shownPlayerId = p.uuid;
  el.classList.remove("turning");

  const combatSkillOrder = ["Attack", "Defense", "Vigor", "Lifesteal", "Agility", "Magic", "Gunsmith", "Stamina", "Haste", "Archery", "Luck"];
  const topSkills = combatSkillOrder
    .filter((k) => p.skills && p.skills[k] !== undefined)
    .sort((a, b) => (p.skills[b] || 0) - (p.skills[a] || 0))
    .slice(0, 6);
  const skillPills = topSkills
    .map((k) => `<span class="stat-pill"><b>${esc(k)}</b> ${esc(p.skills[k])}</span>`)
    .join("");

  const armorList = (p.armor || []).length
    ? `<ul class="player-gear-list">${p.armor.map((a) => `<li><strong>${esc(a.name)}</strong>${a.reforge ? ` <span class="gear-tag">${esc(a.reforge)}</span>` : ""}${a.enchants?.length ? ` <small>(${a.enchants.length} ench)</small>` : ""}</li>`).join("")}</ul>`
    : `<p class="muted-note">No armor currently equipped.</p>`;

  const artifactNames = (p.artifacts || []).slice(0, 6).map((a) => `<span class="stat-pill">${esc(a.name)}</span>`).join("");
  const moreArtifacts = (p.artifacts || []).length > 6 ? `<span class="stat-pill stat-pill-more">+${p.artifacts.length - 6} more</span>` : "";

  const portraitSrc = playerImg(p);
  const modelSrc = p.body || `https://mc-heads.net/body/${encodeURIComponent(p.uuid)}/right`;
  const modelBackup = `https://vzge.me/full/384/${encodeURIComponent(p.uuid)}.png`;
  const faceBackup = `https://vzge.me/face/128/${encodeURIComponent(p.uuid)}.png`;
  const className = p.role || "Adventurer";

  el.innerHTML = `
    <div class="boss-entry player-entry">
      <div class="boss-head player-head-row">
        <div>
          <h3>${esc(p.name)}</h3>
          ${p.displayedTitle ? `<p class="player-title">${esc(p.displayedTitle)}</p>` : ""}
        </div>
        <div class="player-class-wrap">
          <button class="rank-badge class-btn cls-${esc(playerRank(p))}" type="button" data-open="classes" data-key="${esc(p.uuid)}" aria-haspopup="dialog" title="View all classes &amp; requirements">
            <span>${esc(className)}</span><span class="class-q" aria-hidden="true">?</span>
          </button>
        </div>
      </div>
      <div class="boss-stats player-stats-bar">
        <button class="stat-tier-btn" type="button" data-open="tiers" aria-haspopup="dialog" title="View Boss Tiers">
          <b>${p.bossTier ? `Tier ${roman(p.bossTier)}` : "Unready"}</b>
          <small>Boss Tier <span class="class-q" aria-hidden="true">?</span></small>
        </button>
        <div><b>${fmtNum(p.maxHp)} HP</b><small>Max Health</small></div>
        <div><b>${fmtNum(p.armorPoints ?? 0)}</b><small>Armor</small></div>
        <div><b>${fmtNum(p.maxMana ?? 100)}</b><small>Max Mana</small></div>
        <div><b>${fmtNum(p.totalPassives)}</b><small>Passives</small></div>
      </div>
      <div class="boss-body player-body">
        <div class="boss-left player-left">
          <div class="player-portrait">
            <img src="${esc(portraitSrc)}" alt="${esc(p.name)}" loading="lazy"
              onload="this.parentNode.classList.add('has-img')"
              onerror="if(!this.dataset.fb){this.dataset.fb='1';this.classList.add('is-model-fallback');this.src='${esc(modelSrc)}';}else if(this.dataset.fb==='1'){this.dataset.fb='2';this.src='${esc(modelBackup)}';}else if(this.dataset.fb==='2'){this.dataset.fb='3';this.src='${esc(p.avatar)}';}else if(this.dataset.fb==='3'){this.dataset.fb='4';this.src='${esc(faceBackup)}';}else{this.remove();}">
          </div>
        </div>
        <div class="more-details player-details-col">
          <h4>Top Passive Skills</h4>
          <div class="stat-pills">${skillPills || '<span class="muted-note">None recorded.</span>'}</div>
          <h4>Equipped Armor</h4>
          ${armorList}
          <h4>Artifacts &amp; curios (${(p.artifacts || []).length})</h4>
          <div class="stat-pills">${artifactNames || '<span class="muted-note">None equipped.</span>'}${moreArtifacts}</div>
          <button class="btn" type="button" data-open="player" data-key="${esc(p.uuid)}" aria-haspopup="dialog">More details</button>
        </div>
      </div>
    </div>`;
  el.scrollTop = 0;
  if (animate) { void el.offsetWidth; el.classList.add("turning"); }
}

function applyPlayerFilters() {
  const shown = visiblePlayers();
  if (!shown.some((p) => p.uuid === playerState.selected)) playerState.selected = shown[0]?.uuid || null;
  renderPlayerMeta();
  renderPlayerList();
  if (playerState.selected !== shownPlayerId || !shown.length) renderPlayerEntry();
}

function setPlayerSort(sortId) {
  playerState.sort = sortId;
  main.querySelectorAll("[data-player-sort]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.playerSort === sortId));
  applyPlayerFilters();
}

function selectPlayer(uuid) {
  const p = playerById(uuid);
  if (!p) return;
  playerState.selected = uuid;
  renderPlayerEntry(true);
  const list = $("player-list");
  list?.querySelectorAll(".contents-item").forEach((x) => x.setAttribute("aria-current", x.dataset.player === uuid));
  if (matchMedia("(max-width: 899px)").matches) {
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("player-detail")?.closest(".boss-page")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  } else list?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
}

async function fetchJsonWithTimeout(url, ms = 12000) {
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
  try {
    const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
    if (!res.ok) return null;
    const json = await res.json();
    return Array.isArray(json?.players) && json.players.length ? json : null;
  } catch (_) {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function applyPlayerData(data) {
  playerState.list = data.players;
  playerState.source = data.source || "snapshot";
  playerState.updatedAt = data.updatedAt || "";
  playerState.error = "";
  if (!playerState.selected || !data.players.some((p) => p.uuid === playerState.selected)) {
    playerState.selected = data.players[0]?.uuid || null;
  }
  shownPlayerId = null;
  applyPlayerFilters();
}

async function loadPlayers() {
  if (playerState.loading) return;
  playerState.loading = true;
  renderPlayerMeta();
  renderPlayerList();
  renderPlayerEntry();

  // 1. Render the local snapshot immediately so the tab opens with zero wait
  const snap = await fetchJsonWithTimeout(PLAYERS_FALLBACK, 5000);
  if (snap) {
    playerState.loaded = true;
    applyPlayerData(snap);
  }

  // 2. Fetch live PebbleHost data in the background and swap it in when ready
  const live = await fetchJsonWithTimeout(PLAYERS_API, 22000);
  playerState.loading = false;
  playerState.loaded = true;
  if (live) {
    applyPlayerData(live);
  } else if (!snap) {
    playerState.error = "Unable to load player data.";
    shownPlayerId = null;
    applyPlayerFilters();
  }
}

function playerPopup(uuid) {
  const p = playerById(uuid);
  if (!p) return "";
  const tierNum = Number(p.bossTier || 0);
  const tierBadge = tierNum ? roman(tierNum) : "—";
  const tierTitle = tierNum ? `Tier ${roman(tierNum)} — ${p.bossTierLabel || ""}` : "Not Boss Ready";

  const stats = Array.isArray(p.statBreakdown) && p.statBreakdown.length
    ? p.statBreakdown
    : [
        { label: "Max Health", value: `${p.maxHp} HP`, detail: "Current maximum health" },
        { label: "Armor", value: String(p.armorPoints ?? 0), detail: "Current effective armor" },
        { label: "Max Mana", value: String(p.maxMana ?? 100), detail: "Current maximum mana" },
        { label: "Attack Damage", value: String(p.attackDamage ?? 1), detail: "Current attack damage" },
      ];
  const statRows = stats.map((st) => `
    <li class="stat-bd-row">
      <div class="stat-bd-head">
        <span>${esc(st.label)}</span>
        <b>${esc(st.value)}</b>
      </div>
      <p class="stat-bd-detail">${esc(st.detail)}</p>
    </li>`).join("");

  const allSkills = Object.entries(p.skills || {})
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([k, v]) => `<div class="skill-cell"><span>${esc(k)}</span><b>${esc(v)}</b></div>`)
    .join("");

  const ef = p.equippedSkills || {};
  const efLines = [
    ef.guard && `<li><strong>Guard:</strong> ${esc(ef.guard)}</li>`,
    ef.dodge && `<li><strong>Dodge:</strong> ${esc(ef.dodge)}</li>`,
    ef.mover && `<li><strong>Mover:</strong> ${esc(ef.mover)}</li>`,
    ef.identity && `<li><strong>Identity:</strong> ${esc(ef.identity)}</li>`,
    ef.passives?.length && `<li><strong>Passives:</strong> ${esc(ef.passives.join(", "))}</li>`,
  ].filter(Boolean).join("");

  const armorRows = (p.armor || []).length
    ? `<div class="loot-wrap"><table class="loot"><thead><tr><th scope="col">Slot</th><th scope="col">Item</th><th scope="col">Reforge</th><th scope="col">Enchantments</th></tr></thead><tbody>${p.armor.map((a) => `<tr><td>${esc(a.slot)}</td><td>${esc(a.name)}</td><td data-label="Reforge">${esc(a.reforge || "—")}</td><td>${esc((a.enchants || []).map((e) => `${e.name} ${roman(e.lvl)}`).join(", ") || "None")}</td></tr>`).join("")}</tbody></table></div>`
    : `<p>No armor equipped.</p>`;

  const artifactPills = (p.artifacts || []).length
    ? `<div class="stat-pills">${p.artifacts.map((a) => `<span class="stat-pill"><b>${esc(a.slot)}:</b> ${esc(a.name)}</span>`).join("")}</div>`
    : `<p>No artifacts equipped.</p>`;

  return `
    <div class="m-head">
      <h3 id="modal-title">${esc(p.name)} — ${esc(p.role || "Adventurer")}</h3>
    </div>
    <div class="detail">
      <h4>Boss readiness</h4>
      <div class="boss-ready-card">
        <span class="tier-badge">${esc(tierBadge)}</span>
        <div class="boss-ready-info">
          <strong>${esc(tierTitle)}</strong>
          ${p.bossTierReason ? `<p>${esc(p.bossTierReason)}</p>` : ""}
          ${p.bossTierNext ? `<small>${esc(p.bossTierNext)}</small>` : ""}
        </div>
      </div>
      <h4>Stat breakdown</h4>
      <ul class="stat-breakdown">${statRows}</ul>
      <h4>All passive skills (${fmtNum(p.totalPassives)} total)</h4>
      <div class="skills-grid">${allSkills}</div>
      ${efLines ? `<h4>Combat Skills</h4><ul>${efLines}</ul>` : ""}
      <h4>Equipped Armor</h4>
      ${armorRows}
      <h4>Artifacts &amp; curios</h4>
      ${artifactPills}
    </div>`;
}

function classesPopup(uuid) {
  const p = playerById(uuid);
  const activeKey = p ? (p.roleKey || slug(p.role || "adventurer")) : "";

  const rows = CLASS_RANKS.map((r) => {
    const rk = r.key.toLowerCase();
    const items = PLAYER_CLASSES.filter((c) => c.rank === r.key).map((c) => {
      const isCurrent = c.key === activeKey;
      return `
      <li class="class-row cls-${rk}${isCurrent ? " is-current-class" : ""}">
        <div class="class-row-head">
          <span class="rank-badge cls-${rk}">${esc(c.name)}</span>
          ${isCurrent ? `<span class="class-current-tag">Current Class</span>` : ""}
        </div>
        <p class="class-row-rule"><strong>Requirements:</strong> ${esc(c.rule)}</p>
      </li>`;
    }).join("");
    return `<li class="class-tier cls-${rk}"><h4 class="class-tier-title">${esc(r.label)}</h4><ul class="class-list">${items}</ul></li>`;
  }).join("");

  return `
    <div class="m-head"><h3 id="modal-title">Player Classes</h3></div>
    <div class="detail">
      <ul class="class-tiers">${rows}</ul>
    </div>`;
}
