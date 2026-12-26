import "server-only";
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { seed } from "./seed";

export const DATA_DIR = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR ?? "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('particulier','pro')), name TEXT NOT NULL, company TEXT,
  email TEXT NOT NULL UNIQUE, phone TEXT NOT NULL, city TEXT NOT NULL, about TEXT, password TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cars (
  id INTEGER PRIMARY KEY, owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  brand TEXT NOT NULL, model TEXT NOT NULL, version TEXT, year INTEGER NOT NULL, km INTEGER NOT NULL, fuel TEXT NOT NULL,
  gearbox TEXT NOT NULL, body TEXT NOT NULL, seats INTEGER NOT NULL, doors INTEGER NOT NULL, power INTEGER, color TEXT NOT NULL,
  city TEXT NOT NULL, description TEXT NOT NULL, features TEXT NOT NULL DEFAULT '[]',
  rent_price INTEGER, deposit INTEGER, sale_price INTEGER, search TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','sold')), created_at TEXT NOT NULL,
  rented_until TEXT,
  CHECK (rent_price IS NOT NULL OR sale_price IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS photos (
  id INTEGER PRIMARY KEY, car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE, url TEXT NOT NULL, position INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY, token TEXT NOT NULL UNIQUE, ref TEXT NOT NULL UNIQUE,
  car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE, type TEXT NOT NULL CHECK (type IN ('rent','buy')),
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL,
  start_date TEXT, end_date TEXT, visit_date TEXT, total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','refused','cancelled')),
  created_at TEXT NOT NULL, client_seen TEXT NOT NULL, owner_seen TEXT NOT NULL DEFAULT '',
  returned_on TEXT
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY, request_id INTEGER NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  sender TEXT NOT NULL CHECK (sender IN ('client','owner')), body TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY, request_id INTEGER UNIQUE REFERENCES requests(id) ON DELETE SET NULL,
  car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE, author TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5), comment TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS cars_owner ON cars(owner_id);
CREATE INDEX IF NOT EXISTS cars_status ON cars(status, created_at);
CREATE INDEX IF NOT EXISTS photos_car ON photos(car_id, position);
CREATE INDEX IF NOT EXISTS requests_car ON requests(car_id, status, start_date);
CREATE INDEX IF NOT EXISTS messages_request ON messages(request_id);
CREATE INDEX IF NOT EXISTS reviews_car ON reviews(car_id);
`;

const g = globalThis as unknown as { __driveup?: Database.Database };

export function db() {
  if (g.__driveup) return g.__driveup;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const d = new Database(path.join(DATA_DIR, "driveup.db"));
  d.pragma("journal_mode = WAL");
  d.pragma("foreign_keys = ON");
  d.pragma("busy_timeout = 5000");
  d.exec(SCHEMA);
  // Bases créées avant le suivi des locations.
  for (const [table, col] of [["cars", "rented_until"], ["requests", "returned_on"]])
    if (!(d.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).some((c) => c.name === col)) d.exec(`ALTER TABLE ${table} ADD COLUMN ${col} TEXT`);
  if (process.env.SEED !== "0") {
    d.transaction(() => {
      if (!d.prepare("SELECT 1 FROM users LIMIT 1").get()) seed(d);
    }).immediate();
  }
  return (g.__driveup = d);
}
