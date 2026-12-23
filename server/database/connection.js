import Database from "better-sqlite3";

const DB_PATH = process.env.DB_PATH ?? "draw-n-guess.db";
const db = new Database(DB_PATH);

db.pragma("foreign_keys = ON");

export default db;
