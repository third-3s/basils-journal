const fs = require("fs");
const path = require("path");
const { parsePlayer, parseScoreboardDat, sortAndRankPlayers } = require("../lib/parse-players");

const rootDir = path.resolve(__dirname, "..");
const pdDir = path.join(rootDir, "playerdata");
const usercachePath = path.join(rootDir, "usercache.json");
const scoreboardPath = path.join(rootDir, "scoreboard.dat");
const outPath = path.join(rootDir, "players.json");

const userMap = {};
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

const datFiles = fs.readdirSync(pdDir).filter((f) => f.endsWith(".dat"));
const players = [];

for (const file of datFiles) {
  const uuid = file.replace(/\.dat$/i, "").toLowerCase();
  const datBuf = fs.readFileSync(path.join(pdDir, file));
  players.push(
    parsePlayer(uuid, datBuf, {
      usercacheName: userMap[uuid] || "",
      scoreboardMap,
    })
  );
}

const output = {
  source: "snapshot",
  updatedAt: new Date().toISOString(),
  players: sortAndRankPlayers(players),
};

fs.writeFileSync(outPath, JSON.stringify(output, null, 2) + "\n", "utf8");
console.log(`Generated ${outPath} with ${output.players.length} players:`);
for (const p of output.players) {
  console.log(
    `  #${p.position} [${p.role.padEnd(10)}] ${p.name.padEnd(12)} Power: ${String(p.power).padStart(4)} | HP: ${String(p.maxHp).padStart(3)} | Armor: ${String(p.armorPoints).padStart(3)} | Mana: ${String(p.maxMana).padStart(4)} | Passives: ${String(p.totalPassives).padStart(3)}`
  );
}
