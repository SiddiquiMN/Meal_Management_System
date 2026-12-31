import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { hashPassword } from "./password";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_code   TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  email           TEXT NOT NULL UNIQUE,
  phone           TEXT,
  department      TEXT,
  password_hash   TEXT NOT NULL,
  role            TEXT NOT NULL DEFAULT 'EMPLOYEE' CHECK (role IN ('EMPLOYEE', 'HR')),
  active          INTEGER NOT NULL DEFAULT 1,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS meal_types (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  price       INTEGER NOT NULL DEFAULT 0,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  active      INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS weeks (
  start_date        TEXT PRIMARY KEY,
  locked            INTEGER NOT NULL DEFAULT 0,
  deadline_override TEXT
);

CREATE TABLE IF NOT EXISTS menu_items (
  week_start   TEXT NOT NULL,
  day_index    INTEGER NOT NULL,
  meal_type_id INTEGER NOT NULL REFERENCES meal_types(id),
  menu         TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (week_start, day_index, meal_type_id)
);

CREATE TABLE IF NOT EXISTS meal_orders (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users(id),
  order_date   TEXT NOT NULL,
  meal_type_id INTEGER NOT NULL REFERENCES meal_types(id),
  price        INTEGER NOT NULL,
  created_by   INTEGER REFERENCES users(id),
  created_at   TEXT NOT NULL,
  UNIQUE (user_id, order_date, meal_type_id)
);
CREATE INDEX IF NOT EXISTS idx_meal_orders_date ON meal_orders(order_date);

CREATE TABLE IF NOT EXISTS audit_logs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id   INTEGER REFERENCES users(id),
  action     TEXT NOT NULL,
  details    TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS app_meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

function seed(db: Database.Database) {
  const users = db.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number };
  if (users.c === 0) {
    db.prepare(
      "INSERT INTO users (employee_code, name, email, password_hash, role) VALUES (?, ?, ?, ?, 'HR')",
    ).run("HR-001", "HR Admin", "hr@office.local", hashPassword(process.env.INITIAL_HR_PASSWORD ?? "ChangeMe123"));
  }

  const meals = db.prepare("SELECT COUNT(*) AS c FROM meal_types").get() as { c: number };
  if (meals.c === 0) {
    const defaults: [string, number][] = [["Lunch", 120]];
    const insert = db.prepare("INSERT INTO meal_types (name, price, sort_order) VALUES (?, ?, ?)");
    defaults.forEach(([name, price], i) => insert.run(name, price, i + 1));
  }

  // One-time migration from the earlier six-meal prototype to lunch-only.
  const migration = db.prepare("SELECT value FROM app_meta WHERE key = 'single_lunch_v1'").get() as
    | { value: string }
    | undefined;
  if (!migration) {
    db.prepare("UPDATE meal_types SET active = CASE WHEN lower(name) = 'lunch' THEN 1 ELSE 0 END").run();
    db.prepare("INSERT INTO app_meta (key, value) VALUES ('single_lunch_v1', 'done')").run();
  }
}

const g = globalThis as unknown as { __mealDb?: Database.Database };

export function ensureMenuPriceColumn(db: Database.Database) {
  const menuColumns = db.prepare("PRAGMA table_info(menu_items)").all() as { name: string }[];
  if (!menuColumns.some((column) => column.name === "price")) {
    db.exec("ALTER TABLE menu_items ADD COLUMN price INTEGER");
  }
}

export function getDb(): Database.Database {
  if (!g.__mealDb) {
    const file = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "meal.db");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const db = new Database(file);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    db.exec(SCHEMA);
    ensureMenuPriceColumn(db);
    seed(db);
    g.__mealDb = db;
  } else {
    // Hot reload can keep the old SQLite connection alive after a schema update.
    ensureMenuPriceColumn(g.__mealDb);
  }
  return g.__mealDb;
}
