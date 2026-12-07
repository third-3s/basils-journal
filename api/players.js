const SftpClient = require("ssh2-sftp-client");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { parsePlayer, parseScoreboardDat, sortAndRankPlayers } = require("../lib/parse-players");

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

// Pipelined fastGet to /tmp avoids ssh2-sftp-client's Buffer-mode stream stall on Node 20+
async function downloadBuffer(sftp, remotePath, tmpFile) {
  await sftp.fastGet(remotePath, tmpFile, { concurrency: 16, chunkSize: 32768 });
  const buf = fs.readFileSync(tmpFile);
  try { fs.unlinkSync(tmpFile); } catch (_) { /* ignore */ }
  return buf;
}

async function fetchFromSftp(trace) {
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
    trace.stage = `list(/${rawWorld}/playerdata)`;
    let worldDir = `/${rawWorld}`;
    let entries;
    try {
      entries = await sftp.list(`${worldDir}/playerdata`);
    } catch (_) {
      worldDir = rawWorld;
      trace.stage = `list(${worldDir}/playerdata)`;
      entries = await sftp.list(`${worldDir}/playerdata`);
    }

    const pdDir = `${worldDir}/playerdata`;
    const datFiles = entries.filter((f) => f.type !== "d" && /\.dat$/i.test(f.name));

    const userMap = {};
    trace.stage = "fastGet(usercache.json)";
    try {
      const ucBuf = await downloadBuffer(
        sftp,
        worldDir.startsWith("/") ? "/usercache.json" : "usercache.json",
        path.join(tmpDir, "usercache.json")
      );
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
    trace.stage = `fastGet(${worldDir}/data/scoreboard.dat)`;
    try {
      const sbBuf = await downloadBuffer(
        sftp,
        `${worldDir}/data/scoreboard.dat`,
        path.join(tmpDir, "scoreboard.dat")
      );
      scoreboardMap = parseScoreboardDat(sbBuf);
    } catch (_) {
      /* scoreboard.dat optional */
    }

    const players = [];
    for (let i = 0; i < datFiles.length; i++) {
      const file = datFiles[i];
      trace.stage = `fastGet(dat ${i + 1}/${datFiles.length})`;
      const uuid = file.name.replace(/\.dat$/i, "").toLowerCase();
      try {
        const datBuf = await downloadBuffer(
          sftp,
          `${pdDir}/${file.name}`,
          path.join(tmpDir, `${uuid}.dat`)
        );
        players.push(
          parsePlayer(uuid, datBuf, {
            usercacheName: userMap[uuid] || "",
            scoreboardMap,
          })
        );
      } catch (_) {
        /* skip unreadable .dat */
      }
    }

    trace.stage = "done";
    return {
      source: "pebblehost-sftp",
      updatedAt: new Date().toISOString(),
      elapsedMs: Date.now() - started,
      liveSynced: players.filter((p) => p.hasLiveStats).length,
      scoreboardPlayers: Object.keys(scoreboardMap),
      players: sortAndRankPlayers(players),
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

  const trace = { stage: "init" };
  let sftpError = "";
  try {
    const live = await withTimeout(fetchFromSftp(trace), 22000, trace);
    if (live && live.players.length) {
      res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=1800");
      return res.status(200).json(live);
    }
  } catch (err) {
    sftpError = err?.message || String(err);
    console.error("PebbleHost SFTP fetch failed:", sftpError);
  }

  // Fallback to static players.json snapshot
  try {
    const snapPath = path.join(process.cwd(), "players.json");
    if (fs.existsSync(snapPath)) {
      const snap = JSON.parse(fs.readFileSync(snapPath, "utf8"));
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
      return res.status(200).json(sftpError ? { ...snap, sftpError } : snap);
    }
  } catch (_) {
    /* ignore */
  }

  return res.status(200).json({
    source: "none",
    updatedAt: new Date().toISOString(),
    sftpError: sftpError || undefined,
    players: [],
  });
};
