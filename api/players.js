const SftpClient = require("ssh2-sftp-client");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { parseScoreboardDat, overlayLiveScores, sortAndRankPlayers } = require("../lib/parse-players");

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

// Fast live sync: downloads ONLY usercache.json (~1 KB) + world/data/scoreboard.dat (~5 KB)
// and overlays exact live in-game attributes onto the players.json roster (~1-2 seconds total).
// Full .dat roster sync (gear, passives, new players) runs via scripts/sync-sftp.js / GitHub Actions.
async function fetchLiveOverlay(basePlayers, trace) {
  const started = Date.now();
  const { host, port } = cleanHostPort(process.env.PEBBLE_SFTP_HOST, process.env.PEBBLE_SFTP_PORT);
  const username = (process.env.PEBBLE_SFTP_USER || "").trim();
  const password = process.env.PEBBLE_SFTP_PASSWORD || "";
  const rawWorld = (process.env.PEBBLE_WORLD_DIR || "world").trim().replace(/^\/+|\/+$/g, "");

  if (!host || !username || !password) {
    trace.stage = "missing-env";
    return null;
  }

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

    const updated = basePlayers.map((p) =>
      overlayLiveScores(p, {
        usercacheName: userMap[String(p.uuid || "").toLowerCase()] || "",
        scoreboardMap,
      })
    );

    trace.stage = "done";
    return {
      source: "pebblehost-sftp",
      updatedAt: new Date().toISOString(),
      elapsedMs: Date.now() - started,
      liveSynced: updated.filter((p) => p.hasLiveStats).length,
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

  let snap = null;
  try {
    const snapPath = path.join(process.cwd(), "players.json");
    if (fs.existsSync(snapPath)) {
      snap = JSON.parse(fs.readFileSync(snapPath, "utf8"));
    }
  } catch (_) {
    /* ignore */
  }

  const basePlayers = Array.isArray(snap?.players) ? snap.players : [];
  const trace = { stage: "init" };
  let sftpError = "";

  if (basePlayers.length) {
    try {
      const live = await withTimeout(fetchLiveOverlay(basePlayers, trace), 18000, trace);
      if (live && live.players.length) {
        res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=1800");
        return res.status(200).json(live);
      }
    } catch (err) {
      sftpError = err?.message || String(err);
      console.error("PebbleHost SFTP fetch failed:", sftpError);
    }
  }

  if (snap) {
    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    return res.status(200).json(sftpError ? { ...snap, sftpError } : snap);
  }

  return res.status(200).json({
    source: "none",
    updatedAt: new Date().toISOString(),
    sftpError: sftpError || undefined,
    players: [],
  });
};
