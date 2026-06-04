# Site artwork

Screenshots and hero art are **not** pulled from the WoW client automatically — add your own captures (in-game shots work best).

## Hero (home page background)

| File | Size | Notes |
|------|------|--------|
| `hero.jpg` or `hero.webp` | 1920×1080+ wide | Set `SITE_HERO_IMAGE=/art/hero.jpg` in `.env` |

If unset, `hero-default.svg` is used.

## Showcase gallery (`showcase/`)

Drop a JPG or WEBP with the **same base name** to replace the placeholder SVG:

| File | Suggested subject |
|------|-------------------|
| `world.jpg` | Open world / leveling zone |
| `classes.jpg` | Custom class or character select |
| `raid.jpg` | Molten Core, BWL, or raid combat |
| `dungeon.jpg` | 5-player instance |

## Feature spotlights (`features/`)

| File | Used for |
|------|----------|
| `vanilla.jpg` | True Classic+ spotlight |
| `classes.jpg` | New classes spotlight |
| `quests.jpg` | 400+ quests spotlight |

## Icons

Run `npm run icons:fetch` from the repo root for WoW spell/item icons (Wowhead CDN). These are small UI textures, not screenshots.
