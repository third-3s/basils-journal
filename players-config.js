// Player tracking & roster overrides.
// Match any player by their display name (e.g. "Ungkle"), Minecraft username (e.g. "Noneunnon"), or UUID — case-insensitive.

module.exports = {
  // TEMPORARILY PAUSED: Set to false when the Minecraft server returns to re-enable live PebbleHost SFTP collection.
  // While true, the site serves the saved players.json snapshot without connecting to the server.
  pauseLiveSync: true,

  // Set to true to disable live PebbleHost SFTP tracking for ALL players and read only from ./playerdata/
  useLocalPlayerdataOnly: false,

  // Players listed here stop live SFTP tracking completely and always load static data from ./playerdata/<uuid>.dat.
  // Add a line to freeze a player to their local playerdata file.
  staticPlayers: [
    "Ungkle",
  ],

  // Players listed here are completely removed from the leaderboard and website.
  // Add a line to hide/remove a player.
  hiddenPlayers: [
    "Miki",
    "Klye",
  ],
};
