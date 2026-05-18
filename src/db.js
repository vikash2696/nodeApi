const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

// Ensure the data directory exists
const dataDir = path.join(__dirname, "../data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, "users.db"));

// Enable WAL mode for better performance
db.pragma("journal_mode = WAL");

// Create the users table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    name      TEXT    NOT NULL,
    email     TEXT    NOT NULL UNIQUE,
    age       INTEGER,
    createdAt TEXT    NOT NULL DEFAULT (datetime('now')),
    updatedAt TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`);

module.exports = db;
