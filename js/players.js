/* ============================================================================
   PLAYERS
   Server strength leaderboard & player profiles, synced from PebbleHost SFTP (/api/players)
   with automatic fallback to the local players.json snapshot.
   ============================================================================ */

const PLAYERS_API = "/api/players";
const PLAYERS_FALLBACK = "players.json";
// TEMPORARILY PAUSED: Set to true when the server returns to resume live /api/players fetching.
const ENABLE_LIVE_PLAYER_SYNC = false;

// Optional custom portrait overrides (key = lowercase Minecraft username, slug, or display name).
// By default every player looks for img/players/<slug(mcName)>.webp (e.g. img/players/third-iii.webp)
// so changing /fakename in-game never breaks portraits.
// Recommended picture size: 600 × 900 px (or 800 × 1200 px for extra sharpness) — 2:3 vertical portrait in .webp format
const PLAYER_IMAGES = {
};

const safeImgUrl = (u) => {
  const s = String(u || "").trim();
  return /^(https?:\/\/|img\/)/i.test(s) ? s : "";
};

const playerImg = (p) => {
  const mcSlug = slug(p.mcName || p.name);
  const mcRaw = String(p.mcName || "").toLowerCase();
  const nameSlug = slug(p.name);
  const nameRaw = String(p.name || "").toLowerCase();
  const chosen = PLAYER_IMAGES[mcRaw] || PLAYER_IMAGES[mcSlug] || PLAYER_IMAGES[nameRaw] || PLAYER_IMAGES[nameSlug] || `img/players/${mcSlug}.webp`;
  return safeImgUrl(chosen) || `img/players/${mcSlug}.webp`;
};

const playerState = {
  list: [],
  source: "",
  updatedAt: "",
  loaded: false,
  loading: false,
  error: "",
  sort: "power",
  selected: null,
};

const PLAYER_SORTS = [
  { id: "power", label: "Power" },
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
  { key: "gunslinger", name: "Gunslinger", rank: "A", rule: "Tinkering ≥ 30" },
  { key: "juggernaut", name: "Juggernaut", rank: "A", rule: "Max HP ≥ 100, Defense ≥ 40" },
  { key: "sharpshooter", name: "Sharpshooter", rank: "A", rule: "Archery ≥ 40, Crit ≥ 25%" },
  { key: "champion", name: "Champion", rank: "A", rule: "Max HP ≥ 100, Attack ≥ 40" },

  { key: "mage", name: "Mage", rank: "B", rule: "Max Mana ≥ 250 & Magic Damage ≥ 100 (or Magic ≥ 45)" },
  { key: "assassin", name: "Assassin", rank: "B", rule: "Attack ≥ 25, Crit ≥ 25%" },
  { key: "ranger", name: "Ranger", rank: "B", rule: "Archery ≥ 25, Agility or Haste ≥ 20" },
  { key: "gunner", name: "Gunner", rank: "B", rule: "Tinkering ≥ 15" },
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
      default: return p.power || 0;
    }
  };
  return [...playerState.list].sort((a, b) => metric(b) - metric(a) || b.power - a.power || a.name.localeCompare(b.name));
}

function renderPlayersPanel() {
  const primary = PLAYER_SORTS.slice(0, 2);
  const primaryBtns = primary.map(
    (s) => `<button type="button" data-player-sort="${esc(s.id)}" aria-pressed="${s.id === playerState.sort}"><span>${esc(s.label)}</span></button>`
  ).join("");
  const sortOpts = PLAYER_SORTS.map(
    (s) => `<option value="${esc(s.id)}">Sort by: ${esc(s.label)}</option>`
  ).join("");
  return `
  <div class="boss-browser player-browser">
    <aside class="contents" aria-label="Player rankings">
      <h2 class="col-title">Players</h2>
      <div class="boss-filters">
        <div class="seg-primary" role="group" aria-label="Quick sort">${primaryBtns}</div>
        <label class="realm-select-wrap">
          <span class="sr">Sort players by</span>
          <select id="player-sort-select" aria-label="Sort players by">${sortOpts}</select>
        </label>
      </div>
      <p class="progress" id="player-meta">Loading player data…</p>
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
    switch (playerState.sort) {
      case "passives": return `Passives ${fmtNum(p.totalPassives)} · ${role}`;
      case "hp": return `${fmtNum(p.maxHp)} HP · ${role}`;
      case "armor": return `${fmtNum(p.armorPoints ?? 0)} Armor · ${role}`;
      case "mana": return `${fmtNum(p.maxMana ?? 100)} Mana · ${role}`;
      default: return `${role} · ${fmtNum(p.power)} PWR`;
    }
  };
  ul.innerHTML = shown.map((p, idx) => {
    const avatarSrc = safeImgUrl(p.avatar) || `https://mc-heads.net/avatar/${encodeURIComponent(p.uuid)}/128`;
    const faceBackup = `https://vzge.me/face/128/${encodeURIComponent(p.uuid)}.png`;
    return `
    <li>
      <button class="contents-item player-item" type="button" data-player="${esc(p.uuid)}" aria-current="${p.uuid === playerState.selected}">
        <span class="player-pos" aria-hidden="true">#${idx + 1}</span>
        <span class="thumb player-head" aria-hidden="true">
          <img src="${esc(avatarSrc)}" data-fb1="${esc(faceBackup)}" alt="" loading="lazy" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src=this.dataset.fb1;}else{this.remove();}">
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

function getPlayerCombatStats(p) {
  const list = playerState.list.length ? playerState.list : [p];
  const maxes = {
    hp: Math.max(...list.map((x) => Number(x.maxHp || 0)), 1),
    armor: Math.max(...list.map((x) => Number(x.armorPoints || 0)), 1),
    mana: Math.max(...list.map((x) => Number(x.maxMana || 0)), 1),
    melee: Math.max(...list.map((x) => Number(x.breakdown?.melee || 0)), 1),
    magic: Math.max(...list.map((x) => Number(x.breakdown?.magic || 0)), 1),
    ranged: Math.max(...list.map((x) => Number(x.breakdown?.ranged || 0)), 1),
    mobility: Math.max(...list.map((x) => Number(x.breakdown?.mobility || 0)), 1),
  };
  const byKey = {};
  for (const row of p.statBreakdown || []) byKey[row.key] = row;
  const bn = p.breakdownNotes || {};
  const defs = [
    { key: "hp", label: "Max Health", num: Number(p.maxHp || 0), fallbackDetail: bn.vitality || `${fmtNum(p.maxHp || 0)} Max HP` },
    { key: "armor", label: "Armor", num: Number(p.armorPoints || 0), fallbackDetail: bn.armor || `${fmtNum(p.armorPoints || 0)} Armor` },
    { key: "mana", label: "Max Mana", num: Number(p.maxMana || 0), fallbackDetail: bn.mana || `${fmtNum(p.maxMana || 0)} Max Mana` },
    { key: "melee", label: "Melee Damage", num: Number(p.breakdown?.melee || 0), fallbackDetail: bn.melee || "Base melee stats" },
    { key: "magic", label: "Magic Damage", num: Number(p.breakdown?.magic || 0), fallbackDetail: bn.magic || "No offensive magic bonuses" },
    { key: "ranged", label: "Ranged Damage", num: Number(p.breakdown?.ranged || 0), fallbackDetail: bn.ranged || "No ranged bonuses" },
    { key: "mobility", label: "Mobility", num: Number(p.breakdown?.mobility || 0), fallbackDetail: bn.mobility || "No mobility bonuses" },
  ];
  return defs.map((d) => {
    const raw = byKey[d.key];
    const num = Number(raw?.num ?? d.num);
    const max = maxes[d.key] || 1;
    const pct = num > 0 ? Math.max(2, Math.min(100, Math.round((num / max) * 100))) : 0;
    const displayVal = fmtNum(num);
    return {
      key: d.key,
      label: d.label,
      num,
      max,
      pct,
      displayVal,
      detail: raw?.detail || d.fallbackDetail,
    };
  });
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

  const combatSkillOrder = ["Attack", "Defense", "Vigor", "Lifesteal", "Agility", "Magic", "Tinkering", "Stamina", "Haste", "Archery", "Luck"];
  const topSkills = combatSkillOrder
    .filter((k) => p.skills && p.skills[k] !== undefined)
    .sort((a, b) => (p.skills[b] || 0) - (p.skills[a] || 0))
    .slice(0, 6);
  const skillPills = topSkills
    .map((k) => `<span class="stat-pill"><b>${esc(k)}</b> ${esc(p.skills[k])}</span>`)
    .join("");

  const combatStats = getPlayerCombatStats(p);
  const combatStatBars = combatStats.map((s) => `
    <div class="combat-stat-row">
      <span class="combat-stat-label">${esc(s.label)}</span>
      <div class="pwr-track combat-stat-track"><i style="width:${s.pct}%"></i></div>
      <b class="combat-stat-val${s.num === 0 ? " is-zero" : ""}">${esc(s.displayVal)}</b>
    </div>`).join("");

  const portraitSrc = playerImg(p);
  const modelSrc = safeImgUrl(p.body) || `https://mc-heads.net/body/${encodeURIComponent(p.uuid)}/right`;
  const modelBackup = `https://vzge.me/full/384/${encodeURIComponent(p.uuid)}.png`;
  const avatarSrc = safeImgUrl(p.avatar) || `https://mc-heads.net/avatar/${encodeURIComponent(p.uuid)}/128`;
  const faceBackup = `https://vzge.me/face/128/${encodeURIComponent(p.uuid)}.png`;
  const className = p.role || "Adventurer";
  const rk = playerRank(p);
  const rankLabel = `Rank-${rk.toUpperCase()}`;

  el.innerHTML = `
    <div class="boss-entry player-entry">
      <div class="boss-head player-head-row">
        <div>
          <h3>${esc(p.name)}</h3>
          ${p.displayedTitle ? `<p class="player-title">${esc(p.displayedTitle)}</p>` : ""}
        </div>
        <div class="player-class-wrap">
          <button class="rank-badge class-btn cls-${esc(rk)}" type="button" data-open="classes" data-key="${esc(p.uuid)}" aria-haspopup="dialog" title="View all classes &amp; requirements">
            <span>${esc(className)}</span><span class="class-q" aria-hidden="true">?</span>
          </button>
        </div>
      </div>
      <div class="boss-stats player-stats-bar">
        <div><b class="rank-stat cls-${esc(rk)}">${esc(rankLabel)}</b><small>Rank</small></div>
        <div><b>${fmtNum(p.power)}</b><small>Power</small></div>
        <div><b>${fmtNum(p.totalPassives)}</b><small>Passives</small></div>
      </div>
      <div class="boss-body player-body">
        <div class="boss-left player-left">
          <div class="player-portrait">
            <img src="${esc(portraitSrc)}" data-fb1="${esc(modelSrc)}" data-fb2="${esc(modelBackup)}" data-fb3="${esc(avatarSrc)}" data-fb4="${esc(faceBackup)}" alt="${esc(p.name)}" loading="lazy"
              onload="this.parentNode.classList.add('has-img')"
              onerror="var n=Number(this.dataset.fb||0)+1,u=this.dataset['fb'+n];if(u){this.dataset.fb=String(n);this.classList.add('is-model-fallback');this.src=u;}else{this.remove();}">
          </div>
        </div>
        <div class="more-details player-details-col">
          <div class="combat-stats-head">
            <h4>Combat Stats</h4>
            <button class="stat-q-btn" type="button" data-open="stats" data-key="${esc(p.uuid)}" aria-haspopup="dialog" aria-label="View stat breakdown" title="View stat breakdown">
              <span class="class-q" aria-hidden="true">?</span>
            </button>
          </div>
          <div class="combat-stat-bars">${combatStatBars}</div>
          <h4>Top Passive Skills</h4>
          <div class="stat-pills">${skillPills || '<span class="muted-note">None recorded.</span>'}</div>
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
  const sel = $("player-sort-select");
  if (sel) {
    sel.value = sortId;
    sel.classList.toggle("is-filtered", sortId !== "power" && sortId !== "passives");
  }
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

  // 2. Skip live PebbleHost polling while server player collection is temporarily paused
  if (!ENABLE_LIVE_PLAYER_SYNC) {
    playerState.loading = false;
    playerState.loaded = true;
    if (!snap) {
      playerState.error = "Unable to load player data.";
      shownPlayerId = null;
      applyPlayerFilters();
    }
    return;
  }

  // 3. Fetch live PebbleHost data in the background and swap it in when ready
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

function statBreakdownPopup(uuid) {
  const p = playerById(uuid);
  if (!p) return "";
  const combatStats = getPlayerCombatStats(p);
  const rows = combatStats.map((s) => `
    <li class="bd-row${s.num === 0 ? " is-zero" : ""}">
      <div class="bd-row-head">
        <strong>${esc(s.label)}</strong>
        <span class="bd-row-val"><b>${esc(s.displayVal)}</b><small>/ ${fmtNum(s.max)}</small></span>
      </div>
      <p class="bd-row-note">${esc(s.detail)}</p>
    </li>`).join("");
  return `
    <div class="m-head"><h3 id="modal-title">${esc(p.name)} — Stat breakdown</h3></div>
    <div class="detail">
      <ul class="bd-list">${rows}</ul>
    </div>`;
}

function playerPopup(uuid) {
  const p = playerById(uuid);
  if (!p) return "";
  const bd = p.breakdown || {};
  const bn = p.breakdownNotes || {};
  const bdDefs = [
    ["passives", "Passives", "Combat lv ×2 + Utility lv ×1"],
    ["combatPassives", "Combat Passives", "Unlocked skill tree nodes ×10"],
    ["vitality", "Vitality (HP)", "Max Health ×4"],
    ["armor", "Armor & Enchants", "Piece tier + enchants ×4 + reforges + Armor ×2.5"],
    ["mana", "Max Mana", "(Max Mana − 100) ×0.45"],
    ["artifacts", "Artifacts", "Survival & support curios"],
    ["melee", "Melee Damage", "Melee skills, stats, curios & best weapon"],
    ["magic", "Magic Damage", "Damage spells, spell power & magic weapons"],
    ["magicUtility", "Magic Utility", "Buff/debuff spells & casting curios"],
    ["ranged", "Ranged Damage", "Archery, Tinkering, pierce, arrow dmg & weapon"],
    ["mobility", "Mobility", "Haste ×3 + Agility ×3 + speed curios"],
  ];
  const maxBd = Math.max(...bdDefs.map(([key]) => Number(bd[key] || 0)), 1);
  const bdRows = bdDefs.map(([key, label]) => {
    const val = Number(bd[key] || 0);
    const pct = val > 0 ? Math.max(2, Math.min(100, Math.round((val / maxBd) * 100))) : 0;
    return `<div class="pwr-bar-row"><span>${esc(label)}</span><div class="pwr-track"><i style="width:${pct}%"></i></div><b${val === 0 ? ' class="is-zero"' : ""}>+${fmtNum(val)}</b></div>`;
  }).join("");

  const formulaRows = bdDefs.map(([key, label, rule]) => {
    const val = Number(bd[key] || 0);
    const note = bn[key] || "None";
    const subPieces = key === "armor" && Array.isArray(bn.armorPieces) && bn.armorPieces.length
      ? `<p class="bd-row-sub">${esc(bn.armorPieces.join(" · "))}</p>`
      : "";
    return `
      <li class="bd-row${val === 0 ? " is-zero" : ""}">
        <div class="bd-row-head">
          <strong>${esc(label)}</strong>
          <span class="bd-row-val"><b>+${fmtNum(val)}</b></span>
        </div>
        <p class="bd-row-rule">${esc(rule)}</p>
        <p class="bd-row-note">${esc(note)}</p>
        ${subPieces}
      </li>`;
  }).join("");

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
      <h3 id="modal-title">${esc(p.name)} — ${esc(p.role || "Adventurer")} (${fmtNum(p.power)} PWR)</h3>
    </div>
    <div class="detail">
      <h4>Power breakdown</h4>
      <div class="pwr-bars">${bdRows}</div>
      <details class="pwr-formula">
        <summary>How power is calculated</summary>
        <ul class="formula-list">${formulaRows}</ul>
      </details>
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

  const tiers = CLASS_RANKS.map((r) => {
    const rk = r.key.toLowerCase();
    const list = PLAYER_CLASSES.filter((c) => c.rank === r.key);
    const items = list.map((c) => {
      const isCurrent = c.key === activeKey;
      return `
      <li class="class-row cls-${rk}${isCurrent ? " is-current-class" : ""}">
        <div class="class-row-name">
          <span class="class-row-title">${esc(c.name)}</span>
          ${isCurrent ? `<span class="class-current-tag">Current</span>` : ""}
        </div>
        <p class="class-row-rule">${esc(c.rule)}</p>
      </li>`;
    }).join("");
    return `
      <section class="class-tier cls-${rk}">
        <div class="class-tier-head">
          <h4 class="class-tier-title">${esc(r.label)}</h4>
          <span class="class-tier-count">${list.length} ${list.length === 1 ? "class" : "classes"}</span>
        </div>
        <ul class="class-list">${items}</ul>
      </section>`;
  }).join("");

  return `
    <div class="modal-text classes-modal">
      <h3 id="modal-title">Player Classes</h3>
      <p class="class-intro">Classes are assigned automatically from the highest matching rank, checked from top to bottom.</p>
      <div class="class-tiers">${tiers}</div>
    </div>`;
}
