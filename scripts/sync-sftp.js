const fs = require("fs");
const os = require("os");
const path = require("path");
const { parsePlayer, parseScoreboardDat, matchesPlayerList, sortAndRankPlayers } = require("../lib/parse-players");
const playersConfig = require("../players-config");

function cleanHostPort(rawHost, rawPort) {
  let host = String(rawHost || "").trim();
  let port = Number(rawPort || 2022);
  host = host.replace(/^sftp:\/\//i, "").replace(/\/+.*$/, "");
  const colonIdx = host.lastIndexOf(":");
  if (colonIdx !== -1 && /^\d+$/.test(host.slice(colonIdx + 1))) {
    port = Number(host.slice(colonIdx + 1));
    host = host.slice(0, colonIdx);
  }
  return { host, port };
}

async function downloadBuffer(sftp, remotePath, tmpFile) {
  await sftp.fastGet(remotePath, tmpFile, { concurrency: 16, chunkSize: 32768 });
  const buf = fs.readFileSync(tmpFile);
  try { fs.unlinkSync(tmpFile); } catch (_) { /* ignore */ }
  return buf;
}

const UUID_DAT_RE = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.dat$/i;

function loadLocalPlayerdata(rootDir, knownMcNames = {}) {
  const byUuid = {};
  const staticJsonPath = path.join(rootDir, "static-players.json");
  if (fs.existsSync(staticJsonPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(staticJsonPath, "utf8"));
      for (const [uuid, p] of Object.entries(parsed || {})) {
        if (p && typeof p === "object") {
          const cleanUuid = String(uuid).toLowerCase();
          byUuid[cleanUuid] = { ...p, mcName: p.mcName || knownMcNames[cleanUuid] || p.name, isStatic: true };
        }
      }
    } catch (err) {
      console.warn(`static-players.json skipped (${err.message})`);
    }
  }

  const pdDir = path.join(rootDir, "playerdata");
  if (!fs.existsSync(pdDir)) return byUuid;
  for (const file of fs.readdirSync(pdDir)) {
    if (!UUID_DAT_RE.test(file)) continue;
    const uuid = file.replace(/\.dat$/i, "").toLowerCase();
    try {
      const datBuf = fs.readFileSync(path.join(pdDir, file));
      const p = parsePlayer(uuid, datBuf, {
        usercacheName: knownMcNames[uuid] || "",
        scoreboardMap: null,
      });
      byUuid[uuid] = { ...p, isStatic: true };
    } catch (err) {
      console.warn(`Local playerdata ${file} skipped (${err.message})`);
    }
  }
  return byUuid;
}

async function main() {
  if (playersConfig.pauseLiveSync) {
    console.log("Live playerdata sync is temporarily paused (pauseLiveSync: true in players-config.js). Skipping SFTP sync.");
    return;
  }

  const rootDir = path.resolve(__dirname, "..");
  const outPath = path.join(rootDir, "players.json");
  const hidden = playersConfig.hiddenPlayers || [];
  const statics = playersConfig.staticPlayers || [];

  // Preserve known mcNames from existing players.json as fallback for static local files
  const prevMcNames = {};
  let prevJson = null;
  try {
    prevJson = JSON.parse(fs.readFileSync(outPath, "utf8"));
    for (const p of prevJson?.players || []) {
      if (p?.uuid && p?.mcName) prevMcNames[String(p.uuid).toLowerCase()] = p.mcName;
    }
  } catch (_) {
    /* no previous file */
  }

  // Global local-only mode: read purely from ./playerdata/ without connecting to PebbleHost
  if (playersConfig.useLocalPlayerdataOnly) {
    const localByUuid = loadLocalPlayerdata(rootDir, prevMcNames);
    const players = Object.values(localByUuid).filter((p) => !matchesPlayerList(hidden, p));
    const rankedPlayers = sortAndRankPlayers(players);
    if (prevJson && JSON.stringify(prevJson.players) === JSON.stringify(rankedPlayers)) {
      console.log("No player changes (local-only mode); players.json left untouched.");
      return;
    }
    const output = {
      source: "local-playerdata",
      updatedAt: new Date().toISOString(),
      liveSynced: 0,
      players: rankedPlayers,
    };
    fs.writeFileSync(outPath, JSON.stringify(output, null, 2) + "\n", "utf8");
    console.log(`Saved ${output.players.length} local players to ${outPath}`);
    return;
  }

  const { host, port } = cleanHostPort(process.env.PEBBLE_SFTP_HOST, process.env.PEBBLE_SFTP_PORT);
  const username = (process.env.PEBBLE_SFTP_USER || "").trim();
  const password = process.env.PEBBLE_SFTP_PASSWORD || "";
  const rawWorld = (process.env.PEBBLE_WORLD_DIR || "world").trim().replace(/^\/+|\/+$/g, "");

  if (!host || !username || !password) {
    console.error("Missing PEBBLE_SFTP_HOST / PEBBLE_SFTP_USER / PEBBLE_SFTP_PASSWORD");
    process.exit(1);
  }

  const SftpClient = require("ssh2-sftp-client");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bj-sync-"));
  const sftp = new SftpClient();
  console.log(`Connecting to ${host}:${port}...`);
  await sftp.connect({ host, port, username, password, readyTimeout: 15000 });

  try {
    let worldDir = `/${rawWorld}`;
    let entries;
    try {
      entries = await sftp.list(`${worldDir}/playerdata`);
    } catch (_) {
      worldDir = rawWorld;
      entries = await sftp.list(`${worldDir}/playerdata`);
    }

    const pdDir = `${worldDir}/playerdata`;
    const datFiles = entries.filter((f) => f.type !== "d" && UUID_DAT_RE.test(f.name));
    console.log(`Found ${datFiles.length} playerdata files in ${pdDir}`);

    const userMap = { ...prevMcNames };
    try {
      const ucBuf = await downloadBuffer(
        sftp,
        worldDir.startsWith("/") ? "/usercache.json" : "usercache.json",
        path.join(tmpDir, "usercache.json")
      );
      for (const entry of JSON.parse(ucBuf.toString("utf8")) || []) {
        if (entry?.uuid && entry?.name) userMap[String(entry.uuid).toLowerCase()] = entry.name;
      }
    } catch (_) {
      console.warn("usercache.json unavailable");
    }

    let scoreboardMap = {};
    try {
      const sbBuf = await downloadBuffer(
        sftp,
        `${worldDir}/data/scoreboard.dat`,
        path.join(tmpDir, "scoreboard.dat")
      );
      scoreboardMap = parseScoreboardDat(sbBuf);
      console.log(`Loaded scoreboard.dat for ${Object.keys(scoreboardMap).length} players`);
    } catch (_) {
      console.warn("scoreboard.dat unavailable");
    }

    const localByUuid = loadLocalPlayerdata(rootDir, userMap);
    const players = [];
    const seen = new Set();

    for (let i = 0; i < datFiles.length; i++) {
      const file = datFiles[i];
      const uuid = file.name.replace(/\.dat$/i, "").toLowerCase();
      const ucName = userMap[uuid] || "";
      const local = localByUuid[uuid];
      const preInfo = { uuid, name: local?.name, mcName: ucName || local?.mcName, usercacheName: ucName };

      if (matchesPlayerList(hidden, preInfo)) {
        console.log(`  [${i + 1}/${datFiles.length}] ${file.name}... hidden (removed by players-config.js)`);
        seen.add(uuid);
        continue;
      }

      if (local && matchesPlayerList(statics, preInfo)) {
        const sp = { ...local, mcName: ucName || local.mcName, isStatic: true };
        players.push(sp);
        seen.add(uuid);
        console.log(`  [${i + 1}/${datFiles.length}] ${file.name}... ${sp.name} (${sp.role}, ${sp.power} PWR, static local)`);
        continue;
      }

      process.stdout.write(`  [${i + 1}/${datFiles.length}] ${file.name}... `);
      try {
        const datBuf = await downloadBuffer(sftp, `${pdDir}/${file.name}`, path.join(tmpDir, `${uuid}.dat`));
        const p = parsePlayer(uuid, datBuf, { usercacheName: ucName, scoreboardMap });
        if (matchesPlayerList(hidden, p)) {
          console.log(`${p.name} — hidden (removed by players-config.js)`);
          seen.add(uuid);
          continue;
        }
        if (matchesPlayerList(statics, p)) {
          const sp = local ? { ...local, mcName: ucName || local.mcName, isStatic: true } : { ...p, isStatic: true };
          players.push(sp);
          seen.add(uuid);
          console.log(`${sp.name} (${sp.role}, ${sp.power} PWR, static)`);
          continue;
        }
        players.push(p);
        seen.add(uuid);
        console.log(`${p.name} (${p.role}, ${p.power} PWR, live=${p.hasLiveStats})`);
      } catch (err) {
        console.log(`skipped (${err.message})`);
      }
    }

    // Include any static players that only exist in ./playerdata/
    for (const [uuid, local] of Object.entries(localByUuid)) {
      if (seen.has(uuid)) continue;
      if (matchesPlayerList(hidden, local)) continue;
      if (matchesPlayerList(statics, local)) {
        players.push({ ...local, isStatic: true });
        console.log(`  [local] ${local.name} (${local.role}, ${local.power} PWR, static local)`);
      }
    }

    const rankedPlayers = sortAndRankPlayers(players);

    // Skip writing when nothing but the timestamp changed (avoids a commit + Vercel redeploy every run)
    if (prevJson && JSON.stringify(prevJson.players) === JSON.stringify(rankedPlayers)) {
      console.log("No player changes; players.json left untouched.");
      return;
    }

    const output = {
      source: "pebblehost-sftp",
      updatedAt: new Date().toISOString(),
      liveSynced: players.filter((p) => p.hasLiveStats && !p.isStatic).length,
      players: rankedPlayers,
    };
    fs.writeFileSync(outPath, JSON.stringify(output, null, 2) + "\n", "utf8");
    console.log(`Saved ${output.players.length} players to ${outPath}`);
  } finally {
    await sftp.end().catch(() => {});
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) { /* ignore */ }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
