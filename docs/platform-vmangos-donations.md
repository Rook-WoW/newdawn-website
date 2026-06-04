# New Dawn platform guide (vMaNGOS + website + Donation Points)

This document is the long-term reference for how **website accounts**, **vMaNGOS game login**, **Donation Points (DP)**, **payments**, **giveaways**, and **bug bounties** fit together. It is written for the current stack in this repo (Express + SQLite website, vMaNGOS realm) and should be updated when implementation lands.

**Related repos (outside this tree):**

- [newdawn-launcher](https://github.com/Rook-WoW/newdawn-launcher) — client launcher
- [vmangos/core](https://github.com/vmangos/core) — Vanilla emulator
- [vmangos/wiki](https://github.com/vmangos/wiki) — install and ops

---

## Table of contents

1. [Design principles](#1-design-principles)
2. [System overview](#2-system-overview)
3. [vMaNGOS: databases and auth](#3-vmangos-databases-and-auth)
4. [Unified accounts (website = game)](#4-unified-accounts-website--game)
5. [Website database (to implement)](#5-website-database-to-implement)
6. [Donation Points ledger](#6-donation-points-ledger)
7. [Payments (real money → DP)](#7-payments-real-money--dp)
8. [Shop and fulfillment](#8-shop-and-fulfillment)
9. [Giveaways](#9-giveaways)
10. [Bug bounties](#10-bug-bounties)
11. [Internal API (game ↔ website)](#11-internal-api-game--website)
12. [Environment variables](#12-environment-variables)
13. [vMaNGOS server configuration](#13-vmangos-server-configuration)
14. [Security and operations](#14-security-and-operations)
15. [Legal and payment processors](#15-legal-and-payment-processors)
16. [Implementation phases](#16-implementation-phases)
17. [Anti-patterns (how projects get hurt)](#17-anti-patterns-how-projects-get-hurt)
18. [This repository file map](#18-this-repository-file-map)

---

## 1. Design principles

These rules should not be broken without a deliberate migration plan.

| # | Rule |
|---|------|
| 1 | **`users.id` (website) is the canonical wallet key.** Link to vMaNGOS via `vmangos_account_id` on `realmd.account.id`. |
| 2 | **`username` is the shared login name** on web and in-game (same validation rules on both sides). |
| 3 | **Real money and DP are separate layers.** USD/EUR → `payment_events`; DP → `wallet_ledger` only. |
| 4 | **DP is closed-loop:** vanity and character services only — no gold, gear, levels, power, RMT, or cash-out. See `client/src/config/donation.js`. |
| 5 | **Ledger is append-only.** Balance = `SUM(delta)`. No direct “set balance” updates. |
| 6 | **Every DP change has a `reason` + optional `idempotency_key`.** Required for webhooks, giveaways, bounties, refunds. |
| 7 | **Game login uses vMaNGOS SRP (`v`, `s`).** Do not rely on `sha_pass_hash` or raw SQL password inserts (removed in modern vMaNGOS). |

---

## 2. System overview

```mermaid
flowchart TB
  subgraph client [Player]
    WEB[Website /support /shop UI]
    GAME[WoW client + /shop]
  end

  subgraph website [newdawn-website API]
    USERS[(users SQLite)]
    LEDGER[(wallet_ledger)]
    PAY[(payment_events)]
    USERS --> LEDGER
    PAY -->|verified credit| LEDGER
  end

  subgraph vmangos [vMaNGOS]
    REALM[realmd - SRP auth]
    MANGOS[mangosd - world + SOAP]
    REALMDB[(MySQL realmd.account)]
    MANGOS --> REALMDB
    REALM --> REALMDB
  end

  WEB --> USERS
  WEB --> PAY
  GAME --> REALM
  GAME --> MANGOS
  MANGOS -->|internal API spend / balance| website
  website -->|SOAP account create| MANGOS
```

**Three layers:**

1. **Money** — PayPal, Stripe, Ko-fi, etc. → `payment_events`
2. **Points** — DP grants/spends → `wallet_ledger`
3. **Fulfillment** — in-game `/shop`, GM tools, or scripts after a successful ledger spend

---

## 3. vMaNGOS: databases and auth

### 3.1 MySQL databases (typical install)

| Database | Purpose |
|----------|---------|
| **realmd** | Accounts, realms, bans (`sql/logon.sql`) |
| **characters** | Characters, inventory, etc. |
| **mangos** | World content |
| **logs** | Server logs (optional) |

Connection strings live in `realmd.conf` and `mangosd.conf` (`LoginDatabase.Info`, etc.). See [vmangos wiki - Getting it working](https://github.com/vmangos/wiki/wiki/Getting-it-working).

### 3.2 `realmd.account` (login identity)

Modern vMaNGOS stores **SRP-6 verifiers**, not reversible passwords. Relevant fields (from [vmangos/core `sql/logon.sql`](https://github.com/vmangos/core/blob/master/sql/logon.sql)):

| Field | Notes |
|-------|--------|
| `id` | Auto-increment; use as `vmangos_account_id` on the website |
| `username` | `varchar(32)`, unique — **must match** website `users.username` |
| `v`, `s` | SRP verifier and salt (hex strings). Required for game login |
| `email` | Can mirror website email |
| `gmlevel` | Legacy; staff ranks often use **`account_access`** instead |
| `locked`, `banned`, `failed_logins` | Security / lockout |

**There is no `sha_pass_hash` in current schema.** Inserting only a SHA1 hash into MySQL will **not** let players log in. The core maintainer direction: use **SOAP** `account create` so mangosd generates correct `v` and `s` ([issue #1283](https://github.com/vmangos/core/issues/1283)).

### 3.3 SRP authentication (why web bcrypt ≠ game login)

- **Game client** authenticates via SRP against `realmd` using `v` and `s`.
- **This website** currently stores **bcrypt** in SQLite (`server/routes/auth.js`) for web login only.
- **Both can use the same password** only if, at registration, you also create the vMaNGOS account with that same plaintext password (via SOAP). The stored formats differ; they are not copy-paste compatible hashes.

**Password change** must update **both**:

1. Website `users.password_hash` (bcrypt)
2. vMaNGOS account (console `account set password <user> <pass>` or equivalent SOAP/command)

### 3.4 Staff / GM levels

Use `account_access` (realm-scoped GM levels) per your vMaNGOS version. Website `users.role = 'admin'` is **only** for the news CMS — not game GM. Keep game staff in vMaNGOS tables/commands.

---

## 4. Unified accounts (website = game)

### 4.1 Canonical identity

| Field | Website (`users`) | vMaNGOS (`realmd.account`) |
|-------|-------------------|----------------------------|
| Login name | `username` (3–24, `[a-zA-Z0-9_]`) | `username` (max 32 — align rules) |
| Email | `email` | `email` (optional sync) |
| Web password | `password_hash` (bcrypt) | — |
| Game password | — | SRP `v`, `s` (via SOAP create) |
| Stable ID | `users.id` | `account.id` → store as `users.vmangos_account_id` |

**Website signup is the only public registration path.** Do not run a second legacy registration site that writes MySQL directly.

### 4.2 Registration flow (target)

```mermaid
sequenceDiagram
  participant U as Player
  participant W as Website API
  participant S as mangosd SOAP
  participant R as realmd MySQL

  U->>W: POST /api/auth/register
  W->>W: Validate username/email/password
  W->>S: account create USERNAME PASSWORD
  S->>R: Insert account with v,s
  S-->>W: OK / fail
  alt SOAP success
    W->>W: INSERT users + vmangos_account_id
    W-->>U: JWT + success
  else SOAP fail
    W-->>U: Error (do not leave orphan website row)
  end
```

**Ordering / failure:**

- Prefer: call SOAP **first**, then insert website user with returned `account.id`.
- If SOAP succeeds but DB insert fails: log and queue cleanup (delete account via GM or scripted rollback).
- Never insert into `realmd.account` by hand unless you use the same SRP generation as the core (SOAP is simpler and safer).

### 4.3 Username rules (keep in sync)

Current website validation (`server/routes/auth.js`):

```text
^[a-zA-Z0-9_]{3,24}$
```

vMaNGOS allows up to **32** characters. Pick one policy and enforce it in:

- Website register/login
- SOAP `account create` pre-check
- Launcher copy

### 4.4 Bans and locks

When banning a player:

1. vMaNGOS: `account banned` / `account set locked` (or DB + reload per your ops practice)
2. Website: flag user (e.g. `banned_at`) and reject JWT / wallet spend

Game and web should agree on the same `username` / `vmangos_account_id`.

---

## 5. Website database (to implement)

Today (`server/db.js`) has `users` and `news_posts` only. Add the following when building the wallet (migration SQL or `db.exec` blocks).

### 5.1 Extend `users`

```sql
ALTER TABLE users ADD COLUMN vmangos_account_id INTEGER UNIQUE;
-- optional:
-- ALTER TABLE users ADD COLUMN banned_at TEXT;
-- ALTER TABLE users ADD COLUMN email_verified_at TEXT;
```

### 5.2 `wallet_ledger`

```sql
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
```

**`reason` examples:**

| reason prefix | Example |
|---------------|---------|
| `donation:` | `donation:paypal:TXN123` |
| `shop:` | `shop:pet_owl` |
| `giveaway:` | `giveaway:launch-2026-04` |
| `bounty:` | `bounty:github-142` |
| `refund:` | `refund:paypal:TXN123` |
| `admin:` | `admin:ticket-991` |

### 5.3 `donation_products`

Fixed bundles (processor-friendly descriptors):

```sql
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
```

Example rows (adjust pricing later):

| slug | title | price_cents | dp_amount |
|------|-------|-------------|-----------|
| `dp-500` | 500 Donation Points | 500 | 500 |
| `dp-1100` | 1,100 Donation Points (+10%) | 1000 | 1100 |
| `support-0` | Support the realm (no DP) | — | 0 |

### 5.4 `payment_events`

```sql
CREATE TABLE IF NOT EXISTS payment_events (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id              INTEGER NOT NULL REFERENCES users(id),
  provider             TEXT NOT NULL,
  provider_payment_id  TEXT NOT NULL,
  product_id           INTEGER REFERENCES donation_products(id),
  amount_cents         INTEGER NOT NULL,
  currency             TEXT NOT NULL DEFAULT 'USD',
  status               TEXT NOT NULL CHECK (status IN (
    'pending', 'completed', 'failed', 'refunded', 'disputed'
  )),
  raw_payload          TEXT,
  created_at           TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at         TEXT,
  UNIQUE (provider, provider_payment_id)
);
```

**Credit DP only when:**

- `status = 'completed'`
- Ledger insert with `idempotency_key = donation:{provider}:{provider_payment_id}` succeeds (no duplicate)

### 5.5 `shop_orders` (optional, recommended)

```sql
CREATE TABLE IF NOT EXISTS shop_orders (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id         INTEGER NOT NULL REFERENCES users(id),
  item_id         TEXT NOT NULL,
  dp_cost         INTEGER NOT NULL,
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending', 'fulfilled', 'cancelled', 'failed'
  )),
  ledger_spend_id INTEGER REFERENCES wallet_ledger(id),
  fulfilled_at    TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### 5.6 Balance query

```sql
SELECT COALESCE(SUM(delta), 0) AS balance
FROM wallet_ledger
WHERE user_id = ?;
```

---

## 6. Donation Points ledger

### 6.1 Grant types

| Source | Who triggers | Ledger `reason` |
|--------|--------------|-----------------|
| Paid donation | Webhook or admin after verification | `donation:...` |
| Shop purchase | Player `/shop` or web | `shop:...` (negative delta) |
| Giveaway | Staff / event script | `giveaway:...` |
| Bug bounty | Staff after fix ships | `bounty:...` |
| Chargeback / refund | Automated or admin | `refund:...` (negative) |
| Manual correction | Admin only, rare | `admin:...` |

### 6.2 Idempotency

Any automated path (payment webhook, game spend API) **must** send a stable `idempotency_key`. Retries must not double-credit or double-charge.

### 6.3 Chargebacks

Policy (publish on site):

- DP has no cash value.
- Disputed card payments may trigger a **negative** ledger entry up to the credited amount.
- If balance is insufficient, freeze shop spending until resolved.

---

## 7. Payments (real money → DP)

### 7.1 Player-facing flow

1. Logged-in user selects a **`donation_products`** bundle on `/support`.
2. Redirect to processor (`SITE_DONATE_URL` or per-product checkout).
3. On **confirmed** payment → one `payment_events` row + one `wallet_ledger` credit.

### 7.3 Manual phase (acceptable early)

1. Player pays via Ko-fi / PayPal.
2. Player opens ticket with **username + transaction ID**.
3. Admin verifies → inserts ledger row with `idempotency_key` tied to transaction ID.
4. Same tables as automated webhooks later.

### 7.4 Processor notes

- Sell **named bundles** (“500 Donation Points”), not “buy gold.”
- Statement descriptor: e.g. `New Dawn DP` — avoid “WoW” / “gold.”
- Unofficial server + virtual credits = **high-risk** for PayPal/Stripe; ledger + vanity-only policy reduces operational pain but not zero risk.
- Do **not** use PayPal Friends & Family for commercial DP sales.

### 7.5 Website config today

- `SITE_DONATE_URL` in `.env` → exposed via `server/routes/public.js` → `SupportPage` / `DonationShop`
- Catalog copy: `client/src/config/donation.js` (add numeric `priceDp` per item when ready)

---

## 8. Shop and fulfillment

### 8.1 Catalog policy (already in repo)

Allowed: pets, tabards, name/race/faction services, pure support.  
Never: gold, gear, levels, power (`DONATION_SHOP.never`).

### 8.2 Spend flow (in-game `/shop`)

```mermaid
sequenceDiagram
  participant G as mangosd / shop script
  participant A as Website internal API
  participant L as wallet_ledger

  G->>A: POST /internal/wallet/spend (user, item, cost, idempotency_key)
  A->>L: INSERT negative delta if balance OK
  A-->>G: 200 OK + order id
  G->>G: Deliver item (mail, script, DB flag)
  alt delivery fails
    G->>A: POST compensating credit (rollback reason)
  end
```

**Rule:** Game never deducts DP locally without API confirmation (or shared DB transaction you fully control).

### 8.3 Web shop UI

- Shows catalog from `donation.js` (+ API prices when implemented).
- Logged-in balance from `GET /api/wallet` (not hardcoded “In-game” forever).
- Purchases that need manual steps can still say “Redeem via Discord” until automation exists.

---

## 9. Giveaways

### 9.1 Policy (publish)

- Eligibility: active account, one entry per person per event.
- Prizes: DP only (same vanity rules).
- Winners posted publicly.

### 9.2 Operations

1. Create event id: `launch-2026-04`.
2. Draw winners (tool or script).
3. For each winner: ledger row `giveaway:launch-2026-04`, `created_by: admin:{id}`.
4. Announce in Discord / news.

No separate “giveaway currency.”

---

## 10. Bug bounties

### 10.1 Tier table (example — set your numbers)

| Severity | Examples | DP reward |
|----------|----------|-----------|
| None | Duplicate, not reproducible, design debate | 0 |
| Low | Typo, minor UI | 25–100 |
| Medium | Quest soft-lock, class bug | 100–500 |
| High | Crash, exploit, economy issue | 500–2000 |
| Critical | Duplication, auth bypass | High + private handling |

### 10.2 Rules

- **First valid report** wins (timestamp in GitHub/Discord tracker).
- Pay when fix is in **patch notes**, not on first message.
- Security issues: no public exploit steps; credit reporter in changelog.
- Ledger: `bounty:issue-142`, link `ref_id` to tracker URL.

---

## 11. Internal API (game ↔ website)

**Not implemented yet.** Suggested contract (HTTPS, server-to-server only):

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/internal/wallet/:vmangosAccountId` | Balance + recent ledger (admin/debug) |
| `POST` | `/api/internal/wallet/spend` | Body: `userId`, `itemId`, `dpCost`, `idempotencyKey` |
| `POST` | `/api/internal/wallet/credit` | Restricted: payment worker or admin service account only |

**Auth:** shared secret header e.g. `X-Internal-Key: <long random>` — rotate via env.  
**Never** expose internal routes on the public internet without IP allowlist or private network.

Resolve player identity:

```text
vmangos account.id  ↔  users.vmangos_account_id
vmangos account.username  ↔  users.username
```

---

## 12. Environment variables

### 12.1 Existing (this repo)

| Variable | Purpose |
|----------|---------|
| `JWT_SECRET` | Website session |
| `DATABASE_PATH` | SQLite path |
| `SITE_DONATE_URL` | External checkout link |
| `SITE_DISCORD_URL` | Support / redeem |
| `ADMIN_*` | Bootstrap admin |

### 12.2 To add when implementing

| Variable | Purpose |
|----------|---------|
| `VMANGOS_SOAP_HOST` | e.g. `127.0.0.1` |
| `VMANGOS_SOAP_PORT` | e.g. `7878` |
| `VMANGOS_SOAP_USER` | GM account with SOAP rights (often uppercase) |
| `VMANGOS_SOAP_PASSWORD` | SOAP GM password |
| `INTERNAL_API_KEY` | Game ↔ website HMAC/secret |
| `PAYMENT_WEBHOOK_SECRET` | Stripe/PayPal signature verification |
| `SITE_DP_POLICY_URL` | Public terms URL (optional) |

Keep SOAP credentials **only on the server**, never in Vite client env.

---

## 13. vMaNGOS server configuration

### 13.1 SOAP (account creation from website)

In `mangosd.conf`:

```ini
SOAP.Enabled = 1
```

Default port is often **7878**. Restart mangosd after changes.

Create a dedicated GM account for the website (in mangosd console):

```text
account create SOAPUSER <strong-password>
account set gmlevel SOAPUSER 3
```

Use that account’s credentials in `VMANGOS_SOAP_*`. Restrict SOAP to localhost or VPN.

**Node.js example** (server-side registration service):

```js
import soap from 'soap'; // or raw HTTP RPC per your stack

const client = await soap.createClientAsync(`http://${host}:${port}/?wsdl`, {
  wsdl_options: { /* ... */ },
});
// MaNGOS-style RPC often uses SoapClient(NULL, { location, uri: 'urn:MaNGOS', style: SOAP_RPC, login, password })
// Command: account create <username> <password>
```

Reference: [vmangos issue #1283](https://github.com/vmangos/core/issues/1283), [MaNGOS SOAP PHP example](https://github.com/azerothcore/azerothcore-classic/blob/master/contrib/soap/example.php).

### 13.2 Realmlist

Ensure `realmd.realmlist` matches public host (`SITE_REALMLIST` on the site).

### 13.3 In-game shop command

Document your custom `/shop` implementation in the **game repo** (not this website): which items map to `donation.js` `id`s and DP costs.

---

## 14. Security and operations

- **Rate-limit** `/api/auth/register`, login, wallet spend.
- **Audit** all `created_by` admin grants.
- **Backup** SQLite + MySQL `realmd` on schedule.
- **Migrate** SQLite → Postgres when concurrent writes or HA matter; schemas above transfer cleanly.
- **Secrets:** rotate `JWT_SECRET`, `INTERNAL_API_KEY`, SOAP password on compromise.
- **Logs:** never log plaintext passwords or full payment payloads in production.

---

## 15. Legal and payment processors

Not legal advice. Operational checklist:

- Publish **Terms of Service** + **Virtual goods / DP policy** (no cash value, no refunds except where required, chargeback handling).
- Keep **payment_events** export for accounting/tax.
- Do not sell power; stay aligned with `DONATION_SHOP.never`.
- Blizzard IP: unofficial server remains a business/reputational risk separate from payment choice.

---

## 16. Implementation phases

| Phase | Deliverable | Depends on |
|-------|-------------|------------|
| **0** | This document + public policy page | — |
| **1** | `wallet_ledger` + admin grant API + `vmangos_account_id` on users | SQLite migration |
| **2** | SOAP registration on signup; link `account.id` | mangosd SOAP |
| **3** | `donation_products` + manual DP credit workflow | Phase 1 |
| **4** | Logged-in balance on `/support`; `priceDp` in catalog | Phase 1 |
| **5** | Payment webhooks → `payment_events` → ledger | Processor account |
| **6** | Internal spend API + in-game `/shop` | Game scripts |
| **7** | Giveaway/bounty admin UI tied to event/issue ids | Phase 1 |

---

## 17. Anti-patterns (how projects get hurt)

| Mistake | Consequence |
|---------|-------------|
| Insert `sha_pass_hash` or random `v`/`s` in MySQL | Accounts cannot log in to game |
| Website register without SOAP `account create` | Web login works, game login fails |
| Two registration sites | Duplicate usernames, split identity |
| bcrypt hash copied to `realmd.account` | Game auth broken |
| Direct balance UPDATE | No audit trail, dispute losses |
| Double webhook without idempotency | Free DP |
| F&F PayPal for shop | ToS violation, no protection |
| DP tradable between players | RMT and fraud |
| Game deducts DP without ledger | Desync and support nightmares |
| `users.role` admin = in-game GM | Security incident |

---

## 18. This repository file map

| Area | Path |
|------|------|
| Auth (website bcrypt) | `server/routes/auth.js` |
| SQLite schema | `server/db.js` |
| Public site config API | `server/routes/public.js` |
| Shop catalog (client) | `client/src/config/donation.js` |
| Shop UI | `client/src/components/DonationShop.jsx`, `client/src/pages/SupportPage.jsx` |
| Shop styles | `client/src/styles/shop.css` |
| Donate URL env | `.env.example` → `SITE_DONATE_URL` |
| Policy copy | `DONATION_POLICY` in `donation.js`, FAQ in `client/src/config/copy.js` |

**Not in this repo (document in game/ops runbooks):**

- vMaNGOS `mangosd.conf` / `realmd.conf`
- `/shop` command implementation
- DP delivery scripts (mail, items, race change flags)

---

## 19. Implemented in this repo (website)

| Feature | Status |
|---------|--------|
| SQLite `wallet_ledger`, `shop_orders`, `donation_products` | Done |
| `users.vmangos_account_id` link to `realmd.account.id` | Done |
| Register/login → SOAP `account create` + MySQL link | Done when `VMANGOS_ENABLED=1` |
| `GET /api/wallet/balance`, `/api/shop/characters`, `POST /api/shop/purchase` | Done |
| Mail fulfillment via SOAP `send items` | Done (set `SHOP_ITEM_*`) |
| Character services → `shop_orders` status `queued` | Done (staff applies in-game) |
| Admin `POST /api/admin/wallet/grant` | Done |
| Web shop UI with balance + character picker | Done (`/support`, `/shop`) |

---

## Changelog

| Date | Change |
|------|--------|
| 2026-06-04 | Initial platform doc for vMaNGOS + DP system |
| 2026-06-04 | Website integration: MySQL + SOAP + wallet API + shop purchase UI |
