const zlib = require("zlib");

// ---- Minimal zero-dependency Minecraft NBT parser --------------------------
function parseNbt(rawBuf) {
  let buf = Buffer.isBuffer(rawBuf) ? rawBuf : Buffer.from(rawBuf);
  if (buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b) {
    buf = zlib.gunzipSync(buf);
  }
  let off = 0;
  const readByte = () => buf.readInt8(off++);
  const readUByte = () => buf.readUInt8(off++);
  const readShort = () => { const v = buf.readInt16BE(off); off += 2; return v; };
  const readUShort = () => { const v = buf.readUInt16BE(off); off += 2; return v; };
  const readInt = () => { const v = buf.readInt32BE(off); off += 4; return v; };
  const readLong = () => { const v = buf.readBigInt64BE(off); off += 8; return v.toString(); };
  const readFloat = () => { const v = buf.readFloatBE(off); off += 4; return v; };
  const readDouble = () => { const v = buf.readDoubleBE(off); off += 8; return v; };
  const readString = () => {
    const len = readUShort();
    const s = buf.toString("utf8", off, off + len);
    off += len;
    return s;
  };

  function readTag(type) {
    switch (type) {
      case 1: return readByte();
      case 2: return readShort();
      case 3: return readInt();
      case 4: return readLong();
      case 5: return readFloat();
      case 6: return readDouble();
      case 7: { const n = readInt(); off += n; return null; }
      case 8: return readString();
      case 9: {
        const elemType = readUByte();
        const len = readInt();
        const out = [];
        for (let i = 0; i < len; i++) out.push(readTag(elemType));
        return out;
      }
      case 10: {
        const obj = {};
        while (true) {
          const t = readUByte();
          if (t === 0) break;
          const name = readString();
          obj[name] = readTag(t);
        }
        return obj;
      }
      case 11: {
        const n = readInt();
        const out = [];
        for (let i = 0; i < n; i++) out.push(readInt());
        return out;
      }
      case 12: { const n = readInt(); off += n * 8; return null; }
      default: throw new Error(`Unknown NBT tag type ${type} at offset ${off}`);
    }
  }

  const rootType = readUByte();
  readString();
  return readTag(rootType);
}

// ---- Formatting & lookup helpers -------------------------------------------
const stripMc = (s) => String(s || "").replace(/[§&][0-9a-fk-or]/gi, "").trim();

const prettyId = (id) => {
  const raw = String(id || "").includes(":") ? String(id).split(":")[1] : String(id || "");
  return raw
    .replace(/^efn_/, "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const BASE_SKILL_NAMES = [
  "Mining",
  "Gathering",
  "Attack",
  "Defense",
  "Building",
  "Farming",
  "Agility",
  "Magic",
];

const COMBAT_BASE_INDEXES = new Set([2, 3, 6, 7]); // Attack, Defense, Agility, Magic

const DISTANCE_KEYS = [
  "minecraft:walk_one_cm",
  "minecraft:sprint_one_cm",
  "minecraft:fly_one_cm",
  "minecraft:aviate_one_cm",
  "minecraft:swim_one_cm",
  "minecraft:boat_one_cm",
  "minecraft:horse_one_cm",
  "minecraft:climb_one_cm",
  "minecraft:crouch_one_cm",
  "minecraft:walk_on_water_one_cm",
  "minecraft:walk_under_water_one_cm",
  "minecraft:minecart_one_cm",
  "minecraft:strider_one_cm",
  "minecraft:pig_one_cm",
];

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
  // Full-set defense equivalent by tier
  let setDef = 20;
  if (low.includes("leather")) setDef = 7;
  else if (low.includes("gold")) setDef = 11;
  else if (low.includes("chainmail")) setDef = 12;
  else if (low.includes("iron")) setDef = 15;
  else if (low.includes("diamond")) setDef = 20;
  else if (low.includes("netherite")) setDef = 20;
  else if (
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
    setDef = 24;
  }
  const share = slot === 102 ? 0.4 : slot === 101 ? 0.3 : 0.15;
  return setDef * share;
}

function scoreArmorItem(item) {
  const id = String(item.id || "").toLowerCase();
  let base = 55;
  if (id.includes("leather") || id.includes("chainmail")) base = 20;
  else if (id.includes("iron") || id.includes("gold")) base = 35;
  else if (id.includes("diamond")) base = 55;
  else if (
    id.includes("netherite") ||
    id.includes("cursium") ||
    id.includes("ignitium") ||
    id.includes("ruinfighter") ||
    id.includes("holy_armor") ||
    id.includes("chess_board") ||
    id.includes("hero_") ||
    id.includes("dark_cover") ||
    id.includes("guard_captain") ||
    id.includes("annihilator")
  ) {
    base = 75;
  }

  const enchants = (item.tag?.Enchantments || []).map((e) => ({
    name: prettyId(e.id),
    lvl: Number(e.lvl || 1),
  }));
  const enchantSum = enchants.reduce((s, e) => s + e.lvl, 0);

  const reforgeRaw = String(item.tag?.Reforge || "");
  const reforge = reforgeRaw ? prettyId(reforgeRaw.split(".").pop()) : "";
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

  return {
    slot: item.Slot === 103 ? "Helmet" : item.Slot === 102 ? "Chestplate" : item.Slot === 101 ? "Leggings" : "Boots",
    id: item.id,
    name: prettyId(item.id),
    reforge,
    enchants,
    defense: estimatePieceDefense(item.id, item.Slot) + reforgeArmor,
    score: base + Math.min(enchantSum, 20) * 4 + reforgePts,
  };
}

function scoreWeapons(inventory) {
  let bestMelee = 0;
  let bestRanged = 0;
  let bestMagic = 0;
  for (const item of inventory || []) {
    if (item.Slot >= 100 && item.Slot <= 103) continue;
    const id = String(item.id || "").toLowerCase();
    const enchs = item.tag?.Enchantments || [];
    const enchLvls = enchs.reduce((s, e) => s + Number(e.lvl || 1), 0);
    const reforgeBonus = /masterful|legendary|mythic|sharp|keen|vicious/i.test(String(item.tag?.Reforge || "")) ? 25 : 0;

    if (/sword|katana|blade|claymore|scythe|spear|halberd|greatsword|dagger|axe|hammer|claws|gauntlet|anchor|tachi|uchigatana|yamato/i.test(id)) {
      const tier = /netherite|cursium|ignitium|soul|void|ender|efn:|wom:|cataclysm:|legendary_monsters:|monsterexpansion:/i.test(id) ? 75 : /diamond/i.test(id) ? 55 : 30;
      bestMelee = Math.max(bestMelee, tier + Math.min(enchLvls, 20) * 5 + reforgeBonus);
    }
    if (/bow|crossbow|tacz:|gun|rifle|pistol|shotgun|sniper|cannon|slingshot/i.test(id)) {
      const tier = /tacz:|cataclysm:|too_many_bows|legendary/i.test(id) ? 80 : 50;
      bestRanged = Math.max(bestRanged, tier + Math.min(enchLvls, 16) * 6 + reforgeBonus);
    }
    if (/staff|wand|spell_book|spellbook|grimoire|tome|necronomicon|rod/i.test(id)) {
      const tier = /irons_spellbooks:|legendary_spellbooks:|frieren|necronomicon|blood_staff/i.test(id) ? 80 : 50;
      bestMagic = Math.max(bestMagic, tier + Math.min(enchLvls, 12) * 5 + reforgeBonus);
    }
  }
  return { bestMelee, bestRanged, bestMagic };
}

function parseStatsJson(statsObj) {
  if (!statsObj || !statsObj.stats) return null;
  const custom = statsObj.stats["minecraft:custom"] || {};
  const cmToKm = (cm) => Math.round((Number(cm || 0) / 100000) * 10) / 10;

  const playTimeTicks = Number(
    custom["minecraft:play_time"] ??
    custom["minecraft:play_one_minute"] ??
    custom["minecraft:total_world_time"] ??
    0
  );
  const timeSinceDeathTicks = Number(custom["minecraft:time_since_death"] || 0);
  const timeSinceRestTicks = Number(custom["minecraft:time_since_rest"] || 0);

  let totalDistCm = 0;
  for (const k of DISTANCE_KEYS) totalDistCm += Number(custom[k] || 0);

  return {
    playTimeSeconds: Math.round(playTimeTicks / 20),
    timeSinceDeathSeconds: Math.round(timeSinceDeathTicks / 20),
    timeSinceRestSeconds: Math.round(timeSinceRestTicks / 20),
    distanceTotalKm: cmToKm(totalDistCm),
    distanceWalkedKm: cmToKm(custom["minecraft:walk_one_cm"]),
    distanceSprintedKm: cmToKm(custom["minecraft:sprint_one_cm"]),
    distanceFlownKm: cmToKm(Number(custom["minecraft:fly_one_cm"] || 0) + Number(custom["minecraft:aviate_one_cm"] || 0)),
    distanceSwamKm: cmToKm(custom["minecraft:swim_one_cm"]),
    jumps: Number(custom["minecraft:jump"] || 0),
    mobKills: Number(custom["minecraft:mob_kills"] || 0),
    playerKills: Number(custom["minecraft:player_kills"] || 0),
    deaths: Number(custom["minecraft:deaths"] || 0),
    damageDealt: Math.round(Number(custom["minecraft:damage_dealt"] || 0) / 10),
    damageTaken: Math.round(Number(custom["minecraft:damage_taken"] || 0) / 10),
    damageBlocked: Math.round(Number(custom["minecraft:damage_blocked_by_shield"] || 0) / 10),
    animalsBred: Number(custom["minecraft:animals_bred"] || 0),
    tradedWithVillager: Number(custom["minecraft:traded_with_villager"] || 0),
  };
}

function determineRole({ maxHp, totalPassives, skills }) {
  const s = skills || {};
  const atk = Number(s.Attack || 1);
  const def = Number(s.Defense || 1);
  const agi = Number(s.Agility || 1);
  const mag = Number(s.Magic || 1);
  const vig = Number(s.Vigor || 1);
  const ls = Number(s.Lifesteal || 1);
  const dex = Number(s.Dexterity || 1);
  const arc = Number(s.Archery || 1);

  if (totalPassives < 30) return { role: "Novice", key: "novice" };
  if (maxHp >= 100 || (vig >= 45 && def >= 45)) return { role: "Tank", key: "tank" };
  if (arc >= 40) return { role: "Ranger", key: "ranger" };
  if (mag >= 45 && atk >= 45) return { role: "Spellsword", key: "spellsword" };
  if (mag >= 45) return { role: "Mage", key: "mage" };
  if (ls >= 40 && atk >= 40) return { role: "Berserker", key: "berserker" };
  if (agi >= 40 && dex >= 40 && atk >= 40) return { role: "Duelist", key: "duelist" };
  if (atk >= 40 && mag >= 35) return { role: "Spellsword", key: "spellsword" };
  if (def >= 40 && atk >= 40) return { role: "Knight", key: "knight" };
  if (atk >= 40) return { role: "Warrior", key: "warrior" };
  if (vig >= 30 && def >= 25) return { role: "Vanguard", key: "vanguard" };
  return { role: "Adventurer", key: "adventurer" };
}

function parsePlayer(uuid, datBuf, { usercacheName = "", statsObj = null } = {}) {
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

  // Displayed title ONLY if set in-game (no fallback to GrantedTitles)
  const titleData = fdata.mmorpgtitles || {};
  const displayedTitle = stripMc(titleData.DisplayedTitle);

  // Health & Combat Attributes
  const attrMaxHp = calcAttributeValue(attrs, "minecraft:generic.max_health", 20);
  const womTag = (root.Tags || []).find((t) => String(t).startsWith("wom_health_fix:"));
  const womHp = womTag ? Number(String(womTag).split(":")[1]) || 0 : 0;
  const maxHp = Math.round(Math.max(attrMaxHp, womHp, Number(root.Health || 0), 20));
  const permHeartAttr = attrs.find((a) => a.Name === "legendarysurvivaloverhaul:permanent_heart");
  const permHearts = (permHeartAttr?.Modifiers || []).reduce((s, m) => s + Number(m.Amount || 0), 0);

  const attackDamage = Math.round(calcAttributeValue(attrs, "minecraft:generic.attack_damage", 1) * 10) / 10;
  const critChance = calcAttributeValue(attrs, "attributeslib:crit_chance", 0.05);
  const critDamage = calcAttributeValue(attrs, "attributeslib:crit_damage", 1.5);
  const arrowDamage = calcAttributeValue(attrs, "attributeslib:arrow_damage", 1);
  const drawSpeed = calcAttributeValue(attrs, "attributeslib:draw_speed", 1);
  const maxMana = Math.round(calcAttributeValue(attrs, "irons_spellbooks:max_mana", 100));
  const stamina = Math.round(calcAttributeValue(attrs, "epicfight:staminar", 15));

  // Sum spell power bonuses across all spell schools
  let spellPowerBonus = 0;
  for (const a of attrs) {
    if (/spell_power/i.test(a.Name)) {
      const val = calcAttributeValue(attrs, a.Name, 1);
      if (val > 1) spellPowerBonus += val - 1;
    }
  }
  const learnedSpellsCount = (root["irons_spellbooks:magic_data"]?.learnedSpells || []).length;

  // Reskillable Passives (-14 since all 14 skills start at level 1)
  const resk = caps["reskillable:cap_skills"] || {};
  const baseArr = Array.isArray(resk.skillLevels) ? resk.skillLevels : [];
  const customObj = resk.customSkillLevels || {};

  const skills = {};
  let combatEarned = 0;
  let utilityEarned = 0;
  BASE_SKILL_NAMES.forEach((label, idx) => {
    const lvl = Number(baseArr[idx] || 1);
    skills[label] = lvl;
    const earned = Math.max(0, lvl - 1);
    if (COMBAT_BASE_INDEXES.has(idx)) combatEarned += earned;
    else utilityEarned += earned;
  });
  for (const [k, v] of Object.entries(customObj)) {
    const lvl = Number(v || 1);
    skills[prettyId(k)] = lvl;
    combatEarned += Math.max(0, lvl - 1);
  }
  const totalPassives = Math.max(0, combatEarned + utilityEarned);

  // Epic Fight Equipped Loadout (no node counts displayed)
  const efCap = caps["epicfight:skill_cap"] || {};
  const equippedSkills = {
    guard: efCap.guard ? prettyId(efCap.guard) : "",
    dodge: efCap.dodge ? prettyId(efCap.dodge) : "",
    mover: efCap.mover ? prettyId(efCap.mover) : "",
    special: efCap.judgmentcut_end ? prettyId(efCap.judgmentcut_end) : "",
    passives: [efCap.passive1, efCap.passive2, efCap.passive3]
      .filter(Boolean)
      .map(prettyId),
  };

  // Armor & Defense Points
  const armorSlots = (root.Inventory || [])
    .filter((i) => i.Slot >= 100 && i.Slot <= 103)
    .sort((a, b) => b.Slot - a.Slot)
    .map(scoreArmorItem);
  const armorScore = armorSlots.reduce((s, a) => s + a.score, 0);
  const attrArmor = calcAttributeValue(attrs, "minecraft:generic.armor", 0);
  const estArmor = armorSlots.reduce((s, a) => s + a.defense, 0);
  const armorPoints = Math.round(Math.max(attrArmor, estArmor));

  // Weapons bonus from inventory
  const weapons = scoreWeapons(root.Inventory || []);

  // Curios / Artifacts
  const curiosRaw = (caps["curios:inventory"]?.Curios || []).flatMap((c) =>
    (c.StacksHandler?.Stacks?.Items || []).map((item) => ({
      slot: prettyId(c.Identifier),
      id: item.id,
      name: prettyId(item.id),
    }))
  );
  const combatCurios = curiosRaw.filter(
    (c) => !/backpack|glider|paraglider/i.test(c.id)
  );

  // Minecraft In-Game Statistics (from world/stats/<uuid>.json)
  const parsedStats = parseStatsJson(statsObj);
  const deaths = Math.max(Number(deathCap.deathCount || 0), parsedStats?.deaths || 0);

  // Power Score Breakdown (no Epic Skills, no Boss Mastery)
  const atkE = Math.max(0, Number(skills.Attack || 1) - 1);
  const dexE = Math.max(0, Number(skills.Dexterity || 1) - 1);
  const lsE = Math.max(0, Number(skills.Lifesteal || 1) - 1);
  const staE = Math.max(0, Number(skills.Stamina || 1) - 1);
  const magE = Math.max(0, Number(skills.Magic || 1) - 1);
  const arcE = Math.max(0, Number(skills.Archery || 1) - 1);
  const agiE = Math.max(0, Number(skills.Agility || 1) - 1);

  const passivesScore = Math.round(combatEarned * 2 + utilityEarned);
  const vitalityScore = Math.round(maxHp * 4);
  const artifactsScore = Math.round(combatCurios.length * 22);

  const meleeScore = Math.round(
    atkE * 3 +
    dexE * 1.5 +
    lsE * 2 +
    staE * 1 +
    Math.max(0, attackDamage - 1) * 18 +
    Math.max(0, critChance - 0.05) * 400 +
    Math.max(0, critDamage - 1.5) * 120 +
    weapons.bestMelee
  );

  const magicScore = Math.round(
    magE * 4 +
    spellPowerBonus * 150 +
    Math.max(0, maxMana - 100) * 0.5 +
    learnedSpellsCount * 15 +
    weapons.bestMagic
  );

  const rangedScore = Math.round(
    arcE * 5 +
    agiE * 0.75 +
    Math.max(0, arrowDamage - 1) * 200 +
    Math.max(0, drawSpeed - 1) * 100 +
    weapons.bestRanged
  );

  const power = Math.round(
    passivesScore +
    vitalityScore +
    armorScore +
    artifactsScore +
    meleeScore +
    magicScore +
    rangedScore
  );

  const roleInfo = determineRole({ maxHp, totalPassives, skills });

  return {
    uuid,
    name,
    mcName,
    avatar: `https://mc-heads.net/avatar/${encodeURIComponent(uuid)}/128`,
    displayedTitle,
    power,
    role: roleInfo.role,
    roleKey: roleInfo.key,
    breakdown: {
      passives: passivesScore,
      vitality: vitalityScore,
      armor: armorScore,
      artifacts: artifactsScore,
      melee: meleeScore,
      magic: magicScore,
      ranged: rangedScore,
    },
    maxHp,
    armorPoints,
    permHearts,
    attackDamage,
    maxMana,
    stamina,
    totalPassives,
    skills,
    equippedSkills,
    armor: armorSlots.map(({ defense, ...rest }) => rest),
    artifacts: curiosRaw,
    stats: {
      hasWorldStats: Boolean(parsedStats),
      playTimeSeconds: parsedStats ? parsedStats.playTimeSeconds : null,
      timeSinceDeathSeconds: parsedStats ? parsedStats.timeSinceDeathSeconds : null,
      timeSinceRestSeconds: parsedStats ? parsedStats.timeSinceRestSeconds : null,
      distanceTotalKm: parsedStats ? parsedStats.distanceTotalKm : null,
      distanceWalkedKm: parsedStats ? parsedStats.distanceWalkedKm : null,
      distanceSprintedKm: parsedStats ? parsedStats.distanceSprintedKm : null,
      distanceFlownKm: parsedStats ? parsedStats.distanceFlownKm : null,
      distanceSwamKm: parsedStats ? parsedStats.distanceSwamKm : null,
      jumps: parsedStats ? parsedStats.jumps : null,
      mobKills: parsedStats ? parsedStats.mobKills : null,
      playerKills: parsedStats ? parsedStats.playerKills : null,
      damageDealt: parsedStats ? parsedStats.damageDealt : null,
      damageTaken: parsedStats ? parsedStats.damageTaken : null,
      damageBlocked: parsedStats ? parsedStats.damageBlocked : null,
      animalsBred: parsedStats ? parsedStats.animalsBred : null,
      tradedWithVillager: parsedStats ? parsedStats.tradedWithVillager : null,
      deaths,
    },
  };
}

function sortAndRankPlayers(players) {
  const sorted = [...players].sort((a, b) => b.power - a.power || a.name.localeCompare(b.name));
  return sorted.map((p, i) => ({ ...p, position: i + 1 }));
}

module.exports = {
  parseNbt,
  parsePlayer,
  parseStatsJson,
  determineRole,
  sortAndRankPlayers,
};
