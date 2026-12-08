/* ============================================================================
   MAP (search for the heading)
    1. SITE SETTINGS ......... name, logo, IP, footer, music, and the list of tabs
    2. HOME .................. the Home tab text
    3. MECHANICS ............. mechanic guide cards
    4. STRUCTURES AND NPCs ... structure cards and their NPC lists
    5. BOSSES ................ boss entries, search + category buttons, boss page, saved ticks
    6. PLAYERS ............... server strength leaderboard, profiles & PebbleHost sync
    7. PHOTOS ................ the photo notebook: ruled pages, zig-zag photo rows, page turns
    8. UPDATES ............... update cards & shared card rendering (Mechanics + Updates)
    9. SHARED CODE ........... helpers, pop-up window, dark-mode and music buttons
   10. PAGE BUILD & START .... builds the tabs, handles clicks, starts the page

   PICTURES: every picture path is relative to index.html, uses forward slashes (img/structures/market.png, never
   backslashes) and must match the file name exactly (hosting is case-sensitive). Give an item an `image:` line to use
   any path you like; without one, a naming rule picks a default path (explained in section 8, "CARD PICTURES").
   ============================================================================ */

/* ============================================================================
   1. SITE SETTINGS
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
// A "cards" tab (Mechanics) needs a list with the SAME id inside CARDS in section 7.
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
   2. HOME
   The Home tab: a heading and a few short paragraphs. Add or remove strings in `paragraphs` freely.
   ============================================================================ */

const HOME = {
  title: "Welcome to my journal!",
  paragraphs: [
    "I've made notes to keep track of things I found in my adventures, and other useful stuff that might help other players who picked up this journal",
    "This journal provides a way to document my experiences and discoveries.",
  ],
};

const renderHome = () => {
  const h = HOME;
  return `<div class="home"><h2>${esc(h.title)}</h2>${h.paragraphs.map((p) => `<p>${rich(p)}</p>`).join("")}</div>`;
};

/* ============================================================================
   3. MECHANICS
   Guide cards for mechanics (each card opens a pop-up with details).
   ============================================================================ */

// ---- WRITING STYLE & IMAGE SIZES -------------------------------------------
// Lines (one string per line in a list):
//   "text"        paragraph (in boss notes and recommendations: a bullet)
//   "- text"      bullet
//   "1. text"     numbered step
//   "# text"      small heading
//   "> text"      paragraph without a bullet (useful inside boss notes)
//   **highlight** (items, gear, terms)    ==action== (controls, actions)    *cursive*       (can be mixed: **==both==**)
//
// Image sizes:
//   rectangles : 1280 × 720
//   squares    : 512 × 512
//
// HOW TO ADD A CARD: copy one { ... } block into MECHANICS (commas between blocks).
//   title   : card heading                 teaser : one-sentence summary on the card and at the top of the pop-up
//   image   : the card thumbnail picture. Leave it out to use the default img/mechanics/<title>.png (see section 8)
//   content : the pop-up body, written however you like: strings for paragraphs/lists/headings,
//             { image, caption, text, textPosition: "below" | "above" } standard rectangle images, and
//             { image, side: "left" | "right", caption, text } square images beside text.
//   topics  : OPTIONAL shortcut instead of content: just a bullet list

const MECHANICS = [
  {
    title: "Passive Skills",
    image: "img/guide/passives/passives.webp",
    teaser: "Passive system that provides perks and access to items.",
    content: [
      "# Passive perks and skill requirements",
      "==Press [L]== to open **Passive Skills**. Upgrading a skill to **Lv. 5** and beyond unlocks **perks** for that skill.",
      "Most items have **passive level requirements**. For example, you need **Mining 4** to use an **iron pickaxe**.",
      "A player can allocate up to **252 levels** into their chosen skills.",
      "# Rebirth",
      "Rebirth is a process that **resets** all of the player's skills back to **Lv. 1**, refunding spent experience. To rebirth, the player must head to the **Shrine** south of **Market Market**.",
      {
        image: "img/guide/passives/require.webp",
        side: "left",
        caption: "An iron sword requiring Attack 4",
        text: [
          "Here is an example of the scaling of a vanilla sword.",
          "- Netherite Sword: Attack 16",
          "- Diamond Sword: Attack 8",
          "- Iron Sword: Attack 4",
        ],
      },
      {
        image: "img/guide/passives/unable.webp",
        caption: "Attack passive too low to use the iron sword",
        text: "",
      },
    ],
  },
  {
    title: "Combat System",
    image: "img/guide/combat/combat.webp",
    teaser: "A soulslike combat system using Epic Fight.",
    content: [
      "# Toggling Combat",
      "==Press [R]== to switch to **combat mode**, it will switch from first person to third person perspective. Pressing [R] while in battle mode switches back to **mining mode**.",
      {
        image: "img/guide/combat/points.webp",
        caption: "Ability points obtained when consuming **ability stones** (clicking the EXP icon will consume EXP for ability points as well)",
        textPosition: "above",
        text: [
          "==Press [J]== to open the **skill tree**, then navigate the categories in the left side and go to **Battleborn** for **beginner level combat skills**.", 
          "To get ability points, players must find and consume **ability stones**, or press the **experience** icon on the top right of the skill trees to convert some **EXP** into **skill points**.",
        ],
      },
      {
        image: "img/guide/combat/editor.webp",
        side: "right",
        caption: "Skill editor showing a list of passives",
        text: "Press [K] to open the **skill editor**, here you can check all the passives, dodges, guards, and other skills you currently own.",
      },
      {
        image: "img/guide/combat/stamina.webp",
        caption: "Low stamina and innate skill at 48 charge",
        textPosition: "above",
        text: [
          "**There are two factors to consider during combat:**",
          "# Stamina",
          "Stamina is a requirement to perform certain actions, notable ones include: **dodging, jump attacks, and guard penalties**.",
          "Ways to increase stamina:",
          "- Upgrading the **Stamina** passive skill",
          "- Certain **combat skills** that increase max stamina",
          "- **Invigoration** enchantment",
          "# Innate Skill",
          "Innate skills are special attacks that can be performed by the player when ==holding== left click while their **innate charge** is at **100**. Innate skills vary by **weapon**.",
        ],
      },
    ],
  },
  {
    title: "Death",
    image: "img/guide/death/death.webp",
    teaser: "Information about soulport stone and corpses when a player dies.",
    content: [
      "",
      {
        image: "img/guide/death/stone.webp",
        side: "right",
        caption: "Soulport Stone",
        textPosition: "above",
        text: "When dying, you'll receive an item called the **Soulport Stone**. Use this item to teleport back to where you've died.",
      },
      {
        image: "img/guide/death/body.webp",
        side: "left",
        caption: "My body where I died",
        text: "Items will be intact on death and corpses will **not** despawn until you've gotten back **all** your items from the corpse.",
      },
      {
        image: "img/guide/death/inv.webp",
        caption: "My items intact inside my corpse after dying",
        textPosition: "below",
        text: "",
      },
    ],
  },
  {
    title: "XP Tomes",
    image: "img/guide/tome/tome.webp",
    teaser: "Book to store your EXP.",
    content: [
      "# How to use",
      "==Sneak== while right clicking to store your EXP into the tome, ==right click== a filled tome to take EXP from it. A tome can store up to **30 Levels**.",
      {
        image: "img/guide/tome/before.webp",
        caption: "My EXP before using the tome",
        text: "",
      },
      {
        image: "img/guide/tome/after.webp",
        caption: "My EXP stored in the tome",
        text: "",
      },
    ],
  },
  {
    title: "Temperature",
    image: "img/guide/temperature/temp.webp",
    teaser: "Gives players status effects when in certain places and conditions.",
    content: [
      "# When starting out..",
      "==Avoid== **hot** and **cold** biomes because it will easily affect your body temperature.",
      "# How to prevent freezing/heatstroke",
      "- Eat hot or cold foods",
      "- Use campfires when cold, submerge in water when hot",
      "- Apply **coat upgrades** to armor pieces using a **sewing table**",
      "- Wear **ring artifacts** that increase temperature resistance",
      {
        image: "img/guide/temperature/trade.webp",
        caption: "Cheyanne from **Market Market** selling **thermal** coats",
        text: "",
      },
      {
        image: "img/guide/temperature/apply.webp",
        caption: "Applying **thermal resistance** on a chestplate using a **sewing table**",
        text: "",
      },
    ],
  },
  {
    title: "Thirst",
    image: "img/guide/thirst/hotbar.webp",
    teaser: "A new mechanic to maintain that is similar to hunger.",
    content: [
      "# What's Thirst?",
      "Similar to hunger, the thirst bar gets depleted as you sprint, mine, and fight, requiring you to drink clean water to avoid **blurry vision** and eventually **death to dehydration**.",
      {
        image: "img/guide/thirst/boil.webp",
        side: "left",
        caption: "Boiling water in a furnace",
        text: "The most basic way of getting clean water is crafting **empty bottles** and filling it with water, then boiling it in a furnace.",
      },
      {
        image: "img/guide/thirst/trade.webp",
        caption: "Trade from Kelly in **Market Market**",
        textPosition: "above",
        text: "Newcomers can buy water canteens at **Kelly's**, canteens store more water than glass bottles.",
      },
      {
        image: "img/guide/thirst/craft.webp",
        side: "right",
        caption: "Crafting a water canteen",
        text: "Canteens can also be crafted combining **leather** and **iron**, after crafting fill it with water from any water source and ==boil== it in a furnace.",
      },
    ],
  },
  {
    title: "Magic",
    image: "img/guide/magic/magic.webp",
    teaser: "How to use scrolls and spells.",
    content: [
      "# Casting Spells",
      "A player needs to be **Magic 20** to cast spells. Scrolls are one-time use items that cast their specific spell when ==right-clicked==. It is recommended to craft a **spell book** first and apply your scrolls to it using an **inscription table** so they go on cooldown instead of being consumed.",
      "After applying scrolls to your spell book and equipping it in your **artifact slot**, ==hold [~]== and it will open the **spell wheel**. Cast the selected spell by ==pressing [Left Alt]==.",
      "Casting a spell using a spell book will **not** consume your scroll, but uses **mana** instead.",
      "# What's Mana?",
      "Mana is the fuel required to cast spells, and it **slowly regenerates** after use. By default, a player starts with **100 mana**; it can be increased using **various artifacts** and **equipment** that increase max mana.",
      "# Decisions",
      "Players can only choose one path: Magic or Gunsmith. Selecting one **permanently** locks the other. A player will need to **Rebirth**, which resets **all** their passive skills.",
      {
        image: "img/guide/magic/flimsy.webp",
        side: "left",
        caption: "Flimsy journal",
        text: "Recipe of the flimsy journal, a basic spell book that can hold up to 5 scrolls.",
      },
      {
        image: "img/guide/magic/inscribe.webp",
        caption: "Adding scrolls in the flimsy journal using an **inscription table**.",
        textPosition: "below",
        text: "",
      },
      {
        image: "img/guide/magic/equip.webp",
        side: "right",
        caption: "Artifact slot",
        text: "Equipping the flimsy journal with added scrolls into the **artifact slot**.",
      },
      {
        image: "img/guide/magic/arcaneanvil.webp",
        caption: "Arcane Anvil",
        textPosition: "above",
        text: "Allows the player to add **one scroll** to their **weapon**.",
      },
      {
        image: "img/guide/magic/scrollforge.webp",
        caption: "Scroll Forge",
        textPosition: "above",
        text: "Allows the player to forge their own scrolls using **ink**, **paper**, and an **elemental catalyst** that defines the spell type.",
      },
    ],
  },
  {
    title: "Gunsmith",
    image: "img/guide/gunsmith/gunsmith.webp",
    teaser: "Crafting guns.",
    content: [
      "# Crafting Guns",
      "A player needs to be **Gunsmith 20** to craft guns in a **weapon station**.",
      "# Keybinds",
      "- Reload [Left Alt]",
      "- Modify Attachments [Z]",
      "- Toggle Firing Mode [G]",
      "# Decisions",
      "Players can only choose one path: Magic or Gunsmith. Selecting one **permanently** locks the other. A player will need to **Rebirth**, which resets **all** their passive skills.",
      {
        image: "img/guide/gunsmith/table.webp",
        caption: "Weapon Station",
        textPosition: "above",
        text: "Access a weapon station in **Market Market**, or buy a station from **Harrison** to place in your base.",
      },
      {
        image: "img/guide/gunsmith/market.webp",
        caption: "Harrison in Market Market",
        textPosition: "below",
        text: "",
      },
      {
        image: "img/guide/gunsmith/scan.webp",
        side: "right",
        caption: "Scanner",
        text: "A scanner useful for scouting mobs, or finding ores.",
      },
    ],
  },
  {
    title: "NPCs",
    image: "img/guide/npc/npcs.webp",
    teaser: "Trading, upgrades and quests.",
    content: [
      "# Who are they?",
      "The world is filled with NPCs each with their own interactions, most features are also **exclusive** to NPCs so make sure to interact with them.",
      {
        image: "img/guide/npc/trainer.webp",
        textPosition: "above",
        caption: "Trainer Toby in **Market Market** offering basic supplies and free passives.",
      },
      {
        image: "img/guide/npc/cheyanne.webp",
        textPosition: "above",
        caption: "Cheyanne in **Market Market** that trades quality artifacts and equipment for **iron coins**.",
      },
    ],
  },
];

/* ============================================================================
   4. STRUCTURES AND NPCs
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
const renderStructure = (s) => `
  <button class="card" type="button" data-open="structure" data-key="${esc(s.id)}" aria-haspopup="dialog">
    ${cardBanner(cardImg(s, "structures", s.name), s.name)}
    <div class="card-body"><h3>${esc(s.name)}</h3><p>${rich(s.teaser)}</p><span class="badge">${(s.npcs || []).length} NPCs</span></div>
  </button>`;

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

/* ============================================================================
   5. BOSSES
   Boss data, then the code for the boss browser (Contents page, boss page, pop-ups, saved ticks).
   ============================================================================ */

const TIERS_INTRO = "A boss's tier shows how many players, and how strong, you need to defeat it.";
const TIERS = [
  {
    tier: 1,
    label: "Solo.",
    text: "Can be soloed with the right gear and class.",
  },
  {
    tier: 2,
    label: "Duo.",
    text: "Needs 2 players to defeat it.",
  },
  {
    tier: 3,
    label: "Full party.",
    text: "Needs a party of 4, each with their own specialization.",
  },
  {
    tier: 4,
    label: "Elite party.",
    text: "Everyone in the party needs to be strong enough to take it on.",
  },
  {
    tier: 5,
    label: "Heroes.",
    text: "Only heroes with maxed-out stats and equipment can take it on.",
  },
];

function tiersPopup() {
  const rows = TIERS.map((t) => `<li><span class="tier-badge">${roman(t.tier)}</span><p><b>${rich(t.label)}</b> ${rich(t.text)}</p></li>`).join("");
  return `
    <div class="m-head"><h3 id="modal-title">Boss tiers</h3></div>
    <div class="detail">
      <p>${rich(TIERS_INTRO)}</p>
      <ul class="tier-list">${rows}</ul>
    </div>`;
}

// ---- BOSSES data -----------------------------------------------------------
const BOSSES = [
  // ---- Monster Expansion ---------------------------------------------------
  {
    id: "ignathos",
    realm: "Monster Expansion",
    name: "Ignathos",
    image: "img/bosses/monsterexpansion/ignathos.webp",
    health: "5000 HP",
    armor: 5,
    tier: 1,
    lore: "A medium-sized avian beast with a fiery temper. Known for its vice-like claws that allows them to pull solid blocks.",
    location: "Commonly found in Birch Forests, but can spawn in any forest biomes.",
    notes: [
      "One of the rare bosses that are naturally **neutral**, hurting them initiates the battle.",
      "Its **head** and **arms** are breakable; breaking them makes them vulnerable in that spot and drops additional loot.",
      "Its **tail** is **severable**; cutting it disables some movesets.",
      "When enraged, it will occasionally grab **flammable blocks** to consume them, **empowering its attacks.**",
      "An ignathos is resistant to fire but weak to **ice**.",
      // "> Tip:"
    ],
    recommendations: [
      "Wear full **diamond** armor, having protection enchantments is recommended.",
      "Target their **tail** first, it receives more damage.",
      "Lure the monster to a flat area for easier dodging.",
      "Avoid using Guard, it stuns you and leave you vulnerable to attacks, use ==Parry== instead or a shield to avoid the stun.",
      "Dodging away from the anticipated attacks is the best way to avoid damage.",
      // "*No special enchantments needed.*"
    ],
    loot: [
      {
        item: "Monster Hardbone",
        quantity: "5 - 10",
        chance: "100%",
        note: "Sturdy bones dropped by large monsters.",
        image: "img/icons/monsterexpansion/monster-hardbone.png",
      },
      {
        item: "Ignathos Hide",
        quantity: "5 - 10",
        chance: "100%",
        note: "Thick slab of fire-resistant hide stripped from the ignathos.",
        image: "img/icons/monsterexpansion/ignathos/ignathos-hide.png",
      },
      {
        item: "Ignathos Feather",
        quantity: "5 - 10",
        chance: "100%",
        note: "Feathers plucked from the ignathos.",
        image: "img/icons/monsterexpansion/ignathos/ignathos-feather.png",
      },
      {
        item: "Ignathos Talon",
        quantity: "2 - 4",
        chance: "75%",
        note: "Sharp talons ripped from the ignathos.",
        image: "img/icons/monsterexpansion/ignathos/ignathos-talon.png",
      },
      {
        item: "Catalytic Ignition Crop",
        quantity: "1",
        chance: "25%",
        note: "The volatile organ the ignathos uses to ignite its internal furnace.",
        image: "img/icons/monsterexpansion/ignathos/catalytic-ignition-crop.png",
      },
      {
        item: "Ignathos Tail",
        quantity: "1",
        chance: "Tail drop",
        note: "Ignathos's tail piece dropped by severing the beast's tail from its body.",
        image: "img/icons/monsterexpansion/ignathos/ignathos-tail.png",
      },
    ],
  },
  {
    id: "rhyza",
    realm: "Monster Expansion",
    name: "Rhyza",
    image: "img/bosses/monsterexpansion/rhyza.webp",
    health: "5000 HP",
    armor: 5,
    tier: 2,
    lore: "Elusive chimeran native to the barren, floating islands of the End. Known for its speed and attacks that blind its prey.",
    location: "End Islands.",
    notes: [
      "Its **head** and **arms** are breakable; breaking them makes them vulnerable in that spot and drops additional loot.",
      "It has two **tails** and both are **severable**; cutting it disables some movesets.",
      "Rhyzas excel at dealing damage over time through **bleeding attacks**.",
      "Rhyzas are resistant to ice but weak to **fire**.",
      // "> Tip:"
    ],
    recommendations: [
      "Wear **enchanted diamond armor**, get passives and artifacts that increase your overall hp to tank the bleeding effect.",
      "Rhyzas are fast and have **disappearing properties**; so always be on the move as well.",
      "Some of its attacks cause bleeding, avoid getting hit frequently and always monitor your health.",
      "There's an audio cue that plays before a rhyza initiate its blinding attack; turn your camera around when you hear it to avoid being blinded.",
      "A rhyza has **two tails**, cut them both to disable its **blinding attacks**.",
      // "*No special enchantments needed.*"
    ],
    loot: [
      {
        item: "Monster Hardbone",
        quantity: "5 - 10",
        chance: "100%",
        note: "Sturdy bones dropped by large monsters.",
        image: "img/icons/monsterexpansion/monster-hardbone.png",
      },
      {
        item: "Rhyza Fur",
        quantity: "10 - 20",
        chance: "100%",
        note: "A thick piece of fur dropped by the rhyza.",
        image: "img/icons/monsterexpansion/rhyza/rhyza-fur.png",
      },
      {
        item: "Rhyza Scale",
        quantity: "5 - 10",
        chance: "100%",
        note: "A hard shard of scale dropped by the rhyza.",
        image: "img/icons/monsterexpansion/rhyza/rhyza-scale.png",
      },
      {
        item: "Rhyza Carapace",
        quantity: "1 - 2",
        chance: "75%",
        note: "A hardened segment of exoskeleton dropped by the rhyza.",
        image: "img/icons/monsterexpansion/rhyza/rhyza-carapace.png",
      },
      {
        item: "Rhyza Gleam Core",
        quantity: "1 - 2",
        chance: "75%",
        note: "A radiant core pulsing with blinding light.",
        image: "img/icons/monsterexpansion/rhyza/rhyza-gleam-core.png",
      },
      {
        item: "Rhyza Claw",
        quantity: "2 - 6",
        chance: "75%",
        note: "Razor-sharp claw dropped by the rhyza.",
        image: "img/icons/monsterexpansion/rhyza/rhyza-claw.png",
      },
      {
        item: "Serrated Sharpclaw",
        quantity: "1",
        chance: "25%",
        note: "A jagged claw from the rhyza, edged with unnatural precision.",
        image: "img/icons/monsterexpansion/rhyza/serrated-sharpclaw.png",
      },
      {
        item: "Rhyza Tail",
        quantity: "1-2",
        chance: "Tail drop",
        note: "Rhyza's tail piece dropped by severing the beast's tail from its body.",
        image: "img/icons/monsterexpansion/rhyza/rhyza-tail.png",
      },
    ],
  },
  {
    id: "skrythe",
    realm: "Monster Expansion",
    name: "Skrythe",
    image: "img/bosses/monsterexpansion/skrythe.webp",
    health: "11250 HP",
    armor: 5,
    tier: 3,
    lore: "Highly territorial carnivorous wyverns. A skrythe's throat is capable of generating devastating, high-frequency vibrations.",
    location: "Almost any biome in the Overworld.",
    notes: [
      "Its **head** and **wings** are breakable; breaking them makes them vulnerable in that spot and drops additional loot.",
      "Its **tail** is **severable**; cutting it lessens the effectiveness of the skrythe's tail attacks.",
      "A skrythe's roar has a **wide range in front of it**; getting caught in it will cause **heavy damage and stun you.**",
      "Skrythes are **weak to ice damage**",
      // "> Tip:"
    ],
    recommendations: [
      "Wear full **netherite** armor enchanted with **Prot IV** along with other sustaining perks and artifacts.",
      "Hold your ==Guard skill== when in front of the skrythe to block its roar, you will be stunned but it's better than taking damage.",
      "Its charge attack is **unblockable by any means**, so make sure to dodge away from it.",
      "Its eyes glow red when enraged; be extra careful during that phase and prepare for its **ultimate**.",
      "When a skrythe **presses its mouth to the ground** during an enraged state, it is about to unleash its **ultimate**; back away immediately and have your guard up.",
      // "*No special enchantments needed.*"
    ],
    loot: [
      {
        item: "Monster Hardbone",
        quantity: "5 - 10",
        chance: "100%",
        note: "Sturdy bones dropped by large monsters.",
        image: "img/icons/monsterexpansion/monster-hardbone.png",
      },
      {
        item: "Skrythe Armorplate",
        quantity: "10 - 20",
        chance: "100%",
        note: "A dense fragment of scale dropped from the skrythe.",
        image: "img/icons/monsterexpansion/skrythe/skrythe-armorplate.png",
      },
      {
        item: "Skrythe Wing Membrane",
        quantity: "5 - 10",
        chance: "100%",
        note: "A torn stretch of wing membrane from the skrythe.",
        image: "img/icons/monsterexpansion/skrythe/skrythe-wing-membrane.png",
      },
      {
        item: "Skrythe Fang",
        quantity: "1 - 2",
        chance: "75%",
        note: "Sharp fangs broken from the skrythe's jaw.",
        image: "img/icons/monsterexpansion/skrythe/skrythe-fang.png",
      },
      {
        item: "Vocal Resonance Fold",
        quantity: "1",
        chance: "25%",
        note: "A magical fragment of the skrythe's throat, humming with the wyvern's lingering roar.",
        image: "img/icons/monsterexpansion/skrythe/vocal-resonance-fold.png",
      },
      {
        item: "Skrythe Tail",
        quantity: "1",
        chance: "Tail drop",
        note: "Skrythe's tail piece dropped by severing the wyvern's tail from its body.",
        image: "img/icons/monsterexpansion/skrythe/skrythe-tail.png",
      },
    ],
  },
  {
    id: "rakoth",
    realm: "Monster Expansion",
    name: "Rakoth",
    image: "img/bosses/monsterexpansion/rakoth.webp",
    health: "11250 HP",
    armor: 5,
    tier: 3,
    lore: "Massive four-legged lacertian geovore known for its heavily armored and rocky shell covering its back.",
    location: "Deserts and Badlands.",
    notes: [
      "Its **head** and **feet** are breakable; breaking them makes them vulnerable in that spot and drops additional loot.",
      "Its **tail** is **severable**; cutting it lessens the effectiveness of the rakoth's tail attacks.",
      "Rakoths attack slow but deal **heavy damage**, but in their enraged state, they can gain massive speed by **rolling themselves into a ball**; charging towards their targets.",
    ],
    recommendations: [
      "Wear full **netherite** armor enchanted with **Prot IV** along with other sustaining perks and artifacts.",
    ],
    loot: [
      {
        item: "Monster Hardbone",
        quantity: "5 - 10",
        chance: "100%",
        note: "Sturdy bones dropped by large monsters.",
        image: "img/icons/monsterexpansion/monster-hardbone.png",
      },
      {
        item: "Rakoth Underplate",
        quantity: "6 - 12",
        chance: "100%",
        note: "A dense, scarred armor plate torn from the rakoth's underside.",
        image: "img/icons/monsterexpansion/rakoth/rakoth-underplate.png",
      },
      {
        item: "Rakoth Carapace",
        quantity: "6 - 12",
        chance: "100%",
        note: "A hardened segment of exoskeleton dropped by the rakoth.",
        image: "img/icons/monsterexpansion/rakoth/rakoth-carapace.png",
      },
      {
        item: "Rakoth Horn",
        quantity: "1 - 2",
        chance: "75%",
        note: "A jagged horn broken from the rakoth's crown.",
        image: "img/icons/monsterexpansion/rakoth/rakoth-horn.png",
      },
      {
        item: "Bedrock Core",
        quantity: "1",
        chance: "25%",
        note: "A dense, ancient core formed under unimaginable pressure. It carries the unyielding strength of the earth.",
        image: "img/icons/monsterexpansion/rakoth/bedrock-core.png",
      },
      {
        item: "Rakoth Tail",
        quantity: "1",
        chance: "Tail drop",
        note: "Rakoth's tail piece dropped by severing the beast's tail from its body.",
        image: "img/icons/monsterexpansion/rakoth/rakoth-tail.png",
      },
    ],
  },
  {
    id: "leivekilth",
    realm: "Monster Expansion",
    name: "Leivekilth",
    image: "img/bosses/monsterexpansion/leivekilth.webp",
    health: "20000 HP",
    armor: 5,
    tier: 4,
    lore: "A colossal, solitary therian bearing the traits of a walrus. Its tough hide and devastating ice attacks make it a formidable predator in the frozen biomes.",
    location: "Frozen Oceans and Deep Frozen Oceans.",
    notes: [
      "Its **head** and **arms** are breakable; breaking them makes them vulnerable in that spot and drops additional loot.",
      "Its **tail** is **severable**; cutting it lessens the effectiveness of the leivekilth's tail attacks.",
      "Leivekilths are **extremely weak to fire damage**",
      // "The",
      // "> Tip:"
    ],
    recommendations: [
      "Wear full **netherite** armor, Prot IV is highly recommended. ",
      "A leivekilth will start floating upside down and start unleashing ice attacks towards its targets, at the end of this attack the leivekilth will unleash its **ultimate**",
      "Its **ultimate** has an **absurd amount of range and damage**, make sure to clear the area before it is unleashed.",
    ],
    loot: [
      {
        item: "Monster Hardbone",
        quantity: "5 - 10",
        chance: "100%",
        note: "Sturdy bones dropped by large monsters.",
        image: "img/icons/monsterexpansion/monster-hardbone.png",
      },
      {
        item: "Leivekilth Rimepelt",
        quantity: "5 - 10",
        chance: "100%",
        note: "A frost-laced pelt shed from the leivekilth.",
        image: "img/icons/monsterexpansion/leivekilth/leivekilth-rimepelt.png",
      },
      {
        item: "Leivekilth Armorplate",
        quantity: "10 - 20",
        chance: "100%",
        note: "A dense fragment of scale dropped from the leivekilth.",
        image: "img/icons/monsterexpansion/leivekilth/leivekilth-armorplate.png",
      },
      {
        item: "Leivekilth Tusk",
        quantity: "1 - 2",
        chance: "75%",
        note: "A massive, frozen tusk torn from the leivekilth.",
        image: "img/icons/monsterexpansion/leivekilth/leivekilth-tusk.png",
      },
      {
        item: "Hoardfrost Shard",
        quantity: "4 - 8",
        chance: "75%",
        note: "A crystalline shard infused with biting hoarfrost dropped from the leivekilth.",
        image: "img/icons/monsterexpansion/leivekilth/hoarfrost-shard.png",
      },
      {
        item: "Deepfreeze Gland",
        quantity: "1",
        chance: "25%",
        note: "A subzero organ harvested from the Leivekilth. It secretes an essence cold enough to freeze steel solid.",
        image: "img/icons/monsterexpansion/leivekilth/deepfreeze-gland.png",
      },
      {
        item: "Leivekilth Tail",
        quantity: "1",
        chance: "Tail drop",
        note: "Leivekilth's tail piece dropped by severing the beasts' tail from its body.",
        image: "img/icons/monsterexpansion/leivekilth/leivekilth-tail.png",
      },
    ],
  },

  // ---- Cataclysm -----------------------------------------------------------
  {
    id: "maledictus",
    realm: "Cataclysm",
    name: "Maledictus",
    image: "img/bosses/cataclysm/maledictus.webp",
    health: "8280 HP",
    armor: 15,
    tier: 3,
    lore: "A cursed frost knight locked at the bottom of the Frosted Prison. Fights up close with melee combos and swaps to a cursed bow.",
    location: "Found at the bottom of the **Frosted Prison** in **Snowy Plains** biomes. Defeat **Aptrgangr** guards for a **Strange Key** to unlock the **Door of Seal**, then interact with the **Cursed Tombstone**.",
    notes: [
      "Builds up a **rage meter** during the fight; he becomes more aggressive when the meter is full.",
      "Leaps and performs either a **ground slam** or **shoots his cursed bow**.",
      "Interact with the **Cursed Tombstone** after defeating to challenge him again.",
    ],
    recommendations: [
      "Wear enchanted **netherite** gear and bring plenty of healing items.",
      "When caught by his grab attack, ==hold guard== so the slam doesn't do any damage.",
      "His bow **ignores guard**, so dodging sideways is much safer than trying to block.",
      "This is a **Cataclysm** boss, deal burst damage after their moves to maximize effectiveness.",
    ],
    loot: [
      {
        item: "Cursium Ingot",
        quantity: "16-20",
        chance: "100%",
        note: "Boss material tradeable for gear.",
        image: "img/icons/cataclysm/maledictus/cursium-ingot.png",
      },
      {
        item: "Cursed Eye",
        quantity: "1",
        chance: "100%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/cursed-eye.png",
      },
      {
        item: "Boss Chest",
        quantity: "5",
        chance: "100%",
        note: "Placeable chest filled with Ancient City loot.",
        image: "img/icons/misc/chest.png",
      },
      {
        item: "Crystal Heart",
        quantity: "1-4",
        chance: "100%",
        note: "Permanently increases max health by 1 heart (1 guaranteed, +3 bonus rolls at 20% each).",
        image: "img/icons/misc/heart-container.png",
      },
      {
        item: "Rare Experience Bottle",
        quantity: "13",
        chance: "100%",
        note: "Gives between 96 and 113 experience points.",
        image: "img/icons/misc/rare-bottle.png",
      },
      {
        item: "Epic Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 420 and 479 experience points.",
        image: "img/icons/misc/epic-bottle.png",
      },
      {
        item: "Legendary Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 1020 and 1139 experience points.",
        image: "img/icons/misc/legendary-bottle.png",
      },
      {
        item: "Moon Crystal",
        quantity: "1",
        chance: "20%",
        note: "Upgrade requirement for netherite armor.",
        image: "img/icons/misc/moon-crystal.png",
      },
    ],
  },
  {
    id: "ignis",
    realm: "Cataclysm",
    name: "Ignis",
    image: "img/bosses/cataclysm/ignis.webp",
    health: "9243 HP",
    armor: 16,
    tier: 3,
    lore: "A heavily armored fire knight in the Burning Arena. His greatsword and shield will melt anyone who opposes him.",
    location: "Top floor of the **Burning Arena** in the **Nether**. Defeat **Ignited Revenants** below to get **Burning Ashes**, then ==right-click== the **Altar of Fire** to summon him.",
    notes: [
      "Fights across **three phases** (at around **66%** and **33%** HP), getting faster and hitting harder each time.",
      "Holds up a **frontal shield** that blocks careless hits from the front.",
      "Uses heavy **fire-infused sword combos** that punish players who try to face-tank.",
      "His attacks apply **Blazing Brand**, each stack reduces 20% of your armor.",
    ],
    recommendations: [
      "Wear at least full **netherite** gear with strong **Protection** enchantments and **Fire Resistance**.",
      "Do not overcommit, ==back off== once you get hit with **Blazing Brand** because more hits will **stack** the debuff until you have **0 armor points**.",
      "His attacks slowly break the arena floor, watch your step so you don't fall into the lava underneath.",
      "This is a **Cataclysm** boss, deal burst damage after their moves to maximize effectiveness.",
    ],
    loot: [
      {
        item: "Ignitium Ingot",
        quantity: "16-20",
        chance: "100%",
        note: "Fiery boss ingot used to forge Ignitium gear.",
        image: "img/icons/cataclysm/ignis/ignitium-ingot.png",
      },
      {
        item: "Nether Eye",
        quantity: "1",
        chance: "100%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/nether-eye.png",
      },
      {
        item: "Boss Chest",
        quantity: "5",
        chance: "100%",
        note: "Placeable chest filled with Ancient City loot.",
        image: "img/icons/misc/chest.png",
      },
      {
        item: "Crystal Heart",
        quantity: "1-4",
        chance: "100%",
        note: "Permanently increases max health by 1 heart (1 guaranteed, +3 bonus rolls at 20% each).",
        image: "img/icons/misc/heart-container.png",
      },
      {
        item: "Rare Experience Bottle",
        quantity: "13",
        chance: "100%",
        note: "Gives between 96 and 113 experience points.",
        image: "img/icons/misc/rare-bottle.png",
      },
      {
        item: "Epic Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 420 and 479 experience points.",
        image: "img/icons/misc/epic-bottle.png",
      },
      {
        item: "Legendary Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 1020 and 1139 experience points.",
        image: "img/icons/misc/legendary-bottle.png",
      },
      {
        item: "Moon Crystal",
        quantity: "1",
        chance: "20%",
        note: "Upgrade requirement for netherite armor.",
        image: "img/icons/misc/moon-crystal.png",
      },
    ],
  },
  {
    id: "netherite-monstrosity",
    realm: "Cataclysm",
    name: "Netherite Monstrosity",
    image: "img/bosses/cataclysm/netherite-monstrosity.webp",
    health: "??? HP",
    armor: 0,
    tier: 3,
    lore: "A giant lava-forged machine sleeping inside the Soul Forge. Wakes up as soon as you get close and floods the room with lava.",
    location: "Resting inside the **Soul Forge** deep in the **Nether**. Walking within **16 blocks** automatically awakens it.",
    notes: [
      "Its **Ground Smash** hits hard and deals an extra **8% of your current health**.",
      "Has a **Wall Charge** that smashes straight through the arena pillars and any cover you're hiding behind.",
      "Spits **lava and flare bombs** that set the floor on fire and trigger **Flame Jets**.",
      "You can find a dormant **Netherite Ministrosity** pet in the storeroom right underneath the arena.",
    ],
    recommendations: [
      "Wear at least full **netherite** armor with strong **Protection** enchantments and **Fire Resistance**.",
      "Stay out in the open and ==avoid== fighting in tight corners where its charge can trap you.",
      "Its attacks are fairly slow and predictable, just don't get sloppy and eat a direct hit.",
    ],
    loot: [
      {
        item: "Monstrous Horn",
        quantity: "3",
        chance: "100%",
        note: "Used to craft the Monstrous Helm.",
        image: "img/icons/cataclysm/netherite-monstrosity/monstrous-horn.png",
      },
      {
        item: "Lava Power Cell",
        quantity: "48-72",
        chance: "100%",
        note: "Used to awaken and tame Netherite Ministrosities.",
        image: "img/icons/cataclysm/netherite-monstrosity/lava-power-cell.png",
      },
      {
        item: "Infernal Forge",
        quantity: "1",
        chance: "30%",
        note: "Heavy unbreakable hammer that unleashes fiery shockwaves.",
        image: "img/icons/cataclysm/netherite-monstrosity/infernal-forge.png",
      },
      {
        item: "Lost Eye",
        quantity: "1",
        chance: "100%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/lost-eye.png",
      },
      {
        item: "Iron Ingot",
        quantity: "24-40",
        chance: "100%",
        note: "Vanilla iron ingots.",
        image: "img/icons/misc/iron-ingot.png",
      },
      {
        item: "Gold Ingot",
        quantity: "16-32",
        chance: "100%",
        note: "Vanilla gold ingots.",
        image: "img/icons/misc/gold-ingot.png",
      },
      {
        item: "Copper Ingot",
        quantity: "24-40",
        chance: "100%",
        note: "Vanilla copper ingots.",
        image: "img/icons/misc/copper-ingot.png",
      },
      {
        item: "Netherite Ingot",
        quantity: "2-4",
        chance: "100%",
        note: "Vanilla netherite ingots.",
        image: "img/icons/misc/netherite-ingot.png",
      },
      {
        item: "Boss Chest",
        quantity: "10",
        chance: "100%",
        note: "Placeable chest filled with Stronghold Library loot.",
        image: "img/icons/misc/chest.png",
      },
      {
        item: "Crystal Heart",
        quantity: "1-4",
        chance: "100%",
        note: "Permanently increases max health by 1 heart (1 guaranteed, +3 bonus rolls at 20% each).",
        image: "img/icons/misc/heart-container.png",
      },
      {
        item: "Rare Experience Bottle",
        quantity: "13",
        chance: "100%",
        note: "Gives between 96 and 113 experience points.",
        image: "img/icons/misc/rare-bottle.png",
      },
      {
        item: "Epic Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 420 and 479 experience points.",
        image: "img/icons/misc/epic-bottle.png",
      },
      {
        item: "Legendary Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 1020 and 1139 experience points.",
        image: "img/icons/misc/legendary-bottle.png",
      },
      {
        item: "Moon Crystal",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade requirement for netherite armor (4 rolls at 20% each).",
        image: "img/icons/misc/moon-crystal.png",
      },
    ],
  },
  // {
  //   id: "ender-guardian",
  //   realm: "Cataclysm",
  //   name: "Ender Guardian",
  //   image: "img/bosses/cataclysm/ender-guardian.webp",
  //   health: "??? HP",
  //   armor: 0,
  //   tier: 4,
  //   lore: "A massive void golem guarding the bottom of the Ruined Citadel. Uses gravity pulls to yank you in and smashes straight through the arena floor halfway through the fight.",
  //   location: "Lowest chamber of the **Ruined Citadel** in the **Outer End Islands** (track with an **Eye of Void**). Stepping within **6 blocks** of the **Altar of the Void** triggers the fight with no summoning item required.",
  //   notes: [
  //     "**Phase 1 (100%–50% HP):** Its heavy helmet **deflects arrows, tridents, and projectiles**, so don't bother shooting it yet.",
  //     "Uses wide sweeping punches, **gravity pulls** that drag you inward, and explosive **void runes** on the floor.",
  //     "**Phase 2 (below 50% HP):** Its **helmet shatters**, cutting its armor in half while **breaking the floor** into a lower room.",
  //     "Gains heavy **uppercut combos** and attacks that scale off your max health in Phase 2.",
  //   ],
  //   recommendations: [
  //     "Bring a strong **melee weapon** for Phase 1 since projectiles just bounce off its helmet; save ranged weapons for Phase 2.",
  //     "==Watch your footing== when the floor collapses at half health so you don't get knocked off.",
  //     "When it starts a **gravity pull**, ==dodge away== or use mobility skills so you don't get dragged into an uppercut.",
  //     "==Dodge== the void runes and play hit-and-run instead of trying to tank its max-health damage.",
  //   ],
  //   loot: [
  //     {
  //       item: "Gauntlet of Guard",
  //       quantity: "1",
  //       chance: "30%",
  //       note: "Void gauntlet capable of pulling nearby enemies inward.",
  //       image: "img/icons/cataclysm/ender-guardian/gauntlet-of-guard.png",
  //     },
  //     {
  //       item: "Iron Ingot",
  //       quantity: "24-40",
  //       chance: "100%",
  //       note: "Vanilla iron ingots.",
  //       image: "img/icons/misc/iron-ingot.png",
  //     },
  //     {
  //       item: "Gold Ingot",
  //       quantity: "16-32",
  //       chance: "100%",
  //       note: "Vanilla gold ingots.",
  //       image: "img/icons/misc/gold-ingot.png",
  //     },
  //     {
  //       item: "Copper Ingot",
  //       quantity: "24-40",
  //       chance: "100%",
  //       note: "Vanilla copper ingots.",
  //       image: "img/icons/misc/copper-ingot.png",
  //     },
  //     {
  //       item: "Netherite Ingot",
  //       quantity: "2-4",
  //       chance: "100%",
  //       note: "Vanilla netherite ingots.",
  //       image: "img/icons/misc/netherite-ingot.png",
  //     },
  //     {
  //       item: "Boss Chest",
  //       quantity: "10",
  //       chance: "100%",
  //       note: "Placeable chest filled with Stronghold Library loot.",
  //       image: "img/icons/misc/chest.png",
  //     },
  //     {
  //       item: "Crystal Heart",
  //       quantity: "1-4",
  //       chance: "100%",
  //       note: "Permanently increases max health by 1 heart (1 guaranteed, +3 bonus rolls at 20% each).",
  //       image: "img/icons/misc/heart-container.png",
  //     },
  //     {
  //       item: "Rare Experience Bottle",
  //       quantity: "13",
  //       chance: "100%",
  //       note: "Gives between 96 and 113 experience points.",
  //       image: "img/icons/misc/rare-bottle.png",
  //     },
  //     {
  //       item: "Epic Experience Bottle",
  //       quantity: "11",
  //       chance: "100%",
  //       note: "Gives between 420 and 479 experience points.",
  //       image: "img/icons/misc/epic-bottle.png",
  //     },
  //     {
  //       item: "Legendary Experience Bottle",
  //       quantity: "11",
  //       chance: "100%",
  //       note: "Gives between 1020 and 1139 experience points.",
  //       image: "img/icons/misc/legendary-bottle.png",
  //     },
  //     {
  //       item: "Moon Crystal",
  //       quantity: "0-4",
  //       chance: "20% (×4)",
  //       note: "Upgrade requirement for netherite armor (4 rolls at 20% each).",
  //       image: "img/icons/misc/moon-crystal.png",
  //     },
  //   ],
  // },
  // {
  //   id: "the-harbinger",
  //   realm: "Cataclysm",
  //   name: "The Harbinger",
  //   image: "img/bosses/cataclysm/the-harbinger.webp",
  //   health: "??? HP",
  //   armor: 0,
  //   tier: 3,
  //   lore: "A shut-down war machine buried deep underground in the Ancient Factory. Once booted up, it fills the room with tracking missiles and lasers.",
  //   location: "Deep underground in the **Ancient Factory** (**Overworld**; track with an **Eye of Mech**). Interact with the dormant machine in its arena to boot it up.",
  //   notes: [
  //     "Fires volleys of tracking **Wither Missiles** and heavy **mortar fire** across the room.",
  //     "Shoots rapid **laser beams** and a sweeping **Death Laser** that will shred you if you stand in the open.",
  //     "Has a **flight phase** and heavy ranged attacks so you can't just camp in one spot.",
  //     "You can stun it using the factory arena's built-in **EMP blocks**.",
  //   ],
  //   recommendations: [
  //     "==Clear out== **The Prowler** and **The Watcher** guards in the factory before turning the boss on.",
  //     "==Lure== it near an **EMP block** and ==pull== the lever to stun it for free melee damage.",
  //     "Keep strafing, use the arena pillars as **cover** against tracking missiles, and ==jump or dodge== over the sweeping Death Laser.",
  //     "Wear at least late-**diamond** or **netherite** gear—don't try to facetank its missile barrage.",
  //   ],
  //   loot: [
  //     {
  //       item: "Block of Witherite",
  //       quantity: "3",
  //       chance: "100%",
  //       note: "Heavy Witherite blocks used for mechanical gear and crafting.",
  //       image: "img/icons/cataclysm/the-harbinger/witherite-block.png",
  //     },
  //     {
  //       item: "Corrupted Eye",
  //       quantity: "1",
  //       chance: "100%",
  //       note: "One of the eyes required for the End.",
  //       image: "img/icons/eyes/corrupted-eye.png",
  //     },
  //     {
  //       item: "Iron Ingot",
  //       quantity: "24-40",
  //       chance: "100%",
  //       note: "Vanilla iron ingots.",
  //       image: "img/icons/misc/iron-ingot.png",
  //     },
  //     {
  //       item: "Gold Ingot",
  //       quantity: "16-32",
  //       chance: "100%",
  //       note: "Vanilla gold ingots.",
  //       image: "img/icons/misc/gold-ingot.png",
  //     },
  //     {
  //       item: "Copper Ingot",
  //       quantity: "24-40",
  //       chance: "100%",
  //       note: "Vanilla copper ingots.",
  //       image: "img/icons/misc/copper-ingot.png",
  //     },
  //     {
  //       item: "Netherite Ingot",
  //       quantity: "2-4",
  //       chance: "100%",
  //       note: "Vanilla netherite ingots.",
  //       image: "img/icons/misc/netherite-ingot.png",
  //     },
  //     {
  //       item: "Boss Chest",
  //       quantity: "10",
  //       chance: "100%",
  //       note: "Placeable chest filled with Stronghold Library loot.",
  //       image: "img/icons/misc/chest.png",
  //     },
  //     {
  //       item: "Crystal Heart",
  //       quantity: "1-4",
  //       chance: "100%",
  //       note: "Permanently increases max health by 1 heart (1 guaranteed, +3 bonus rolls at 20% each).",
  //       image: "img/icons/misc/heart-container.png",
  //     },
  //     {
  //       item: "Rare Experience Bottle",
  //       quantity: "13",
  //       chance: "100%",
  //       note: "Gives between 96 and 113 experience points.",
  //       image: "img/icons/misc/rare-bottle.png",
  //     },
  //     {
  //       item: "Epic Experience Bottle",
  //       quantity: "11",
  //       chance: "100%",
  //       note: "Gives between 420 and 479 experience points.",
  //       image: "img/icons/misc/epic-bottle.png",
  //     },
  //     {
  //       item: "Legendary Experience Bottle",
  //       quantity: "11",
  //       chance: "100%",
  //       note: "Gives between 1020 and 1139 experience points.",
  //       image: "img/icons/misc/legendary-bottle.png",
  //     },
  //     {
  //       item: "Moon Crystal",
  //       quantity: "0-4",
  //       chance: "20% (×4)",
  //       note: "Upgrade requirement for netherite armor (4 rolls at 20% each).",
  //       image: "img/icons/misc/moon-crystal.png",
  //     },
  //   ],
  // },
  // {
  //   id: "the-leviathan",
  //   realm: "Cataclysm",
  //   name: "The Leviathan",
  //   image: "img/bosses/cataclysm/the-leviathan.webp",
  //   health: "??? HP",
  //   armor: 0,
  //   tier: 4,
  //   lore: "A massive tentacled sea monster lurking at the bottom of the Sunken City. You can only hurt it underwater, where it fights with sweeping tentacles and abyss blasts.",
  //   location: "Flooded arena at the bottom of the **Sunken City** in **Deep Ocean** biomes (track with an **Eye of Abyss**). ==Right-click== the **Altar of Abyss** with an **Abyssal Sacrifice** to summon it.",
  //   notes: [
  //     "**Cannot be damaged out of water**, so you have to fight it inside the flooded arena.",
  //     "Has a **per-hit damage cap**, meaning slow, heavy-hitting weapons aren't great here—fast attacks work much better.",
  //     "Inflicts **Abyssal Burn** and **Abyssal Fear** while swinging its **tentacles** and firing **Abyss Blasts**.",
  //     "Enters a faster, more aggressive **second phase** at lower health; summoning it also clears a **7x7 area** above the altar after 6 seconds.",
  //   ],
  //   recommendations: [
  //     "Bring **Water Breathing**, **Depth Strider**, and **Aqua Affinity** so you aren't sluggish underwater.",
  //     "Use **fast-hitting weapons** rather than slow heavy ones because of its damage cap.",
  //     "Bless **Amethyst Crab Meat** at the **Altar of Amethyst** and ==eat== **Blessed Amethyst Crab Meat** beforehand to counter **Abyssal Burn** and **Abyssal Fear**.",
  //     "==Clear== nearby **Deeplings** and **Coralssus** guards before activating the altar.",
  //   ],
  //   loot: [
  //     {
  //       item: "Abyssal Egg",
  //       quantity: "3",
  //       chance: "100%",
  //       note: "Hatches into a tameable Baby Leviathan.",
  //       image: "img/icons/cataclysm/the-leviathan/abyssal-egg.png",
  //     },
  //     {
  //       item: "Tidal Claws",
  //       quantity: "1",
  //       chance: "30%",
  //       note: "Abyssal claws with grappling and tentacle attacks.",
  //       image: "img/icons/cataclysm/the-leviathan/tidal-claws.png",
  //     },
  //     {
  //       item: "Exotic Eye",
  //       quantity: "1",
  //       chance: "100%",
  //       note: "One of the eyes required for the End.",
  //       image: "img/icons/eyes/exotic-eye.png",
  //     },
  //     {
  //       item: "Boss Chest",
  //       quantity: "5",
  //       chance: "100%",
  //       note: "Placeable chest filled with Ancient City loot.",
  //       image: "img/icons/misc/chest.png",
  //     },
  //     {
  //       item: "Crystal Heart",
  //       quantity: "1-4",
  //       chance: "100%",
  //       note: "Permanently increases max health by 1 heart (1 guaranteed, +3 bonus rolls at 20% each).",
  //       image: "img/icons/misc/heart-container.png",
  //     },
  //     {
  //       item: "Rare Experience Bottle",
  //       quantity: "13",
  //       chance: "100%",
  //       note: "Gives between 96 and 113 experience points.",
  //       image: "img/icons/misc/rare-bottle.png",
  //     },
  //     {
  //       item: "Epic Experience Bottle",
  //       quantity: "11",
  //       chance: "100%",
  //       note: "Gives between 420 and 479 experience points.",
  //       image: "img/icons/misc/epic-bottle.png",
  //     },
  //     {
  //       item: "Legendary Experience Bottle",
  //       quantity: "11",
  //       chance: "100%",
  //       note: "Gives between 1020 and 1139 experience points.",
  //       image: "img/icons/misc/legendary-bottle.png",
  //     },
  //     {
  //       item: "Moon Crystal",
  //       quantity: "1",
  //       chance: "20%",
  //       note: "Upgrade requirement for netherite armor.",
  //       image: "img/icons/misc/moon-crystal.png",
  //     },
  //   ],
  // },
  // {
  //   id: "ancient-remnant",
  //   realm: "Cataclysm",
  //   name: "Ancient Remnant",
  //   image: "img/bosses/cataclysm/ancient-remnant.webp",
  //   health: "??? HP",
  //   armor: 0,
  //   tier: 4,
  //   lore: "A giant skeletal dinosaur buried inside a desert pyramid. Wakes up when shown a desert relic and charges straight through the chamber.",
  //   location: "Bottom chamber of the **Cursed Pyramid** in **Desert** biomes. ==Brush== **Suspicious Sand** inside the pyramid to find a **Necklace of the Desert**, then ==right-click== the sleeping skeleton to awaken it.",
  //   notes: [
  //     "Immune to damage while sleeping and during its **4-second wakeup** animation.",
  //     "Circles around you before doing **high-speed charges**, **bites**, **tail swipes**, and **stomping shockwaves**.",
  //     "Summons **Dust Devils** and drops **falling tombstones** from the ceiling to cut off your movement.",
  //     "Smashes straight through normal blocks when it charges; only reinforced **Dungeon Blocks** hold up.",
  //   ],
  //   recommendations: [
  //     "==Clear out== **Kobolediators** and **Wadjets** in the room before waking the boss.",
  //     "Stay in the **large open bottom chamber** and never run into the narrow hallways where it can corner you.",
  //     "Use the 4-second wakeup animation to ==back up== and get into position.",
  //     "Bring **speed/mobility gear** to ==dodge== falling tombstones and charges, then punish after its heavy stomps.",
  //   ],
  //   loot: [
  //     {
  //       item: "Sandstorm in a Bottle",
  //       quantity: "1",
  //       chance: "100%",
  //       note: "Desert relic allowing a temporary sandstorm boost.",
  //       image: "img/icons/cataclysm/ancient-remnant/sandstorm-in-a-bottle.png",
  //     },
  //     {
  //       item: "Remnant's Skull",
  //       quantity: "1",
  //       chance: "100%",
  //       note: "Used to summon and tame a Modern Remnant.",
  //       image: "img/icons/cataclysm/ancient-remnant/remnant-skull.png",
  //     },
  //     {
  //       item: "Block of Ancient Metal",
  //       quantity: "3",
  //       chance: "100%",
  //       note: "Ancient metal blocks used to forge Ancient gear.",
  //       image: "img/icons/cataclysm/ancient-remnant/ancient-metal-block.png",
  //     },
  //     {
  //       item: "Old Eye",
  //       quantity: "1",
  //       chance: "100%",
  //       note: "One of the eyes required for the End.",
  //       image: "img/icons/eyes/old-eye.png",
  //     },
  //     {
  //       item: "Iron Ingot",
  //       quantity: "24-40",
  //       chance: "100%",
  //       note: "Vanilla iron ingots.",
  //       image: "img/icons/misc/iron-ingot.png",
  //     },
  //     {
  //       item: "Gold Ingot",
  //       quantity: "16-32",
  //       chance: "100%",
  //       note: "Vanilla gold ingots.",
  //       image: "img/icons/misc/gold-ingot.png",
  //     },
  //     {
  //       item: "Copper Ingot",
  //       quantity: "24-40",
  //       chance: "100%",
  //       note: "Vanilla copper ingots.",
  //       image: "img/icons/misc/copper-ingot.png",
  //     },
  //     {
  //       item: "Netherite Ingot",
  //       quantity: "2-4",
  //       chance: "100%",
  //       note: "Vanilla netherite ingots.",
  //       image: "img/icons/misc/netherite-ingot.png",
  //     },
  //     {
  //       item: "Boss Chest",
  //       quantity: "10",
  //       chance: "100%",
  //       note: "Placeable chest filled with Stronghold Library loot.",
  //       image: "img/icons/misc/chest.png",
  //     },
  //     {
  //       item: "Crystal Heart",
  //       quantity: "1-4",
  //       chance: "100%",
  //       note: "Permanently increases max health by 1 heart (1 guaranteed, +3 bonus rolls at 20% each).",
  //       image: "img/icons/misc/heart-container.png",
  //     },
  //     {
  //       item: "Rare Experience Bottle",
  //       quantity: "13",
  //       chance: "100%",
  //       note: "Gives between 96 and 113 experience points.",
  //       image: "img/icons/misc/rare-bottle.png",
  //     },
  //     {
  //       item: "Epic Experience Bottle",
  //       quantity: "11",
  //       chance: "100%",
  //       note: "Gives between 420 and 479 experience points.",
  //       image: "img/icons/misc/epic-bottle.png",
  //     },
  //     {
  //       item: "Legendary Experience Bottle",
  //       quantity: "11",
  //       chance: "100%",
  //       note: "Gives between 1020 and 1139 experience points.",
  //       image: "img/icons/misc/legendary-bottle.png",
  //     },
  //     {
  //       item: "Moon Crystal",
  //       quantity: "0-4",
  //       chance: "20% (×4)",
  //       note: "Upgrade requirement for netherite armor (4 rolls at 20% each).",
  //       image: "img/icons/misc/moon-crystal.png",
  //     },
  //   ],
  // },
  {
    id: "scylla",
    realm: "Cataclysm",
    name: "Scylla",
    image: "img/bosses/cataclysm/scylla.webp",
    health: "10656 HP",
    armor: 21,
    tier: 4,
    lore: "The Storm Empress resting in a floating temple above warm oceans. Fights with lightning, storms, and a chained anchor across three phases.",
    location: "On top of the **Acropolis** floating high above **Warm Ocean** biome. ==Right-click== her anchor to start the fight.",
    notes: [
      "Fights across **three phases** (at roughly **66%** and **33%** HP), adding **Storm Serpents**, **Thunder Clouds**, and heavier lightning barrages.",
      "Her **lightning attacks completely bypass armor and shields**, and most hits scale with a **percentage of your max health**.",
      "Uses a **chained anchor and trident** to reel players in from afar.",
      "Unaffected by **Impaling**, **Smite**, and **Bane of Arthropods** enchantments.",
    ],
    recommendations: [
      "Prioritize **Protection** enchantments, it can still reduce her lightning damage.",
      "==Keep moving== in wide circular patterns when she unleashes her lightning storm attack.",
      "Dodge her lightning attacks when affected by **Wetness** status effect, lightning damage is amplified when wet.",
      "Her **anchor attack** that reels players can be easily ==dodged or blocked==.",
    ],
    loot: [
      {
        item: "Lacrima",
        quantity: "24-48",
        chance: "100%",
        note: "Can be sold to a certain NPC.",
        image: "img/icons/cataclysm/scylla/lacrima.png",
      },
      {
        item: "Essence of the Storm",
        quantity: "9-12",
        chance: "100%",
        note: "Used to craft the Astrape and Ceraunus storm weapons.",
        image: "img/icons/cataclysm/scylla/essence-of-the-storm.png",
      },
      {
        item: "Boss Chest",
        quantity: "5",
        chance: "100%",
        note: "Placeable chest filled with Stronghold Library loot.",
        image: "img/icons/misc/chest.png",
      },
      {
        item: "Crystal Heart",
        quantity: "1-4",
        chance: "100%",
        note: "Permanently increases max health by 1 heart (1 guaranteed, +3 bonus rolls at 20% each).",
        image: "img/icons/misc/heart-container.png",
      },
      {
        item: "Rare Experience Bottle",
        quantity: "13",
        chance: "100%",
        note: "Gives between 96 and 113 experience points.",
        image: "img/icons/misc/rare-bottle.png",
      },
      {
        item: "Epic Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 420 and 479 experience points.",
        image: "img/icons/misc/epic-bottle.png",
      },
      {
        item: "Legendary Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 1020 and 1139 experience points.",
        image: "img/icons/misc/legendary-bottle.png",
      },
      {
        item: "Moon Crystal",
        quantity: "0-4",
        chance: "20%",
        note: "Upgrade requirement for netherite armor (4 rolls at 20% each).",
        image: "img/icons/misc/moon-crystal.png",
      },
    ],
  },

  // ---- Legendary Monsters --------------------------------------------------
  {
    id: "ancient-guardian",
    realm: "Legendary Monsters",
    name: "Ancient Guardian",
    image: "img/bosses/legendary-monsters/ancient-guardian.webp",
    health: "323 HP",
    armor: 14,
    tier: 1,
    lore: "An armored monster holding a massive anchor inside the Ancient Stronghold.",
    location: "Found in the **Ancient Stronghold** in **Dark Forest** and **Taiga** biomes.",
    notes: [
      "Has a **per-hit damage cap**, so single massive hits get capped.",
      "Gets much more aggressive once it drops to **50% HP**.",
      "This golem does not inflict any status effects.",
    ],
    recommendations: [
      "Wear full iron or diamond armor.",
      "Just ==dodge== and ==guard== his attacks.",
    ],
    loot: [
      {
        item: "Anchor Handle",
        quantity: "1",
        chance: "100%",
        note: "Used to craft a Monstrous Anchor.",
        image: "img/icons/legendary-monsters/ancient-guardian/anchor-handle.png",
      },
    ],
  },
  {
    id: "overgrown-colossus",
    realm: "Legendary Monsters",
    name: "Overgrown Colossus",
    image: "img/bosses/legendary-monsters/overgrown-colossus.webp",
    health: "323 HP",
    armor: 10,
    tier: 1,
    lore: "A stone giant covered in thick moss found in the Mossy Temple. Its attacks can inflict poison.",
    location: "Found in the **Mossy Temple** in **Jungle** biomes.",
    notes: [
      "Has a **per-hit damage cap**, so single massive hits get capped.",
      "Gets much more aggressive once it drops to **50% HP**.",
      "This golem can inflict poison.",
    ],
    recommendations: [
      "Wear full iron or diamond armor.",
      "Just ==dodge== and ==guard== his attacks.",
      "Have poison resistance items if available.",
    ],
    loot: [
      {
        item: "Nature Crystal",
        quantity: "1",
        chance: "100%",
        note: "Used to craft a Mossy Hammer, Mossy Chestplate, and Totem of Moss.",
        image: "img/icons/legendary-monsters/overgrown-colossus/nature-crystal.png",
      },
    ],
  },
  {
    id: "frostbitten-golem",
    realm: "Legendary Monsters",
    name: "Frostbitten Golem",
    image: "img/bosses/legendary-monsters/frostbitten-golem.webp",
    health: "418 HP",
    armor: 10,
    tier: 1,
    lore: "A heavy golem encased in thick ice. Freezes you on hit and litters the arena with ice spikes.",
    location: "Found in the **Frostbitten Temple** in **snowy** biomes.",
    notes: [
      "Has a **per-hit damage cap**, so single massive hits get capped.",
      "Gets much more aggressive once it drops to **50% HP**.",
      "This golem can inflict freeze.",
    ],
    recommendations: [
      "Wear full iron or diamond armor.",
      "It's more advisable to ==dodge== rather than ==guard== its attacks",
      "Highly recommended to bring freeze resistance items and coat upgrades.",
    ],
    loot: [
      {
        item: "Frozen Rune",
        quantity: "1",
        chance: "100%",
        note: "Used to craft The Great Frost and the Frostbitten Shield.",
        image: "img/icons/legendary-monsters/frostbitten-golem/frozen-rune.png",
      },
    ],
  },
  {
    id: "cloud-golem",
    realm: "Legendary Monsters",
    name: "Cloud Golem",
    image: "img/bosses/legendary-monsters/cloud-golem.webp",
    health: "4095 HP",
    armor: 12,
    tier: 3,
    lore: "A stone-and-cloud golem sleeping ontop the Cloudy Temple. Hits hard with ground smashes and ightning beams.",
    location: "Found sleeping in the **Cloudy Temple** in **mountain** biomes.",
    notes: [
      "Completely ignores damage from more than **15 blocks away**; you have to fight it up close.",
      "Hitting it with an **axe** during its ground smashes cracks its defenses.",
      "Below **65% HP**, enters **Storm Phase** with electric waves and **instant lightning**.",
    ],
    recommendations: [
      "Wear full **diamond** or **netherite** armor with protection enchantments.",
      "Bring an **axe** to ==crack its defenses== during ground smashes.",
      "Stay within **15 blocks** and ==dodge== the clouds and lightning in Storm Phase.",
    ],
    loot: [
      {
        item: "Air Rune",
        quantity: "1",
        chance: "100%",
        note: "Used to craft the Axe of Lightning and Wand of Clouds.",
        image: "img/icons/legendary-monsters/cloud-golem/air-rune.png",
      },
      {
        item: "Atmospheric Boots",
        quantity: "1",
        chance: "100%",
        note: "Cloud-forged boots that reduce fall damage.",
        image: "img/icons/legendary-monsters/cloud-golem/atmospheric-boots.png",
      },
      {
        item: "Boss Chest",
        quantity: "5",
        chance: "100%",
        note: "Placeable chest filled with Ancient City loot.",
        image: "img/icons/misc/chest.png",
      },
      {
        item: "Crystal Heart",
        quantity: "1",
        chance: "100%",
        note: "Permanently increases max health by 1 heart.",
        image: "img/icons/misc/heart-container.png",
      },
      {
        item: "Moon Crystal",
        quantity: "1",
        chance: "30%",
        note: "Upgrade requirement for netherite armor.",
        image: "img/icons/misc/moon-crystal.png",
      },
    ],
  },
  {
    id: "possessed-paladin",
    realm: "Legendary Monsters",
    name: "Possessed Paladin",
    image: "img/bosses/legendary-monsters/possessed-paladin.webp",
    health: "10680 HP",
    armor: 21,
    tier: 4,
    lore: "A fallen knight taken over by dark soul energy. Parries impatient swings and transforms into a much faster form mid-fight.",
    location: "Found at the bottom of the **Collapsed Kingdom** underground in **Plains** and **Forest** biomes (track with an **Eye of Ghost**).",
    notes: [
      "Has a **per-hit damage cap**.",
      "Hitting it during its **parry stance** blocks your attack and triggers a **heavy stun counter**.",
      "At **65% HP**, transforms into **Orion, The Fractured Omen** with much faster, deadlier combos.",
    ],
    recommendations: [
      "Wear full **netherite** armor enchanted with **Prot IV** and bring plenty of healing.",
      "==Hold your attacks== whenever it raises its **parry stance** instead of spamming swings.",
      "==Back away== during its **65% HP** transformation, then stick to quick hit-and-run punishes.",
    ],
    loot: [
      {
        item: "Corrupted Soul",
        quantity: "1",
        chance: "100%",
        note: "Used to craft Knight Summoners.",
        image: "img/icons/legendary-monsters/possessed-paladin/corrupted-soul.png",
      },
      {
        item: "Soul Great Sword",
        quantity: "1",
        chance: "100%",
        note: "Long-reach greatsword with a healing parry that inflicts Bleeding.",
        image: "img/icons/legendary-monsters/possessed-paladin/soul-great-sword.png",
      },
      {
        item: "Iron Ingot",
        quantity: "24-40",
        chance: "100%",
        note: "Vanilla iron ingots.",
        image: "img/icons/misc/iron-ingot.png",
      },
      {
        item: "Gold Ingot",
        quantity: "16-32",
        chance: "100%",
        note: "Vanilla gold ingots.",
        image: "img/icons/misc/gold-ingot.png",
      },
      {
        item: "Copper Ingot",
        quantity: "24-40",
        chance: "100%",
        note: "Vanilla copper ingots.",
        image: "img/icons/misc/copper-ingot.png",
      },
      {
        item: "Netherite Ingot",
        quantity: "2-4",
        chance: "100%",
        note: "Vanilla netherite ingots.",
        image: "img/icons/misc/netherite-ingot.png",
      },
      {
        item: "Boss Chest",
        quantity: "10",
        chance: "100%",
        note: "Placeable chest filled with Stronghold Library loot.",
        image: "img/icons/misc/chest.png",
      },
      {
        item: "Crystal Heart",
        quantity: "1",
        chance: "100%",
        note: "Permanently increases max health by 1 heart.",
        image: "img/icons/misc/heart-container.png",
      },
      {
        item: "Rare Experience Bottle",
        quantity: "13",
        chance: "100%",
        note: "Gives between 96 and 113 experience points.",
        image: "img/icons/misc/rare-bottle.png",
      },
      {
        item: "Epic Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 420 and 479 experience points.",
        image: "img/icons/misc/epic-bottle.png",
      },
      {
        item: "Legendary Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 1020 and 1139 experience points.",
        image: "img/icons/misc/legendary-bottle.png",
      },
      {
        item: "Moon Crystal",
        quantity: "0-4",
        chance: "50% (×4)",
        note: "Upgrade requirement for netherite armor (4 rolls at 50% each).",
        image: "img/icons/misc/moon-crystal.png",
      },
    ],
  },
  {
    id: "skeletosaurus",
    realm: "Legendary Monsters",
    name: "Skeletosaurus",
    image: "img/bosses/legendary-monsters/skeletosaurus.webp",
    health: "150 HP",
    armor: 15,
    tier: 1,
    lore: "A huge skeletal dinosaur asleep on a pile of bones in the Soul Sand Valley. Fights with wide bites, tail whips, and stomps that launch you into the air.",
    location: "Found sleeping in the **Skeletosaurus Nest** in **Soul Sand Valleys**.",
    notes: [
      "Has a **per-hit damage cap**.",
      "Its shockwave stomps and leaps can **launch you high into the air**.",
    ],
    recommendations: [
      "Wear enchanted **diamond** or **netherite** armor with **Feather Falling** boots so fall damage doesn't finish you off.",
      "Bring a **shield** or ==dodge== its lunges and shockwave stomps.",
    ],
    loot: [
      {
        item: "Dinosaur Bone",
        quantity: "2+",
        chance: "100%",
        note: "Used to craft the Dinosaur Bone Club, Shield, or hatch a Skeloraptor.",
        image: "img/icons/legendary-monsters/skeletosaurus/dinosaur-bone.png",
      },
    ],
  },
  {
    id: "lava-eater",
    realm: "Legendary Monsters",
    name: "Lava Eater",
    image: "img/bosses/legendary-monsters/lava-eater.webp",
    health: "493 HP",
    armor: 17,
    tier: 1,
    lore: "A magma beast living underground in the Nether. Completely unfazed by fire and attacks with fire breath and flame pillars.",
    location: "Found underground in the **Lava Eater's Nest** in **Nether Wastes** (track with an **Eye of Magma**).",
    notes: [
      "Completely immune to **fire**, **lava**, and **arrows**; you have to fight it in melee.",
      "Uses fire breath and **fire columns** alongside heavy melee bites.",
    ],
    recommendations: [
      "Drink **Fire Resistance** potions; they make almost all of its fire attacks harmless.",
      "Fight up close with a strong **melee sword** and ==dodge== its physical slams.",
    ],
    loot: [
      {
        item: "Lava Eater's Skin",
        quantity: "3",
        chance: "100%",
        note: "Used to craft the Fiery Jaw and Fiery Boots.",
        image: "img/icons/legendary-monsters/lava-eater/lava-eaters-skin.png",
      },
    ],
  },
  {
    id: "withered-abomination",
    realm: "Legendary Monsters",
    name: "Withered Abomination",
    image: "img/bosses/legendary-monsters/withered-abomination.webp",
    health: "551 HP",
    armor: 14,
    tier: 2,
    lore: "A caged undead horror sitting inside old Nether ruins. Every melee swing applies the Wither effect.",
    location: "Found in **Soul Fortress Remains** in **Soul Sand Valleys** and **Nether Wastes**.",
    notes: [
      "Counts as **undead**, so **Smite** hits it hard.",
      "Every melee hit inflicts the **Wither** status effect.",
      "Can drop **Withered Horns** mid-fight before you even kill it.",
    ],
    recommendations: [
      "Wear enchanted **diamond** or **netherite** armor and bring a **Smite** sword.",
      "Carry **Milk Buckets** to ==clear== the Wither effect if your health starts dropping too fast.",
    ],
    loot: [
      {
        item: "Withered Bone",
        quantity: "1+",
        chance: "100%",
        note: "Used to craft the Withered Scythe and Withered Ribcage.",
        image: "img/icons/legendary-monsters/withered-abomination/withered-bone.png",
      },
      {
        item: "Withered Horn",
        quantity: "1+",
        chance: "100%",
        note: "Can also drop mid-fight; used for Withered gear and the Void Sword.",
        image: "img/icons/legendary-monsters/withered-abomination/withered-horn.png",
      },
    ],
  },
  // {
  //   id: "obliterator",
  //   realm: "Legendary Monsters",
  //   name: "The Obliterator",
  //   image: "img/bosses/legendary-monsters/obliterator.webp",
  //   health: "24526 HP",
  //   armor: 25,
  //   tier: 5,
  //   lore: "The endgame machine sealed inside an End space station. Constantly teleports around the room while firing lasers across three phases.",
  //   location: "Summoned inside the **Space Station** in the **Outer End** by placing an **Eye Crystal** into the **Teleport Machine**.",
  //   notes: [
  //     "Fights across **three phases** while constantly **teleporting** around the station.",
  //     "Blocks careless swings; only vulnerable **during and right after** its own attack animations.",
  //     "Teleports away to fire high-damage **laser beams**.",
  //   ],
  //   recommendations: [
  //     "Wear full **netherite** armor enchanted with **Prot IV** and prioritize mobility.",
  //     "==Punish== it right after its attacks instead of swinging while it can block.",
  //     "Use its **laser beam** teleport window to ==heal== with golden apples or close the distance.",
  //   ],
  //   loot: [
  //     {
  //       item: "Portal Shard",
  //       quantity: "2-4",
  //       chance: "100%",
  //       note: "Used to craft the Atom Splitter, The Tesseract, and Annihilator armor.",
  //       image: "img/icons/legendary-monsters/obliterator/portal-shard.png",
  //     },
  //     {
  //       item: "Boss Chest",
  //       quantity: "5",
  //       chance: "100%",
  //       note: "Placeable chest filled with Stronghold Library loot.",
  //       image: "img/icons/misc/chest.png",
  //     },
  //     {
  //       item: "Crystal Heart",
  //       quantity: "1",
  //       chance: "100%",
  //       note: "Permanently increases max health by 1 heart.",
  //       image: "img/icons/misc/heart-container.png",
  //     },
  //     {
  //       item: "Moon Crystal",
  //       quantity: "0-4",
  //       chance: "50% (×4)",
  //       note: "Upgrade requirement for netherite armor (4 rolls at 50% each).",
  //       image: "img/icons/misc/moon-crystal.png",
  //     },
  //   ],
  // },

  // ---- Mowzies Mobs --------------------------------------------------------
  {
    id: "frostmaw",
    realm: "Mowzies Mobs",
    name: "Frostmaw",
    image: "img/bosses/mowzies-mobs/frostmaw.webp",
    health: "66750 HP",
    armor: 0,
    tier: 3,
    lore: "A huge tundra beast sleeping with an Ice Crystal between its paws. Wakes up if disturbed and attacks with ice breath and heavy slams.",
    location: "Found sleeping in **snowy biomes** (Snowy Plains, Ice Spikes, Frozen Peaks).",
    notes: [
      "Uses a **freezing ice breath** that locks you in place, along with leaping slams and heavy swipes.",
      "Guards an **Ice Crystal** between its paws; killing it while it still holds the crystal guarantees the **Ice Crystal** drop.",
    ],
    recommendations: [
      "Stay mobile and ==strafe== around its sides to avoid its frontal ice breath and slam.",
      "Wear **cold-resistant** enchanted armor and bring **Fire Aspect** or high burst damage.",
      "Wait for its attack recovery before moving in for melee combos.",
    ],
    loot: [
      {
        item: "Ice Crystal",
        quantity: "1",
        chance: "100%*",
        note: "Drops if defeated while still guarding its Ice Crystal.",
        image: "img/icons/mowzies-mobs/frostmaw/ice-crystal.png",
      },
      {
        item: "Boss Chest",
        quantity: "3",
        chance: "100%",
        note: "Placeable chest filled with Ancient City loot.",
        image: "img/icons/misc/chest.png",
      },
      {
        item: "Moon Crystal",
        quantity: "1",
        chance: "50%",
        note: "Upgrade requirement for netherite armor.",
        image: "img/icons/misc/moon-crystal.png",
      },
    ],
  },
  {
    id: "umvuthi",
    realm: "Mowzies Mobs",
    name: "Umvuthi",
    image: "img/bosses/mowzies-mobs/umvuthi.webp",
    health: "13350 HP",
    armor: 0,
    tier: 3,
    lore: "The masked sun-chief of an Umvuthana tribe in the savanna. Calls on solar beams, fiery bursts, and tribe members during the fight.",
    location: "Found at the center of **Umvuthana Groves** in **Savanna** biomes.",
    notes: [
      "Summons **Umvuthana** minions to swarm you during the fight.",
      "Channels **solar beams**, **sunstrike pillars**, and fiery supernova bursts that set the ground on fire.",
      "You can actually trade with him peacefully if you wear an **Umvuthana Mask** instead of attacking.",
    ],
    recommendations: [
      "Bring **Fire Resistance** potions and ==keep moving== whenever solar pillars lock onto your spot.",
      "==Clear== the summoned **Umvuthana** quickly so they don't body-block your dodges.",
      "==Dodge== sideways out of its sweeping solar beam and rush in while it recovers.",
    ],
    loot: [
      {
        item: "Sol Visage",
        quantity: "1",
        chance: "100%",
        note: "Sun mask allowing you to summon Umvuthana followers.",
        image: "img/icons/mowzies-mobs/umvuthi/sol-visage.png",
      },
      {
        item: "Feather",
        quantity: "0-4",
        chance: "100%",
        note: "Affected by Looting (+0-2 per level).",
        image: "img/icons/misc/feather.png",
      },
      {
        item: "Boss Chest",
        quantity: "3",
        chance: "100%",
        note: "Placeable chest filled with Ancient City loot.",
        image: "img/icons/misc/chest.png",
      },
      {
        item: "Moon Crystal",
        quantity: "1",
        chance: "50%",
        note: "Upgrade requirement for netherite armor.",
        image: "img/icons/misc/moon-crystal.png",
      },
    ],
  },
  {
    id: "ferrous-wroughtnaut",
    realm: "Mowzies Mobs",
    name: "Ferrous Wroughtnaut",
    image: "img/bosses/mowzies-mobs/ferrous-wroughtnaut.webp",
    health: "3560 HP",
    armor: 0,
    tier: 3,
    lore: "A heavy iron knight standing guard inside an underground chamber. Completely immune from the front; you can only hurt it by hitting its back.",
    location: "Found underground inside **Wrought Chambers** in the **Overworld**.",
    notes: [
      "**Completely invulnerable** to normal attacks until its heavy axe gets **stuck in the ground**.",
      "Only takes damage when hit **directly in the back** while recovering from its vertical axe slam.",
      "Uses wide horizontal cleaves and ground-shaking shockwave stomps.",
    ],
    recommendations: [
      "==Bait== its vertical overhead axe slam by staying close, then ==circle behind== it while the axe is stuck.",
      "==Jump== or ==dodge== away from its stomp shockwave and don't bother hitting it from the front.",
      "Bring a high-damage **sword** or **axe** to make the most of each short opening on its back.",
    ],
    loot: [
      {
        item: "Wrought Helmet",
        quantity: "1",
        chance: "100%",
        note: "Unbreakable heavy iron helmet dropped by the Ferrous Wroughtnaut.",
        image: "img/icons/mowzies-mobs/ferrous-wroughtnaut/wrought-helmet.png",
      },
      {
        item: "Axe of a Thousand Metals",
        quantity: "1",
        chance: "100%",
        note: "Unbreakable battleaxe capable of sweeping cleaves and shockwave slams.",
        image: "img/icons/mowzies-mobs/ferrous-wroughtnaut/wrought-axe.png",
      },
      {
        item: "Boss Chest",
        quantity: "3",
        chance: "100%",
        note: "Placeable chest filled with Ancient City loot.",
        image: "img/icons/misc/chest.png",
      },
      {
        item: "Moon Crystal",
        quantity: "1",
        chance: "50%",
        note: "Upgrade requirement for netherite armor.",
        image: "img/icons/misc/moon-crystal.png",
      },
    ],
  },
  {
    id: "tongbi",
    realm: "Mowzies Mobs",
    name: "Tongbi, the Sculptor",
    image: "img/bosses/mowzies-mobs/tongbi.webp",
    health: "140 HP",
    armor: 0,
    tier: 2,
    lore: "A calm geomancer staying in a mountain monastery. Instead of fighting right away, he lets you run a boulder parkour trial for his reward.",
    location: "Found in the courtyard of a **Sculptor's Monastery** in **mountain peak** biomes.",
    notes: [
      "Starts **neutral**; giving him a **Bluff Rod** (dropped by **Bluffs** inside the monastery) starts his **parkour challenge**.",
      "Raises a **60-block pillar** of floating boulders that you have to climb in **400 seconds** without placing/breaking blocks, flying, or teleporting.",
      "Turns hostile if you hit him too much; immune to **knockback** and **fall damage**, throws boulders, and blocks projectiles.",
    ],
    recommendations: [
      "==Clear== any highlighted blocking terrain if the trial says **Test blocked**, then finish the parkour for the **Earthrend Gauntlet**.",
      "If you end up fighting him, wear enchanted **diamond** armor and ==dodge== his boulders rather than using a bow.",
    ],
    loot: [
      {
        item: "Earthrend Gauntlet",
        quantity: "1",
        chance: "Trial reward",
        note: "Rewarded for completing Tongbi's parkour challenge and right-clicking him.",
        image: "img/icons/mowzies-mobs/tongbi/earthrend-gauntlet.png",
      },
      {
        item: "Geomancer Gear",
        quantity: "1",
        chance: "Combat drop",
        note: "Drops a random piece (Geomancer Staff, Robe, Beads, Belt, or Sandals) if defeated in combat.",
        image: "img/icons/mowzies-mobs/tongbi/geomancer-staff.png",
      },
    ],
  },

  // ---- Other Bosses --------------------------------------------------------
  {
    id: "twisted-warden",
    realm: "Other Bosses",
    name: "Twisted Warden",
    image: "img/bosses/other-bosses/twisted-warden.webp",
    health: "5451 HP",
    armor: 19,
    tier: 4,
    lore: "A corrupted warden infused with souls. Fires rapid sonic blasts, leaves toxic soul puddles on the floor, and spins after you at lower health.",
    location: "Found deep underground in **Deep Dark** structures.",
    notes: [
      "Takes reduced damage from standard **melee attacks** and swings with a huge reach.",
      "Fires four **Sonic Booms** in a row that can knock you off ledges, and spits **soul puddles** that inflict **Soulsick**.",
      "After losing a third of its health, unlocks a **spinning charge** and summons hostile minions.",
    ],
    recommendations: [
      "Wear full enchanted **netherite** armor with plenty of healing and **ranged / AoE** options.",
      "==Strafe sideways== to dodge its four sonic blasts and stay away from ledges and soul puddles.",
      "==Run wide circles== during its spinning attack and ==clear== summoned minions quickly.",
    ],
    loot: [
      {
        item: "Diamond",
        quantity: "10-12",
        chance: "100%",
        note: "Precious gems dropped on defeat.",
        image: "img/icons/misc/diamond.png",
      },
      {
        item: "Netherite Upgrade Smithing Template",
        quantity: "3",
        chance: "100%",
        note: "Used to upgrade diamond gear to netherite.",
        image: "img/icons/misc/netherite-upgrade.png",
      },
      {
        item: "Raw Gold",
        quantity: "16-32",
        chance: "100%",
        note: "Unrefined gold ore chunks.",
        image: "img/icons/misc/raw-gold.png",
      },
      {
        item: "Lapis Lazuli",
        quantity: "12-34",
        chance: "100%",
        note: "Used for enchanting.",
        image: "img/icons/misc/lapis-lazuli.png",
      },
      {
        item: "Boss Chest",
        quantity: "1",
        chance: "100%",
        note: "Placeable chest filled with Ancient City loot.",
        image: "img/icons/misc/chest.png",
      },
      {
        item: "Crystal Heart",
        quantity: "1-4",
        chance: "100%",
        note: "Permanently increases max health by 1 heart (1 guaranteed, +3 bonus rolls at 20% each).",
        image: "img/icons/misc/heart-container.png",
      },
      {
        item: "Rare Experience Bottle",
        quantity: "13",
        chance: "100%",
        note: "Gives between 96 and 113 experience points.",
        image: "img/icons/misc/rare-bottle.png",
      },
      {
        item: "Epic Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 420 and 479 experience points.",
        image: "img/icons/misc/epic-bottle.png",
      },
      {
        item: "Legendary Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 1020 and 1139 experience points.",
        image: "img/icons/misc/legendary-bottle.png",
      },
      {
        item: "Moon Crystal",
        quantity: "1",
        chance: "20%",
        note: "Upgrade requirement for netherite armor.",
        image: "img/icons/misc/moon-crystal.png",
      },
      {
        item: "Enchanted Book (Mending)",
        quantity: "1",
        chance: "10%",
        note: "Enchanted book with Mending.",
        image: "img/icons/misc/enchanted-book.png",
      },
      {
        item: "Undead Eye",
        quantity: "1",
        chance: "10%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/undead-eye.png",
      },
    ],
  },
  {
    id: "dead-king",
    realm: "Other Bosses",
    name: "Dead King",
    image: "img/bosses/other-bosses/dead-king.webp",
    health: "7900 HP",
    armor: 25,
    tier: 4,
    lore: "An undead king sleeping on a throne deep inside underground Catacombs. Casts blood and ender spells and takes to the air in his second phase.",
    location: "Found inside underground **Catacombs** in the **Overworld** (track with a **Wayward Compass**).",
    notes: [
      "Fights across **two phases**, flying into the air in **Phase 2** with faster **Blood** and **Ender** spells.",
      "Walking up to his throne with **Bad Omen** wakes up a much stronger **Ominous Dead King**.",
      "Can be resummoned on his throne using a **Dead King Phylactery**.",
    ],
    recommendations: [
      "Wear enchanted **netherite** armor and bring strong healing for his airborne **Phase 2**.",
      "==Clear== the surrounding catacomb undead first and ==keep moving== to dodge spell barrages.",
      "Bring a **Looting** weapon to boost **Arcane Essence**, **Blood Staff**, and **Necronomicon** drops.",
    ],
    loot: [
      {
        item: "Arcane Essence",
        quantity: "28-45",
        chance: "100%",
        note: "Magical essence (+2-6 per Looting level).",
        image: "img/icons/other-bosses/dead-king/arcane-essence.png",
      },
      {
        item: "Spell Scroll",
        quantity: "1-2",
        chance: "50% (×2)",
        note: "High-quality random spell scroll (shared 2-roll pool with Blank Rune).",
        image: "img/icons/other-bosses/dead-king/scroll.png",
      },
      {
        item: "Blank Rune",
        quantity: "1-2",
        chance: "50% (×2)",
        note: "Base rune for crafting elemental runes (shared 2-roll pool with Spell Scroll).",
        image: "img/icons/other-bosses/dead-king/blank-rune.png",
      },
      {
        item: "Reward Ink",
        quantity: "1",
        chance: "25%",
        note: "High-tier ink used at the Scroll Forge.",
        image: "img/icons/other-bosses/dead-king/reward-ink.png",
      },
      {
        item: "Blood Staff",
        quantity: "1",
        chance: "25%",
        note: "Shared 50% drop pool with Necronomicon (+5% per Looting).",
        image: "img/icons/other-bosses/dead-king/blood-staff.png",
      },
      {
        item: "Necronomicon Spell Book",
        quantity: "1",
        chance: "25%",
        note: "Shared 50% drop pool with Blood Staff (+5% per Looting).",
        image: "img/icons/other-bosses/dead-king/necronomicon-spell-book.png",
      },
      {
        item: "Witch Eye",
        quantity: "1",
        chance: "10%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/witch-eye.png",
      },
    ],
  },
  {
    id: "fire-boss",
    realm: "Other Bosses",
    name: "Echo of Tyros",
    image: "img/bosses/other-bosses/fire-boss.webp",
    health: "20540 HP",
    armor: 25,
    tier: 4,
    lore: "The First Flamebearer sealed inside the Lost Citadel in the Nether. Fights with a scythe, fire daggers, and heavy fire spells.",
    location: "Summoned in the domed library of the **Lost Citadel** in the **Nether** (track with an **Ancient Furled Map**) using a **Cinderous Soulcaller** on the **Cinderous Soul Rune**.",
    notes: [
      "Mixes **scythe combos**, **fiery daggers**, and high-tier **Fire spells**.",
      "Can **parry frontal attacks** and wakes up **Ancient Knights** from nearby armor piles to help him.",
    ],
    recommendations: [
      "Wear enchanted **netherite** armor and drink **Fire Resistance** potions.",
      "==Clear== the awakened **Ancient Knights** and don't spam frontal swings into his parry.",
      "Bring a **Looting** weapon to boost **Cinder Essence**, **Decrepit Scythe**, and **Betrayer Signet** drops.",
    ],
    loot: [
      {
        item: "Divine Soulshard",
        quantity: "1",
        chance: "100%",
        note: "Rare magical shard dropped on defeat.",
        image: "img/icons/other-bosses/fire-boss/divine-soulshard.png",
      },
      {
        item: "Arcane Essence",
        quantity: "56-90",
        chance: "100%",
        note: "2 rolls of 28-45 Arcane Essence (+2-6 per Looting).",
        image: "img/icons/other-bosses/fire-boss/arcane-essence.png",
      },
      {
        item: "Cinder Essence",
        quantity: "1+",
        chance: "100%",
        note: "Fiery essence (+8-16 per Looting level).",
        image: "img/icons/other-bosses/fire-boss/cinder-essence.png",
      },
      {
        item: "Decrepit Scythe",
        quantity: "1",
        chance: "27.5%",
        note: "Shared 55% drop pool with Betrayer Signet (+5% per Looting).",
        image: "img/icons/other-bosses/fire-boss/decrepit-scythe.png",
      },
      {
        item: "Betrayer Signet",
        quantity: "1",
        chance: "27.5%",
        note: "Shared 55% drop pool with Decrepit Scythe (+5% per Looting).",
        image: "img/icons/other-bosses/fire-boss/betrayer-signet.png",
      },
      {
        item: "Magical Eye",
        quantity: "1",
        chance: "10%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/magical-eye.png",
      },
    ],
  },
  {
    id: "lich",
    realm: "Other Bosses",
    name: "Night Lich",
    image: "img/bosses/bomd/lich.webp",
    health: "8010 HP",
    armor: 0,
    tier: 2,
    lore: "An undead archmage hovering atop an abandoned tower, brings eternal night to the world when summoned.",
    location: "Inside of a **Lich Tower** in **cold biomes**, found by following thrown **Soul Stars**. Place **4 Soul Stars** into the tower's chiseled stone altars to summon it.",
    notes: [
      "This undead mage is **extremely mobile**. Always hovering over the players; **melee combat is not recommended**.",
      "Fires **blue magic bolts**, **phantom summons**, and devastating **comet strikes** from above.",
      "Switches between ranged barrages and phantom summons.",
    ],
    recommendations: [
      "Wear enchanted **diamond** or **netherite** armor. Getting hit will most likely injure you so bring **medkits** as well",
      "Bring a strong **bow** or anything ranged.",
      "He summons **swarms** of phantoms, bring something to deal with those.",
      "His **comet** attack will most likely one shot on direct hit, make sure to dodge it if the lich is targeting you.",
    ],
    loot: [
      {
        item: "Ancient Anima",
        quantity: "2",
        chance: "100%",
        note: "Main drop from the Night Lich.",
        image: "img/icons/bomd/lich/ancient-anima.png",
      },
      {
        item: "Bone",
        quantity: "3-6",
        chance: "100%",
        note: "Just some bones.",
        image: "img/icons/misc/bone.png",
      },
      {
        item: "Diamond",
        quantity: "5-7",
        chance: "100%",
        note: "Just regular diamonds.",
        image: "img/icons/misc/diamond.png",
      },
      {
        item: "Enchanted Books",
        quantity: "5",
        chance: "100%",
        note: "Random set of enchanted books.",
        image: "img/icons/misc/enchanted-book.png",
      },
      {
        item: "Enchanted Book (Unbreaking I-III)",
        quantity: "1-2",
        chance: "100%",
        note: "Enchanted books with Unbreaking I to III.",
        image: "img/icons/misc/enchanted-book.png",
      },
      {
        item: "Rare Experience Bottle",
        quantity: "13",
        chance: "100%",
        note: "Gives between 96 and 113 experience points.",
        image: "img/icons/misc/rare-bottle.png",
      },
      {
        item: "Epic Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 420 and 479 experience points.",
        image: "img/icons/misc/epic-bottle.png",
      },
      {
        item: "Legendary Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 1020 and 1139 experience points.",
        image: "img/icons/misc/legendary-bottle.png",
      },
    ],
  },
  {
    id: "void-blossom",
    realm: "Other Bosses",
    name: "Void Blossom",
    image: "img/bosses/bomd/void-blossom.webp",
    health: "9345 HP",
    armor: 20,
    tier: 2,
    lore: "A monstrous subterranean flora rooted in deepslates. It defends its cavern with bursting thorn spikes, spore clouds, and regenerating petals.",
    location: "Found deep underground, pollens from a **Void Lily** are drawn to it.",
    notes: [
      "Summons lines of **erupting ground spikes** beneath players and releases toxic **spore bombs**.",
      "After losing 30% of its health, it starts summoning **regenerating petals** around the cave, it can be easily destroyed by hand.",
      "Weak to **fire damage**.",
    ],
    recommendations: [
      "==Destroy== the healing **petals** on the cave immediately whenever they begin to blossom.",
      "Wear a **poison resistance ring** alongside **fire damage** gear for this fight.",
      "Avoid fighting it when you are low, the boss has properties similar to **thorns**.",
    ],
    loot: [
      {
        item: "Void Thorn",
        quantity: "2",
        chance: "100%",
        note: "Main drop from the Void Blossom.",
        image: "img/icons/bomd/void-blossom/void-thorn.png",
      },
      {
        item: "Crystal Fruit",
        quantity: "2-3",
        chance: "100%",
        note: "Edible crystal fruit dropped by the Void Blossom.",
        image: "img/icons/bomd/void-blossom/crystal-fruit.png",
      },
      {
        item: "Rare Experience Bottle",
        quantity: "13",
        chance: "100%",
        note: "Gives between 96 and 113 experience points.",
        image: "img/icons/misc/rare-bottle.png",
      },
      {
        item: "Epic Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 420 and 479 experience points.",
        image: "img/icons/misc/epic-bottle.png",
      },
      {
        item: "Legendary Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 1020 and 1139 experience points.",
        image: "img/icons/misc/legendary-bottle.png",
      },
    ],
  },
  {
    id: "nether-gauntlet",
    realm: "Other Bosses",
    name: "Nether Gauntlet",
    image: "img/bosses/bomd/nether-gauntlet.webp",
    health: "6675 HP",
    armor: 24,
    tier: 3,
    lore: "A giant floating stone fist sealed deep under the Nether. Slams around the room and can only be hurt by hitting its eye.",
    location: "Found sealed inside a **Gauntlet Arena** deep in the **Nether** (below lava level).",
    notes: [
      "Only takes real damage when hit directly in **its eye**.",
      "Mixes heavy crushing slams with fiery **arena hazards**.",
    ],
    recommendations: [
      "Wear enchanted **diamond** or **netherite** armor with **Fire Resistance**.",
      "Aim straight for **its eye** whenever it opens up, and ==dodge== its heavy slams.",
    ],
    loot: [
      {
        item: "Blazing Eye",
        quantity: "1",
        chance: "100%",
        note: "Used to craft endgame utility gear like the Table of Elevation and Staff of Suppression.",
        image: "img/icons/bomd/nether-gauntlet/blazing-eye.png",
      },
    ],
  },
  {
    id: "obsidilith",
    realm: "Other Bosses",
    name: "Obsidilith",
    image: "img/bosses/bomd/obsidilith.webp",
    health: "8010 HP",
    armor: 24,
    tier: 3,
    lore: "A tall obsidian pillar boss on top of an Outer End arena. Shields itself with runes while firing heavy AoE bursts.",
    location: "Found atop an **Obsidilith Arena** in the **Outer End**; place an **Eye of Ender** on the **Obsidian Altar** to summon it.",
    notes: [
      "Activates **Obsidian Runes** during the fight that make it **completely immune to damage**.",
      "Fires heavy **area-of-effect bursts** across the rooftop arena.",
    ],
    recommendations: [
      "Wear enchanted **diamond** or **netherite** armor and bring plenty of healing.",
      "==Break== active **Obsidian Runes** right away to strip its shield before hitting the boss.",
      "==Keep moving== to avoid its burst attacks during damage windows.",
    ],
    loot: [
      {
        item: "Obsidian Heart",
        quantity: "1",
        chance: "100%",
        note: "Used to craft the Earthdive Spear, Charged Ender Pearl, and endgame utility items.",
        image: "img/icons/bomd/obsidilith/obsidian-heart.png",
      },
    ],
  },
];

// ---- Saved "defeated" ticks ------------------------------------------------
// Ticks are saved in the visitor's own browser (localStorage), so they are still there on the next visit (per browser/device).
// To reset everyone's ticks (e.g. for a new season), change this name to anything else.
const STORAGE_KEY = "artblk-defeated";
let defeated = new Set();
try { defeated = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY)) || []); } catch (_) { /* storage blocked: ticks just won't persist */ }

function toggleDefeated(id) {
  if (defeated.has(id)) defeated.delete(id); else defeated.add(id);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...defeated])); } catch (_) { /* ignore */ }
  refreshChecks();
}
// Keeps every tick box, the "Defeated" button, the stamp on the photo and the "x of y" counter in sync.
function refreshChecks() {
  // The counter follows the selected realm filter (All / Monster Expansion / Cataclysm ...).
  const scope = BOSSES.filter((b) => state.realm === "All" || b.realm === state.realm);
  const done = scope.filter((b) => defeated.has(b.id)).length;
  const counter = $("progress");
  if (counter) counter.textContent = `${done} of ${scope.length} defeated`;
  main.querySelectorAll("[data-check]").forEach((el) => {
    const on = defeated.has(el.dataset.check);
    el.setAttribute("aria-pressed", on);
    const label = el.querySelector(".mark-label");
    if (label) label.textContent = on ? "Defeated" : "Mark as defeated";
  });
  $("boss-detail")?.querySelector(".boss-entry")?.classList.toggle("is-defeated", defeated.has(state.selected));
}

// ---- Boss browser: search, category buttons, Contents list, boss page ------
const state = { realm: "All", query: "", selected: BOSSES[0]?.id };
const bossById = (id) => BOSSES.find((b) => b.id === id);
// A note can be a plain string (free-form, with your own formatting) or { name, tell } (a bold name + text).
const noteLine = (n) => (typeof n === "string" ? n : `**${n.name}:** ${n.tell}`);
// Matches the search box against the boss name, realm, attack names and loot names.
// A word that starts with @ filters by CATEGORY instead: "@monster" shows the category whose name STARTS with
const matchesQuery = (b) => {
  const q = state.query;
  if (!q) return true;
  const words = q.split(/\s+/).filter(Boolean);
  const tags = words.filter((w) => w.startsWith("@")).map((w) => slug(w.slice(1)));
  if (tags.length && !tags.some((t) => slug(b.realm).startsWith(t))) return false;
  const hay = [b.name, b.realm, ...(b.notes || []).map((n) => noteLine(n).replace(/[*=#>]/g, "")), ...(b.loot || []).map((l) => l.item)].join(" ").toLowerCase();
  return words.filter((w) => !w.startsWith("@")).every((w) => hay.includes(w));
};
const visibleBosses = () => BOSSES.filter((b) => (state.realm === "All" || b.realm === state.realm) && matchesQuery(b));

function renderBossPanel() {
  const realms = ["All", ...new Set(BOSSES.map((b) => b.realm).filter(Boolean))];
  return `<div class="boss-browser">
    <aside class="contents" aria-label="Contents">
      <div class="col-head"><h2 class="col-title">Contents</h2><button class="info-btn" type="button" data-open="tiers" aria-haspopup="dialog" aria-label="What do the tiers mean?" title="What do the tiers mean?">?</button></div>
      <label class="search"><span class="sr">Search bosses</span><input type="search" id="boss-search" placeholder="Search bosses… or @category" autocomplete="off" spellcheck="false"></label>
      <div class="seg" role="group" aria-label="Filter by realm">
        ${realms.map((r) => `<button type="button" data-realm="${esc(r)}" aria-pressed="${r === "All"}">${esc(r)}</button>`).join("")}
      </div>
      <p class="progress" id="progress"></p>
      <ul class="contents-list" id="contents-list"></ul>
    </aside>
    <section class="boss-page" aria-label="Journal entry">
      <h2 class="col-title">Journal entry</h2>
      <article class="boss-detail" id="boss-detail" aria-live="polite"></article>
    </section>
  </div>`;
}

// Fills the Contents list. Runs again whenever a realm filter button is pressed.
function renderContents() {
  const shown = visibleBosses();
  if (!shown.length) { $("contents-list").innerHTML = `<li class="no-results">No bosses match your search.</li>`; return; }
  $("contents-list").innerHTML = shown.map((b) => {
    return `<li>
      <button class="contents-item" type="button" data-boss="${esc(b.id)}" aria-current="${b.id === state.selected}">
        <span class="thumb" aria-hidden="true"><img src="${esc(bossImg(b))}" alt="" loading="lazy" onerror="${BOSS_IMG_ERR}"></span>
        <span><b>${esc(b.name)}</b><em><span class="sr">Tier </span>${roman(b.tier)}</em></span>
      </button>
      <!-- tick box: saved in the visitor's browser -->
      <button class="check" type="button" data-check="${esc(b.id)}" aria-pressed="${defeated.has(b.id)}" aria-label="Defeated: ${esc(b.name)}"><span aria-hidden="true">✓</span></button>
    </li>`;
  }).join("");
}

/* The journal entry (right-hand page of the book). Top row: the name, then the stats.
   Below, two columns: LEFT = photo, handwritten lore note and the "defeated" tick button;
   RIGHT = ruled notebook strip with telegraphs, loot chips and the full-entry button.
   Edit the markup to change what appears; styling is under "Journal entry" in styles.css. */
let shownBossId = null;   // id of the boss currently drawn on the right page
function renderBossEntry(animate = false) {
  const b = bossById(state.selected), el = $("boss-detail");
  if (!b || !visibleBosses().includes(b)) { shownBossId = null; el.innerHTML = `<p class="empty">${state.query ? "No bosses match your search." : "No bosses in this realm yet."}</p>`; return; }
  const page = BOSSES.indexOf(b) + 1;   // page numbers: first boss = 1, second = 2 ...
  const done = defeated.has(b.id);
  shownBossId = b.id;
  el.classList.remove("turning");
  const notes = richBlocks((b.notes || []).map(noteLine), "li");   // every note = one bullet; bold / highlight / cursive are up to you
  const loot = b.loot.map((l) => `<div class="chip"><i>${lootIcon(b, l, "chip-img")}</i>${esc(l.item)}</div>`).join("");
  el.innerHTML = `
    <div class="boss-entry${done ? " is-defeated" : ""}">
      <div class="boss-head">
        <h3>${esc(b.name)}</h3>
      </div>
      <div class="boss-stats">
        <div><b>${esc(b.health)}</b><small>Health</small></div>
        <div><b>${esc(b.armor)}</b><small>Armor points</small></div>
        <div><b>Tier ${roman(b.tier)}</b><small>Difficulty</small></div>
      </div>
      <div class="boss-body">
        <div class="boss-left">
          <figure class="photo"><button class="zoom" type="button" data-open="image" data-key="${esc(b.id)}" aria-haspopup="dialog" aria-label="Enlarge image of ${esc(b.name)}">${art(b)}</button><span class="done-stamp" aria-hidden="true">Defeated</span></figure>
          <p class="note">${rich(b.lore)}</p>
          <button class="mark" type="button" data-check="${esc(b.id)}" aria-pressed="${done}"><span class="box" aria-hidden="true">✓</span><span class="mark-label">${done ? "Defeated" : "Mark as defeated"}</span></button>
        </div>
        <div class="more-details">
          <h4>Information</h4>${notes}
          <h4>Loot drops</h4><div class="loot-row">${loot}</div>
          <button class="btn" type="button" data-open="boss" data-key="${esc(b.id)}" aria-haspopup="dialog">More details</button>
        </div>
      </div>
      <span class="page-no">${page}</span>
    </div>`;
  el.scrollTop = 0;
  if (animate) { void el.offsetWidth; el.classList.add("turning"); }   // page-turn animation: only when a boss is picked from the list
}

// Applies a realm filter ("All" or a realm name from the bosses list).
function setRealm(realm) {
  state.realm = realm;
  main.querySelectorAll("[data-realm]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.realm === realm));
  applyFilters();
}

// Re-draws the list and entry after the realm button or the search text changes.
function applyFilters() {
  if (!visibleBosses().some((b) => b.id === state.selected)) state.selected = visibleBosses()[0]?.id;
  renderContents();
  if (state.selected !== shownBossId) renderBossEntry();   // typing in search must not redraw (or replay the page-turn on) the same boss
  refreshChecks();
}

function selectBoss(id) {
  const b = bossById(id);
  if (!b) return;
  state.selected = id;
  renderBossEntry(true);   // true = play the page-turn animation (only when the visitor picks a boss)
  const list = $("contents-list");
  list.querySelectorAll(".contents-item").forEach((x) => x.setAttribute("aria-current", x.dataset.boss === id));
  if (matchMedia("(max-width: 899px)").matches) {   // phones: list is above the entry, so bring the entry into view
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("boss-detail").closest(".boss-page").scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  } else list.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
}

// ---- Boss pop-ups ("Read the full entry" and the enlarged picture) ---------
// Pop-up opened by "Read the full entry": lore, location, recommendations and the full loot table.
function bossPopup(key) {
  const b = bossById(key);
  if (!b) return "";
  // Icon + name stay together on one line (.loot-name); data-label is the small label shown next to the numbers on phones.
  const loot = b.loot.map((l) => `<tr><td><span class="loot-name">${lootIcon(b, l, "loot-ico")}<span>${esc(l.item)}</span></span></td><td data-label="Qty">${esc(l.quantity || "1")}</td><td data-label="Chance">${esc(l.chance)}</td><td>${esc(l.note)}</td></tr>`).join("");
  return `
    <div class="m-head"><h3 id="modal-title">${esc(b.name)}</h3></div>
    <div class="detail">
      <h4>Location</h4><p>${rich(b.location)}</p>
      <h4>Notes & Recommendations</h4><div class="rich">${richBlocks(b.recommendations, "li")}</div>
      <h4>Loot &amp; drops</h4>
      <div class="loot-wrap"><table class="loot">
        <thead><tr><th scope="col">Item</th><th scope="col">Quantity</th><th scope="col">Chance</th><th scope="col">Notes</th></tr></thead>
        <tbody>${loot}</tbody></table></div>
    </div>`;
}

function bossImagePopup(key) {
  const b = bossById(key);
  if (!b) return "";
  // Just the picture, zoomed (same style as Photos). Click the picture, click outside it, or press Esc to close.
  // (The title is kept for screen readers only.)
  return `<h3 id="modal-title" class="sr">${esc(b.name)}</h3><img class="lb-img" data-close src="${esc(bossImg(b))}" alt="${esc(b.name)}" onerror="${BOSS_IMG_ERR}">`;
}

/* ============================================================================
   6. PLAYERS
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
      default: return p.power || 0;
    }
  };
  return [...playerState.list].sort((a, b) => metric(b) - metric(a) || b.power - a.power || a.name.localeCompare(b.name));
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
    switch (playerState.sort) {
      case "passives": return `Passives ${fmtNum(p.totalPassives)} · ${role}`;
      case "hp": return `${fmtNum(p.maxHp)} HP · ${role}`;
      case "armor": return `${fmtNum(p.armorPoints ?? 0)} Armor · ${role}`;
      case "mana": return `${fmtNum(p.maxMana ?? 100)} Mana · ${role}`;
      default: return `${role} · ${fmtNum(p.power)} PWR`;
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

  const combatSkillOrder = ["Attack", "Defense", "Vigor", "Lifesteal", "Agility", "Magic", "Gunsmith", "Stamina", "Haste", "Archery", "Luck"];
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
      <div class="combat-stat-top">
        <span class="combat-stat-label">${esc(s.label)}</span>
        <b class="combat-stat-val${s.num === 0 ? " is-zero" : ""}">${esc(s.displayVal)}</b>
      </div>
      <div class="pwr-track combat-stat-track"><i style="width:${s.pct}%"></i></div>
    </div>`).join("");

  const portraitSrc = playerImg(p);
  const modelSrc = p.body || `https://mc-heads.net/body/${encodeURIComponent(p.uuid)}/right`;
  const modelBackup = `https://vzge.me/full/384/${encodeURIComponent(p.uuid)}.png`;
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
            <img src="${esc(portraitSrc)}" alt="${esc(p.name)}" loading="lazy"
              onload="this.parentNode.classList.add('has-img')"
              onerror="if(!this.dataset.fb){this.dataset.fb='1';this.classList.add('is-model-fallback');this.src='${esc(modelSrc)}';}else if(this.dataset.fb==='1'){this.dataset.fb='2';this.src='${esc(modelBackup)}';}else if(this.dataset.fb==='2'){this.dataset.fb='3';this.src='${esc(p.avatar)}';}else if(this.dataset.fb==='3'){this.dataset.fb='4';this.src='${esc(faceBackup)}';}else{this.remove();}">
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

function statBreakdownPopup(uuid) {
  const p = playerById(uuid);
  if (!p) return "";
  const combatStats = getPlayerCombatStats(p);
  const cards = combatStats.map((s) => {
    const parts = String(s.detail || "").includes(" · ")
      ? String(s.detail).split(" · ").filter(Boolean)
      : [s.detail];
    const body = parts.length > 1
      ? `<div class="stat-bd-tags">${parts.map((part) => `<span class="stat-bd-tag">${esc(part)}</span>`).join("")}</div>`
      : `<p class="stat-bd-text">${esc(parts[0] || "")}</p>`;
    return `
      <li class="stat-bd-card${s.num === 0 ? " is-zero" : ""}">
        <div class="stat-bd-head">
          <span class="stat-bd-name">${esc(s.label)}</span>
          <span class="stat-bd-score"><b>${esc(s.displayVal)}</b><small>/ ${fmtNum(s.max)} max</small></span>
        </div>
        <div class="pwr-track combat-stat-track"><i style="width:${s.pct}%"></i></div>
        ${body}
      </li>`;
  }).join("");
  return `
    <div class="m-head"><h3 id="modal-title">${esc(p.name)} — Stat breakdown</h3></div>
    <div class="detail">
      <p class="stat-bd-intro">Bars scale against the highest value on the server for each stat.</p>
      <ul class="stat-bd-list">${cards}</ul>
    </div>`;
}

function playerPopup(uuid) {
  const p = playerById(uuid);
  if (!p) return "";
  const bd = p.breakdown || {};
  const bn = p.breakdownNotes || {};
  const bdDefs = [
    ["passives", "Passives", "Combat passive levels ×2 + Utility levels ×1 (excluding starting lv 1)"],
    ["combatPassives", "Combat Passives", "Epic Fight skill tree nodes unlocked ×10"],
    ["vitality", "Vitality (HP)", "Max Health ×4"],
    ["armor", "Armor & Enchants", "Per piece: base tier (20–75) + enchants (lv ×4, cap 20/pc) + reforge (+10/+18/+30), plus Armor ×2.5"],
    ["mana", "Max Mana", "(Max Mana − 100 base) ×0.45"],
    ["artifacts", "Artifacts", "Survival & support curios scaled by buff (cosmetics = 0; offensive & speed curios count in Melee/Magic/Mobility)"],
    ["melee", "Melee Damage", "Attack ×3 + Lifesteal ×2 + Stamina ×1 + Attack Damage + Crit + Lifesteal + melee curios + strongest melee weapon"],
    ["magic", "Magic Damage", "Book damage spells (lv ×10, cap 60) + Spell Power, staves & offensive magic curios scaled by damage-spell ratio"],
    ["magicUtility", "Magic Utility", "Buff, debuff & utility spells (lv ×3, cap 30) + casting curios (Cooldown/Cast Time Rings, Concentration Amulet, Spell Books)"],
    ["ranged", "Ranged Damage", "Archery ×5 + Gunsmith ×4 + Armor Pierce ×4 + Arrow Damage, Draw Speed & strongest ranged weapon"],
    ["mobility", "Mobility", "Haste ×3 + Agility ×3 + attack speed & movement speed curios (Feral Claws, Bunny Hoppers, Silver Cat Tail, etc.)"],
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
      ? `<div class="formula-pieces">${bn.armorPieces.map((pc) => `<span class="formula-piece">${esc(pc)}</span>`).join("")}</div>`
      : "";
    return `
      <li class="formula-item${val === 0 ? " is-zero" : ""}">
        <div class="formula-item-head">
          <strong>${esc(label)}</strong>
          <span class="formula-pts">+${fmtNum(val)}</span>
        </div>
        <p class="formula-rule">${esc(rule)}</p>
        <p class="formula-calc">${esc(note)}</p>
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

/* ============================================================================
   7. PHOTOS
   The Photos tab: a ruled notebook. Each spread has two rows (photo + its paragraph) that zig-zag across the pages.
   ============================================================================ */

// ---- PHOTOS data -----------------------------------------------------------
// Entries fill the notebook in order, PHOTOS_PER_SPREAD per spread. Each entry is one ROW across the two pages and the rows zig-zag:
//   row 1: photo on the left page, its paragraph on the right page
//   row 2: paragraph on the left page, photo on the right page
//   fields: title, image, date (OPTIONAL date taken, e.g. "10-21-26"), text (string or list of paragraphs; supports **bold**, ==highlight==, *cursive*)
// On phones the pages become one column: photo, its paragraph, next photo, its paragraph.
// Visitors turn pages with the buttons or the left / right arrow keys.
const PHOTOS_PER_SPREAD = 2;   // photos per spread = rows across the two pages. 2 fits the screen best.
const PHOTOS = [
  {
    title: "Market Market",
    image: "img/photos/1.webp",
    date: "10-21-26",
    text: "*Picture of Market Market from my base.*",
  },
  {
    title: "Nimi 1v1",
    image: "img/photos/2.webp",
    date: "10-22-26",
    text: "*Fighting the strongest player in the server.*",
  },
  {
    title: "Assungk",
    image: "img/photos/3.webp",
    date: "10-22-26",
    text: "*A cute couple.*",
  },
  {
    title: "BASIL Stall",
    image: "img/photos/4.webp",
    date: "10-22-26",
    text: "*First set of supplies for sale. (business wasn't booming)*",
  },
  {
    title: "Klye",
    image: "img/photos/5.webp",
    date: "10-23-26",
    text: "*He looked so lost.*",
  },
  {
    title: "Olibears",
    image: "img/photos/6.webp",
    date: "10-23-26",
    text: "*Olibears and his medieval fantasy weapon (real).*",
  },
];

// ---- Photo notebook code ---------------------------------------------------
const photoBook = { spread: 0 };   // which spread is open (0 = the first)
const photoSpreadCount = () => Math.ceil(PHOTOS.length / PHOTOS_PER_SPREAD);

// The empty notebook (spread + Previous / Next buttons). showPhotoSpread() fills it.
function renderPhotoBook() {
  if (!PHOTOS.length) return `<p class="empty">No photos yet.</p>`;
  const total = photoSpreadCount();   // the "Page 1" label is a menu: pick a page to jump to it
  const options = Array.from({ length: total }, (_, i) => `<option value="${i}">Page ${i + 1}</option>`).join("");
  return `
  <div class="notebook">
    <div class="nb-spread" id="photo-spread" aria-live="polite"></div>
    <div class="nb-nav">
      <button class="btn nb-turn" type="button" data-photo-turn="-1" aria-label="Previous page"><span aria-hidden="true">&larr;</span><span class="nb-word" aria-hidden="true"> Previous</span></button>
      <label class="nb-count"><span class="sr">Jump to page</span><select id="photo-jump">${options}</select></label>
      <button class="btn nb-turn" type="button" data-photo-turn="1" aria-label="Next page"><span class="nb-word" aria-hidden="true">Next </span><span aria-hidden="true">&rarr;</span></button>
    </div>
  </div>`;
}

// One photo with its title label (click the photo to enlarge it). `order` = its place in the phone layout (photo, text, photo, text...).
const photoBand = (g, order) => {
  const p = PHOTOS[g];
  return `
    <div class="nb-band nb-pic${order > 1 ? " nb-lower" : ""}" style="order:${order}">
      <div class="photo"><button class="zoom" type="button" data-open="photo" data-key="${g}" aria-haspopup="dialog" aria-label="Enlarge photo: ${esc(p.title)}" disabled><div class="shot-frame"><img src="${esc(cardImg(p, "photos", p.title))}" alt="${esc(p.title)}" onload="this.parentNode.classList.add('has-img'); this.closest('button').disabled = false" onerror="this.remove()"></div></button></div>
      <p class="nb-title"><span>${esc(p.title)}</span></p>
    </div>`;
};
// The optional date and paragraph(s) of one photo, written on the ruled lines.
const textBand = (g, order) => {
  const p = PHOTOS[g];
  return `<div class="nb-band nb-text${order > 1 ? " nb-lower" : ""}" style="order:${order}">${p.date ? `<time class="nb-date">${esc(p.date)}</time>` : ""}${toParas(p.text)}</div>`;
};

// Draws the open spread. dir: 1 = turned forward, -1 = turned back (plays the page-turn), 0 = first draw.
function showPhotoSpread(dir = 0) {
  const el = $("photo-spread");
  if (!el) return;
  const s = photoBook.spread, first = s * PHOTOS_PER_SPREAD;
  const left = [], right = [];
  for (let g = first, row = 0; g < Math.min(first + PHOTOS_PER_SPREAD, PHOTOS.length); g++, row++) {
    const pic = photoBand(g, row * 2), text = textBand(g, row * 2 + 1);
    if (row % 2 === 0) { left.push(pic); right.push(text); }   // even rows: photo left, paragraph right
    else { left.push(text); right.push(pic); }                  // odd rows: the other way round
  }
  el.innerHTML = `
    <div class="nb-page nb-left">${left.join("")}</div>
    <div class="nb-page nb-right">${right.join("")}</div>`;
  el.classList.remove("turn-next", "turn-prev");
  if (dir) { void el.offsetWidth; el.classList.add(dir > 0 ? "turn-next" : "turn-prev"); }
  $("photo-jump").value = String(s);   // one spread = one page; the menu between the buttons shows which one is open
  const buttons = [...main.querySelectorAll("[data-photo-turn]")];
  buttons.forEach((b) => { b.disabled = Number(b.dataset.photoTurn) < 0 ? s === 0 : s === photoSpreadCount() - 1; });
  if (document.activeElement?.disabled) buttons.find((b) => !b.disabled)?.focus();   // keep keyboard focus on a working button
}

// Jump straight to a page (spread) number, 0 = the first. Plays the page-turn in the right direction.
function jumpPhotoPage(target) {
  const to = Math.max(0, Math.min(photoSpreadCount() - 1, Number(target) || 0));
  if (to === photoBook.spread) return;
  const dir = to > photoBook.spread ? 1 : -1;
  photoBook.spread = to;
  showPhotoSpread(dir);
}

// Turn one spread forward (1) or back (-1). Does nothing past the first or last spread.
function turnPhotoPage(dir) {
  const next = photoBook.spread + dir;
  if (next < 0 || next >= photoSpreadCount()) return;
  photoBook.spread = next;
  showPhotoSpread(dir);
}

function photoPopup(key) {
  const p = PHOTOS[Number(key)];
  if (!p) return "";
  // Just the picture, zoomed. No title, no X: click the picture, click outside it, or press Esc to close.
  // (The title is kept for screen readers only.)
  return `<h3 id="modal-title" class="sr">${esc(p.title)}</h3><img class="lb-img" data-close src="${esc(cardImg(p, "photos", p.title))}" alt="${esc(p.title)}">`;
}

/* ============================================================================
   7. UPDATES
   Expandable inline update cards (no picture, no pop-up window), plus the card renderer for Mechanics.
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

const renderUpdate = (u) => {
  const dls = [].concat(u.download || []).filter((d) => d?.label);
  const dl = dls.length
    ? `<h4>Download</h4><div class="update-dls">${dls.map((d) =>
        d.url
          ? `<a class="btn update-dl" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.label)}</a>`
          : `<span class="update-dl-note">${esc(d.label)}</span>`
      ).join("")}</div>`
    : "";
  const topics = (u.topics || []).map((p) => `<li>${rich(p)}</li>`).join("");
  const body = u.content ? richBlocks(u.content, "p") : (topics ? `<h4>What's inside</h4><ul>${topics}</ul>` : "");
  return `
    <details class="update-card">
      <summary>
        <span class="update-head">
          <h3>${esc(u.title)}</h3>
          ${u.teaser ? `<p>${rich(u.teaser)}</p>` : ""}
        </span>
      </summary>
      <div class="update-body rich">
        ${dl}
        ${body}
      </div>
    </details>`;
};

const renderUpdates = () => `<div class="updates-list">${UPDATES.map(renderUpdate).join("")}</div>`;

// Maps each "cards" tab `id` (from TABS) to its list of cards.
const CARDS = {
  mechanics: MECHANICS,
};

const renderCard = (item, tabId, i) => `
  <button class="card" type="button" data-open="card" data-key="${esc(tabId)}:${i}" aria-haspopup="dialog">
    ${cardBanner(cardImg(item, tabId, item.title), item.title)}
    <div class="card-body"><h3>${esc(item.title)}</h3><p>${rich(item.teaser)}</p></div>
  </button>`;

// Pop-up for a Mechanics / Updates card: picture banner (skipped on Mechanics), summary, then the content or bullet list.
function cardPopup(key) {
  const [tabId, i] = key.split(":");
  const item = (CARDS[tabId] || [])[Number(i)];
  if (!item) return "";
  const banner = tabId === "mechanics" ? "" : cardBanner(cardImg(item, tabId, item.title), item.title, true);
  const topics = (item.topics || []).map((p) => `<li>${rich(p)}</li>`).join("");   // older, simple form: just a bullet list
  const body = item.content ? `<div class="rich">${richBlocks(item.content, "p")}</div>` : (topics ? `<h4>What's inside</h4><ul>${topics}</ul>` : "");
  return `
    ${banner}
    <div class="modal-text">
      <h3 id="modal-title">${esc(item.title)}</h3>
      <p>${rich(item.teaser)}</p>
      ${body}
    </div>`;
}

/* ============================================================================
   8. SHARED CODE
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

// BOSS PICTURES: a boss uses its `image` path. With no `image`, or if the file fails to load, img/structures/placeholder3.webp is shown instead.
const BOSS_PLACEHOLDER = "img/structures/placeholder3.webp";
const bossImg = (b) => b.image || BOSS_PLACEHOLDER;
const BOSS_IMG_ERR = `if(!this.dataset.fb){this.dataset.fb='1';this.src='${BOSS_PLACEHOLDER}';}else{this.hidden=true;}`;
// Loot icon: img/icons/<boss id>/<item name>.png
const lootImg = (b, l) => l.image || `img/icons/${slug(b.id)}/${slug(l.item)}.png`;
const lootIcon = (b, l, cls) => `<img class="${cls}" src="${esc(lootImg(b, l))}" alt="" onerror="this.hidden=true">`;
const art = (b) => `<div class="art"><img src="${esc(bossImg(b))}" alt="${esc(b.name)}" loading="lazy" onerror="${BOSS_IMG_ERR}"></div>`;

// CARD PICTURES (Structures, Mechanics, Updates, Photos). A card uses its `image` path if it has one.
// If it has none, the default is  img/<tab id>/<card name, lowercase with dashes>.png
//   e.g. the "Market" card on the "structures" tab -> img/structures/market.png, "Update 1.0" on "updates" -> img/updates/update-1-0.png
const cardImg = (item, folder, name) => item.image || `img/${folder}/${slug(name)}.png`;
// zoom = true (used inside pop-ups) makes the banner click-to-enlarge once its picture has loaded.
const cardBanner = (src, alt, zoom = false) => `<div class="card-banner"><img src="${esc(src)}" alt="${esc(alt)}" onload="this.parentNode.classList.add('has-img')${zoom ? "; this.nextElementSibling.disabled = false" : ""}" onerror="this.remove()">${zoom ? `<button class="zoom-hit" type="button" data-zoom="${esc(src)}" data-alt="${esc(alt)}" aria-label="Enlarge picture: ${esc(alt)}" disabled></button>` : ""}</div>`;

const tablist = $("tablist"), main = $("main"), modal = $("modal");
const modalWindow = modal.querySelector(".modal-window"), modalContent = $("modal-content");

// POP-UP KINDS: a button with data-open="<kind>" data-key="<key>" opens the builder listed here. Each builder lives in its
// category section above and returns HTML (or "" if the key is unknown). To add a kind: write xxxPopup(key) in your
// category, then add one line to POPUPS.
const POPUPS = { boss: bossPopup, image: bossImagePopup, player: playerPopup, stats: statBreakdownPopup, classes: classesPopup, structure: structurePopup, photo: photoPopup, card: cardPopup, tiers: tiersPopup };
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

// Dark mode: light by default; a visitor's choice is remembered in their browser.
function initTheme() {
  const root = document.documentElement, themeBtn = $("theme-toggle");
  const paintTheme = () => {
    const dark = root.dataset.theme === "dark";
    themeBtn.querySelector("span").textContent = dark ? "☀️" : "🌙";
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
      musicBtn.querySelector("span").textContent = on ? "🔊" : "🔇";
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

/* ============================================================================
   9. PAGE BUILD & START
   Builds the tabs, switches between them, handles clicks and typing, and starts everything.
   ============================================================================ */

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
    const hasHeading = !["home", "bosses", "players", "photos"].includes(tab.type);   // title + intro above the cards / photos
    const panel = document.createElement("section");
    panel.className = "panel" + (tab.type === "bosses" || tab.type === "players" ? " fit" : "") + (tab.type === "photos" ? " nb-panel" : "") + (tab.type === "home" ? " home-panel" : "");
    panel.id = `panel-${tab.id}`;
    panel.setAttribute("role", "tabpanel"); panel.setAttribute("aria-labelledby", btn.id);
    panel.tabIndex = 0; panel.hidden = true;
    panel.innerHTML = (hasHeading ? `<div class="panel-head"><h2 class="col-title">${esc(tab.title)}</h2><p>${esc(tab.intro)}</p></div>` : "") + body;
    main.appendChild(panel);
  });
  if (BOSSES.length) setRealm("All");
  loadPlayers();
  showPhotoSpread();   // first photo spread
}

function activate(id, { focus = false, updateHash = true } = {}) {
  const tabs = [...tablist.querySelectorAll(".tab")];
  if (!tabs.some((t) => t.dataset.tab === id)) id = TABS[0].id;
  tabs.forEach((t) => {
    const on = t.dataset.tab === id;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    if (on && focus) t.focus();
  });
  main.querySelectorAll(".panel").forEach((p) => (p.hidden = p.id !== `panel-${id}`));
  if (updateHash) history.replaceState(null, "", `#${id}`);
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
  const turn = e.target.closest("[data-photo-turn]");   // notebook Previous / Next
  if (turn) return turnPhotoPage(Number(turn.dataset.photoTurn));
  const chk = e.target.closest("[data-check]");       // tick boxes (Contents list and entry page)
  if (chk) return toggleDefeated(chk.dataset.check);
  const open = e.target.closest("[data-open]");
  if (open) {
    if (open.dataset.open === "image") {   // only enlarge when the picture actually loaded
      const im = open.querySelector("img");
      if (!im || im.hidden || !im.complete || !im.naturalWidth) return;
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

main.addEventListener("change", (e) => {   // notebook: the "Page 1" menu jumps to the chosen page
  if (e.target.id === "photo-jump") jumpPhotoPage(e.target.value);
});
main.addEventListener("keydown", (e) => {   // notebook: left / right arrow keys turn the page
  if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest("select") || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  if (!e.target.closest(".panel")?.querySelector(".notebook")) return;
  turnPhotoPage(e.key === "ArrowRight" ? 1 : -1);
});
window.addEventListener("hashchange", () => activate(location.hash.slice(1), { updateHash: false }));

build();
activate(location.hash.slice(1) || TABS[0].id, { updateHash: false });
