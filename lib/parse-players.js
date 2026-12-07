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

// Boss entity IDs tracked from world/stats/<uuid>.json ("minecraft:killed")
const BOSS_ENTITIES = {
  // Monster Expansion
  "monsterexpansion:ignathos": "Ignathos",
  "monsterexpansion:rhyza": "Rhyza",
  "monsterexpansion:skrythe": "Skrythe",
  "monsterexpansion:rakoth": "Rakoth",
  "monsterexpansion:leivekilth": "Leivekilth",
  // Cataclysm
  "cataclysm:maledictus": "Maledictus",
  "cataclysm:ignis": "Ignis",
  "cataclysm:netherite_monstrosity": "Netherite Monstrosity",
  "cataclysm:ender_guardian": "Ender Guardian",
  "cataclysm:the_harbinger": "The Harbinger",
  "cataclysm:the_leviathan": "The Leviathan",
  "cataclysm:ancient_remnant": "Ancient Remnant",
  "cataclysm:scylla": "Scylla",
  // Legendary Monsters
  "legendary_monsters:ancient_guardian": "Ancient Guardian",
  "legendary_monsters:overgrown_colossus": "Overgrown Colossus",
  "legendary_monsters:cloud_golem": "Cloud Golem",
  "legendary_monsters:dune_sentinel": "Dune Sentinel",
  "legendary_monsters:frostbitten_golem": "Frostbitten Golem",
  "legendary_monsters:posessed_paladin": "Possessed Paladin",
  "legendary_monsters:possessed_paladin": "Possessed Paladin",
  "legendary_monsters:skeletosaurus": "Skeletosaurus",
  "legendary_monsters:lava_eater": "Lava Eater",
  "legendary_monsters:warped_fungussus": "Warped Fungussus",
  "legendary_monsters:withered_abomination": "Withered Abomination",
  "legendary_monsters:chorusent": "Chorusent",
  "legendary_monsters:shulker_mimic": "Shulker Mimic",
  "legendary_monsters:obliterator": "The Obliterator",
  // Mowzies Mobs
  "mowziesmobs:frostmaw": "Frostmaw",
  "mowziesmobs:umvuthi": "Umvuthi",
  "mowziesmobs:ferrous_wroughtnaut": "Ferrous Wroughtnaut",
  "mowziesmobs:sculptor": "Tongbi, the Sculptor",
  // BOMD
  "bosses_of_mass_destruction:lich": "Night Lich",
  "bosses_of_mass_destruction:void_blossom": "Void Blossom",
  "bosses_of_mass_destruction:gauntlet": "Nether Gauntlet",
  "bosses_of_mass_destruction:obsidilith": "Obsidilith",
  // Other Bosses
  "irons_spellbooks:dead_king": "Dead King",
  "irons_spellbooks:fire_boss": "Echo of Tyros",
  "ydtwo:twisted_warden": "Twisted Warden",
  "minecraft:ender_dragon": "Ender Dragon",
  "minecraft:wither": "Wither",
};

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
    id.includes("guard_captain")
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
  if (/masterful|mythic|legendary|arcane/i.test(reforge)) reforgePts = 30;
  else if (/tough|protective|armored|solid|heavy/i.test(reforge)) reforgePts = 18;
  else if (reforge && !/broken|crumbling|weak|worn/i.test(reforge)) reforgePts = 10;

  return {
    slot: item.Slot === 103 ? "Helmet" : item.Slot === 102 ? "Chestplate" : item.Slot === 101 ? "Leggings" : "Boots",
    id: item.id,
    name: prettyId(item.id),
    reforge,
    enchants,
    score: base + Math.min(enchantSum, 20) * 4 + reforgePts,
  };
}

function parseStatsJson(statsObj) {
  if (!statsObj || !statsObj.stats) return null;
  const custom = statsObj.stats["minecraft:custom"] || {};
  const killed = statsObj.stats["minecraft:killed"] || {};

  const playerKills = Number(custom["minecraft:player_kills"] || 0);
  const playTimeTicks = Number(custom["minecraft:play_time"] || custom["minecraft:play_one_minute"] || 0);
  const playTimeHours = Math.round((playTimeTicks / 20 / 3600) * 10) / 10;

  let distanceCm = 0;
  for (const k of DISTANCE_KEYS) distanceCm += Number(custom[k] || 0);
  const distanceKm = Math.round((distanceCm / 100000) * 10) / 10;

  const bossBreakdown = [];
  let bossesKilled = 0;
  for (const [entityId, count] of Object.entries(killed)) {
    const n = Number(count || 0);
    if (n <= 0) continue;
    const known = BOSS_ENTITIES[entityId];
    if (known) {
      bossesKilled += n;
      bossBreakdown.push({ name: known, count: n });
    }
  }
  bossBreakdown.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return {
    playerKills,
    playTimeSeconds: Math.round(playTimeTicks / 20),
    playTimeHours,
    distanceKm,
    bossesKilled,
    bossBreakdown,
    mobKills: Number(custom["minecraft:mob_kills"] || 0),
    deaths: Number(custom["minecraft:deaths"] || 0),
  };
}

function powerRank(score) {
  if (score >= 2400) return { grade: "S", label: "Apex" };
  if (score >= 1850) return { grade: "A", label: "Veteran" };
  if (score >= 1300) return { grade: "B", label: "Seasoned" };
  if (score >= 750) return { grade: "C", label: "Challenger" };
  return { grade: "D", label: "Initiate" };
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

  // Titles
  const titleData = fdata.mmorpgtitles || {};
  const displayedTitle = stripMc(titleData.DisplayedTitle);
  const titles = (titleData.GrantedTitles || [])
    .map((t) => stripMc(t.Title))
    .filter(Boolean);

  // Health & Attributes
  const attrMaxHp = calcAttributeValue(attrs, "minecraft:generic.max_health", 20);
  const womTag = (root.Tags || []).find((t) => String(t).startsWith("wom_health_fix:"));
  const womHp = womTag ? Number(String(womTag).split(":")[1]) || 0 : 0;
  const maxHp = Math.round(Math.max(attrMaxHp, womHp, Number(root.Health || 0), 20));
  const permHeartAttr = attrs.find((a) => a.Name === "legendarysurvivaloverhaul:permanent_heart");
  const permHearts = (permHeartAttr?.Modifiers || []).reduce((s, m) => s + Number(m.Amount || 0), 0);
  const attackDamage = Math.round(calcAttributeValue(attrs, "minecraft:generic.attack_damage", 1) * 10) / 10;
  const maxMana = Math.round(calcAttributeValue(attrs, "irons_spellbooks:max_mana", 100));
  const stamina = Math.round(calcAttributeValue(attrs, "epicfight:staminar", 15));

  // Reskillable Passives
  const resk = caps["reskillable:cap_skills"] || {};
  const baseArr = Array.isArray(resk.skillLevels) ? resk.skillLevels : [];
  const customObj = resk.customSkillLevels || {};

  const skills = {};
  let combatPassiveSum = 0;
  let utilityPassiveSum = 0;
  BASE_SKILL_NAMES.forEach((label, idx) => {
    const lvl = Number(baseArr[idx] || 1);
    skills[label] = lvl;
    if (COMBAT_BASE_INDEXES.has(idx)) combatPassiveSum += lvl;
    else utilityPassiveSum += lvl;
  });
  for (const [k, v] of Object.entries(customObj)) {
    const lvl = Number(v || 1);
    skills[prettyId(k)] = lvl;
    combatPassiveSum += lvl;
  }
  const totalPassives = combatPassiveSum + utilityPassiveSum;

  // Epic Fight Skill Trees & Equipped Skills
  const treesObj = caps["epicskills:skill_tree_progression"] || {};
  let epicNodesUnlocked = 0;
  let epicNodesTotal = 0;
  const walkNode = (n) => {
    if (!n) return;
    epicNodesTotal++;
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
    special: efCap.judgmentcut_end ? prettyId(efCap.judgmentcut_end) : "",
    passives: [efCap.passive1, efCap.passive2, efCap.passive3]
      .filter(Boolean)
      .map(prettyId),
  };

  // Armor
  const armorSlots = (root.Inventory || [])
    .filter((i) => i.Slot >= 100 && i.Slot <= 103)
    .sort((a, b) => b.Slot - a.Slot)
    .map(scoreArmorItem);
  const armorScore = armorSlots.reduce((s, a) => s + a.score, 0);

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

  // Stats (from world/stats/<uuid>.json if provided)
  const parsedStats = parseStatsJson(statsObj);
  const deaths = Math.max(Number(deathCap.deathCount || 0), parsedStats?.deaths || 0);
  const lastDeathCause = deathCap.deathRecords?.length
    ? stripMc(deathCap.deathRecords[deathCap.deathRecords.length - 1]?.Cause)
    : "";

  // Boss kills fallback from PlayerPersisted if world/stats is missing
  const twistedKillsFallback = Number(fdata.PlayerPersisted?.ydtwo?.TwistedWardenKills || 0);
  const bossesKilled = parsedStats ? parsedStats.bossesKilled : (twistedKillsFallback > 0 ? twistedKillsFallback : null);
  const bossBreakdown = parsedStats
    ? parsedStats.bossBreakdown
    : (twistedKillsFallback > 0 ? [{ name: "Twisted Warden", count: twistedKillsFallback }] : []);

  // Power Score breakdown
  const passivesScore = combatPassiveSum * 3 + utilityPassiveSum;
  const epicScore = epicNodesUnlocked * 12;
  const vitalityScore = maxHp * 4;
  const artifactsScore = combatCurios.length * 22;
  const bossScore = Math.min((bossesKilled || 0) * 15, 600);
  const power = Math.round(passivesScore + epicScore + vitalityScore + armorScore + artifactsScore + bossScore);
  const rank = powerRank(power);

  return {
    uuid,
    name,
    mcName,
    avatar: `https://mc-heads.net/avatar/${encodeURIComponent(uuid)}/128`,
    body: `https://mc-heads.net/body/${encodeURIComponent(uuid)}/right`,
    displayedTitle: displayedTitle || titles[0] || "",
    titles,
    power,
    rank: rank.grade,
    rankLabel: rank.label,
    breakdown: {
      passives: passivesScore,
      epicSkills: epicScore,
      vitality: vitalityScore,
      armor: armorScore,
      artifacts: artifactsScore,
      bosses: bossScore,
    },
    maxHp,
    permHearts,
    attackDamage,
    maxMana,
    stamina,
    totalPassives,
    skills,
    epicNodesUnlocked,
    epicNodesTotal,
    equippedSkills,
    armor: armorSlots,
    artifacts: curiosRaw,
    stats: {
      hasWorldStats: Boolean(parsedStats),
      playerKills: parsedStats ? parsedStats.playerKills : null,
      playTimeHours: parsedStats ? parsedStats.playTimeHours : null,
      playTimeSeconds: parsedStats ? parsedStats.playTimeSeconds : null,
      distanceKm: parsedStats ? parsedStats.distanceKm : null,
      bossesKilled,
      bossBreakdown,
      mobKills: parsedStats ? parsedStats.mobKills : null,
      deaths,
      lastDeathCause,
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
  sortAndRankPlayers,
};
