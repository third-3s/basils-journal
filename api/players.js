const SftpClient = require("ssh2-sftp-client");
const fs = require("fs");
const path = require("path");
const { parsePlayer, sortAndRankPlayers } = require("../lib/parse-players");

async function fetchFromSftp() {
  const host = process.env.PEBBLE_SFTP_HOST;
  const port = Number(process.env.PEBBLE_SFTP_PORT || 2022);
  const username = process.env.PEBBLE_SFTP_USER;
  const password = process.env.PEBBLE_SFTP_PASSWORD;
  const worldDir = (process.env.PEBBLE_WORLD_DIR || "/world").replace(/\/+$/, "");

  if (!host || !username || !password) return null;

  const sftp = new SftpClient();
  await sftp.connect({
    host,
    port,
    username,
    password,
    readyTimeout: 8000,
  });

  try {
    // Optional usercache.json for UUID -> Minecraft username mapping
    const userMap = {};
    try {
      const ucBuf = await sftp.get("/usercache.json");
      const list = JSON.parse(ucBuf.toString("utf8"));
      for (const entry of list || []) {
        if (entry?.uuid && entry?.name) {
          userMap[String(entry.uuid).toLowerCase()] = entry.name;
        }
      }
    } catch (_) {
      /* usercache.json optional */
    }

    const pdDir = `${worldDir}/playerdata`;
    const statsDir = `${worldDir}/stats`;
    const entries = await sftp.list(pdDir);
    const datFiles = entries.filter((f) => f.type === "-" && f.name.endsWith(".dat"));

    const statsSet = new Set();
    try {
      const stEntries = await sftp.list(statsDir);
      for (const f of stEntries) {
        if (f.type === "-" && f.name.endsWith(".json")) statsSet.add(f.name);
      }
    } catch (_) {
      /* stats folder optional */
    }

    const players = [];
    for (const file of datFiles) {
      const uuid = file.name.replace(/\.dat$/i, "").toLowerCase();
      try {
        const datBuf = await sftp.get(`${pdDir}/${file.name}`);
        let statsObj = null;
        const statFile = `${uuid}.json`;
        if (statsSet.has(statFile)) {
          try {
            const stBuf = await sftp.get(`${statsDir}/${statFile}`);
            statsObj = JSON.parse(stBuf.toString("utf8"));
          } catch (_) {
            /* ignore single malformed stat file */
          }
        }
        players.push(
          parsePlayer(uuid, datBuf, {
            usercacheName: userMap[uuid] || "",
            statsObj,
          })
        );
      } catch (_) {
        /* skip unreadable .dat */
      }
    }

    return {
      source: "pebblehost-sftp",
      updatedAt: new Date().toISOString(),
      players: sortAndRankPlayers(players),
    };
  } finally {
    await sftp.end().catch(() => {});
  }
}

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  try {
    const live = await fetchFromSftp();
    if (live) {
      res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
      return res.status(200).json(live);
    }
  } catch (err) {
    console.error("PebbleHost SFTP fetch failed:", err.message);
  }

  // Fallback to static players.json snapshot in repo if SFTP env vars are not set or temporarily unreachable
  try {
    const snapPath = path.join(process.cwd(), "players.json");
    if (fs.existsSync(snapPath)) {
      const snap = JSON.parse(fs.readFileSync(snapPath, "utf8"));
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
      return res.status(200).json(snap);
    }
  } catch (_) {
    /* ignore */
  }

  return res.status(200).json({
    source: "none",
    updatedAt: new Date().toISOString(),
    players: [],
  });
};
