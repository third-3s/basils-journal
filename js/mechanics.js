/* ============================================================================
   MECHANICS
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
//   image   : the card thumbnail picture. Leave it out to use the default img/mechanics/<title>.png (see js/shared.js)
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
      "- Drink temperature resistant potions",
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

// Maps each "cards" tab `id` (from TABS) to its list of cards.
const CARDS = {
  mechanics: MECHANICS,
};

const renderCard = (item, tabId, i) => `
  <button class="index-entry" type="button" data-open="card" data-key="${esc(tabId)}:${i}" aria-haspopup="dialog">
    <div class="entry-thumb">${cardBanner(cardImg(item, tabId, item.title), item.title)}</div>
    <div class="entry-copy">
      <h3>${esc(item.title)}</h3>
      <p>${rich(item.teaser)}</p>
    </div>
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
