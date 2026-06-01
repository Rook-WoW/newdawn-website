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

## Related

- [newdawn-launcher](https://github.com/Rook-WoW/newdawn-launcher) — Electron game launcher
- Manifest / patches — `newdawn-manifest` repo (signed `manifest.json`)
