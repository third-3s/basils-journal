const zlib = require("zlib");

// ---- Minimal zero-dependency Minecraft NBT parser --------------------------
const MAX_NBT_BYTES = 16 * 1024 * 1024;
const MAX_NBT_DEPTH = 64;

function parseNbt(rawBuf) {
  let buf = Buffer.isBuffer(rawBuf) ? rawBuf : Buffer.from(rawBuf);
  if (buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b) {
    buf = zlib.gunzipSync(buf, { maxOutputLength: MAX_NBT_BYTES });
  } else if (buf.length > MAX_NBT_BYTES) {
    throw new Error("NBT payload exceeds maximum allowed size");
  }
  let off = 0;
  const ensure = (bytes) => {
    if (bytes < 0 || off + bytes > buf.length) throw new Error(`Truncated or invalid NBT length at offset ${off}`);
  };
  const readByte = () => { ensure(1); return buf.readInt8(off++); };
  const readUByte = () => { ensure(1); return buf.readUInt8(off++); };
  const readShort = () => { ensure(2); const v = buf.readInt16BE(off); off += 2; return v; };
  const readUShort = () => { ensure(2); const v = buf.readUInt16BE(off); off += 2; return v; };
  const readInt = () => { ensure(4); const v = buf.readInt32BE(off); off += 4; return v; };
  const readLong = () => { ensure(8); const v = buf.readBigInt64BE(off); off += 8; return v.toString(); };
  const readFloat = () => { ensure(4); const v = buf.readFloatBE(off); off += 4; return v; };
  const readDouble = () => { ensure(8); const v = buf.readDoubleBE(off); off += 8; return v; };
  const readString = () => {
    const len = readUShort();
    ensure(len);
    const s = buf.toString("utf8", off, off + len);
    off += len;
    return s;
  };

  function readTag(type, depth = 0) {
    if (depth > MAX_NBT_DEPTH) throw new Error("NBT nesting depth limit exceeded");
    switch (type) {
      case 1: return readByte();
      case 2: return readShort();
      case 3: return readInt();
      case 4: return readLong();
      case 5: return readFloat();
      case 6: return readDouble();
      case 7: { const n = readInt(); ensure(n); off += n; return null; }
      case 8: return readString();
      case 9: {
        const elemType = readUByte();
        const len = readInt();
        if (len < 0 || len > buf.length - off) throw new Error(`Invalid NBT list length ${len}`);
        const out = [];
        for (let i = 0; i < len; i++) out.push(readTag(elemType, depth + 1));
        return out;
      }
      case 10: {
        const obj = Object.create(null);
        while (true) {
          const t = readUByte();
          if (t === 0) break;
          const name = readString();
          obj[name] = readTag(t, depth + 1);
        }
        return obj;
      }
      case 11: {
        const n = readInt();
        if (n < 0) throw new Error(`Invalid NBT int array length ${n}`);
        ensure(n * 4);
        const out = [];
        for (let i = 0; i < n; i++) out.push(readInt());
        return out;
      }
      case 12: {
        const n = readInt();
        if (n < 0) throw new Error(`Invalid NBT long array length ${n}`);
        ensure(n * 8);
        off += n * 8;
        return null;
      }
      default: throw new Error(`Unknown NBT tag type ${type} at offset ${off}`);
    }
  }

  const rootType = readUByte();
  readString();
  return readTag(rootType, 0);
}

// ---- Formatting & server Reskillable config mapping ------------------------
const stripMc = (s) => String(s || "").replace(/[§&][0-9a-fk-or]/gi, "").trim();

const prettyId = (id) => {
  const raw = String(id || "").includes(":") ? String(id).split(":")[1] : String(id || "");
  return raw
    .replace(/^efn_/, "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

// Built-in Reskillable skill order (with server display renames: Gathering -> Survival, Building -> Tinkering)
const BASE_SKILL_NAMES = [
  "Mining",
  "Survival",
  "Attack",
  "Defense",
  "Tinkering",
  "Farming",
  "Agility",
  "Magic",
];

// Custom skill display renames (from custom_skills.json: dexterity -> Haste)
const CUSTOM_SKILL_RENAMES = {
  dexterity: "Haste",
  archery: "Archery",
  stamina: "Stamina",
  lifesteal: "Lifesteal",
  vigor: "Vigor",
  luck: "Luck",
};

// Combat skills (Attack, Defense, Tinkering, Agility, Magic + all custom skills)
const COMBAT_BASE_INDEXES = new Set([2, 3, 4, 6, 7]);

function inferNameFromDeaths(deathRecords) {
  if (!Array.isArray(deathRecords) || !deathRecords.length) return "";
  for (let i = deathRecords.length - 1; i >= 0; i--) {
    const cause = stripMc(deathRecords[i]?.Cause || "");
    if (!cause) continue;
    const token = cause.split(/\s+/)[0];
    if (token && /^[A-Za-z0-9_]{2,20}$/.test(token)) return token;
  }
  return "";
}

function calcAttributeValue(attrList, attrName, fallback = 0) {
  const attr = (attrList || []).find((a) => a.Name === attrName);
  if (!attr) return fallback;
  let val = Number(attr.Base ?? fallback);
  const mods = attr.Modifiers || [];
  let addMultBase = 0;
  let multTotal = 1;
  for (const m of mods) {
    const amt = Number(m.Amount || 0);
    if (m.Operation === 0) val += amt;
    else if (m.Operation === 1) addMultBase += amt;
    else if (m.Operation === 2) multTotal *= 1 + amt;
  }
  return val * (1 + addMultBase) * multTotal;
}

function estimatePieceDefense(id, slot) {
  const low = String(id || "").toLowerCase();
  let setDef = 20;
  if (low.includes("leather")) setDef = 7;
  else if (low.includes("gold")) setDef = 11;
  else if (low.includes("chainmail")) setDef = 12;
  else if (low.includes("iron")) setDef = 15;
  else if (low.includes("diamond")) setDef = 20;
  else if (low.includes("netherite")) setDef = 20;
  else if (
    low.includes("holy_armor") ||
    low.includes("cursium") ||
    low.includes("ignitium") ||
    low.includes("ruinfighter") ||
    low.includes("chess_board") ||
    low.includes("hero_") ||
    low.includes("dark_cover") ||
    low.includes("guard_captain") ||
    low.includes("annihilator")
  ) {
    setDef = 26;
  }
  const share = slot === 102 ? 0.4 : slot === 101 ? 0.3 : 0.15;
  return setDef * share;
}

function estimateArmorMana(item) {
  const id = String(item.id || "").toLowerCase();
  let mana = 0;
  // Iron's Spellbooks / Legendary Spellbooks / Frieren mage armor mana bonuses
  if (/irons_spellbooks:|legendary_spellbooks:|frierenvoid:|gtbcs_geomancy_plus:/.test(id)) {
    if (/wandering_magician|pumpkin/.test(id)) mana += 50;
    else if (/netherite_mage|electromancer|pyromancer|cryomancer|archevoker|cultist|plagued|priest|shadowwalker|tarnished|speed_boots|frieren|fern|stark/.test(id)) mana += 125;
    else mana += 100;
  }
  // Iron's Spellbooks Upgrade Orbs (e.g. mana_upgrade_orb = +50 max mana each)
  const upgrades = item.tag?.ISB_Upgrades;
  if (Array.isArray(upgrades)) {
    for (const u of upgrades) {
      if (/mana/i.test(String(u?.id || ""))) mana += 50 * Number(u?.upgrades || 1);
    }
  }
  return mana;
}

function estimateCurioMana(id) {
  const full = String(id || "").toLowerCase();
  const item = full.includes(":") ? full.split(":")[1] : full;
  if (item.includes("mana_ring")) return 150;
  if (item.includes("netherite_spell_book") || item.includes("dragonskin_spell_book") || item.includes("necronomicon") || item.includes("ruined_book") || item.includes("blaze_spell_book")) return 200;
  if (item.includes("diamond_spell_book") || item.includes("druidic_spell_book")) return 150;
  if (item.includes("gold_spell_book") || item.includes("villager_spell_book") || item.includes("evoker_spell_book") || item.includes("rotten_spell_book")) return 100;
  if (item.includes("iron_spell_book")) return 50;
  if (item.includes("copper_spell_book")) return 25;
  if (item.includes("spell_book") || item.includes("spellbook") || item.includes("grimoire")) return 100;
  return 0;
}

function getArmorPieceParts(id, enchants, reforge) {
  const low = String(id || "").toLowerCase();
  let base = 55;
  if (low.includes("leather") || low.includes("chainmail")) base = 20;
  else if (low.includes("iron") || low.includes("gold")) base = 35;
  else if (low.includes("diamond")) base = 55;
  else if (
    low.includes("netherite") ||
    low.includes("cursium") ||
    low.includes("ignitium") ||
    low.includes("ruinfighter") ||
    low.includes("holy_armor") ||
    low.includes("chess_board") ||
    low.includes("hero_") ||
    low.includes("dark_cover") ||
    low.includes("guard_captain") ||
    low.includes("annihilator")
  ) {
    base = 75;
  }

  const enchantSum = (enchants || []).reduce((s, e) => s + Number(e.lvl || 1), 0);
  const cappedEnchLvls = Math.min(enchantSum, 20);
  const enchPts = cappedEnchLvls * 4;

  let reforgePts = 0;
  let reforgeArmor = 0;
  if (/masterful|mythic|legendary|arcane/i.test(reforge)) {
    reforgePts = 30;
    reforgeArmor = 2;
  } else if (/tough|protective|armored|solid|heavy/i.test(reforge)) {
    reforgePts = 18;
    reforgeArmor = 1;
  } else if (reforge && !/broken|crumbling|weak|worn/i.test(reforge)) {
    reforgePts = 10;
  }

  return { base, enchantSum, cappedEnchLvls, enchPts, reforgePts, reforgeArmor, total: base + enchPts + reforgePts };
}

function scoreArmorItem(item) {
  const enchants = (item.tag?.Enchantments || []).map((e) => ({
    name: prettyId(e.id),
    lvl: Number(e.lvl || 1),
  }));
  const reforgeRaw = String(item.tag?.Reforge || "");
  const reforge = reforgeRaw ? prettyId(reforgeRaw.split(".").pop()) : "";
  const parts = getArmorPieceParts(item.id, enchants, reforge);

  return {
    slot: item.Slot === 103 ? "Helmet" : item.Slot === 102 ? "Chestplate" : item.Slot === 101 ? "Leggings" : "Boots",
    id: item.id,
    name: prettyId(item.id),
    reforge,
    enchants,
    defense: estimatePieceDefense(item.id, item.Slot) + parts.reforgeArmor,
    manaBonus: estimateArmorMana(item),
    score: parts.total,
  };
}

function scoreWeapons(inventory) {
  let bestMelee = 0;
  let bestRanged = 0;
  let bestMagic = 0;
  let meleeName = "";
  let rangedName = "";
  let magicName = "";
  for (const item of inventory || []) {
    if (item.Slot >= 100 && item.Slot <= 103) continue;
    const id = String(item.id || "").toLowerCase();
    const itemName = id.includes(":") ? id.split(":")[1] : id;
    const enchs = item.tag?.Enchantments || [];
    const enchLvls = enchs.reduce((s, e) => s + Number(e.lvl || 1), 0);
    const reforgeBonus = /masterful|legendary|mythic|sharp|keen|vicious/i.test(String(item.tag?.Reforge || "")) ? 25 : 0;

    if (/sword|katana|blade|claymore|scythe|spear|halberd|greatsword|dagger|axe|hammer|claws|gauntlet|anchor|tachi|uchigatana|yamato/i.test(itemName)) {
      const tier = /netherite|cursium|ignitium|soul|void|ender|efn:|wom:|cataclysm:|legendary_monsters:|monsterexpansion:/i.test(id) ? 75 : /diamond/i.test(id) ? 55 : 30;
      const sc = tier + Math.min(enchLvls, 20) * 5 + reforgeBonus;
      if (sc > bestMelee) { bestMelee = sc; meleeName = prettyId(item.id); }
    }
    if (/bow|crossbow|tacz:|gun|rifle|pistol|shotgun|sniper|cannon|slingshot/i.test(id)) {
      const tier = /tacz:|cataclysm:|too_many_bows|legendary/i.test(id) ? 80 : 50;
      const sc = tier + Math.min(enchLvls, 16) * 6 + reforgeBonus;
      if (sc > bestRanged) { bestRanged = sc; rangedName = prettyId(item.id); }
    }
    // Only count actual combat magic casting weapons (staves / wands / canes / scepters) — NOT spell books, rods, or admin/building wands
    const isUtilityWand = /easy_npc|construction|building|worldedit|symmetry|config|debug|structure|claim|wrench|inspector|selector/i.test(id);
    if (!isUtilityWand && /(?:^|_)(staff|wand|scepter|artificer_cane)(?:$|_)|_staff|_wand|_scepter/i.test(itemName)) {
      const tier = /irons_spellbooks:|legendary_spellbooks:|frierenvoid:|gtbcs_geomancy_plus:|blood_staff|graybeard_staff|ice_staff/i.test(id) ? 80 : 50;
      const sc = tier + Math.min(enchLvls, 12) * 5 + reforgeBonus;
      if (sc > bestMagic) { bestMagic = sc; magicName = prettyId(item.id); }
    }
  }
  return { bestMelee, bestRanged, bestMagic, meleeName, rangedName, magicName };
}

// Stage 1: Explicit non-damage spells (buffs, heals, movement, utility, summons, AND debuffs/CC)
// Covers Iron's Spellbooks, Paladin Spells, Geomancy Plus, Legendary Spellbooks, Frieren Void, etc.
const NON_DAMAGE_SPELL_RE = /(heal|blessing|fortify|shield|oakskin|charge|haste|invisibility|teleport|frost_step|blood_step|burning_dash|evasion|ascension|portal|pocket_dimension|recall|spectral_hammer|summon_|raise_dead|angel_wings|(?:^|_)slow(?:$|_|ness|_time)|(?:^|_)root(?:$|_)|gust|cleanse|purify|heartstop|abyssal_shroud|spider_aspect|gluttony|counterspell|(?:^|_)light(?:$|_)|barrier|aura|aegis|sanctuary|regeneration|invigorat|revive|resurrect|mend|cure|flight|(?:^|_)fly(?:$|_)|dash|blink|(?:^|_)step(?:$|_)|_step|cloak|stealth|echoing_strikes|planar_sight|telekinesis|spectral_steed|stone_skin|iron_skin|earth_armor|frost_armor|fire_armor|ice_armor|arcane_armor|crystal_armor|sacred_oath|consecrate|defensive_magic|mana_shield|taunt|blight|acid_orb|heat_surge|firefly_swarm|wisp|weakness|weaken|vulnerability|sunder|shred|(?:^|_)rend(?:$|_|ing)|fragile|expose|curse|hex|jinx|bane|silence|mute|blind|darkness|daze|stun|paralyze|petrify|snare|entangle|shackle|gravity|fatigue|exhaust|dispel|nullify|dampen|cripple|fear|terror|charm|sleep|slumber|stasis|time_stop|slow_time|mirror|decoy|clone|illusion|smoke|mist|fog|veil|shroud|bulwark|bastion|dome|cage|prison|ritual|prayer|hymn|vow|oath|rally|inspire|valor|berserk|rage|bloodlust|frenzy|focus|meditat|clarity|sense|detect|reveal|locate|scry|beacon|bridge|excavate|terraform|growth|bloom|enchant|imbue|infuse|empower|amplify|overcharge|overclock|accelerate|quicken|swift|stride|leap|vault|warp|(?:^|_)rift(?:$|_)|phase|vanish|camouflage|restore|replenish|refresh|rewind|undying|immortal|invulnerable|absorb|reflect|parry|deflect|protect|safeguard|resistance|immunity|endure|tenacity|resolve|(?:^|_)(pull|push|repulse|mark|seal)(?:$|_)|warding|fire_ward|frost_ward|magic_ward)/i;

// Stage 2: Explicit mob-damaging offensive spell patterns (a spell only counts as damage if !NON_DAMAGE && DAMAGE)
const DAMAGE_SPELL_RE = /(bolt|ball|blast|beam|ray|lance|arrow|missile|needle|dart|spear|slash|strike|smite|nova|storm|tempest|breath|bomb|cone|wave|spike|fang|bite|claw|meteor|starfall|star_shower|comet|lightning|thunder|shock|electrocute|volt|quake|earthquake|tremor|fissure|eruption|volcano|magma|lava|flame|fire|blaze|scorch|inferno|cinder|ember|pyro|icicle|frostwave|hail|blizzard|glacial|poison|venom|toxin|plague|blood_slash|blood_needles|acupuncture|devour|wither_skull|skull|black_hole|eldritch|sculk_tentacles|sonic_boom|zoltraak|cataclysm|annihilat|laser|burst|explosion|explode|detonate|shatter|cleave|barrage|volley|rain|pillar|sunbeam|creeper|boulder|rock|thorn|acorn|bramble|whip|lash|blade|sword|slam|crush|stomp|wrath|judgement|judgment|reap|scythe|pierce|impale|skewer|flay|sear|boil|vaporize|disintegrate|obliterate|ruin|plasma|cannon|shot|pulse|shockwave|geyser|tidal|tsunami|whirlpool|tornado|cyclone|hurricane|vortex|maelstrom|hellfire|firecracker|sacrifice|wall_of_fire|dragon_breath|magic_missile|magic_arrow|guiding_bolt)/i;

function isDamageSpell(spellId) {
  const raw = String(spellId || "").toLowerCase();
  const name = raw.includes(":") ? raw.split(":")[1] : raw;
  if (!name) return false;
  if (NON_DAMAGE_SPELL_RE.test(name)) return false;
  return DAMAGE_SPELL_RE.test(name);
}

// Per-artifact buff routing (routes each curio's real buff to the stat it actually boosts; cosmetics = 0)
const COSMETIC_CURIO_RE = /(backpack|glider|paraglider|endrem:|crocs|sunglasses|beach_hat|drinking_hat|whoopee_cushion|pickaxe_heater|golden_hook|sharp_fishing_hook|night_vision_goggles|create:goggles|sponge|water_purifier|yeti_feeders|umbrella|snorkel|scarf|kitty_slippers|charm_of_sinking)/i;

function formatScoredEntries(entries) {
  if (!entries || !entries.length) return "";
  const map = new Map();
  for (const { label, pts } of entries) {
    const prev = map.get(label) || { count: 0, pts: 0 };
    prev.count += 1;
    prev.pts += pts;
    map.set(label, prev);
  }
  return [...map.entries()]
    .map(([label, { count, pts }]) => `${count > 1 ? `${count}× ` : ""}${label} (+${pts})`)
    .join(", ");
}

function scoreArtifacts(artifacts, { hasLiveStats = false, magicOffenseRatio = 0 } = {}) {
  let melee = 0;
  let magic = 0;
  let magicUtil = 0; // spell cooldown / cast speed / concentration / spellbook curios (shown in "Magic Utility" bar)
  let mobility = 0; // attack speed & movement speed / jump curios (shown in "Mobility" bar)
  let utility = 0; // survival / defense / support artifacts (shown in "Artifacts" bar)
  let vitality = 0; // fallback for crystal_heart when not live-synced
  let mana = 0; // fallback for mana_ring when not live-synced
  const meleeLabels = [];
  const magicLabels = [];
  const magicUtilLabels = [];
  const mobilityLabels = [];
  const utilLabels = [];
  const meleeEntries = [];
  const magicEntries = [];
  const magicUtilEntries = [];
  const mobilityEntries = [];
  const utilEntries = [];

  const addMelee = (label, pts) => { melee += pts; meleeLabels.push(label); meleeEntries.push({ label, pts }); };
  const addMagic = (label, pts) => { magic += pts; magicLabels.push(label); magicEntries.push({ label, pts }); };
  const addMagicUtil = (label, pts) => { magicUtil += pts; magicUtilLabels.push(label); magicUtilEntries.push({ label, pts }); };
  const addMobility = (label, pts) => { mobility += pts; mobilityLabels.push(label); mobilityEntries.push({ label, pts }); };
  const addUtil = (label, pts) => { utility += pts; utilLabels.push(label); utilEntries.push({ label, pts }); };

  for (const c of artifacts || []) {
    const id = String(c.id || "").toLowerCase();
    const item = id.includes(":") ? id.split(":")[1] : id;
    if (!item || COSMETIC_CURIO_RE.test(id)) continue;

    // Attribute-based curios: already inside live scoreboard attributes when hasLiveStats = true
    if (item.includes("power_glove")) {
      if (!hasLiveStats) addMelee("Power Glove", 56);
      continue;
    }
    if (item.includes("crystal_heart")) {
      if (!hasLiveStats) { vitality += 40; }
      continue;
    }
    if (item.includes("mana_ring")) {
      if (!hasLiveStats) { mana += 68; }
      continue;
    }

    // Mobility / Attack Speed & Movement Speed artifacts
    if (item.includes("feral_claws")) { addMobility("Feral Claws", 35); continue; }
    if (item.includes("running_shoes")) { addMobility("Running Shoes", 25); continue; }
    if (item.includes("roller_skates")) { addMobility("Roller Skates", 25); continue; }
    if (item.includes("bunny_hoppers")) { addMobility("Bunny Hoppers", 20); continue; }
    if (item.includes("durable_spring")) { addMobility("Durable Spring", 20); continue; }
    if (item.includes("silver_cat_tail")) { addMobility("Silver Cat Tail", 20); continue; }
    if (/cloud_in_a_bottle|aqua_dashers|helium_flamingo|snowshoes|flippers|strider_boots/.test(item)) {
      addMobility(c.name || prettyId(item), 15);
      continue;
    }

    // Effect-based Melee artifacts
    if (item.includes("berserker_soul_amulet")) { addMelee("Berserker Amulet", 45); continue; }
    if (item.includes("rage_mind")) { addMelee("Rage Mind", 40); continue; }
    if (item.includes("devils_eyeball")) { addMelee("Devil's Eyeball", 35); continue; }
    if (item.includes("rusty_guillotine")) { addMelee("Guillotine Blade", 35); continue; }
    if (item.includes("ring_of_grudged")) { addMelee("Ring of Grudged", 35); continue; }
    if (item.includes("fossil_shark_tooth")) { addMelee("Shark Tooth", 30); continue; }
    if (item.includes("blade_shoes")) { addMelee("Blade Shoes", 20); continue; }
    if (item.includes("belt_of_beginner")) { addMelee("Belt of Beginner", 20); continue; }

    // Magic artifacts: offensive damage curios -> Magic Damage; cooldown/cast-speed/concentration/spellbooks -> Magic Utility (Max Mana is already in Max Mana)
    if (item.includes("betrayer_signet")) {
      const m = Math.round(45 * magicOffenseRatio);
      const u = Math.round(20 * (1 - magicOffenseRatio));
      if (m > 0) addMagic("Betrayer Signet", m);
      if (u > 0) addMagicUtil("Betrayer Signet", u);
      continue;
    }
    if (item.includes("cooldown_ring")) { addMagicUtil("Cooldown Ring", 25); continue; }
    if (item.includes("cast_time_ring")) { addMagicUtil("Cast Time Ring", 25); continue; }
    if (item.includes("concentration_amulet")) { addMagicUtil("Concentration Amulet", 20); continue; }
    if (/spell_book|spellbook|necronomicon|ruined_book|grimoire/.test(item)) {
      // Max Mana is already counted in Max Mana and inscribed spells are counted in Magic Damage / Magic Utility
      addMagicUtil(c.name || "Spell Book", 15);
      continue;
    }

    // Defense / Survival / Support artifacts
    if (item.includes("unbreakable_skull")) { addUtil("Unbreakable Skull", 40); continue; }
    if (item.includes("cross_necklace")) { addUtil("Cross Necklace", 35); continue; }
    if (item.includes("still_beating_heart")) { addUtil("Still Beating Heart", 35); continue; }
    if (item.includes("fractured_nullstone")) { addUtil("Fractured Nullstone", 35); continue; }
    if (item.includes("fireward_ring")) { addUtil("Fireward Ring", 25); continue; }
    if (item.includes("ghast_eye")) { addUtil("Ghast Eye", 25); continue; }
    if (item.includes("antidote_vessel")) { addUtil("Antidote Vessel", 25); continue; }
    if (item.includes("sun_stone")) { addUtil("Sun Stone", 25); continue; }
    if (item.includes("steadfast_spikes")) { addUtil("Steadfast Spikes", 20); continue; }
    if (item.includes("shiny_stone")) { addUtil("Shiny Stone", 20); continue; }
    if (item.includes("cursed_doll")) { addUtil("Cursed Doll", 20); continue; }
    if (item.includes("thermal_resistance_ring") || item.includes("cold_resistance_ring")) {
      addUtil(c.name || prettyId(item), 15);
      continue;
    }

    // Any other unknown combat curio gets a modest default
    addUtil(c.name || prettyId(item), 15);
  }

  return {
    melee,
    magic,
    magicUtil,
    mobility,
    utility,
    vitality,
    mana,
    meleeLabels,
    magicLabels,
    magicUtilLabels,
    mobilityLabels,
    utilLabels,
    meleeEntries,
    magicEntries,
    magicUtilEntries,
    mobilityEntries,
    utilEntries,
  };
}

function extractItemSpells(item) {
  const tag = item?.tag;
  if (!tag) return [];
  const raw =
    tag.ISB_Spells?.data ||
    tag.ISB_spellbook?.spells ||
    tag["irons_spellbooks:spell_container"]?.data ||
    [];
  return Array.isArray(raw)
    ? raw.filter((s) => s && s.id).map((s) => ({ id: String(s.id), level: Math.max(1, Number(s.level || 1)) }))
    : [];
}

function isSpellbookItem(item) {
  const id = String(item?.id || "").toLowerCase();
  return /spell_book|spellbook|grimoire|necronomicon|ruined_book/i.test(id) || Boolean(item?.tag?.ISB_spellbook);
}

function analyzeSpellbooks(inventory, curioItems, learnedSpells = []) {
  const allItems = [...(inventory || []), ...(curioItems || [])];
  let totalSpells = 0;
  let damageSpells = 0;
  let utilitySpells = 0;
  let damageSpellLevels = 0;
  let utilitySpellLevels = 0;
  let otherDamageLevels = 0;
  const damageSpellNames = [];
  const utilitySpellNames = [];

  for (const item of allItems) {
    const spells = extractItemSpells(item);
    if (!spells.length) continue;
    const isBook = isSpellbookItem(item);
    for (const sp of spells) {
      const dmg = isDamageSpell(sp.id);
      if (isBook) {
        totalSpells++;
        if (dmg) {
          damageSpells++;
          damageSpellLevels += sp.level;
          damageSpellNames.push(prettyId(sp.id));
        } else {
          utilitySpells++;
          utilitySpellLevels += sp.level;
          utilitySpellNames.push(prettyId(sp.id));
        }
      } else if (dmg) {
        otherDamageLevels += sp.level;
      } else {
        utilitySpellLevels += sp.level;
      }
    }
  }

  const learnedDamageSpells = (learnedSpells || []).filter((id) => isDamageSpell(id)).length;

  return {
    totalSpells,
    damageSpells,
    utilitySpells,
    damageSpellLevels,
    utilitySpellLevels,
    otherDamageLevels,
    learnedDamageSpells,
    damageMajority: totalSpells >= 3 && damageSpells > totalSpells / 2,
    damageSpellNames,
    utilitySpellNames,
  };
}

// ---- Classes ---------------------------------------------------------------
// Ranks: S (best) > A > B > C. Rules inside a rank are checked in the listed order; the highest rank with a match wins.
//   High skill = 40+ (cap 50) · Moderate skill = 25+ · High crit = 25%+ crit chance
//   "Magic Utility" = invests in self-buff/debuff magic instead of damage: Magic 30+, low Magic Damage score, and
//   (if they carry Spell Book spells) more buff/utility spells than damage spells
function determineRole({ maxHp, maxMana, totalPassives, skills, spellbooks, magicScore = 0, critChance = 0.05, critDamage = 1.5 }) {
  const s = skills || {};
  const sb = spellbooks || {};
  const atk = Number(s.Attack || 1);
  const def = Number(s.Defense || 1);
  const agi = Number(s.Agility || 1);
  const mag = Number(s.Magic || 1);
  const gun = Number(s.Tinkering ?? s.Gunsmith ?? 1);
  const ls = Number(s.Lifesteal || 1);
  const haste = Number(s.Haste || 1);
  const arc = Number(s.Archery || 1);
  const hp = Number(maxHp || 20);
  const mana = Number(maxMana || 100);
  const magDmg = Number(magicScore || 0);
  const critPct = Math.round(Number(critChance || 0.05) * 100);
  const speed = Math.max(agi, haste);

  const HIGH = 40;
  const MODERATE = 25;
  const hasBookSpells = Number(sb.totalSpells || 0) > 0;
  const hasMagicUtility = mag >= 30 && magDmg < 250 && (!hasBookSpells || Number(sb.utilitySpells || 0) > Number(sb.damageSpells || 0));
  const highCrit = Number(critChance) >= 0.25 || Number(critDamage) >= 2;
  const allMaxed = Object.keys(s).length > 0 && Object.values(s).every((v) => Number(v) >= 50);
  const pick = (role, key, rank, reason) => ({ role, key, rank, rarity: rank, reason });

  // ---- S-RANK ----
  if (allMaxed) {
    return pick("Prodigy", "prodigy", "S", "All passives = 50");
  }

  // ---- A-RANK ----
  if (atk >= HIGH && hasMagicUtility) {
    return pick("Spellsword", "spellsword", "A", `Attack ${atk} & Magic Utility`);
  }
  if (mana >= 800 && magDmg >= 400) {
    return pick("Archmage", "archmage", "A", `${mana.toLocaleString("en-US")} Max Mana & ${magDmg.toLocaleString("en-US")} Magic Damage`);
  }
  if (atk >= HIGH && haste >= HIGH) {
    return pick("Duelist", "duelist", "A", `Attack ${atk} & Haste ${haste}`);
  }
  if (arc >= HIGH && hasMagicUtility) {
    return pick("Arcane Archer", "arcane-archer", "A", `Archery ${arc} & Magic Utility`);
  }
  if (atk >= HIGH && ls >= HIGH && def <= 35) {
    return pick("Berserker", "berserker", "A", `Attack ${atk}, Lifesteal ${ls} (≥ 40) & Defense ${def} (≤ 35)`);
  }
  if (gun >= 30) {
    return pick("Gunslinger", "gunslinger", "A", `Tinkering ${gun} (≥ 30)`);
  }
  if (hp >= 100 && def >= HIGH) {
    return pick("Juggernaut", "juggernaut", "A", `${hp} Max HP (≥ 100) & Defense ${def} (≥ 40)`);
  }
  if (arc >= HIGH && highCrit) {
    return pick("Sharpshooter", "sharpshooter", "A", `Archery ${arc} (≥ 40) & ${critPct}% Crit`);
  }
  if (hp >= 100 && atk >= HIGH) {
    return pick("Champion", "champion", "A", `${hp} Max HP (≥ 100) & Attack ${atk} (≥ 40)`);
  }

  // ---- B-RANK ----
  if ((mana >= 250 && magDmg >= 100) || (mag >= 45 && atk < HIGH)) {
    const reason = mana >= 250 && magDmg >= 100
      ? `${mana.toLocaleString("en-US")} Max Mana & ${magDmg.toLocaleString("en-US")} Magic Damage`
      : `Magic ${mag} (≥ 45)`;
    return pick("Mage", "mage", "B", reason);
  }
  if (atk >= MODERATE && highCrit) {
    return pick("Assassin", "assassin", "B", `Attack ${atk} (≥ 25) & ${critPct}% Crit`);
  }
  if (arc >= MODERATE && speed >= 20) {
    return pick("Ranger", "ranger", "B", `Archery ${arc} (≥ 25) & Speed ${speed} (≥ 20)`);
  }
  if (gun >= 15) {
    return pick("Gunner", "gunner", "B", `Tinkering ${gun} (≥ 15)`);
  }
  if (hp >= 50 && atk >= MODERATE) {
    return pick("Warrior", "warrior", "B", `${hp} Max HP (≥ 50) & Attack ${atk} (≥ 25)`);
  }
  if (def >= MODERATE && hp >= 50) {
    return pick("Knight", "knight", "B", `Defense ${def} (≥ 25) & ${hp} Max HP (≥ 50)`);
  }

  // ---- C-RANK ----
  if (Number(totalPassives || 0) > 30) {
    return pick("Adventurer", "adventurer", "C", `Passives ${totalPassives} (> 30)`);
  }
  return pick("Novice", "novice", "C", "No special attributes");
}

function parseScoreboardDat(rawBuf) {
  if (!rawBuf) return {};
  const root = parseNbt(rawBuf);
  const scores = root?.data?.PlayerScores || [];
  const byPlayer = {};
  for (const row of scores) {
    const obj = String(row?.Objective || "");
    if (!obj.startsWith("bj_")) continue;
    const pname = stripMc(row?.Name || "").toLowerCase();
    if (!pname) continue;
    if (!byPlayer[pname]) byPlayer[pname] = {};
    byPlayer[pname][obj] = Number(row?.Score || 0);
  }
  return byPlayer;
}

function lookupLiveScores(scoreboardMap, candidates) {
  if (!scoreboardMap) return null;
  for (const c of candidates) {
    const key = stripMc(c || "").toLowerCase();
    if (key && scoreboardMap[key]) return scoreboardMap[key];
  }
  return null;
}

const UTILITY_SKILL_NAMES = new Set(["Mining", "Survival", "Farming"]);

function computeSkillEarned(skills) {
  let combatEarned = 0;
  let utilityEarned = 0;
  for (const [label, rawLvl] of Object.entries(skills || {})) {
    const earned = Math.max(0, Number(rawLvl || 1) - 1);
    if (UTILITY_SKILL_NAMES.has(label)) utilityEarned += earned;
    else combatEarned += earned;
  }
  return { combatEarned, utilityEarned, totalPassives: Math.max(0, combatEarned + utilityEarned) };
}

function inferLegacyWeaponScores(player) {
  if (player?.weaponScores) return player.weaponScores;
  const mMatch = String(player?.breakdownNotes?.melee || "").match(/weapon \(\+(\d+)\)/i);
  const rMatch = String(player?.breakdownNotes?.ranged || "").match(/weapon \(\+(\d+)\)/i);
  return {
    melee: mMatch ? Number(mMatch[1]) : 0,
    magic: 0,
    ranged: rMatch ? Number(rMatch[1]) : 0,
  };
}

// Single source of truth for player power, breakdown, notes, and class — shared by BOTH parsePlayer() and overlayLiveScores()
// so offline players always have bit-for-bit identical PWR between players.json and /api/players.
function computePowerMetrics({
  skills,
  epicNodesUnlocked = 0,
  maxHp = 20,
  armorPoints = 0,
  armor = [],
  rawGearScore = 0,
  maxMana = 100,
  attackDamage = 1,
  critChance = 0.05,
  critDamage = 1.5,
  lifestealAttr = 0,
  arrowDamage = 1,
  drawSpeed = 1,
  armorPierce = 0,
  spellPowerBonus = 0,
  obscureMagicDmg = 0,
  artifacts = [],
  weaponScores = { melee: 0, magic: 0, ranged: 0 },
  spellbooks = {},
  hasLiveStats = false,
}) {
  const s = skills || {};
  const ws = {
    melee: Number(weaponScores?.melee || 0),
    magic: Number(weaponScores?.magic || 0),
    ranged: Number(weaponScores?.ranged || 0),
    meleeName: weaponScores?.meleeName || "",
    magicName: weaponScores?.magicName || "",
    rangedName: weaponScores?.rangedName || "",
  };
  const sb = {
    totalSpells: Number(spellbooks?.totalSpells || 0),
    damageSpells: Number(spellbooks?.damageSpells || 0),
    utilitySpells: Number(spellbooks?.utilitySpells || 0),
    damageSpellLevels: Number(spellbooks?.damageSpellLevels || 0),
    utilitySpellLevels: Number(spellbooks?.utilitySpellLevels || 0),
    otherDamageLevels: Number(spellbooks?.otherDamageLevels || 0),
    learnedDamageSpells: Number(spellbooks?.learnedDamageSpells || 0),
    damageMajority: Boolean(spellbooks?.damageMajority),
    damageSpellNames: Array.isArray(spellbooks?.damageSpellNames) ? spellbooks.damageSpellNames : [],
    utilitySpellNames: Array.isArray(spellbooks?.utilitySpellNames) ? spellbooks.utilitySpellNames : [],
  };

  const { combatEarned, utilityEarned, totalPassives } = computeSkillEarned(s);

  // Offensive spell ratio: 0 if a player's Spell Books only contain buffs/debuffs/utility, or if they have no offensive magic
  const magicOffenseRatio = sb.totalSpells > 0
    ? sb.damageSpells / sb.totalSpells
    : (sb.otherDamageLevels > 0 || sb.learnedDamageSpells > 0 || ws.magic > 0 ? 0.5 : 0);

  // Buff-based artifact scoring (routes Power Glove / Devil's Eyeball -> Melee, etc.; cosmetics = 0)
  const artScores = scoreArtifacts(artifacts, { hasLiveStats, magicOffenseRatio });

  const atkE = Math.max(0, Number(s.Attack || 1) - 1);
  const hasteE = Math.max(0, Number(s.Haste || 1) - 1);
  const lsE = Math.max(0, Number(s.Lifesteal || 1) - 1);
  const staE = Math.max(0, Number(s.Stamina || 1) - 1);
  const arcE = Math.max(0, Number(s.Archery || 1) - 1);
  const gunLv = Number(s.Tinkering ?? s.Gunsmith ?? 1);
  const gunE = Math.max(0, gunLv - 1);
  const agiE = Math.max(0, Number(s.Agility || 1) - 1);

  const passivesScore = Math.round(combatEarned * 2 + utilityEarned);
  const combatPassivesScore = Math.round(epicNodesUnlocked * 10);
  const vitalityScore = Math.round(maxHp * 4 + artScores.vitality);
  const armorScore = Math.round(rawGearScore + armorPoints * 2.5);
  const manaScore = Math.round(Math.max(0, maxMana - 100) * 0.45 + artScores.mana);

  // Survival / support Curios only; buff/debuff spells & casting-utility curios live in Magic Utility
  const bookUtilPts = Math.min(sb.utilitySpellLevels, 30) * 3;
  const artifactsScore = Math.round(artScores.utility);
  const magicUtilityScore = Math.round(bookUtilPts + artScores.magicUtil);

  // Attack perk is melee-only (+5% MULTIPLY_TOTAL per 5 levels; live bj_atk already includes it)
  const attackMeleeMult = hasLiveStats ? 1 : 1 + Math.floor(Number(s.Attack || 1) / 5) * 0.05;
  const meleeBase =
    atkE * 3 +
    lsE * 2 +
    staE * 1 +
    Math.max(0, attackDamage - 1) * 14 +
    Math.max(0, critChance - 0.05) * 400 +
    Math.max(0, critDamage - 1.5) * 120 +
    Math.max(0, lifestealAttr) * 200 +
    artScores.melee +
    ws.melee;
  const meleeScore = Math.round(meleeBase * attackMeleeMult);

  // Magic Damage: driven strictly by mob-damaging spells & offensive magic ratios (buffs/debuffs = 0 Magic Damage)
  const bookDmgPts = Math.min(sb.damageSpellLevels, 60) * 10;
  const otherDmgPts = Math.min(sb.otherDamageLevels, 30) * 4;
  const learnedDmgPts = sb.learnedDamageSpells * 10;
  const scaledSpellPowerPts = Math.round(spellPowerBonus * 250 * magicOffenseRatio);
  const scaledMagicWeaponPts = Math.round(ws.magic * magicOffenseRatio);
  const scaledObscureMagicPts = Math.round(Math.max(0, obscureMagicDmg) * 15 * magicOffenseRatio);
  const magicScore = Math.round(
    scaledSpellPowerPts +
    scaledObscureMagicPts +
    learnedDmgPts +
    bookDmgPts +
    otherDmgPts +
    artScores.magic +
    scaledMagicWeaponPts
  );

  // Tinkering (Building) grants bullet penetration (+3 armor_pierce per 5 levels) -> boosts Ranged Damage
  const rangedScore = Math.round(
    arcE * 5 +
    gunE * 4 +
    Math.max(0, armorPierce) * 4 +
    Math.max(0, arrowDamage - 1) * 200 +
    Math.max(0, drawSpeed - 1) * 100 +
    ws.ranged
  );

  // Mobility: combines Haste (attack speed) + Agility (movement speed) + attack/movement speed curios
  const mobilityScore = Math.round(hasteE * 3 + agiE * 3 + artScores.mobility);

  const breakdown = {
    passives: passivesScore,
    combatPassives: combatPassivesScore,
    vitality: vitalityScore,
    armor: armorScore,
    mana: manaScore,
    artifacts: artifactsScore,
    melee: meleeScore,
    magic: magicScore,
    magicUtility: magicUtilityScore,
    ranged: rangedScore,
    mobility: mobilityScore,
  };

  const power = Math.round(Object.values(breakdown).reduce((a, b) => a + b, 0));
  const roleInfo = determineRole({ maxHp, maxMana, totalPassives, skills: s, spellbooks: sb, magicScore, critChance, critDamage });

  // Detailed modifier & gear breakdown for the 6 combat stats (Max Health, Armor, Max Mana, Melee / Magic / Ranged Damage)
  const armorList = Array.isArray(armor) ? armor : [];
  const vigorLv = Number(s.Vigor || 1);
  const vigorHp = Math.max(0, vigorLv - 1);
  const crystalHearts = (artifacts || []).filter((c) => /crystal_heart/i.test(String(c.id || ""))).length;
  const heartHp = crystalHearts * 10;
  const otherHp = maxHp - 20 - vigorHp - heartHp;
  const hpParts = ["20 base"];
  if (vigorHp > 0) hpParts.push(`Vigor lv${vigorLv} (+${vigorHp})`);
  if (heartHp > 0) hpParts.push(`${crystalHearts > 1 ? `${crystalHearts}× ` : ""}Crystal Heart (+${heartHp})`);
  if (otherHp > 0) hpParts.push(`Gear & buffs (+${otherHp})`);

  const defLv = Number(s.Defense || 1);
  const defMult = Math.round((1 + Math.floor(defLv / 5) * 0.3) * 100) / 100;
  const reforges = armorList.filter((a) => a.reforge).map((a) => a.reforge);
  let armorDetail = "No armor equipped";
  if (armorPoints > 0) {
    const effBase = Math.round((armorPoints / defMult) * 10) / 10;
    const pieceTxt = armorList.length ? `${armorList.length} armor pieces (~${effBase} base)` : `~${effBase} base`;
    const reforgeTxt = reforges.length ? ` incl. ${reforges.length} reforged` : "";
    armorDetail = defMult > 1
      ? `${pieceTxt}${reforgeTxt} × Defense lv${defLv} (×${defMult})`
      : `${pieceTxt}${reforgeTxt}`;
  } else if (defMult > 1) {
    armorDetail = `No armor equipped (Defense lv${defLv} grants ×${defMult} with armor)`;
  }

  const magLv = Number(s.Magic || 1);
  const magicMana = Math.floor(magLv / 5) * 10;
  const manaCurioParts = [];
  let curioManaTotal = 0;
  for (const c of artifacts || []) {
    const m = estimateCurioMana(c.id);
    if (m > 0) {
      curioManaTotal += m;
      manaCurioParts.push(`${c.name} (+${m})`);
    }
  }
  const otherMana = maxMana - 100 - magicMana - curioManaTotal;
  const manaParts = ["100 base"];
  if (magicMana > 0) manaParts.push(`Magic lv${magLv} (+${magicMana})`);
  if (manaCurioParts.length) manaParts.push(...manaCurioParts);
  if (otherMana > 0) manaParts.push(`Armor & enchants (+${otherMana})`);

  const atkLv = Number(s.Attack || 1);
  const atkPerkPct = Math.floor(atkLv / 5) * 5;
  const meleeCurioList = (artifacts || [])
    .filter((c) => /power_glove|berserker_soul_amulet|rage_mind|devils_eyeball|rusty_guillotine|ring_of_grudged|fossil_shark_tooth|blade_shoes|belt_of_beginner/i.test(String(c.id || "")))
    .map((c) => c.name);
  const meleeParts = [];
  if (attackDamage > 1) meleeParts.push(`${attackDamage} Atk Dmg`);
  if (atkLv > 1) meleeParts.push(`Attack lv${atkLv}${atkPerkPct ? ` (+${atkPerkPct}% melee)` : ""}`);
  if (Number(s.Lifesteal || 1) > 1) meleeParts.push(`Lifesteal lv${s.Lifesteal}`);
  if (critChance > 0.05 || critDamage > 1.5) meleeParts.push(`${Math.round(critChance * 100)}% Crit (${Math.round(critDamage * 100)}% dmg)`);
  if (lifestealAttr > 0) meleeParts.push(`${Math.round(lifestealAttr * 100)}% Lifesteal`);
  if (meleeCurioList.length) meleeParts.push(meleeCurioList.join(", "));
  if (ws.meleeName) meleeParts.push(`Best weapon: ${ws.meleeName}`);
  else if (ws.melee > 0) meleeParts.push(`Melee weapon (+${ws.melee})`);

  const spellPowerPct = Math.round(spellPowerBonus * 100);
  const magicParts = [];
  if (sb.damageSpells > 0) {
    magicParts.push(`${sb.damageSpells}/${sb.totalSpells} damage ${sb.damageSpells === 1 ? "spell" : "spells"} (${sb.damageSpellLevels} lv)`);
  } else if (sb.totalSpells > 0) {
    magicParts.push(`Utility Spell Book only (0/${sb.totalSpells} damage)`);
  }
  if (spellPowerPct > 0 && scaledSpellPowerPts > 0) magicParts.push(`+${spellPowerPct}% Spell Power`);
  if (scaledObscureMagicPts > 0) magicParts.push(`${obscureMagicDmg} Magic Dmg`);
  if (sb.learnedDamageSpells > 0) magicParts.push(`${sb.learnedDamageSpells} learned damage ${sb.learnedDamageSpells === 1 ? "spell" : "spells"}`);
  if (otherDmgPts > 0) magicParts.push(`Scroll damage (${sb.otherDamageLevels} lv)`);
  if (artScores.magicLabels.length) magicParts.push(artScores.magicLabels.join(", "));
  if (ws.magicName && scaledMagicWeaponPts > 0) magicParts.push(ws.magicName);
  else if (scaledMagicWeaponPts > 0) magicParts.push(`Magic weapon (+${scaledMagicWeaponPts})`);

  const arrowBonusPct = Math.round((arrowDamage - 1) * 100);
  const rangedParts = [];
  if (Number(s.Archery || 1) > 1) rangedParts.push(`Archery lv${s.Archery}`);
  if (gunLv > 1) rangedParts.push(`Tinkering lv${gunLv}`);
  if (armorPierce > 0) rangedParts.push(`${Math.round(armorPierce)} Pierce`);
  if (arrowBonusPct > 0) rangedParts.push(`+${arrowBonusPct}% Arrow Dmg`);
  if (drawSpeed > 1) rangedParts.push(`+${Math.round((drawSpeed - 1) * 100)}% Draw Speed`);
  if (ws.rangedName) rangedParts.push(ws.rangedName);
  else if (ws.ranged > 0) rangedParts.push(`Ranged weapon (+${ws.ranged})`);

  const mobilityParts = [];
  if (Number(s.Haste || 1) > 1) mobilityParts.push(`Haste lv${s.Haste}`);
  if (Number(s.Agility || 1) > 1) mobilityParts.push(`Agility lv${s.Agility}`);
  if (artScores.mobilityLabels.length) mobilityParts.push(artScores.mobilityLabels.join(", "));

  const statBreakdown = [
    { key: "hp", label: "Max Health", num: maxHp, value: String(maxHp), detail: hpParts.join(" + ") },
    { key: "armor", label: "Armor", num: armorPoints, value: String(armorPoints), detail: armorDetail },
    { key: "mana", label: "Max Mana", num: maxMana, value: String(maxMana), detail: manaParts.join(" + ") },
    { key: "melee", label: "Melee Damage", num: meleeScore, value: String(meleeScore), detail: meleeParts.join(" · ") || "None" },
    { key: "magic", label: "Magic Damage", num: magicScore, value: String(magicScore), detail: magicParts.join(" · ") || "None" },
    { key: "ranged", label: "Ranged Damage", num: rangedScore, value: String(rangedScore), detail: rangedParts.join(" · ") || "None" },
    { key: "mobility", label: "Mobility", num: mobilityScore, value: String(mobilityScore), detail: mobilityParts.join(" · ") || "None" },
  ];

  // Transparent, concise per-piece armor math (explains exact rawGearScore: tier + enchants + reforges)
  let armorBaseSum = 0;
  let armorEnchPts = 0;
  let armorReforgePts = 0;
  const armorPieceNotes = [];
  for (const a of armorList) {
    const parts = getArmorPieceParts(a.id, a.enchants, a.reforge);
    armorBaseSum += parts.base;
    armorEnchPts += parts.enchPts;
    if (parts.reforgePts > 0) armorReforgePts += parts.reforgePts;
    const nums = [parts.base];
    if (parts.enchPts > 0) nums.push(parts.enchPts);
    if (parts.reforgePts > 0) nums.push(parts.reforgePts);
    armorPieceNotes.push(nums.length > 1 ? `${a.slot} ${parts.total} (${nums.join("+")})` : `${a.slot} ${parts.total}`);
  }
  const armorPtsBonus = Math.round(armorPoints * 2.5);
  let armorNote = "None";
  if (armorList.length || armorPoints > 0) {
    const gearParts = [];
    if (armorBaseSum > 0) gearParts.push(`${armorBaseSum} tier`);
    if (armorEnchPts > 0) gearParts.push(`${armorEnchPts} enchants`);
    if (armorReforgePts > 0) gearParts.push(`${armorReforgePts} reforges`);
    const gearSummary = gearParts.length ? `${gearParts.join(" + ")} = ${rawGearScore} gear` : `${rawGearScore} gear`;
    armorNote = armorPtsBonus > 0 ? `${gearSummary} + ${armorPtsBonus} Armor (${armorPoints}×2.5)` : gearSummary;
  }

  const atkDmgPts = Math.round(Math.max(0, attackDamage - 1) * 14);
  const critChancePts = Math.round(Math.max(0, critChance - 0.05) * 400);
  const critDmgPts = Math.round(Math.max(0, critDamage - 1.5) * 120);
  const lsAttrPts = Math.round(Math.max(0, lifestealAttr) * 200);
  const meleeNoteParts = [
    atkE ? `Attack lv${s.Attack} (+${atkE * 3})` : "",
    lsE ? `Lifesteal lv${s.Lifesteal} (+${lsE * 2})` : "",
    staE ? `Stamina lv${s.Stamina} (+${staE})` : "",
    atkDmgPts ? `${attackDamage} Atk (+${atkDmgPts})` : "",
    critChancePts ? `${Math.round(critChance * 100)}% Crit (+${critChancePts})` : "",
    critDmgPts ? `${Math.round(critDamage * 100)}% Crit Dmg (+${critDmgPts})` : "",
    lsAttrPts ? `${Math.round(lifestealAttr * 100)}% Lifesteal (+${lsAttrPts})` : "",
    artScores.meleeEntries.length ? formatScoredEntries(artScores.meleeEntries) : "",
    ws.melee ? `${ws.meleeName || "Best weapon"} (+${ws.melee})` : "",
  ].filter(Boolean);
  let meleeNote = meleeNoteParts.join(" + ") || "None";
  if (!hasLiveStats && attackMeleeMult > 1 && meleeNoteParts.length) {
    meleeNote = `(${meleeNote}) ×${attackMeleeMult.toFixed(2)} Attack perk`;
  }

  const arrowPts = Math.round(Math.max(0, arrowDamage - 1) * 200);
  const drawPts = Math.round(Math.max(0, drawSpeed - 1) * 100);
  const piercePts = Math.round(Math.max(0, armorPierce) * 4);
  const magUtilBookLabel = sb.utilitySpells > 0
    ? `${sb.utilitySpells} utility spells (+${bookUtilPts})`
    : `Scroll utility (+${bookUtilPts})`;

  const breakdownNotes = {
    passives: `${combatEarned} combat (+${combatEarned * 2}) + ${utilityEarned} utility (+${utilityEarned})`,
    combatPassives: epicNodesUnlocked ? `${epicNodesUnlocked} nodes ×10 (+${combatPassivesScore})` : "None",
    vitality: `${maxHp} HP ×4 (+${maxHp * 4})${artScores.vitality ? ` + Crystal Heart (+${artScores.vitality})` : ""}`,
    armor: armorNote,
    armorPieces: armorPieceNotes,
    mana: maxMana > 100 || artScores.mana
      ? `(${maxMana.toLocaleString("en-US")} − 100) ×0.45 (+${Math.round(Math.max(0, maxMana - 100) * 0.45)})${artScores.mana ? ` + Mana Ring (+${artScores.mana})` : ""}`
      : "Base 100 mana (+0)",
    artifacts: formatScoredEntries(artScores.utilEntries) || "None",
    melee: meleeNote,
    magic: [
      bookDmgPts ? `${sb.damageSpells}/${sb.totalSpells} damage spells (+${bookDmgPts})` : "",
      scaledSpellPowerPts ? `Spell Power +${Math.round(spellPowerBonus * 100)}% (+${scaledSpellPowerPts})` : "",
      scaledObscureMagicPts ? `${obscureMagicDmg} Magic Dmg (+${scaledObscureMagicPts})` : "",
      learnedDmgPts ? `${sb.learnedDamageSpells} learned spells (+${learnedDmgPts})` : "",
      otherDmgPts ? `Scroll damage (+${otherDmgPts})` : "",
      artScores.magicEntries.length ? formatScoredEntries(artScores.magicEntries) : "",
      scaledMagicWeaponPts ? `${ws.magicName || "Magic weapon"} (+${scaledMagicWeaponPts})` : "",
    ].filter(Boolean).join(" + ") || "None",
    magicUtility: [
      bookUtilPts ? magUtilBookLabel : "",
      artScores.magicUtilEntries.length ? formatScoredEntries(artScores.magicUtilEntries) : "",
    ].filter(Boolean).join(" + ") || "None",
    ranged: [
      arcE ? `Archery lv${s.Archery} (+${arcE * 5})` : "",
      gunE ? `Tinkering lv${gunLv} (+${gunE * 4})` : "",
      piercePts ? `${Math.round(armorPierce)} Pierce (+${piercePts})` : "",
      arrowPts ? `Arrow Dmg +${Math.round((arrowDamage - 1) * 100)}% (+${arrowPts})` : "",
      drawPts ? `Draw Speed +${Math.round((drawSpeed - 1) * 100)}% (+${drawPts})` : "",
      ws.ranged ? `${ws.rangedName || "Ranged weapon"} (+${ws.ranged})` : "",
    ].filter(Boolean).join(" + ") || "None",
    mobility: [
      hasteE ? `Haste lv${s.Haste} (+${hasteE * 3})` : "",
      agiE ? `Agility lv${s.Agility} (+${agiE * 3})` : "",
      artScores.mobilityEntries.length ? formatScoredEntries(artScores.mobilityEntries) : "",
    ].filter(Boolean).join(" + ") || "None",
  };

  return {
    totalPassives,
    power,
    role: roleInfo.role,
    roleKey: roleInfo.key,
    roleRank: roleInfo.rank,
    classReason: roleInfo.reason,
    statBreakdown,
    breakdown,
    breakdownNotes,
  };
}

function parsePlayer(uuid, datBuf, { usercacheName = "", scoreboardMap = null } = {}) {
  const root = parseNbt(datBuf);
  const caps = root.ForgeCaps || {};
  const fdata = root.ForgeData || {};
  const attrs = root.Attributes || [];

  // Name
  const fakeName = stripMc(fdata.fakename);
  const deathCap = caps["legendary_additions:death_position"] || {};
  const deathName = inferNameFromDeaths(deathCap.deathRecords);
  const name = fakeName || usercacheName || deathName || uuid.slice(0, 8);
  const mcName = usercacheName || deathName || fakeName || name;

  // Displayed title ONLY if set in-game
  const titleData = fdata.mmorpgtitles || {};
  const displayedTitle = stripMc(titleData.DisplayedTitle);

  // Reskillable Passives (-14 since all 14 skills start at level 1)
  const resk = caps["reskillable:cap_skills"] || {};
  const baseArr = Array.isArray(resk.skillLevels) ? resk.skillLevels : [];
  const customObj = resk.customSkillLevels || {};

  const skills = {};
  BASE_SKILL_NAMES.forEach((label, idx) => {
    skills[label] = Number(baseArr[idx] || 1);
  });
  for (const [k, v] of Object.entries(customObj)) {
    const label = CUSTOM_SKILL_RENAMES[String(k).toLowerCase()] || prettyId(k);
    skills[label] = Number(v || 1);
  }

  // Epic Fight Skill Tree nodes (Combat Passives) & Equipped Loadout
  const treesObj = caps["epicskills:skill_tree_progression"] || {};
  let epicNodesUnlocked = 0;
  const walkNode = (n) => {
    if (!n) return;
    if (n.state === "unlocked") epicNodesUnlocked++;
    (n.children || []).forEach(walkNode);
  };
  for (const tree of Object.values(treesObj)) {
    (tree.nodes || []).forEach(walkNode);
  }

  const efCap = caps["epicfight:skill_cap"] || {};
  const equippedSkills = {
    guard: efCap.guard ? prettyId(efCap.guard) : "",
    dodge: efCap.dodge ? prettyId(efCap.dodge) : "",
    mover: efCap.mover ? prettyId(efCap.mover) : "",
    identity: efCap.identity ? prettyId(efCap.identity) : "",
    passives: [efCap.passive1, efCap.passive2, efCap.passive3]
      .filter(Boolean)
      .map(prettyId),
  };

  // Equipped Armor & Curios
  const armorSlots = (root.Inventory || [])
    .filter((i) => i.Slot >= 100 && i.Slot <= 103)
    .sort((a, b) => b.Slot - a.Slot)
    .map(scoreArmorItem);

  const rawCurioItems = [];
  const curiosRaw = (caps["curios:inventory"]?.Curios || []).flatMap((c) =>
    (c.StacksHandler?.Stacks?.Items || []).map((item) => {
      rawCurioItems.push(item);
      return {
        slot: prettyId(c.Identifier),
        id: item.id,
        name: prettyId(item.id),
      };
    })
  );
  const learnedSpellsRaw = root["irons_spellbooks:magic_data"]?.learnedSpells || [];
  const spellbooks = analyzeSpellbooks(root.Inventory || [], rawCurioItems, learnedSpellsRaw);

  // Live exact in-game attribute snapshot from world/data/scoreboard.dat (via basils_stats datapack)
  const live = lookupLiveScores(scoreboardMap, [usercacheName, deathName, fakeName, name]);
  const hasLiveStats = Boolean(live);

  // Health
  const attrMaxHp = calcAttributeValue(attrs, "minecraft:generic.max_health", 20);
  const womTag = (root.Tags || []).find((t) => String(t).startsWith("wom_health_fix:"));
  const womHp = womTag ? Number(String(womTag).split(":")[1]) || 0 : 0;
  const vigorHp = Math.max(0, Number(skills.Vigor || 1) - 1); // +1.0 max_health per Vigor level
  const estMaxHp = Math.round(Math.max(attrMaxHp + vigorHp, womHp, Number(root.Health || 0), 20));
  const maxHp = live && live.bj_hp > 0 ? Math.round(live.bj_hp / 10) : estMaxHp;

  // Armor Points (live exact from scoreboard.dat when available; ignore 0-armor samples right after login)
  const attrArmor = calcAttributeValue(attrs, "minecraft:generic.armor", 0);
  const baseArmor = Math.max(attrArmor, armorSlots.reduce((s, a) => s + a.defense, 0));
  const defenseMult = 1 + Math.floor(Number(skills.Defense || 1) / 5) * 0.3;
  const estArmorPoints = Math.round(baseArmor * defenseMult);
  const liveArmorValid = Boolean(live && live.bj_armor !== undefined && !(live.bj_armor === 0 && armorSlots.length > 0));
  const armorPoints = liveArmorValid ? Math.round(live.bj_armor / 10) : estArmorPoints;

  // Max Mana (live exact from scoreboard.dat when available; fallback estimates from Magic + gear)
  const attrMana = calcAttributeValue(attrs, "irons_spellbooks:max_mana", 100);
  const magicMana = Math.floor(Number(skills.Magic || 1) / 5) * 10;
  const gearMana = armorSlots.reduce((s, a) => s + a.manaBonus, 0);
  const curioMana = curiosRaw.reduce((s, c) => s + estimateCurioMana(c.id), 0);
  const estMaxMana = Math.round(attrMana + magicMana + gearMana + curioMana);
  const maxMana = live && live.bj_mana > 0 ? Math.round(live.bj_mana) : estMaxMana;

  // Other Combat Attributes (prefer live scoreboard values when available)
  const estAttackDamage = Math.round(calcAttributeValue(attrs, "minecraft:generic.attack_damage", 1) * 10) / 10;
  const attackDamage = live && live.bj_atk !== undefined ? Math.round(live.bj_atk) / 10 : estAttackDamage;
  const critChance = live && live.bj_crit !== undefined ? live.bj_crit / 100 : calcAttributeValue(attrs, "attributeslib:crit_chance", 0.05);
  const critDamage = live && live.bj_critdmg !== undefined ? live.bj_critdmg / 100 : calcAttributeValue(attrs, "attributeslib:crit_damage", 1.5);
  const lifestealAttr = live && live.bj_lifesteal !== undefined ? live.bj_lifesteal / 100 : calcAttributeValue(attrs, "attributeslib:life_steal", 0);
  const arrowDamage = live && live.bj_arrow !== undefined ? live.bj_arrow / 100 : calcAttributeValue(attrs, "attributeslib:arrow_damage", 1);
  const drawSpeed = live && live.bj_draw !== undefined ? live.bj_draw / 100 : calcAttributeValue(attrs, "attributeslib:draw_speed", 1);
  const armorPierce = live && live.bj_pierce !== undefined ? live.bj_pierce / 10 : Math.floor(Number(skills.Tinkering ?? skills.Gunsmith ?? 1) / 5) * 3;
  const stamina = live && live.bj_stamina !== undefined
    ? Math.round(live.bj_stamina / 10)
    : Math.round(calcAttributeValue(attrs, "epicfight:staminar", 15) + Math.max(0, Number(skills.Stamina || 1) - 1) * 0.5);

  let spellPowerBonus = 0;
  if (live && live.bj_spell !== undefined) {
    spellPowerBonus = Math.max(0, live.bj_spell / 100 - 1);
  } else {
    for (const a of attrs) {
      if (/spell_power/i.test(a.Name)) {
        const val = calcAttributeValue(attrs, a.Name, 1);
        if (val > 1) spellPowerBonus += val - 1;
      }
    }
  }
  const obscureMagicDmg = live && live.bj_magic_dmg !== undefined ? live.bj_magic_dmg / 10 : calcAttributeValue(attrs, "obscure_api:magic_damage", 0);

  // Weapons bonus from inventory (single strongest weapon per type — saved so live overlay matches identically)
  const weapons = scoreWeapons(root.Inventory || []);
  const weaponScores = {
    melee: weapons.bestMelee,
    magic: weapons.bestMagic,
    ranged: weapons.bestRanged,
    meleeName: weapons.meleeName,
    magicName: weapons.magicName,
    rangedName: weapons.rangedName,
  };

  const combatAttrs = {
    critChance: Math.round(critChance * 1000) / 1000,
    critDamage: Math.round(critDamage * 1000) / 1000,
    lifestealAttr: Math.round(lifestealAttr * 1000) / 1000,
    arrowDamage: Math.round(arrowDamage * 1000) / 1000,
    drawSpeed: Math.round(drawSpeed * 1000) / 1000,
    armorPierce: Math.round(armorPierce * 10) / 10,
    spellPowerBonus: Math.round(spellPowerBonus * 1000) / 1000,
    obscureMagicDmg: Math.round(obscureMagicDmg * 10) / 10,
  };

  const armorClean = armorSlots.map(({ defense, manaBonus, ...rest }) => rest);
  const rawGearScore = armorSlots.reduce((s, a) => s + a.score, 0);
  const metrics = computePowerMetrics({
    skills,
    epicNodesUnlocked,
    maxHp,
    armorPoints,
    armor: armorClean,
    rawGearScore,
    maxMana,
    attackDamage,
    ...combatAttrs,
    artifacts: curiosRaw,
    weaponScores,
    spellbooks,
    hasLiveStats,
  });

  return {
    uuid,
    name,
    mcName,
    avatar: `https://mc-heads.net/avatar/${encodeURIComponent(uuid)}/128`,
    body: `https://mc-heads.net/body/${encodeURIComponent(uuid)}/right`,
    displayedTitle,
    power: metrics.power,
    role: metrics.role,
    roleKey: metrics.roleKey,
    roleRank: metrics.roleRank,
    classReason: metrics.classReason,
    statBreakdown: metrics.statBreakdown,
    weaponScores,
    combatAttrs,
    spellbooks,
    breakdown: metrics.breakdown,
    breakdownNotes: metrics.breakdownNotes,
    maxHp,
    armorPoints,
    maxMana,
    attackDamage,
    stamina,
    hasLiveStats,
    totalPassives: metrics.totalPassives,
    epicNodesUnlocked,
    skills,
    equippedSkills,
    armor: armorClean,
    artifacts: curiosRaw,
  };
}

function overlayLiveScores(player, { usercacheName = "", scoreboardMap = null } = {}) {
  if (player?.isStatic) return player;
  const live = lookupLiveScores(scoreboardMap, [usercacheName, player.mcName, player.name]);
  if (!live) return player;

  const s = player.skills || {};
  const ca = player.combatAttrs || {};
  const maxHp = live.bj_hp > 0 ? Math.round(live.bj_hp / 10) : player.maxHp;
  const liveArmorValid = live.bj_armor !== undefined && !(live.bj_armor === 0 && (player.armor || []).length > 0);
  const armorPoints = liveArmorValid ? Math.round(live.bj_armor / 10) : player.armorPoints;
  const maxMana = live.bj_mana > 0 ? Math.round(live.bj_mana) : player.maxMana;
  const attackDamage = live.bj_atk !== undefined ? Math.round(live.bj_atk) / 10 : player.attackDamage;
  const stamina = live.bj_stamina !== undefined ? Math.round(live.bj_stamina / 10) : player.stamina;

  const combatAttrs = {
    critChance: Math.round((live.bj_crit !== undefined ? live.bj_crit / 100 : (ca.critChance ?? 0.05)) * 1000) / 1000,
    critDamage: Math.round((live.bj_critdmg !== undefined ? live.bj_critdmg / 100 : (ca.critDamage ?? 1.5)) * 1000) / 1000,
    lifestealAttr: Math.round((live.bj_lifesteal !== undefined ? live.bj_lifesteal / 100 : (ca.lifestealAttr ?? 0)) * 1000) / 1000,
    arrowDamage: Math.round((live.bj_arrow !== undefined ? live.bj_arrow / 100 : (ca.arrowDamage ?? 1)) * 1000) / 1000,
    drawSpeed: Math.round((live.bj_draw !== undefined ? live.bj_draw / 100 : (ca.drawSpeed ?? 1)) * 1000) / 1000,
    armorPierce: Math.round((live.bj_pierce !== undefined ? live.bj_pierce / 10 : (ca.armorPierce ?? Math.floor(Number(s.Tinkering ?? s.Gunsmith ?? 1) / 5) * 3)) * 10) / 10,
    spellPowerBonus: Math.round((live.bj_spell !== undefined ? Math.max(0, live.bj_spell / 100 - 1) : (ca.spellPowerBonus ?? 0)) * 1000) / 1000,
    obscureMagicDmg: Math.round((live.bj_magic_dmg !== undefined ? live.bj_magic_dmg / 10 : (ca.obscureMagicDmg ?? 0)) * 10) / 10,
  };

  const weaponScores = inferLegacyWeaponScores(player);
  const rawGearScore = (player.armor || []).reduce((acc, a) => acc + Number(a.score || 0), 0);
  const metrics = computePowerMetrics({
    skills: s,
    epicNodesUnlocked: player.epicNodesUnlocked || 0,
    maxHp,
    armorPoints,
    armor: player.armor || [],
    rawGearScore,
    maxMana,
    attackDamage,
    ...combatAttrs,
    artifacts: player.artifacts || [],
    weaponScores,
    spellbooks: player.spellbooks || {},
    hasLiveStats: true,
  });

  return {
    ...player,
    mcName: usercacheName || player.mcName,
    hasLiveStats: true,
    maxHp,
    armorPoints,
    maxMana,
    attackDamage,
    stamina,
    weaponScores,
    combatAttrs,
    totalPassives: metrics.totalPassives,
    power: metrics.power,
    role: metrics.role,
    roleKey: metrics.roleKey,
    roleRank: metrics.roleRank,
    classReason: metrics.classReason,
    statBreakdown: metrics.statBreakdown,
    breakdown: metrics.breakdown,
    breakdownNotes: metrics.breakdownNotes,
  };
}

function matchesPlayerList(list, info = {}) {
  if (!Array.isArray(list) || !list.length) return false;
  const set = new Set(list.map((v) => String(v || "").trim().toLowerCase()).filter(Boolean));
  if (!set.size) return false;
  const candidates = [info.uuid, info.name, info.mcName, info.usercacheName];
  return candidates.some((c) => c && set.has(String(c).trim().toLowerCase()));
}

function sortAndRankPlayers(players) {
  const sorted = [...players].sort((a, b) => b.power - a.power || a.name.localeCompare(b.name));
  return sorted.map((p, i) => ({ ...p, position: i + 1 }));
}

module.exports = {
  parseNbt,
  parseScoreboardDat,
  parsePlayer,
  overlayLiveScores,
  computePowerMetrics,
  isDamageSpell,
  scoreArtifacts,
  determineRole,
  estimateArmorMana,
  estimateCurioMana,
  matchesPlayerList,
  sortAndRankPlayers,
};
