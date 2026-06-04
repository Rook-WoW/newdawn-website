import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbPath = process.env.DATABASE_PATH || path.join(dataDir, 'newdawn.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS news_posts (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    slug        TEXT NOT NULL UNIQUE,
    tag         TEXT NOT NULL DEFAULT 'Update',
    post_date   TEXT NOT NULL,
    title       TEXT NOT NULL,
    summary     TEXT NOT NULL DEFAULT '',
    body        TEXT,
    image       TEXT,
    pinned      INTEGER NOT NULL DEFAULT 0,
    published   INTEGER NOT NULL DEFAULT 1,
    author_id   INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_news_published_date
    ON news_posts (published, post_date DESC);
`);

const userCols = db.prepare(`PRAGMA table_info(users)`).all();
if (!userCols.some((c) => c.name === 'vmangos_account_id')) {
    db.exec(`ALTER TABLE users ADD COLUMN vmangos_account_id INTEGER`);
    db.exec(
        `CREATE UNIQUE INDEX IF NOT EXISTS idx_users_vmangos_account
         ON users (vmangos_account_id) WHERE vmangos_account_id IS NOT NULL`
    );
}

db.exec(`
  CREATE TABLE IF NOT EXISTS wallet_ledger (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    delta             INTEGER NOT NULL,
    reason            TEXT NOT NULL,
    ref_id            TEXT,
    idempotency_key   TEXT UNIQUE,
    created_by        TEXT NOT NULL DEFAULT 'system',
    created_at        TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_wallet_ledger_user
    ON wallet_ledger (user_id, created_at DESC);

  CREATE TABLE IF NOT EXISTS shop_orders (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    item_id           TEXT NOT NULL,
    character_name    TEXT NOT NULL,
    dp_cost           INTEGER NOT NULL,
    status            TEXT NOT NULL DEFAULT 'pending',
    ledger_spend_id   INTEGER REFERENCES wallet_ledger(id),
    detail            TEXT,
    created_at        TEXT NOT NULL DEFAULT (datetime('now')),
    fulfilled_at      TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_shop_orders_user
    ON shop_orders (user_id, created_at DESC);

  CREATE TABLE IF NOT EXISTS donation_products (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    slug         TEXT NOT NULL UNIQUE,
    title        TEXT NOT NULL,
    price_cents  INTEGER NOT NULL,
    currency     TEXT NOT NULL DEFAULT 'USD',
    dp_amount    INTEGER NOT NULL,
    bonus_label  TEXT,
    active       INTEGER NOT NULL DEFAULT 1,
    sort_order   INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS payment_events (
    id                   INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id              INTEGER NOT NULL REFERENCES users(id),
    provider             TEXT NOT NULL,
    provider_payment_id  TEXT NOT NULL,
    product_id           INTEGER REFERENCES donation_products(id),
    amount_cents         INTEGER NOT NULL,
    currency             TEXT NOT NULL DEFAULT 'USD',
    status               TEXT NOT NULL DEFAULT 'pending',
    raw_payload          TEXT,
    created_at           TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at         TEXT,
    UNIQUE (provider, provider_payment_id)
  );
`);

const productCount = db.prepare(`SELECT COUNT(*) AS n FROM donation_products`).get().n;
if (productCount === 0) {
    const insert = db.prepare(
        `INSERT INTO donation_products (slug, title, price_cents, currency, dp_amount, bonus_label, sort_order)
         VALUES (?, ?, ?, 'USD', ?, ?, ?)`
    );
    insert.run('dp-500', '500 Donation Points', 500, 500, null, 1);
    insert.run('dp-1100', '1,100 Donation Points', 1000, 1100, '+10% bonus', 2);
}

export default db;
