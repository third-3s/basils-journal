/* ============================================================================
   STRUCTURES AND NPCs
   One card per structure; clicking it opens a pop-up with the info and the NPCs who live or visit there.
   ============================================================================ */

// ---- STRUCTURES & NPCs data ------------------------------------------------
// HOW TO ADD A STRUCTURE: copy one { ... } block (from `{` to `},`), paste it after the last one and change the text.
//   id        : unique short name              name / teaser : card heading and one-sentence summary
//   image     : card + pop-up banner picture. Leave it out to use the default img/structures/<name>.png
//   info      : the short paragraph in the pop-up
//   location  : OPTIONAL line under the info
// HOW TO ADD AN NPC: copy one { ... } block inside `npcs` (commas between blocks).
//   category  : group heading. NPCs with the same wording are grouped ("Loot & Coin Traders", "Misc NPCs", etc.).
//               Groups appear in the order they first show up.
//   location  : OPTIONAL where to find the NPC (shown as a separate tag on the row, e.g. "Main Structure", "Outdoor Stall")
//   featured  : OPTIONAL set `featured: true` to highlight important NPCs so they stand out
//   role      : OPTIONAL short title under the name    description : text shown when the NPC is clicked (supports **bold**, ==highlight==, *cursive*)
//   schedule  : OPTIONAL "when to find them"

const STRUCTURES = [
  {
    id: "market",
    name: "Market Market",
    image: "img/structures/market.webp",
    teaser: "The main trading hub in these lands, where the Guild Master and his associates reside.",
    info: "Market Market is the place for new players to start selling their **monster loot**. As you grow stronger and hunt bigger foes worth **iron** and **gold** coins, you can trade those coins here for even better gear.",
    location: "**-290.00 -273.50**",
    npcs: [
      {
        name: "Oshaune",
        category: "Loot & Coin Traders",
        location: "Main Structure",
        featured: true,
        description: "Trade **monster loot** to receive **emeralds** and **iron coins**.",
      },
      {
        name: "Alanna",
        category: "Loot & Coin Traders",
        location: "Main Structure",
        featured: true,
        description: "Trade **boss loot** to receive **iron** and **gold coins**.",
      },
      {
        name: "Trainer Toby",
        category: "Basic Training",
        location: "Training Camp",
        featured: true,
        description: "Teaches newcomers **free** **dodge roll** and **guard**, perfect for players who are just starting out.",
      },
      {
        name: "Cheyanne",
        category: "Gear & Equipment",
        location: "Outdoor Stall",
        featured: true,
        description: "Sells equipment and artifacts for **iron coins**.",
      },
      {
        name: "Kelly",
        category: "Gear & Equipment",
        location: "Outdoor Stall",
        description: "Sells beginner gear at a **low price**, only accepts emeralds.",
      },
      {
        name: "Corman",
        category: "Gear & Equipment",
        location: "Outdoor Stall",
        description: "Sells cosmetic and **temperature resistant** armors for emeralds.",
      },
      {
        name: "Hagrid",
        category: "Gear & Equipment",
        location: "Outdoor Stall",
        description: "Sells **high quality armor and weapons** for **gold coins**, requires **room key**.",
      },
      {
        name: "Harrison",
        category: "Gear & Equipment",
        location: "Outdoor Stall",
        description: "Sells **gunsmith** related items and equipment.",
      },
      {
        name: "Lucy",
        category: "Food & Potions",
        location: "Main Structure",
        description: "Sells basic food and drinks for **emeralds.**",
      },
      {
        name: "Xiangling",
        category: "Food & Potions",
        location: "Main Structure",
        description: "Sells quality cuisine for **emeralds**, requires **room key**.",
      },
      {
        name: "Nadia",
        category: "Food & Potions",
        location: "Outdoor Stall",
        description: "Sells potions for emeralds.",
      },
      {
        name: "Guild Master",
        category: "Misc NPCs",
        location: "Main Structure",
        description: "Sells **room key** that is **required** to trade with NPCs.",
      },
      {
        name: "Robert",
        category: "Gear & Equipment",
        location: "Main Structure",
        description: "Sells general goods and gears for emeralds.",
      },
      {
        name: "Wise Merchant",
        category: "Misc NPCs",
        location: "Outdoor Stall",
        description: "Sells blocks that help players **start their own shop**.",
      },
      {
        name: "Navi",
        category: "Misc NPCs",
        location: "Outdoor Stall",
        description: "Sells colored sharestones for emeralds.",
      },
      {
        name: "Bree",
        category: "Misc NPCs",
        location: "Outdoor Stall",
        description: "Sells custom music discs for emeralds.",
      },
      {
        name: "Marcio",
        category: "Gear & Equipment",
        location: "Training Camp",
        description: "Sells **class specific** gear that gives specific bonuses, **travels around players' bases**.",
      },
    ],
  },
  {
    id: "shrine",
    name: "Shrine",
    image: "img/structures/shrine.webp",
    teaser: "A shrine deep in the mountains, south of Market Market",
    info: "The shrine is mainly used for **Rebirth**, a mechanic that **resets** all of the player's **passive skills** turning it all back into experience points.",
    location: "**-33.00 33.00** [South-East of Market Market]",
    npcs: [
      {
        name: "Unnamed",
        category: "Shrine",
        location: "Inside the shrine",
        description: "The main and only NPC found in the shrine, grants **rebirth** for varying boss drops.",
      },
    ],
  },
  {
    id: "astera",
    name: "Astera",
    image: "img/structures/placeholder2.webp",
    teaser: "There's no information about this location.",
    info: "",
    location: "???",
    npcs: [],
  },
  {
    id: "sunwalkers",
    name: "Sunwalkers",
    image: "img/structures/placeholder1.webp",
    teaser: "There's no information about this location.",
    info: "",
    location: "???",
    npcs: [],
  },
  {
    id: "knaves",
    name: "Knaves",
    image: "img/structures/placeholder2.webp",
    teaser: "There's no information about this location.",
    info: "",
    location: "???",
    npcs: [],
  },
  {
    id: "tyr",
    name: "Tyr's Academy",
    image: "img/structures/placeholder1.webp",
    teaser: "There's no information about this location.",
    info: "",
    location: "???",
    npcs: [],
  },
];

// ---- Structures render & pop-up --------------------------------------------
const renderStructure = (s) => {
  const npcCount = (s.npcs || []).length;
  const npcLabel = `${npcCount} ${npcCount === 1 ? "NPC" : "NPCs"}`;
  return `
  <button class="index-entry" type="button" data-open="structure" data-key="${esc(s.id)}" aria-haspopup="dialog">
    <div class="entry-thumb">${cardBanner(cardImg(s, "structures", s.name), s.name)}</div>
    <div class="entry-copy">
      <div class="entry-head"><h3>${esc(s.name)}</h3><span class="entry-meta">${npcLabel}</span></div>
      <p>${rich(s.teaser)}</p>
    </div>
  </button>`;
};

// One NPC row (click to open). `featured: true` highlights the row; `location` shows a separate tag on the right.
const npcHTML = (n) => `
  <details class="npc${n.featured ? " featured" : ""}">
    <summary>
      <span class="npc-name"><b>${esc(n.name)}</b>${n.role ? `<small>${esc(n.role)}</small>` : ""}</span>
      ${n.location ? `<span class="npc-loc">${rich(n.location)}</span>` : ""}
    </summary>
    <div class="npc-desc">
      ${toParas(n.description)}
      ${n.schedule ? `<p class="npc-when"><strong>When:</strong> ${rich(n.schedule)}</p>` : ""}
    </div>
  </details>`;

// Pop-up for a structure: picture banner, info text, location, then NPCs grouped by `category`.
function structurePopup(key) {
  const s = STRUCTURES.find((x) => x.id === key);
  if (!s) return "";
  const groups = {};
  (s.npcs || []).forEach((n) => { (groups[n.category] = groups[n.category] || []).push(n); });
  const lists = Object.entries(groups).map(([cat, list]) =>
    `<h4>${esc(cat)} <span class="count">${list.length}</span></h4><div class="npc-list">${list.map(npcHTML).join("")}</div>`).join("");
  return `
    ${cardBanner(cardImg(s, "structures", s.name), s.name)}
    <div class="modal-text">
      <h3 id="modal-title">${esc(s.name)}</h3>
      ${toParas(s.info)}
      ${s.location ? `<p><strong>Location:</strong> ${rich(s.location)}</p>` : ""}
      ${lists}
    </div>`;
}
