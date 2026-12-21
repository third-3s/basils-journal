const fs = require("fs");
const os = require("os");
const path = require("path");
const { parsePlayer, parseScoreboardDat, overlayLiveScores, matchesPlayerList, sortAndRankPlayers } = require("../lib/parse-players");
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

function loadLocalStaticPlayers(rootDir, knownMcNames = {}) {
  const pdDir = path.join(rootDir, "playerdata");
  const byUuid = {};
  if (!fs.existsSync(pdDir)) return byUuid;
  for (const file of fs.readdirSync(pdDir)) {
    if (!/\.dat$/i.test(file)) continue;
    const uuid = file.replace(/\.dat$/i, "").toLowerCase();
    try {
      const datBuf = fs.readFileSync(path.join(pdDir, file));
      const p = parsePlayer(uuid, datBuf, {
        usercacheName: knownMcNames[uuid] || "",
        scoreboardMap: null,
      });
      byUuid[uuid] = { ...p, isStatic: true };
    } catch (_) {
      /* skip unreadable local dat */
    }
  }
  return byUuid;
}

function applyRosterOverrides(players, localByUuid, userMap = {}) {
  const hidden = playersConfig.hiddenPlayers || [];
  const statics = playersConfig.staticPlayers || [];
  const out = [];
  const seen = new Set();

  for (const p of players || []) {
    const uuid = String(p.uuid || "").toLowerCase();
    const ucName = userMap[uuid] || p.mcName || "";
    const local = localByUuid[uuid];
    const info = { uuid, name: local?.name || p.name, mcName: ucName || local?.mcName || p.mcName, usercacheName: ucName };
    if (matchesPlayerList(hidden, info) || matchesPlayerList(hidden, p)) continue;

    if (matchesPlayerList(statics, info) || matchesPlayerList(statics, p)) {
      if (local) {
        out.push({ ...local, mcName: ucName || local.mcName, isStatic: true });
      } else {
        out.push({ ...p, isStatic: true });
      }
      seen.add(uuid);
      continue;
    }

    out.push(p);
    seen.add(uuid);
  }

  // Include any static players that exist in ./playerdata/ even if they aren't in players.json yet
  for (const [uuid, local] of Object.entries(localByUuid)) {
    if (seen.has(uuid)) continue;
    if (matchesPlayerList(hidden, local)) continue;
    if (playersConfig.useLocalPlayerdataOnly || matchesPlayerList(statics, local)) {
      const ucName = userMap[uuid] || "";
      out.push({ ...local, mcName: ucName || local.mcName, isStatic: true });
      seen.add(uuid);
    }
  }

  return out;
}

// Fast live sync: downloads ONLY usercache.json (~1 KB) + world/data/scoreboard.dat (~5 KB)
// and overlays exact live in-game attributes onto the players.json roster (~1-2 seconds total).
// Full .dat roster sync (gear, passives, new players) runs via scripts/sync-sftp.js / GitHub Actions.
async function fetchLiveOverlay(basePlayers, localByUuid, trace) {
  const started = Date.now();
  const { host, port } = cleanHostPort(process.env.PEBBLE_SFTP_HOST, process.env.PEBBLE_SFTP_PORT);
  const username = (process.env.PEBBLE_SFTP_USER || "").trim();
  const password = process.env.PEBBLE_SFTP_PASSWORD || "";
  const rawWorld = (process.env.PEBBLE_WORLD_DIR || "world").trim().replace(/^\/+|\/+$/g, "");

  if (!host || !username || !password) {
    trace.stage = "missing-env";
    return null;
  }

  const SftpClient = require("ssh2-sftp-client");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bj-sftp-"));
  const sftp = new SftpClient();
  trace.stage = `connect(${host}:${port})`;
  await sftp.connect({
    host,
    port,
    username,
    password,
    readyTimeout: 8000,
    retries: 0,
  });

  try {
    const userMap = {};
    let prefix = "/";
    trace.stage = "fastGet(usercache.json)";
    try {
      let ucBuf;
      try {
        ucBuf = await downloadBuffer(sftp, "/usercache.json", path.join(tmpDir, "usercache.json"));
      } catch (_) {
        prefix = "";
        ucBuf = await downloadBuffer(sftp, "usercache.json", path.join(tmpDir, "usercache.json"));
      }
      const list = JSON.parse(ucBuf.toString("utf8"));
      for (const entry of list || []) {
        if (entry?.uuid && entry?.name) {
          userMap[String(entry.uuid).toLowerCase()] = entry.name;
        }
      }
    } catch (_) {
      /* usercache.json optional */
    }

    let scoreboardMap = {};
    const sbRemote = `${prefix}${rawWorld}/data/scoreboard.dat`;
    trace.stage = `fastGet(${sbRemote})`;
    try {
      const sbBuf = await downloadBuffer(sftp, sbRemote, path.join(tmpDir, "scoreboard.dat"));
      scoreboardMap = parseScoreboardDat(sbBuf);
    } catch (_) {
      const altRemote = prefix === "/" ? `${rawWorld}/data/scoreboard.dat` : `/${rawWorld}/data/scoreboard.dat`;
      trace.stage = `fastGet(${altRemote})`;
      const sbBuf = await downloadBuffer(sftp, altRemote, path.join(tmpDir, "scoreboard.dat"));
      scoreboardMap = parseScoreboardDat(sbBuf);
    }

    const prepared = applyRosterOverrides(basePlayers, localByUuid, userMap);
    const updated = prepared.map((p) =>
      p.isStatic
        ? p
        : overlayLiveScores(p, {
            usercacheName: userMap[String(p.uuid || "").toLowerCase()] || "",
            scoreboardMap,
          })
    );

    trace.stage = "done";
    return {
      source: "pebblehost-sftp",
      updatedAt: new Date().toISOString(),
      elapsedMs: Date.now() - started,
      liveSynced: updated.filter((p) => p.hasLiveStats && !p.isStatic).length,
      scoreboardPlayers: Object.keys(scoreboardMap),
      players: sortAndRankPlayers(updated),
    };
  } finally {
    await sftp.end().catch(() => {});
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) { /* ignore */ }
  }
}

function withTimeout(promise, ms, trace) {
  let timer;
  return Promise.race([
    promise.finally(() => clearTimeout(timer)),
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`SFTP timed out after ${ms}ms at stage: ${trace.stage}`)), ms);
    }),
  ]);
}

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  const rootDir = process.cwd();
  let snap = null;
  try {
    const snapPath = path.join(rootDir, "players.json");
    if (fs.existsSync(snapPath)) {
      snap = JSON.parse(fs.readFileSync(snapPath, "utf8"));
    }
  } catch (_) {
    /* ignore */
  }

  const basePlayers = Array.isArray(snap?.players) ? snap.players : [];
  const knownMcNames = {};
  for (const p of basePlayers) {
    if (p?.uuid && p?.mcName) knownMcNames[String(p.uuid).toLowerCase()] = p.mcName;
  }
  const localByUuid = loadLocalStaticPlayers(rootDir, knownMcNames);

  // Temporary pause mode: serve the saved players.json snapshot without connecting to PebbleHost SFTP
  if (playersConfig.pauseLiveSync) {
    const pausedPlayers = sortAndRankPlayers(applyRosterOverrides(basePlayers, localByUuid));
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    return res.status(200).json({
      ...(snap || {}),
      source: "snapshot-paused",
      updatedAt: snap?.updatedAt || new Date().toISOString(),
      players: pausedPlayers,
    });
  }

  // Global local-only mode: bypass SFTP completely and serve directly from ./playerdata/
  if (playersConfig.useLocalPlayerdataOnly) {
    const hidden = playersConfig.hiddenPlayers || [];
    const localList = Object.values(localByUuid).filter((p) => !matchesPlayerList(hidden, p));
    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    return res.status(200).json({
      source: "local-playerdata",
      updatedAt: snap?.updatedAt || new Date().toISOString(),
      liveSynced: 0,
      players: sortAndRankPlayers(localList),
    });
  }

  const trace = { stage: "init" };
  let sftpError = "";

  if (basePlayers.length) {
    try {
      const live = await withTimeout(fetchLiveOverlay(basePlayers, localByUuid, trace), 18000, trace);
      if (live && live.players.length) {
        res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
        return res.status(200).json(live);
      }
    } catch (err) {
      sftpError = err?.message || String(err);
      console.error("PebbleHost SFTP fetch failed:", sftpError);
    }
  }

  if (snap) {
    const fallbackPlayers = sortAndRankPlayers(applyRosterOverrides(basePlayers, localByUuid));
    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    return res.status(200).json(
      sftpError
        ? { ...snap, players: fallbackPlayers, sftpError }
        : { ...snap, players: fallbackPlayers }
    );
  }

  return res.status(200).json({
    source: "none",
    updatedAt: new Date().toISOString(),
    sftpError: sftpError || undefined,
    players: [],
  });
};
