const fs = require("fs");
const os = require("os");
const path = require("path");
const { parsePlayer, parseScoreboardDat, overlayLiveScores, matchesPlayerList, sortAndRankPlayers } = require("../lib/parse-players");
const playersConfig = require("../players-config");

const UUID_DAT_RE = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.dat$/i;
const IN_MEMORY_TTL_MS = 30000;
let memCache = { expiresAt: 0, payload: null };
let inflightOverlay = null;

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
  await sftp.fastGet(remotePath, tmpFile, { concurrency: 1, chunkSize: 32768 });
  const buf = fs.readFileSync(tmpFile);
  try { fs.unlinkSync(tmpFile); } catch (_) { /* ignore */ }
  return buf;
}

function loadLocalStaticPlayers(rootDir, knownMcNames = {}) {
  const byUuid = {};

  // 1. Load sanitized pre-parsed static player profiles (committed, no coordinates/inventories)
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
    } catch (_) {
      /* ignore malformed static-players.json */
    }
  }

  // 2. Overlay any local ./playerdata/<uuid>.dat files when running locally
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
async function fetchLiveOverlay(basePlayers, localByUuid, timeoutMs = 15000) {
  const started = Date.now();
  const { host, port } = cleanHostPort(process.env.PEBBLE_SFTP_HOST, process.env.PEBBLE_SFTP_PORT);
  const username = (process.env.PEBBLE_SFTP_USER || "").trim();
  const password = process.env.PEBBLE_SFTP_PASSWORD || "";
  const rawWorld = (process.env.PEBBLE_WORLD_DIR || "world").trim().replace(/^\/+|\/+$/g, "");

  if (!host || !username || !password) {
    return null;
  }

  const SftpClient = require("ssh2-sftp-client");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bj-sftp-"));
  const sftp = new SftpClient();
  let stage = "connect";
  let timer = null;

  const work = (async () => {
    await sftp.connect({
      host,
      port,
      username,
      password,
      readyTimeout: 8000,
      retries: 0,
    });

    const userMap = {};
    let prefix = "/";
    stage = "usercache";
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
    stage = "scoreboard";
    const sbRemote = `${prefix}${rawWorld}/data/scoreboard.dat`;
    try {
      const sbBuf = await downloadBuffer(sftp, sbRemote, path.join(tmpDir, "scoreboard.dat"));
      scoreboardMap = parseScoreboardDat(sbBuf);
    } catch (_) {
      const altRemote = prefix === "/" ? `${rawWorld}/data/scoreboard.dat` : `/${rawWorld}/data/scoreboard.dat`;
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

    stage = "done";
    return {
      source: "pebblehost-sftp",
      updatedAt: new Date().toISOString(),
      elapsedMs: Date.now() - started,
      liveSynced: updated.filter((p) => p.hasLiveStats && !p.isStatic).length,
      players: sortAndRankPlayers(updated),
    };
  })();

  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      sftp.end().catch(() => {});
      reject(new Error(`SFTP timed out after ${timeoutMs}ms at stage: ${stage}`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([work, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
    await sftp.end().catch(() => {});
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) { /* ignore */ }
  }
}

function setCacheHeaders(res, maxAgeSec, swrSec) {
  const value = `public, s-maxage=${maxAgeSec}, stale-while-revalidate=${swrSec}`;
  res.setHeader("Cache-Control", value);
  res.setHeader("CDN-Cache-Control", value);
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "Method not allowed" });
  }

  res.setHeader("Content-Type", "application/json; charset=utf-8");

  const rootDir = path.resolve(__dirname, "..");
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
    setCacheHeaders(res, 300, 600);
    return res.status(200).json({
      source: "snapshot-paused",
      updatedAt: snap?.updatedAt || new Date().toISOString(),
      liveSynced: snap?.liveSynced || 0,
      players: pausedPlayers,
    });
  }

  // Global local-only mode: bypass SFTP completely and serve directly from static/local playerdata
  if (playersConfig.useLocalPlayerdataOnly) {
    const hidden = playersConfig.hiddenPlayers || [];
    const localList = Object.values(localByUuid).filter((p) => !matchesPlayerList(hidden, p));
    setCacheHeaders(res, 60, 300);
    return res.status(200).json({
      source: "local-playerdata",
      updatedAt: snap?.updatedAt || new Date().toISOString(),
      liveSynced: 0,
      players: sortAndRankPlayers(localList),
    });
  }

  // Serve warm in-memory cache if fresh (prevents query-string cache-busting from opening SFTP floods)
  if (memCache.payload && Date.now() < memCache.expiresAt) {
    setCacheHeaders(res, 60, 300);
    return res.status(200).json(memCache.payload);
  }

  if (basePlayers.length) {
    try {
      if (!inflightOverlay) {
        inflightOverlay = fetchLiveOverlay(basePlayers, localByUuid, 15000).finally(() => {
          inflightOverlay = null;
        });
      }
      const live = await inflightOverlay;
      if (live && live.players.length) {
        memCache = { expiresAt: Date.now() + IN_MEMORY_TTL_MS, payload: live };
        setCacheHeaders(res, 60, 300);
        return res.status(200).json(live);
      }
    } catch (err) {
      // Log internal SFTP error server-side only; never expose host/port/errors in public JSON
      console.error("PebbleHost SFTP fetch failed:", err?.message || String(err));
    }
  }

  if (snap) {
    const fallbackPlayers = sortAndRankPlayers(applyRosterOverrides(basePlayers, localByUuid));
    const fallbackPayload = {
      source: snap.source || "snapshot",
      updatedAt: snap.updatedAt || new Date().toISOString(),
      liveSynced: snap.liveSynced || 0,
      players: fallbackPlayers,
    };
    memCache = { expiresAt: Date.now() + 15000, payload: fallbackPayload };
    setCacheHeaders(res, 60, 300);
    return res.status(200).json(fallbackPayload);
  }

  setCacheHeaders(res, 30, 120);
  return res.status(200).json({
    source: "none",
    updatedAt: new Date().toISOString(),
    players: [],
  });
};
