const SftpClient = require("ssh2-sftp-client");
const fs = require("fs");
const path = require("path");
const { parsePlayer, sortAndRankPlayers } = require("../lib/parse-players");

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

async function runPool(items, concurrency, worker) {
  const results = [];
  let i = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
  return results;
}

async function fetchFromSftp() {
  const { host, port } = cleanHostPort(process.env.PEBBLE_SFTP_HOST, process.env.PEBBLE_SFTP_PORT);
  const username = (process.env.PEBBLE_SFTP_USER || "").trim();
  const password = process.env.PEBBLE_SFTP_PASSWORD || "";
  const rawWorld = (process.env.PEBBLE_WORLD_DIR || "world").trim().replace(/^\/+|\/+$/g, "");

  if (!host || !username || !password) return null;

  const sftp = new SftpClient();
  await sftp.connect({
    host,
    port,
    username,
    password,
    readyTimeout: 6000,
    retries: 0,
  });

  try {
    // Support either "/world" or "world" depending on SFTP chroot
    let worldDir = `/${rawWorld}`;
    let entries;
    try {
      entries = await sftp.list(`${worldDir}/playerdata`);
    } catch (_) {
      worldDir = rawWorld;
      entries = await sftp.list(`${worldDir}/playerdata`);
    }

    const pdDir = `${worldDir}/playerdata`;
    const statsDir = `${worldDir}/stats`;
    const datFiles = entries.filter((f) => f.type !== "d" && /\.dat$/i.test(f.name));

    const userMap = {};
    try {
      const ucBuf = await sftp.get(worldDir.startsWith("/") ? "/usercache.json" : "usercache.json");
      const list = JSON.parse(ucBuf.toString("utf8"));
      for (const entry of list || []) {
        if (entry?.uuid && entry?.name) {
          userMap[String(entry.uuid).toLowerCase()] = entry.name;
        }
      }
    } catch (_) {
      /* usercache.json optional */
    }

    // Case-insensitive lookup for stats/<uuid>.json
    const statsMap = new Map();
    try {
      const stEntries = await sftp.list(statsDir);
      for (const f of stEntries || []) {
        if (f.type !== "d" && /\.json$/i.test(f.name)) {
          statsMap.set(f.name.toLowerCase(), f.name);
        }
      }
    } catch (_) {
      /* stats folder optional */
    }

    // Concurrency 3 with sequential dat -> stat per worker keeps OpenSSH sessions stable
    let statsLoaded = 0;
    const parsed = await runPool(datFiles, 3, async (file) => {
      const uuid = file.name.replace(/\.dat$/i, "").toLowerCase();
      try {
        const datBuf = await sftp.get(`${pdDir}/${file.name}`);
        let statsObj = null;
        const statName = statsMap.get(`${uuid}.json`);
        if (statName) {
          try {
            const stBuf = await sftp.get(`${statsDir}/${statName}`);
            statsObj = JSON.parse(stBuf.toString("utf8"));
            if (statsObj?.stats) statsLoaded++;
          } catch (_) {
            /* ignore single malformed stat file */
          }
        }
        return parsePlayer(uuid, datBuf, {
          usercacheName: userMap[uuid] || "",
          statsObj,
        });
      } catch (_) {
        return null;
      }
    });

    const players = parsed.filter(Boolean);
    return {
      source: "pebblehost-sftp",
      updatedAt: new Date().toISOString(),
      statsLoaded,
      players: sortAndRankPlayers(players),
    };
  } finally {
    await sftp.end().catch(() => {});
  }
}

function withTimeout(promise, ms) {
  let timer;
  return Promise.race([
    promise.finally(() => clearTimeout(timer)),
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`SFTP timed out after ${ms}ms`)), ms);
    }),
  ]);
}

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  let sftpError = "";
  try {
    const live = await withTimeout(fetchFromSftp(), 20000);
    if (live && live.players.length) {
      res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=3600");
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
