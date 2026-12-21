const fs = require("fs");
const path = require("path");
const { parsePlayer, parseScoreboardDat, matchesPlayerList, sortAndRankPlayers } = require("../lib/parse-players");
const playersConfig = require("../players-config");

const rootDir = path.resolve(__dirname, "..");
const pdDir = path.join(rootDir, "playerdata");
const usercachePath = path.join(rootDir, "usercache.json");
const scoreboardPath = path.join(rootDir, "scoreboard.dat");
const outPath = path.join(rootDir, "players.json");
const staticOutPath = path.join(rootDir, "static-players.json");

const userMap = {};
if (fs.existsSync(outPath)) {
  try {
    const prev = JSON.parse(fs.readFileSync(outPath, "utf8"));
    for (const p of prev?.players || []) {
      if (p?.uuid && p?.mcName) userMap[String(p.uuid).toLowerCase()] = p.mcName;
    }
  } catch (_) {
    /* ignore */
  }
}
if (fs.existsSync(usercachePath)) {
  try {
    const list = JSON.parse(fs.readFileSync(usercachePath, "utf8"));
    for (const entry of list || []) {
      if (entry?.uuid && entry?.name) {
        userMap[String(entry.uuid).toLowerCase()] = entry.name;
      }
    }
  } catch (e) {
    console.warn("Could not parse usercache.json:", e.message);
  }
}

let scoreboardMap = {};
if (fs.existsSync(scoreboardPath)) {
  try {
    scoreboardMap = parseScoreboardDat(fs.readFileSync(scoreboardPath));
  } catch (e) {
    console.warn("Could not parse scoreboard.dat:", e.message);
  }
}

if (!fs.existsSync(pdDir)) {
  console.error("playerdata folder not found at", pdDir);
  process.exit(1);
}

const UUID_DAT_RE = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.dat$/i;
const hidden = playersConfig.hiddenPlayers || [];
const statics = playersConfig.staticPlayers || [];
const datFiles = fs.readdirSync(pdDir).filter((f) => UUID_DAT_RE.test(f));
const players = [];
const staticMap = {};

for (const file of datFiles) {
  const uuid = file.replace(/\.dat$/i, "").toLowerCase();
  const datBuf = fs.readFileSync(path.join(pdDir, file));
  const raw = parsePlayer(uuid, datBuf, {
    usercacheName: userMap[uuid] || "",
    scoreboardMap: null,
  });
  if (matchesPlayerList(hidden, raw)) continue;
  staticMap[uuid] = { ...raw, isStatic: true };
  const isStatic = Boolean(playersConfig.useLocalPlayerdataOnly || matchesPlayerList(statics, raw));
  const p = isStatic
    ? staticMap[uuid]
    : parsePlayer(uuid, datBuf, {
        usercacheName: userMap[uuid] || "",
        scoreboardMap,
      });
  players.push(p);
}

const output = {
  source: "local-playerdata",
  updatedAt: new Date().toISOString(),
  players: sortAndRankPlayers(players),
};

fs.writeFileSync(staticOutPath, JSON.stringify(staticMap, null, 2) + "\n", "utf8");
fs.writeFileSync(outPath, JSON.stringify(output, null, 2) + "\n", "utf8");
console.log(`Generated ${outPath} with ${output.players.length} players:`);
for (const p of output.players) {
  console.log(
    `  #${p.position} [${p.role.padEnd(13)}] ${p.name.padEnd(12)} Power: ${String(p.power).padStart(4)} | HP: ${String(p.maxHp).padStart(3)} | Armor: ${String(p.armorPoints).padStart(3)} | Mana: ${String(p.maxMana).padStart(4)} | Passives: ${String(p.totalPassives).padStart(3)}${p.isStatic ? " (static)" : ""}`
  );
}
