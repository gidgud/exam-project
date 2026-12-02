import "dotenv/config";
import bcrypt from "bcrypt";
import db from "./connection.js";

const createMode = process.argv.includes("--create-database");

const sql = `CREATE TABLE IF NOT EXISTS users (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	username TEXT UNIQUE NOT NULL,
	email TEXT UNIQUE NOT NULL ,
	role TEXT NOT NULL DEFAULT 'user',
	password_hash TEXT NOT NULL,
	created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`;

if (createMode) {
  db.exec("DROP TABLE IF EXISTS users;");
}

db.exec(sql);

if (createMode) {
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);

  db.prepare(
    "INSERT INTO users (username, email, role, password_hash) VALUES (?, ?, ?, ?)",
  ).run("admin", "admin@email.com", "admin", passwordHash);
}

console.log("Users table created");
