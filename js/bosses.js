/* ============================================================================
   BOSSES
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
    health: "5010 HP",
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
    health: "5010 HP",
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
    health: "11260 HP",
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
    health: "11260 HP",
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
    health: "20010 HP",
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
    eye: "Cursed Eye",
    realm: "Cataclysm",
    name: "Maledictus",
    image: "img/bosses/cataclysm/maledictus.webp",
    health: "8349 HP",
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
      {
        item: "Blazing Stone",
        quantity: "1",
        chance: "20%",
        note: "Upgrade stone for Fantasy Weapons.",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  {
    id: "ignis",
    eye: "Nether Eye",
    realm: "Cataclysm",
    name: "Ignis",
    image: "img/bosses/cataclysm/ignis.webp",
    health: "9322 HP",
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
      {
        item: "Blazing Stone",
        quantity: "1",
        chance: "20%",
        note: "Upgrade stone for Fantasy Weapons.",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  {
    id: "netherite-monstrosity",
    eye: "Lost Eye",
    realm: "Cataclysm",
    name: "Netherite Monstrosity",
    image: "img/bosses/cataclysm/netherite-monstrosity.webp",
    health: "8349 HP",
    armor: 19,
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
        chance: "20% (Ã—4)",
        note: "Upgrade requirement for netherite armor (4 rolls at 20% each).",
        image: "img/icons/misc/moon-crystal.png",
      },
      {
        item: "Blazing Stone",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade stone for Fantasy Weapons (4 rolls at 20% each).",
        image: "img/icons/misc/blazing-stone.png",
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
  //     "**Phase 1 (100%â€“50% HP):** Its heavy helmet **deflects arrows, tridents, and projectiles**, so don't bother shooting it yet.",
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
  //       chance: "20% (Ã—4)",
  //       note: "Upgrade requirement for netherite armor (4 rolls at 20% each).",
  //       image: "img/icons/misc/moon-crystal.png",
  //     },
  //   ],
  // },
  {
    id: "the-harbinger",
    eye: "Mechanical Eye",
    realm: "Cataclysm",
    name: "The Harbinger",
    image: "img/bosses/cataclysm/the-harbinger.webp",
    health: "8330 HP",
    armor: 19,
    tier: 3,
    lore: "A shut-down war machine buried deep underground in the Ancient Factory. Once booted up, it fills the room with tracking missiles and lasers.",
    location: "Deep underground in the **Ancient Factory** (**Overworld**; track with an **Eye of Mech**). Interact with the dormant machine in its arena to boot it up.",
    notes: [
      "Fires volleys of tracking **Wither Missiles** and heavy **mortar fire** across the room.",
      "Shoots rapid **laser beams** and a sweeping **Death Laser** that will shred you if you stand in the open.",
      "Has a **flight phase** and heavy ranged attacks so you can't just camp in one spot.",
      "You can stun it using the factory arena's built-in **EMP blocks**.",
    ],
    recommendations: [
      "==Clear out== **The Prowler** and **The Watcher** guards in the factory before turning the boss on.",
      "==Lure== it near an **EMP block** and ==pull== the lever to stun it for free melee damage.",
      "Keep strafing, use the arena pillars as **cover** against tracking missiles, and ==jump or dodge== over the sweeping Death Laser.",
      "Wear at least late-**diamond** or **netherite** gearâ€”don't try to facetank its missile barrage.",
    ],
    loot: [
      {
        item: "Block of Witherite",
        quantity: "3",
        chance: "100%",
        note: "Heavy Witherite blocks used for mechanical gear and crafting.",
        image: "img/icons/cataclysm/the-harbinger/witherite-block.png",
      },
      {
        item: "Mechanical Eye",
        quantity: "1",
        chance: "100%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/corrupted-eye.png",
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
        chance: "20% (Ã—4)",
        note: "Upgrade requirement for netherite armor (4 rolls at 20% each).",
        image: "img/icons/misc/moon-crystal.png",
      },
      {
        item: "Blazing Stone",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade stone for Fantasy Weapons (4 rolls at 20% each).",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  {
    id: "the-leviathan",
    eye: "Exotic Eye",
    realm: "Cataclysm",
    name: "The Leviathan",
    image: "img/bosses/cataclysm/the-leviathan.webp",
    health: "13189 HP",
    armor: 19,
    tier: 4,
    lore: "A massive tentacled sea monster lurking at the bottom of the Sunken City. You can only hurt it underwater, where it fights with sweeping tentacles and abyss blasts.",
    location: "Flooded arena at the bottom of the **Sunken City** in **Deep Ocean** biomes (track with an **Eye of Abyss**). ==Right-click== the **Altar of Abyss** with an **Abyssal Sacrifice** to summon it.",
    notes: [
      "**Cannot be damaged out of water**, so you have to fight it inside the flooded arena.",
      "Has a **per-hit damage cap**, meaning slow, heavy-hitting weapons aren't great hereâ€”fast attacks work much better.",
      "Inflicts **Abyssal Burn** and **Abyssal Fear** while swinging its **tentacles** and firing **Abyss Blasts**.",
      "Enters a faster, more aggressive **second phase** at lower health; summoning it also clears a **7x7 area** above the altar after 6 seconds.",
    ],
    recommendations: [
      "Bring **Water Breathing**, **Depth Strider**, and **Aqua Affinity** so you aren't sluggish underwater.",
      "Use **fast-hitting weapons** rather than slow heavy ones because of its damage cap.",
      "Bless **Amethyst Crab Meat** at the **Altar of Amethyst** and ==eat== **Blessed Amethyst Crab Meat** beforehand to counter **Abyssal Burn** and **Abyssal Fear**.",
      "==Clear== nearby **Deeplings** and **Coralssus** guards before activating the altar.",
    ],
    loot: [
      {
        item: "Abyssal Egg",
        quantity: "3",
        chance: "100%",
        note: "Hatches into a tameable Baby Leviathan.",
        image: "img/icons/cataclysm/the-leviathan/abyssal-egg.png",
      },
      {
        item: "Tidal Claws",
        quantity: "1",
        chance: "30%",
        note: "Abyssal claws with grappling and tentacle attacks.",
        image: "img/icons/cataclysm/the-leviathan/tidal-claws.png",
      },
      {
        item: "Exotic Eye",
        quantity: "1",
        chance: "100%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/exotic-eye.png",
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
      {
        item: "Blazing Stone",
        quantity: "1",
        chance: "20%",
        note: "Upgrade stone for Fantasy Weapons.",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  {
    id: "ancient-remnant",
    eye: "Desert Eye",
    realm: "Cataclysm",
    name: "Ancient Remnant",
    image: "img/bosses/cataclysm/ancient-remnant.webp",
    health: "8142 HP",
    armor: 19,
    tier: 4,
    lore: "A giant skeletal dinosaur buried inside a desert pyramid. Wakes up when shown a desert relic and charges straight through the chamber.",
    location: "Bottom chamber of the **Cursed Pyramid** in **Desert** biomes. ==Brush== **Suspicious Sand** inside the pyramid to find a **Necklace of the Desert**, then ==right-click== the sleeping skeleton to awaken it.",
    notes: [
      "Immune to damage while sleeping and during its **4-second wakeup** animation.",
      "Circles around you before doing **high-speed charges**, **bites**, **tail swipes**, and **stomping shockwaves**.",
      "Summons **Dust Devils** and drops **falling tombstones** from the ceiling to cut off your movement.",
      "Smashes straight through normal blocks when it charges; only reinforced **Dungeon Blocks** hold up.",
    ],
    recommendations: [
      "==Clear out== **Kobolediators** and **Wadjets** in the room before waking the boss.",
      "Stay in the **large open bottom chamber** and never run into the narrow hallways where it can corner you.",
      "Use the 4-second wakeup animation to ==back up== and get into position.",
      "Bring **speed/mobility gear** to ==dodge== falling tombstones and charges, then punish after its heavy stomps.",
    ],
    loot: [
      {
        item: "Sandstorm in a Bottle",
        quantity: "1",
        chance: "100%",
        note: "Desert relic allowing a temporary sandstorm boost.",
        image: "img/icons/cataclysm/ancient-remnant/sandstorm-in-a-bottle.png",
      },
      {
        item: "Remnant's Skull",
        quantity: "1",
        chance: "100%",
        note: "Used to summon and tame a Modern Remnant.",
        image: "img/icons/cataclysm/ancient-remnant/remnant-skull.png",
      },
      {
        item: "Block of Ancient Metal",
        quantity: "3",
        chance: "100%",
        note: "Ancient metal blocks used to forge Ancient gear.",
        image: "img/icons/cataclysm/ancient-remnant/ancient-metal-block.png",
      },
      {
        item: "Desert Eye",
        quantity: "1",
        chance: "100%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/old-eye.png",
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
        chance: "20% (Ã—4)",
        note: "Upgrade requirement for netherite armor (4 rolls at 20% each).",
        image: "img/icons/misc/moon-crystal.png",
      },
      {
        item: "Blazing Stone",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade stone for Fantasy Weapons (4 rolls at 20% each).",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  {
    id: "scylla",
    eye: "Abyssal Eye",
    realm: "Cataclysm",
    name: "Scylla",
    image: "img/bosses/cataclysm/scylla.webp",
    health: "10745 HP",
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
        item: "Abyssal Eye",
        quantity: "1",
        chance: "100%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/evil-eye.png",
      },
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
      {
        item: "Blazing Stone",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade stone for Fantasy Weapons (4 rolls at 20% each).",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },

  // ---- Legendary Monsters --------------------------------------------------
  {
    id: "ancient-guardian",
    realm: "Legendary Monsters",
    name: "Ancient Guardian",
    image: "img/bosses/legendary-monsters/ancient-guardian.webp",
    health: "342 HP",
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
    health: "342 HP",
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
    health: "437 HP",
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
        note: "Used to craft a Great Frost and Frostbitten Shield.",
        image: "img/icons/legendary-monsters/frostbitten-golem/frozen-rune.png",
      },
    ],
  },
  {
    id: "cloud-golem",
    realm: "Legendary Monsters",
    name: "Cloud Golem",
    image: "img/bosses/legendary-monsters/cloud-golem.webp",
    health: "4134 HP",
    armor: 12,
    tier: 3,
    lore: "A stone-and-cloud golem sleeping ontop the Cloudy Temple. Hits hard with ground smashes and lightning beams.",
    location: "Found sleeping in the **Cloudy Temple** in **mountain** biomes.",
    notes: [
      "Completely ignores damage from more than **15 blocks away**; you have to fight it up close.",
      "Hitting it with an **axe** during its ground smashes cracks its defenses.",
      "Below **65% HP**, enters **Storm Phase** using more ligthning beams and stunning clouds",
    ],
    recommendations: [
      "Wear full **diamond** or **netherite** armor with protection enchantments.",
      "==Attack== after the window of its **missed** ground smash.",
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
      {
        item: "Blazing Stone",
        quantity: "1",
        chance: "30%",
        note: "Upgrade stone for Fantasy Weapons.",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  {
    id: "possessed-paladin",
    eye: "Cryptic Eye",
    realm: "Legendary Monsters",
    name: "Possessed Paladin",
    image: "img/bosses/legendary-monsters/possessed-paladin.webp",
    health: "10769 HP",
    armor: 21,
    tier: 4,
    lore: "A fallen paladin taken over by dark energy.",
    location: "Found at the bottom of the **Collapsed Kingdom** underground in **Plains** and **Forest** biomes.",
    notes: [
      "Has a **per-hit damage cap**.",
      "Hitting it during its **parry stance** blocks your attack and triggers a **heavy stun counter**.",
      "At **65% HP**, transforms into **Orion, The Fractured Omen** with much faster, deadlier combos.",
    ],
    recommendations: [
      "Wear full **netherite** armor enchanted with **Prot IV** and bring plenty of healing.",
      "==Hold your attacks== whenever it raises its **parry stance** instead of spamming swings.",
      "==Back away== after getting inflicted by **Soul Fracture**, it reduces max hp by 20% per stack.",
    ],
    loot: [
      {
        item: "Cryptic Eye",
        quantity: "1",
        chance: "100%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/cryptic-eye.png",
      },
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
        chance: "30%",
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
        chance: "50% (Ã—4)",
        note: "Upgrade requirement for netherite armor (4 rolls at 50% each).",
        image: "img/icons/misc/moon-crystal.png",
      },
      {
        item: "Blazing Stone",
        quantity: "0-4",
        chance: "50% (×4)",
        note: "Upgrade stone for Fantasy Weapons (4 rolls at 50% each).",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  {
    id: "skeletosaurus",
    realm: "Legendary Monsters",
    name: "Skeletosaurus",
    image: "img/bosses/legendary-monsters/skeletosaurus.webp",
    health: "160 HP",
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
    health: "522 HP",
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
    health: "580 HP",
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
  //   health: "24635 HP",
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
  //       chance: "50% (Ã—4)",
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
    health: "66839 HP",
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
      {
        item: "Blazing Stone",
        quantity: "1",
        chance: "50%",
        note: "Upgrade stone for Fantasy Weapons.",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  {
    id: "umvuthi",
    eye: "Jungle Eye",
    realm: "Mowzies Mobs",
    name: "Umvuthi",
    image: "img/bosses/mowzies-mobs/umvuthi.webp",
    health: "13439 HP",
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
        item: "Jungle Eye",
        quantity: "1",
        chance: "100%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/rogue-eye.png",
      },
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
      {
        item: "Blazing Stone",
        quantity: "1",
        chance: "50%",
        note: "Upgrade stone for Fantasy Weapons.",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  {
    id: "ferrous-wroughtnaut",
    eye: "Undead Eye",
    realm: "Mowzies Mobs",
    name: "Ferrous Wroughtnaut",
    image: "img/bosses/mowzies-mobs/ferrous-wroughtnaut.webp",
    health: "3649 HP",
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
        item: "Undead Eye",
        quantity: "1",
        chance: "100%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/undead-eye.png",
      },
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
      {
        item: "Blazing Stone",
        quantity: "1",
        chance: "50%",
        note: "Upgrade stone for Fantasy Weapons.",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  {
    id: "tongbi",
    realm: "Mowzies Mobs",
    name: "Tongbi, the Sculptor",
    image: "img/bosses/mowzies-mobs/tongbi.webp",
    health: "150 HP",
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
    id: "dead-king",
    eye: "Witchcraft Eye",
    realm: "Other Bosses",
    name: "Dead King",
    image: "img/bosses/other-bosses/dead-king.webp",
    health: "7979 HP",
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
        chance: "50% (Ã—2)",
        note: "High-quality random spell scroll (shared 2-roll pool with Blank Rune).",
        image: "img/icons/other-bosses/dead-king/scroll.png",
      },
      {
        item: "Blank Rune",
        quantity: "1-2",
        chance: "50% (Ã—2)",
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
        item: "Witchcraft Eye",
        quantity: "1",
        chance: "10%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/witch-eye.png",
      },
    ],
  },
  {
    id: "fire-boss",
    eye: "Magical Eye",
    realm: "Other Bosses",
    name: "Echo of Tyros",
    image: "img/bosses/other-bosses/fire-boss.webp",
    health: "20619 HP",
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
    health: "8099 HP",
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
    eye: "Toxic Eye",
    realm: "Other Bosses",
    name: "Void Blossom",
    image: "img/bosses/bomd/void-blossom.webp",
    health: "9434 HP",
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
        item: "Toxic Eye",
        quantity: "1",
        chance: "100%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/black-eye.png",
      },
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
    health: "6764 HP",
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
    health: "8099 HP",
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
  // ---- Nightfall Invade ----------------------------------------------------
  {
    id: "arterius",
    realm: "Humanoids",
    name: "Arterius, the Last Watcher",
    image: "img/bosses/nightfall-invade/arterius.webp",
    health: "12669 HP",
    armor: 119,
    tier: 5,
    lore: "One of the legendary Six Heroes who lost his sanity halting the otherworldly invasion at the Gate of Disaster. Now he stands eternal guard over the shattered portal.",
    location: "Guards the **Gate of Disaster** structure in the **Overworld** (level 300 endgame boss).",
    notes: [
      "Wields his **Ember Spear**, setting enemies ablaze and inflicting a debuff that **slows movement/attacks and blocks healing**.",
      "Casts homing **fireballs** and erupts flames across the ground alongside spear combos.",
      "Has a **per-hit damage cap** and adaptive damage reduction against sustained burst.",
    ],
    recommendations: [
      "Drink **Fire Resistance** potions before engaging and wear maxed endgame gear.",
      "Focus on **defending and parrying** whenever his anti-healing debuff is active until it wears off.",
      "Learn his spear combo timings and punish openings after his flame spell barrages.",
    ],
    loot: [
      {
        item: "Duskfire Ingot",
        quantity: "6-18",
        chance: "100%",
        note: "Rare Nightfall forging material.",
        image: "img/icons/nightfall-invade/duskfire-ingot.png",
      },
      {
        item: "Blazing Stone",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade stone for Fantasy Weapons (4 rolls at 20% each).",
        image: "img/icons/misc/blazing-stone.png",
      },
      {
        item: "Moon Crystal",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade requirement for netherite armor (4 rolls at 20% each).",
        image: "img/icons/misc/moon-crystal.png",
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
        item: "Legendary Experience Bottle",
        quantity: "11",
        chance: "100%",
        note: "Gives between 1020 and 1139 experience points.",
        image: "img/icons/misc/legendary-bottle.png",
      },
    ],
  },
  {
    id: "scarlet-hunter",
    realm: "Humanoids",
    name: "Scarlet Hunter — Brad",
    image: "img/bosses/nightfall-invade/scarlet-hunter.webp",
    health: "11124 HP",
    armor: 39,
    tier: 5,
    lore: "A hunter descended from an ancient bloodline who safeguards the Red Disaster Fragment. Combines ferocious blade work with life-draining blood magic.",
    location: "Found in **Nightfall Invade** hunting grounds in the **Overworld** (level 300 endgame boss).",
    notes: [
      "Casts **Blood Shield**, blocking nearly all damage until broken by **repeated parries** or time.",
      "Unleashes ranged **Blood Slashes** that **bypass both blocking and dodge invulnerability**.",
      "If his Blood Slashes miss, he **cannot recover the stamina** spent casting them, leaving a brief opening.",
    ],
    recommendations: [
      "==Weave through the gaps== between his Blood Slashes rather than trying to block or i-frame them.",
      "==Keep parrying== his melee strings to shatter his **Blood Shield** and deal heavy posture damage.",
      "Bring maxed endgame gear and strong healing to survive his lifesteal bursts.",
    ],
    loot: [
      {
        item: "Disaster Fragment - Red",
        quantity: "1",
        chance: "100%",
        note: "Fragment required to reawaken the Gate of Disaster.",
        image: "img/icons/nightfall-invade/disaster-fragment-red.png",
      },
      {
        item: "Blood Boom / Blood Slash Skillbooks",
        quantity: "1 each",
        chance: "20%",
        note: "Rare Epic Fight combat art skillbooks.",
        image: "img/icons/misc/enchanted-book.png",
      },
      {
        item: "Blazing Stone",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade stone for Fantasy Weapons (4 rolls at 20% each).",
        image: "img/icons/misc/blazing-stone.png",
      },
      {
        item: "Moon Crystal",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade requirement for netherite armor (4 rolls at 20% each).",
        image: "img/icons/misc/moon-crystal.png",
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
    ],
  },
  {
    id: "aureon",
    realm: "Humanoids",
    name: "Aureon, Thunder Judge",
    image: "img/bosses/nightfall-invade/aureon.webp",
    health: "14214 HP",
    armor: 79,
    tier: 5,
    lore: "Judge of the thunder-blooded lineage and keeper of the Yellow Disaster Fragment. Commands relentless lightning strikes and storm rituals from afar.",
    location: "Found in **Nightfall Invade** storm sanctums in the **Overworld** (level 300 endgame boss).",
    notes: [
      "Lightning hits apply stacks of **Lightning Mark**; hitting max stacks triggers a **lethal paralyzing eruption**.",
      "While below max stacks, **Lightning Mark** speeds up your stamina recovery.",
      "Performs a **Storm Ritual** where he becomes **immune to damage** while charging **Lightning Judgment**.",
    ],
    recommendations: [
      "==Stay aggressive== and chase him down so he cannot spam long-range lightning strikes.",
      "==Destroy the Storm Ritual Crystals== immediately when his ritual begins to interrupt or weaken **Lightning Judgment**.",
      "Watch your **Lightning Mark** stacks closely and avoid taking consecutive lightning hits.",
    ],
    loot: [
      {
        item: "Disaster Fragment - Yellow",
        quantity: "1",
        chance: "100%",
        note: "Fragment required to reawaken the Gate of Disaster.",
        image: "img/icons/nightfall-invade/disaster-fragment-yellow.png",
      },
      {
        item: "Blazing Stone",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade stone for Fantasy Weapons (4 rolls at 20% each).",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  // ---- Bosses of Miracle ---------------------------------------------------
  {
    id: "azrath-the-berserk",
    realm: "Humanoids",
    name: "Azrath the Berserk",
    image: "img/bosses/bosses-of-miracle/azrath.webp",
    health: "11124 HP",
    armor: 0,
    tier: 5,
    lore: "A relentless berserker warrior driven by pure battle fury. Overwhelms foes with rapid heavy weapon chains and shockwaves.",
    location: "Found in **Bosses of Miracle** arenas (level 300 endgame boss).",
    notes: [
      "Fights with aggressive, high-speed **Epic Fight combat combos**.",
      "Unleashes devastating **wide cleaves** and **gap-closing lunges**.",
    ],
    recommendations: [
      "Bring maxed endgame armor, healing, and a weapon you can **parry** reliably with.",
      "==Respect his combo chains== and punish only during his recovery windows.",
    ],
    loot: [
      {
        item: "Spirit Rune",
        quantity: "1",
        chance: "100%",
        note: "Boss trophy dropped by Bosses of Miracle.",
        image: "img/icons/bosses-of-miracle/spirit-rune.png",
      },
      {
        item: "Blazing Stone",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade stone for Fantasy Weapons (4 rolls at 20% each).",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  {
    id: "kenji-the-blade-master",
    realm: "Humanoids",
    name: "Kenji the Blade Master",
    image: "img/bosses/bosses-of-miracle/kenji.webp",
    health: "9579 HP",
    armor: 0,
    tier: 5,
    lore: "A disciplined katana master whose lethal iaijutsu draws and swift counters punish careless attackers.",
    location: "Found in **Bosses of Miracle** dojos and arenas (level 300 endgame boss).",
    notes: [
      "Uses lightning-fast **katana slashes**, **sheathe-draw dashes**, and **parries**.",
      "Punishes button-mashing with immediate **counter-slashes**.",
    ],
    recommendations: [
      "==Time your parries== and avoid spamming attacks into his guard stance.",
      "Bring high mobility and stamina regeneration to keep up with his dashes.",
    ],
    loot: [
      {
        item: "Spirit Rune",
        quantity: "1",
        chance: "100%",
        note: "Boss trophy dropped by Bosses of Miracle.",
        image: "img/icons/bosses-of-miracle/spirit-rune.png",
      },
      {
        item: "Uchigatana",
        quantity: "1",
        chance: "100%",
        note: "Epic Fight katana wielded by Kenji.",
        image: "img/icons/bosses-of-miracle/uchigatana.png",
      },
      {
        item: "Blazing Stone",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade stone for Fantasy Weapons (4 rolls at 20% each).",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  {
    id: "kenshin-the-overlord-shogun",
    realm: "Humanoids",
    name: "Kenshin the Overlord Shogun",
    image: "img/bosses/bosses-of-miracle/kenshin.webp",
    health: "14214 HP",
    armor: 239,
    tier: 5,
    lore: "The heavily armored shogun overlord wielding the legendary Satsujin. Combines immense defense with devastating sword arts.",
    location: "Found in **Bosses of Miracle** shogunate arenas (level 300 endgame boss).",
    notes: [
      "Boasts massive **base armor (60)** alongside huge endgame health.",
      "Chains sweeping **shogunate blade arts** with heavy area attacks.",
    ],
    recommendations: [
      "Bring **armor penetration**, magic/true damage, or a coordinated **Heroes-tier party**.",
      "==Dodge or parry== his heavy finishers—getting caught in a full combo is fatal.",
    ],
    loot: [
      {
        item: "Spirit Rune",
        quantity: "1",
        chance: "100%",
        note: "Boss trophy dropped by Bosses of Miracle.",
        image: "img/icons/bosses-of-miracle/spirit-rune.png",
      },
      {
        item: "Overlord's Crest",
        quantity: "1",
        chance: "100%",
        note: "Trophy crest of the Overlord Shogun.",
        image: "img/icons/bosses-of-miracle/overlords-crest.png",
      },
      {
        item: "Satsujin",
        quantity: "1",
        chance: "100%",
        note: "Legendary Weapons of Miracles katana.",
        image: "img/icons/bosses-of-miracle/satsujin.png",
      },
      {
        item: "Blazing Stone",
        quantity: "0-4",
        chance: "20% (×4)",
        note: "Upgrade stone for Fantasy Weapons (4 rolls at 20% each).",
        image: "img/icons/misc/blazing-stone.png",
      },
    ],
  },
  // ---- Frozen Dominion -----------------------------------------------------
  {
    id: "velkhar",
    realm: "Frozen Dominion",
    name: "Velkhar, the Hollow King",
    image: "img/bosses/frozen-dominion/velkhar.webp",
    health: "1210 HP",
    armor: 12,
    tier: 4,
    lore: "The sovereign of the Frozen Citadel, entombed in endless winter. Commands seismic frost cleaves, freezing storms, and thunder pillars in his final Eye of the Storm phase.",
    location: "Found deep within the **Throne Hall** of the **Frozen Citadel** in **Snowy / Frozen** biomes.",
    notes: [
      "Fights across multiple phases, escalating into the **Eye of the Storm** with **Thunder Pillars** and **Storm Orbs**.",
      "Uses heavy **seismic cleaves**, pulling **frost tornadoes**, and chilling freezes.",
      "A full set of **Aquamirae Abyssal** or **Cataclysm Cursium** armor wards off his deep freeze.",
    ],
    recommendations: [
      "Wear strong endgame armor (especially **frost-resistant** sets) and bring plenty of healing.",
      "==Watch the marked rings== on the ice during Eye of the Storm to avoid rising Thunder Pillars.",
      "==Keep moving== when he channels tornadoes so you don't get dragged into his cleave.",
    ],
    loot: [
      {
        item: "Crown of the Hollow King",
        quantity: "1",
        chance: "100%",
        note: "Head curio relic of the Frozen Citadel's ruler.",
        image: "img/icons/frozen-dominion/crown-of-the-hollow-king.png",
      },
      {
        item: "Everfrost Shard",
        quantity: "Varies",
        chance: "100%",
        note: "Frozen Citadel crafting material for Everfrost and Kingsrime gear.",
        image: "img/icons/frozen-dominion/everfrost-shard.png",
      },
    ],
  },
  {
    id: "eira",
    realm: "Frozen Dominion",
    name: "Eira, the Frost Wyrm",
    image: "img/bosses/frozen-dominion/eira.webp",
    health: "790 HP",
    armor: 8,
    tier: 4,
    lore: "An ancient frost dragon bound to the Frozen Dominion. Swoops down with chilling breath and guards the scales needed to forge Dragonrime armor.",
    location: "Found roosting in **Frozen Dominion** high-altitude / citadel areas.",
    notes: [
      "Alternates between **aerial frost breath** passes and heavy **ground melee** attacks.",
      "Drops the **Dragon Scales** and **Dragonrime Upgrade Smithing Templates** needed for top-tier Frozen Dominion armor.",
    ],
    recommendations: [
      "Bring a strong **bow** or ranged spells for her airborne phases.",
      "Wear frost protection and ==dodge sideways== from her diving frost breath.",
    ],
    loot: [
      {
        item: "Dragon Scale",
        quantity: "3-6",
        chance: "100%",
        note: "Material used to forge Dragonrime armor plates.",
        image: "img/icons/frozen-dominion/dragon-scale.png",
      },
      {
        item: "Dragonrime Upgrade Smithing Template",
        quantity: "2-4",
        chance: "100%",
        note: "Upgrades Kingsrime armor into Dragonrime armor.",
        image: "img/icons/frozen-dominion/dragon-scale.png",
      },
    ],
  },
  {
    id: "ice-monstrosity",
    realm: "Frozen Dominion",
    name: "Ice Monstrosity",
    image: "img/bosses/frozen-dominion/ice-monstrosity.webp",
    health: "360 HP",
    armor: 16,
    tier: 3,
    lore: "A towering glacier colossus slumbering beyond the sealed gates of the Frozen Citadel.",
    location: "Found in the **Frozen Citadel** depths in **Snowy / Frozen** biomes.",
    notes: [
      "Delivers crushing **glacial slams** and **frost shockwaves** across its chamber.",
      "Drops **Kingsrime Seals** and a large haul of **Everfrost Shards**.",
    ],
    recommendations: [
      "Wear enchanted **netherite** armor and keep space between yourself and its slam telegraphs.",
      "==Punish== its slow recovery animations after heavy ground slams.",
    ],
    loot: [
      {
        item: "Monstrosity Skull",
        quantity: "1",
        chance: "100%",
        note: "Trophy skull of the Ice Monstrosity.",
        image: "img/icons/frozen-dominion/monstrosity-skull.png",
      },
      {
        item: "Everfrost Shard",
        quantity: "60-80",
        chance: "100%",
        note: "Core Frozen Dominion forging material.",
        image: "img/icons/frozen-dominion/everfrost-shard.png",
      },
    ],
  },
  {
    id: "bone-lord",
    realm: "Frozen Dominion",
    name: "Bone Lord",
    image: "img/bosses/frozen-dominion/bone-lord.webp",
    health: "350 HP",
    armor: 8,
    tier: 2,
    lore: "A skeletal guardian commanding the frozen crypts beneath the citadel.",
    location: "Found inside the **Frozen Crypts** of the **Frozen Citadel**.",
    notes: [
      "Fights with heavy bone strikes and commands nearby **frost skeletons**.",
      "Drops unique bone crafting components for Frozen Dominion weapons.",
    ],
    recommendations: [
      "==Clear out== surrounding frost skeletons before focusing the Bone Lord.",
      "Wear enchanted **diamond** or **netherite** armor and bring healing.",
    ],
    loot: [
      {
        item: "Bone Lord Femur",
        quantity: "1",
        chance: "100%",
        note: "Rare bone relic dropped by the Bone Lord.",
        image: "img/icons/frozen-dominion/bone-lord-femur.png",
      },
      {
        item: "Everfrost Shard",
        quantity: "6-10",
        chance: "100%",
        note: "Frozen Dominion forging material.",
        image: "img/icons/frozen-dominion/everfrost-shard.png",
      },
    ],
  },
  // ---- Goety ---------------------------------------------------------------
  {
    id: "goety-apostle",
    realm: "Goety",
    name: "The Apostle",
    image: "img/bosses/goety/apostle.webp",
    health: "330 HP",
    armor: 12,
    tier: 3,
    lore: "A fallen servant of darkness summoned through forbidden Goety rituals. Rains hellfire, summons undead servants, and wields a deadly infernal bow.",
    location: "Summoned via the **Sabbath / Apostle Ritual** in **Goety** (fighting it in the **Nether** makes it even deadlier and unlocks **Unholy Blood**).",
    notes: [
      "Casts **Fire Tornadoes**, **Hell Clouds**, **Roaring Fireballs**, and summons **Zpiglin / Skeleton / Blaze** reinforcements.",
      "Enters a **Second Phase** at half health with faster casts and stronger dark magic.",
      "Defeating it in the **Nether** grants **Unholy Blood** and unlocks endgame Goety dark arts.",
    ],
    recommendations: [
      "Bring **Fire Resistance**, **Blast Protection**, and strong **ranged** damage.",
      "==Fight in a wide arena== and stay moving to dodge fire tornadoes and obsidian monoliths.",
    ],
    loot: [
      {
        item: "Unholy Blood",
        quantity: "1",
        chance: "100% (Nether)",
        note: "Required to craft endgame Goety Unholy armor and dark relics.",
        image: "img/icons/goety/unholy-blood.png",
      },
      {
        item: "Soul Ruby",
        quantity: "1",
        chance: "100%",
        note: "Powerful Goety crafting gem.",
        image: "img/icons/goety/soul-ruby.png",
      },
    ],
  },
  {
    id: "goety-vizier",
    realm: "Goety",
    name: "The Vizier",
    image: "img/bosses/goety/vizier.webp",
    health: "310 HP",
    armor: 0,
    tier: 2,
    lore: "A sinister illager warlord who dwells inside Woodland Mansions, commanding swarms of Irks and iron blades.",
    location: "Found inside **Woodland Mansions** or summoned via **Goety** rituals.",
    notes: [
      "Phases through walls while **charging with iron swords** and summoning **Irk** minions.",
      "Drops the **Soul Ruby** needed to progress deep into Goety dark magic.",
    ],
    recommendations: [
      "Bring **AoE attacks** to clear Irks quickly and watch for his wall-phasing charge.",
      "Wear enchanted **diamond** or **netherite** armor.",
    ],
    loot: [
      {
        item: "Soul Ruby",
        quantity: "1",
        chance: "100%",
        note: "Key gem used in Goety Dark Altar rituals and gear.",
        image: "img/icons/goety/soul-ruby.png",
      },
    ],
  },
  {
    id: "goety-minister",
    realm: "Goety",
    name: "The Minister",
    image: "img/bosses/goety/minister.webp",
    health: "138 HP",
    armor: 0,
    tier: 1,
    lore: "A charismatic illager preacher who rallies nearby raiders and curses foes with dark sermons.",
    location: "Appears in **Illager Raids** and **Goety** illager structures.",
    notes: [
      "Buffs nearby illagers and casts **disruptive spells** from behind his guards.",
      "Drops **Forbidden Scrolls** used to unlock Goety recipes.",
    ],
    recommendations: [
      "==Focus him down first== before he empowers the surrounding raid wave.",
    ],
    loot: [
      {
        item: "Forbidden Scroll",
        quantity: "1",
        chance: "100%",
        note: "Unlocks forbidden Goety rituals and recipes.",
        image: "img/icons/goety/forbidden-scroll.png",
      },
    ],
  },
  // ---- New DLC Standalone Bosses & Missing Eye Holders ---------------------
  {
    id: "aether-dragon",
    realm: "Other Bosses",
    name: "Aether Dragon",
    image: "img/bosses/other-bosses/aether-dragon.webp",
    health: "13189 HP",
    armor: 1,
    tier: 4,
    lore: "A celestial sky dragon commanding thunder, gale winds, crystalline shards, and searing aerial beams across two brutal phases.",
    location: "Awakened at **Aether Dragon** spawner shrines in the **Overworld** (level 100 boss).",
    notes: [
      "Transitions into a deadly **Phase 2** with enhanced sky assaults, **thunder strikes**, **crystal spikes**, and **quake breaths**.",
      "Alternates between **ground combat** (claws, tail slams, charges) and **aerial bombardments** (feather blades, gale gusts, breath beams).",
      "Has **custom boss loot drops disabled** in this DLC.",
    ],
    recommendations: [
      "Bring both strong **melee** and **ranged** options for its airborne phases.",
      "Wear enchanted **netherite** or endgame armor with **Feather Falling** and high mobility to dodge sky beams and shockwaves.",
    ],
    loot: [
      {
        item: "None (Loot Disabled)",
        quantity: "—",
        chance: "—",
        note: "Aether Dragon boss drops are disabled in the DLC.",
      },
    ],
  },
  {
    id: "mahoraga",
    realm: "Other Bosses",
    name: "Divine General Mahoraga",
    image: "img/bosses/other-bosses/mahoraga.webp",
    health: "13189-65509 HP",
    armor: 15,
    tier: 5,
    lore: "The Eight-Handled Sword Divergent Sila Divine General. Turns its golden wheel to adapt to every type of damage you deal until it becomes immune.",
    location: "Summoned at a **Shibuya Ritual Altar** in the **Ruined City** across three difficulties: **Grade 1**, **Special Grade**, and **Divine General** (level 100).",
    notes: [
      "Has a **per-hit and per-second damage cap**, preventing one-shots.",
      "Each time its **Wheel turns**, it **adapts** to the damage types hitting it, drastically reducing future damage from that source.",
      "On **Divine General** difficulty, unleashes the **World Cutting Slash**, dealing massive percent max-HP damage.",
    ],
    recommendations: [
      "Bring **multiple damage types** (melee, magic, elemental, ranged) and ==rotate weapons/spells== so it cannot fully adapt to one source.",
      "Coordinate with a **party** — Mahoraga adapts to each player independently.",
      "==Dodge immediately== when you see the telegraph for **World Cutting Slash**.",
    ],
    loot: [
      {
        item: "Divine General Wheel",
        quantity: "1",
        chance: "Ritual Pouch",
        note: "Head curio dropped from Mahoraga's Ritual Spoils pouch; grants adaptation and healing.",
        image: "img/icons/dlc/mahoraga-wheel.png",
      },
    ],
  },
  {
    id: "ant-king",
    realm: "Other Bosses",
    name: "Ant King",
    image: "img/bosses/other-bosses/ant-king.webp",
    health: "6649 HP",
    armor: 39,
    tier: 4,
    lore: "An apex predator monarch of terrifying speed and killing intent. Vanishes in a blink, slices with air blades, and grows deadlier in its second form.",
    location: "Encountered in **Ant King** lairs / boss spawns (level 100 boss).",
    notes: [
      "Teleports/vanishes rapidly to close distance and unleash **Blade of Air** slashes, grabs, and **Killing Intent** roars.",
      "Can **deflect** incoming attacks and enters an even faster **Phase 2** with higher armor and toughness.",
      "Inflicts **Stunned** and **Killing Intent** debuffs during its combos.",
    ],
    recommendations: [
      "Wear full enchanted **netherite** or endgame armor and keep your camera turning when it **vanishes**.",
      "==Dodge sideways== from its **Blade of Air** projectiles and avoid getting caught in its grab.",
    ],
    loot: [
      {
        item: "Boss Challenge Encounter",
        quantity: "—",
        chance: "—",
        note: "High-speed endgame duel boss (Lv. 100).",
      },
    ],
  },
  {
    id: "crayfish",
    realm: "Other Bosses",
    name: "Crayfish",
    image: "img/bosses/other-bosses/crayfish.webp",
    health: "1869 HP",
    armor: 35,
    tier: 2,
    lore: "A heavily armored giant crustacean that fiercely guards its territory with crushing pincers and pressurized water jets.",
    location: "Found in **Swamps**, **Rivers**, and **Waterfront** biomes (level 80; increased aggro territory range in DLC).",
    notes: [
      "Has **very high armor**, making armor-piercing weapons or magic much more effective.",
      "Aggros aggressively from **24 blocks away** (increased territory & watch range) and attacks everything nearby.",
      "Drops **Somber Smithing Stones** used to upgrade weapon damage and armor defense.",
    ],
    recommendations: [
      "Bring **magic** or **armor-piercing** attacks to cut through its heavy shell.",
      "==Watch your footing== near water and dodge its crushing claw slams and burrow ambushes.",
    ],
    loot: [
      {
        item: "Somber Smithing Stone",
        quantity: "1",
        chance: "100%",
        note: "Enhances weapon damage or armor defense on an anvil.",
        image: "img/icons/dlc/somber-stone.png",
      },
      {
        item: "Crayfish Claw",
        quantity: "0-1",
        chance: "50% (+Looting)",
        note: "Giant crustacean claw.",
        image: "img/icons/dlc/crayfish-claw.png",
      },
      {
        item: "Raw Prawn",
        quantity: "2-5",
        chance: "100%",
        note: "Nutritious crustacean meat (+Looting).",
        image: "img/icons/dlc/raw-prawn.png",
      },
    ],
  },
  {
    id: "captain-cornelia",
    eye: "Glacial Eye",
    realm: "Other Bosses",
    name: "Captain Cornelia",
    image: "img/bosses/other-bosses/captain-cornelia.webp",
    health: "4539 HP",
    armor: 7,
    tier: 3,
    lore: "The ghostly undead captain of the frozen Ice Maze. Summoned by blowing the Shell Horn, she fights with frost magic and swift spectral blade strikes.",
    location: "Summoned in the **Ice Maze** (**Frozen Ocean** biomes) by using a **Shell Horn** (level 80 boss).",
    notes: [
      "Dashes across the ice with rapid **spectral melee combos** and **chilling frost attacks**.",
      "Guarantees the **Glacial Eye** (one of the 16 End Remastered eyes) and the **Frozen Key** for Ice Maze vaults.",
    ],
    recommendations: [
      "Wear enchanted **diamond** or **netherite** armor with **Depth Strider** and frost protection.",
      "==Clear out== nearby Maw and Tortured Soul mobs before blowing the **Shell Horn**.",
    ],
    loot: [
      {
        item: "Glacial Eye",
        quantity: "1",
        chance: "100%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/cold-eye.png",
      },
      {
        item: "Frozen Key",
        quantity: "1",
        chance: "100%",
        note: "Unlocks Frozen Chests in the Ice Maze.",
        image: "img/icons/other-bosses/captain-cornelia/frozen-key.png",
      },
      {
        item: "Three-Bolt Helmet",
        quantity: "1",
        chance: "100%",
        note: "Enchanted diving helmet from Aquamirae.",
        image: "img/icons/other-bosses/captain-cornelia/three-bolt-helmet.png",
      },
      {
        item: "Treasure Pouch",
        quantity: "1-2",
        chance: "Variable",
        note: "Contains Aquamirae loot alongside Oxygen Tank or Ship Graveyard Echo.",
        image: "img/icons/other-bosses/captain-cornelia/treasure-pouch.png",
      },
    ],
  },
  {
    id: "elder-guardian",
    eye: "Guardian Eye",
    realm: "Other Bosses",
    name: "Elder Guardian",
    image: "img/bosses/other-bosses/elder-guardian.webp",
    health: "90 HP",
    armor: 0,
    tier: 1,
    lore: "Ancient aquatic sentinel dwelling inside Ocean Monuments. Inflicts Mining Fatigue and fires searing guardian beams underwater.",
    location: "Found inside **Ocean Monuments** in **Deep Ocean** biomes (3 per monument).",
    notes: [
      "Periodically inflicts **Mining Fatigue III** on nearby players.",
      "Retaliates with **thorns damage** when struck while its spikes are extended.",
      "Has a **30% chance** per Elder Guardian to drop the **Guardian Eye**.",
    ],
    recommendations: [
      "Bring **Water Breathing**, **Depth Strider**, **Milk Buckets**, and an **Impaling** trident or strong melee weapon.",
      "==Break line of sight== behind prismarine pillars when its laser locks on.",
    ],
    loot: [
      {
        item: "Guardian Eye",
        quantity: "1",
        chance: "30%",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/guardian-eye.png",
      },
      {
        item: "Wet Sponge",
        quantity: "1",
        chance: "100%",
        note: "Useful for draining underwater areas.",
      },
    ],
  },
  {
    id: "wither",
    eye: "Wither Eye",
    realm: "Other Bosses",
    name: "The Wither",
    image: "img/bosses/other-bosses/wither.webp",
    health: "3069-3379 HP",
    armor: 7,
    tier: 3,
    lore: "A three-headed undead horror summoned from Soul Sand and Wither Skeleton Skulls. Blasts the terrain with explosive skulls and withering decay.",
    location: "Summoned anywhere using **4 Soul Sand / Soul Soil** in a T-shape topped with **3 Wither Skeleton Skulls** (level 90-100 boss).",
    notes: [
      "Fires explosive **Wither Skulls** that inflict **Wither II** and destroy blocks.",
      "At **50% HP**, gains **Wither Armor**, becoming **immune to projectiles** and hovering closer to the ground.",
      "Drops the **Wither Eye** (2 rolls at 90% chance each) alongside the **Nether Star**.",
    ],
    recommendations: [
      "Fight it **deep underground** or in an obsidian chamber with **Smite V** weapons and **Milk / Golden Apples**.",
      "Use a bow in **Phase 1**, then switch to a **Smite melee weapon** once its Wither Armor activates.",
    ],
    loot: [
      {
        item: "Wither Eye",
        quantity: "1-2",
        chance: "90% (×2)",
        note: "One of the eyes required for the End.",
        image: "img/icons/eyes/wither-eye.png",
      },
      {
        item: "Nether Star",
        quantity: "1",
        chance: "100%",
        note: "Core ingredient for Beacons and endgame recipes.",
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
  const scope = BOSSES.filter((b) => matchesRealm(b, state.realm));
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
const matchesRealm = (b, realm) => realm === "All" || (realm === "Eye Holders" ? Boolean(b.eye) : b.realm === realm);
const matchesQuery = (b) => {
  const q = state.query;
  if (!q) return true;
  const words = q.split(/\s+/).filter(Boolean);
  const tags = words.filter((w) => w.startsWith("@")).map((w) => slug(w.slice(1)));
  if (tags.length && !tags.some((t) => slug(b.realm).startsWith(t) || (b.eye && "eye-holders".startsWith(t)))) return false;
  const hay = [b.name, b.realm, b.eye || "", ...(b.notes || []).map((n) => noteLine(n).replace(/[*=#>]/g, "")), ...(b.loot || []).map((l) => l.item)].join(" ").toLowerCase();
  return words.filter((w) => !w.startsWith("@")).every((w) => hay.includes(w));
};
const visibleBosses = () => BOSSES.filter((b) => matchesRealm(b, state.realm) && matchesQuery(b));

function renderBossPanel() {
  const realms = [...new Set(BOSSES.map((b) => b.realm).filter(Boolean))];
  const eyeCount = BOSSES.filter((b) => b.eye).length;
  const realmOpts = realms.map((r) => {
    const n = BOSSES.filter((b) => b.realm === r).length;
    return `<option value="${esc(r)}">${esc(r)} (${n})</option>`;
  }).join("");
  return `<div class="boss-browser">
    <aside class="contents" aria-label="Contents">
      <div class="col-head"><h2 class="col-title">Contents</h2><button class="info-btn" type="button" data-open="tiers" aria-haspopup="dialog" aria-label="What do the tiers mean?" title="What do the tiers mean?">?</button></div>
      <label class="search"><span class="sr">Search bosses</span><input type="search" id="boss-search" placeholder="Search bosses... or @category" autocomplete="off" spellcheck="false"></label>
      <div class="boss-filters">
        <div class="seg-primary" role="group" aria-label="Quick views">
          <button type="button" data-realm="All" aria-pressed="true"><span>All</span><span class="pill-count">${BOSSES.length}</span></button>
          <button type="button" data-realm="Eye Holders" aria-pressed="false"><span>Eye Holders</span><span class="pill-count">${eyeCount}</span></button>
        </div>
        <label class="realm-select-wrap">
          <span class="sr">Filter by category</span>
          <select id="boss-realm-select" aria-label="Filter by category">
            <option value="All">Category: All Realms</option>
            <option value="Eye Holders">Category: Eye Holders (${eyeCount})</option>
            ${realmOpts}
          </select>
        </label>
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
        <span><b>${esc(b.name)}</b><em>${state.realm === "Eye Holders" && b.eye ? `${esc(b.eye)} · ` : ""}<span class="sr">Tier </span>${roman(b.tier)}</em></span>
      </button>
      <!-- tick box: saved in the visitor's browser -->
      <button class="check" type="button" data-check="${esc(b.id)}" aria-pressed="${defeated.has(b.id)}" aria-label="Defeated: ${esc(b.name)}"><span aria-hidden="true">âœ“</span></button>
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
          <button class="mark" type="button" data-check="${esc(b.id)}" aria-pressed="${done}"><span class="box" aria-hidden="true">âœ“</span><span class="mark-label">${done ? "Defeated" : "Mark as defeated"}</span></button>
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
  const sel = $("boss-realm-select");
  if (sel) {
    sel.value = realm;
    sel.classList.toggle("is-filtered", realm !== "All" && realm !== "Eye Holders");
  }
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
