# New Dawn Website

Public site and admin API for the New Dawn WoW Classic+ realm — home, news, features, and account signup.

## Stack

- **Client:** React + Vite (`client/`)
- **Server:** Express + SQLite (`server/`)

## Setup

```bash
cp .env.example .env
npm install
npm run icons:fetch   # optional: WoW-style feature icons
# Add your own screenshots: client/public/art/showcase/*.jpg (see client/public/art/README.md)
npm run dev
```

- Site: http://localhost:5173  
- API: http://localhost:4000  

Default admin (first run only): see `.env.example` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | API + Vite dev (ports 4000 / 5173) |
| `npm run build` | Production client build |
| `npm run start` | Serve API + built client |
| `npm run icons:fetch` | Download feature icons into `client/public/icons/` |

## Production

Set `JWT_SECRET`, `NODE_ENV=production`, and `CLIENT_ORIGIN` to your public URL, then:

```bash
npm run build
npm run start
```

## Documentation

| Doc | Description |
|-----|-------------|
| [docs/platform-vmangos-donations.md](docs/platform-vmangos-donations.md) | **Platform guide:** vMaNGOS unified accounts (SRP/SOAP), Donation Points, shop delivery, admin grants |

**vMaNGOS shop (quick start):** set `VMANGOS_ENABLED=1`, MySQL + SOAP in `.env`, `SOAP.Enabled = 1` in `mangosd.conf`, item IDs in `SHOP_ITEM_PET` / `SHOP_ITEM_TABARD`. Players log in at `/support`, buy with DP, items mail to selected character.

## Related

- [newdawn-launcher](https://github.com/Rook-WoW/newdawn-launcher) — Electron game launcher
- [vmangos/core](https://github.com/vmangos/core) — Vanilla emulator
- [vmangos/wiki](https://github.com/vmangos/wiki) — Server install and configuration
- Manifest / patches — `newdawn-manifest` repo (signed `manifest.json`)
