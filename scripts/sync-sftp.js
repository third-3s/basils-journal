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

async function downloadBuffer(sftp, remotePath, tmpFile) {
  await sftp.fastGet(remotePath, tmpFile, { concurrency: 16, chunkSize: 32768 });
  const buf = fs.readFileSync(tmpFile);
  try { fs.unlinkSync(tmpFile); } catch (_) { /* ignore */ }
  return buf;
}

async function main() {
  const { host, port } = cleanHostPort(process.env.PEBBLE_SFTP_HOST, process.env.PEBBLE_SFTP_PORT);
  const username = (process.env.PEBBLE_SFTP_USER || "").trim();
  const password = process.env.PEBBLE_SFTP_PASSWORD || "";
  const rawWorld = (process.env.PEBBLE_WORLD_DIR || "world").trim().replace(/^\/+|\/+$/g, "");

  if (!host || !username || !password) {
    console.error("Missing PEBBLE_SFTP_HOST / PEBBLE_SFTP_USER / PEBBLE_SFTP_PASSWORD");
    process.exit(1);
  }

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
    const datFiles = entries.filter((f) => f.type !== "d" && /\.dat$/i.test(f.name));
    console.log(`Found ${datFiles.length} playerdata files in ${pdDir}`);

    const userMap = {};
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

    const players = [];
    for (let i = 0; i < datFiles.length; i++) {
      const file = datFiles[i];
      const uuid = file.name.replace(/\.dat$/i, "").toLowerCase();
      process.stdout.write(`  [${i + 1}/${datFiles.length}] ${file.name}... `);
      try {
        const datBuf = await downloadBuffer(sftp, `${pdDir}/${file.name}`, path.join(tmpDir, `${uuid}.dat`));
        const p = parsePlayer(uuid, datBuf, { usercacheName: userMap[uuid] || "", scoreboardMap });
        players.push(p);
        console.log(`${p.name} (${p.role}, ${p.power} PWR, live=${p.hasLiveStats})`);
      } catch (err) {
        console.log(`skipped (${err.message})`);
      }
    }

    const outPath = path.resolve(__dirname, "..", "players.json");
    const rankedPlayers = sortAndRankPlayers(players);

    // Skip writing when nothing but the timestamp changed (avoids a commit + Vercel redeploy every run)
    try {
      const prev = JSON.parse(fs.readFileSync(outPath, "utf8"));
      if (JSON.stringify(prev.players) === JSON.stringify(rankedPlayers)) {
        console.log("No player changes; players.json left untouched.");
        return;
      }
    } catch (_) {
      /* no previous file */
    }

    const output = {
      source: "pebblehost-sftp",
      updatedAt: new Date().toISOString(),
      liveSynced: players.filter((p) => p.hasLiveStats).length,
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
