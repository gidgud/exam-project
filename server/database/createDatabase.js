import "dotenv/config";
import bcrypt from "bcrypt";
import db from "./connection.js";

const createMode = process.argv.includes("--create-database");

const sql = `CREATE TABLE IF NOT EXISTS users (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	username TEXT UNIQUE NOT NULL,
	email TEXT UNIQUE NOT NULL,
	role TEXT NOT NULL DEFAULT 'user',
	password_hash TEXT NOT NULL,
	created_at TEXT DEFAULT CURRENT_TIMESTAMP,
	xp INTEGER NOT NULL DEFAULT 0,
	total_wins INTEGER NOT NULL DEFAULT 0,
	total_games INTEGER NOT NULL DEFAULT 0
);

	CREATE TABLE IF NOT EXISTS groups (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	owner_id INTEGER,
	name TEXT NOT NULL,
	invite_code TEXT NOT NULL UNIQUE,
	created_at TEXT DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
);

	CREATE TABLE IF NOT EXISTS users_group (
	group_id INTEGER NOT NULL,
	user_id INTEGER NOT NULL,
	total_wins INTEGER NOT NULL DEFAULT 0,
	total_games INTEGER NOT NULL DEFAULT 0,
	joined_at TEXT DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (group_id, user_id),
	FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
	FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)`;

if (createMode) {
  db.exec(
    "DROP TABLE IF EXISTS users_group; DROP TABLE IF EXISTS groups; DROP TABLE IF EXISTS users;",
  );
}

db.exec(sql);

if (createMode) {
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);

  db.prepare(
    "INSERT INTO users (username, email, role, password_hash) VALUES (?, ?, ?, ?)",
  ).run("admin", "admin@email.com", "admin", passwordHash);
}
