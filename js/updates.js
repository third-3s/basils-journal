/* ============================================================================
   UPDATES
   Expandable inline update cards (no picture, no pop-up window).
   ============================================================================ */

// HOW TO ADD AN UPDATE: copy one { ... } block at the top of UPDATES (newest first).
//   title    : version heading               teaser : short summary shown on the collapsed card
//   download : OPTIONAL { label, url } — leave `url: ""` for a notice, or paste a link to make it a clickable download button
//   content  : list of lines ("# Heading", "- bullet", paragraphs, **highlight**, ==action==, *cursive*)
const UPDATES = [
  {
    title: "Update 1.0",
    teaser: "Full release.",
    download: {
      label: "Download latest build!",
      url: "",
    },
    content: [
      "First release of the server.",
    ],
  },
  {
    title: "Update 1.1",
    teaser: "Revamped death mechanic, custom music discs, slow walking, and bug fixes.",
    download: {
      label: "Download latest build!",
      url: "",
    },
    content: [
      "# What's New",
      "Revamped **death mechanic**, dying now leaves a **corpse** behind, where all your items will be stored.",
      "Added a variety of **music discs** obtained by looting or trading.",
      "Movement speed can now be slowed by ==pressing [.]==.",
      "# Removed the following mods:",
      "- KeepSomeInventory-v1.3.3",
      "# Added the following mods:",
      "- immersivewalk-1.0.3",
      "- morediscs-1.20.1-forge-35",
      "- jukeboxcustomdiscfix-forge-0.1.2-1.20.1",
      "- unofficial-varied-commodities-restored-1.20.1.20261017",
      "- baguettelib-1.20.1-Forge-2.0.7",
      "- corpse-forge-1.20.1-1.0.23",
      "- cosmeticcorpsecompat-1.20.1-Forge-4.0.1",
      "- corpsecurioscompat-1.20.1-Forge-4.2.0",
      "# Bug Fixes",
      "- Fixed Antitheus",
      "(Optional, you can decide if you want to remove)",
      "- Banner texture glitch - Remove acceleratedrendering-1.0.14-1.20.1-alpha.jar",
    ],
  },
  {
    title: "Update 1.2",
    teaser: "New mobs, faction NPC skins, mob leveling, balance adjustments, and mod updates.",
    download: {
      label: "Download latest build!",
      url: "",
    },
    content: [
      "# What's New",
      "Added a random variety of **mobs** (friendly and hostile).",
      "Added **faction NPC skins**.",
      "Improved **multiplayer bosses** experience (hopefully).",
      "Added **mob levels** (scales with distance from world spawn).",
      "# Adjustments",
      "- Reduced **archery** perk bonus",
      "- Reduced **agility** perk bonus",
      "- Reduced **haste** perk bonus",
      "- Removed some **bows**",
      "- Changed **ender pearl** requirement to **survival**",
      "- Adjusted **Saints Dragons** and **Monster Expansion** attributes",
      "# Added the following mods:",
      "- ~~ror-0.59-forge-1.20.1~~",
      "- ~~multiplayer_boss_fight-forge1.20.1-1.0.3~~",
      "- ~~holyhell-1.1.0~~",
      "- infinitygolem-1.0.0-forge-1.20.1",
      "- plenty_of_golems-1.4.2-forge-1.20.1",
      "- ~~octo-arms-1.6.0+mc1.20.1~~",
      "- ~~echo-warrior-forge-1.20.1-0.2.11~~",
      "- ~~SmartBrainLib-forge-1.20.1-1.15~~",
      "- ~~geckolib-forge-1.20.1-4.8.4~~",
      "- AutoLeveling-1.20-1.19b",
      "- ~~alexsmobs-1.22.9~~",
      "- CreaturesOfPetrichor-1.0.1-FORGE-RELEASE",
    ],
  },
  {
    title: "Update 1.3",
    teaser: "Music disc requests, furniture, dinosaurs, Paladin spells, Create additions, siege weapons, and more pets & creatures.",
    download: {
      label: "Download latest build!",
      url: "",
    },
    content: [
      "# What's New",
      "- **Music Disc** requests",
      "- **Furnitures**",
      "- **Dinosaurs**",
      "- New **Spells** (Paladin)",
      "- **Create** stuff",
      "- **Siege Weapons**",
      "- More **Pets and Creatures**",
      "# Added/Updated the following mods:",
      "- ambientadditions-1.20.1-1.1.2",
      "- caelus-forge-3.2.0+1.20.1",
      "- create_ultimate_factory-2.2.4-forge-1.20.1",
      "- crittersandcompanions-forge-1.20.1-2.7.1",
      "- ghosts-forge-1.20.1-1.3.4",
      "- hamsters-forge-1.0.3-1.20.1",
      "- immersive_furniture-forge-0.4.1+1.20.1",
      "- legendarycreatures-1.20.1-1.1.4.0",
      "- legendary_furnitures-1.0.1",
      "- morediscs-1.20.1-forge-35",
      "- paladin_spells-1.20.1-1.1.4",
      "- Ribbits-1.20.1-Forge-3.0.5",
      "- roomfortwo-forge-1.20.1-0.3.0",
      "- ror-0.6-1.20.1-forge-forge-1.20.1",
      "- siege-machines-1.20.1-forge-1.39",
      "- spawn-4.0.8-1.20.1",
      "- thirdiipack-1.0.0",
    ],
  },
  {
    title: "Update 1.4",
    teaser: "Berk Dragons update and new world map visuals.",
    download: {
      label: "Download latest build!",
      url: "",
    },
    content: [
      "# Guide",
      "In **Modrinth**, go to your profile, click ==Browse content==, then search and download the following:",
      "- **Book of Dragons** by MrMagister",
      "- **FAUNA Engine** by MrMagister",
      "- **Diorama** by sunkenintime",
      "- **Fen's RPG Titles** by Johnfender17",
      "Then, ==disable== **Xaero's World Map** and **bookofdragons 1.31-1.20.1** (we're using the newer version).",
      "# What's New",
      "- **BERK DRAGONS UPDATE!**",
      "- New **map visuals** for the world map",
      "# Added the following mods:",
      "- diorama-0.10.1+forge-1.20.1",
      "- bookofdragons-1.4.1-1.20.1",
      "- faunaengine-1.2+1.20.1-forge",
      "- mmorpgtitles-2.3.3-forge1.20.1",
    ],
  },
  {
    title: "Update 1.5",
    teaser: "New Geo element spells, Book of Dragons update, Loot Chest Compass, and Create fishing rod.",
    download: [
      {
        label: "Update .zip",
        url: "https://drive.google.com/file/d/1Ie0YGev1bcld6HGxgUjDbBZQaw3yklth/view?usp=sharing",
      },
      {
        label: "Full Profile Instance (Fresh Install)",
        url: "https://drive.google.com/file/d/1JB_CDJDOPuIOrz3Gk9j_kDa1QaK8Tuye/view?usp=sharing",
      },
    ],
    content: [
      "# Guide",
      "**1/3** — In **Modrinth**, go to your profile and under **Content** search and ==disable==:",
      "- **Xaero's Minimap**",
      "- **True Ending**",
      "- **Epic Fight x True Ending**",
      "**2/3** — Then search and ==update== the following to their latest version:",
      "- **Armor of the Ages**",
      "- **Fantasy Armor**",
      "- **Diorama**",
      "- **Too Many Bows**",
      "- **Book of Dragons**",
      "- **Fauna Engine**",
      "**3/3** — Click the three dots on the top right of the profile, click ==Open folder==, then extract the contents of this .zip file: [Update .zip](https://drive.google.com/file/d/1Ie0YGev1bcld6HGxgUjDbBZQaw3yklth/view?usp=sharing)",
      "# Alt Method",
      "Fresh install using the full profile instance: [Full Profile Instance (Fresh Install)](https://drive.google.com/file/d/1JB_CDJDOPuIOrz3Gk9j_kDa1QaK8Tuye/view?usp=sharing)",
      "# What's New",
      "- More **spells** (new **Geo** element)",
      "- **Book of Dragons** update",
      "- **Loot Chest Compass** for tracking treasure",
      "- **Create** fishing rod",
      "# Added the following mods:",
      "- looters_compass-1.2.4",
      "- magiccircles-1.2.2-1.20.1",
      "- frierenvoid-1.20.1-forge-1.11.7",
      "- bobberdetector-forge1.20.1-1.0.2",
      "- gtbcs_geomancy_plus-2.0.0-1.20.1",
      "- legendary_spellbooks-1.20.1+forge-0.4.1",
      "- efm_carryon_compat-forge-1.0.0",
    ],
  },
];

// ---- Updates notebook (1 ruled page per update) ----------------------------
const updateBook = { page: Math.max(0, UPDATES.length - 1) };   // opens to the latest update page

function renderUpdates() {
  if (!UPDATES.length) return `<p class="empty">No updates yet.</p>`;
  const options = UPDATES.map((u, i) => `<option value="${i}">Page ${i + 1} · ${esc(u.title)}</option>`).join("");
  return `
  <div class="updates-notebook">
    <div class="upd-stage" id="update-stage" aria-live="polite"></div>
    <div class="nb-nav upd-nav">
      <button class="btn nb-turn" type="button" data-update-turn="-1" aria-label="Previous update"><span aria-hidden="true">&larr;</span><span class="nb-word" aria-hidden="true"> Previous</span></button>
      <label class="nb-count upd-count"><span class="sr">Jump to update page</span><select id="update-jump">${options}</select></label>
      <button class="btn nb-turn" type="button" data-update-turn="1" aria-label="Next update"><span class="nb-word" aria-hidden="true">Next </span><span aria-hidden="true">&rarr;</span></button>
    </div>
  </div>`;
}

function renderUpdatePage(u) {
  const dls = [].concat(u.download || []).filter((d) => d?.label);
  const dlItems = dls.map((d) =>
    d.url
      ? `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.label)}</a>`
      : esc(d.label)
  );
  const dl = dlItems.length
    ? `<h4>Download</h4>${dlItems.length > 1 ? `<ul>${dlItems.map((x) => `<li>${x}</li>`).join("")}</ul>` : `<p>${dlItems[0]}</p>`}`
    : "";
  const topics = (u.topics || []).map((p) => `<li>${rich(p)}</li>`).join("");
  const body = u.content ? richBlocks(u.content, "p") : (topics ? `<h4>What's inside</h4><ul>${topics}</ul>` : "");
  return `
    <article class="upd-page">
      <header class="upd-header">
        <h2 class="upd-title">${esc(u.title)}</h2>
        ${u.teaser ? `<p class="upd-teaser">${rich(u.teaser)}</p>` : ""}
      </header>
      <div class="upd-body rich">
        ${dl}
        ${body}
      </div>
    </article>`;
}

function showUpdatePage(dir = 0) {
  const el = $("update-stage");
  if (!el || !UPDATES.length) return;
  const i = Math.max(0, Math.min(UPDATES.length - 1, updateBook.page));
  updateBook.page = i;
  el.innerHTML = renderUpdatePage(UPDATES[i]);
  el.scrollTop = 0;
  el.classList.remove("turn-next", "turn-prev");
  if (dir) { void el.offsetWidth; el.classList.add(dir > 0 ? "turn-next" : "turn-prev"); }
  const sel = $("update-jump");
  if (sel) sel.value = String(i);
  const buttons = [...main.querySelectorAll("[data-update-turn]")];
  buttons.forEach((b) => { b.disabled = Number(b.dataset.updateTurn) < 0 ? i === 0 : i === UPDATES.length - 1; });
  if (document.activeElement?.disabled) buttons.find((b) => !b.disabled)?.focus();
}

function jumpUpdatePage(target) {
  const to = Math.max(0, Math.min(UPDATES.length - 1, Number(target) || 0));
  if (to === updateBook.page) return;
  const dir = to > updateBook.page ? 1 : -1;
  updateBook.page = to;
  showUpdatePage(dir);
}

function turnUpdatePage(dir) {
  const next = updateBook.page + dir;
  if (next < 0 || next >= UPDATES.length) return;
  updateBook.page = next;
  showUpdatePage(dir);
}
