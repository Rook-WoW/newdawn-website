/**
 * Fetches a small set of WoW spell/item icons (JPEG) into client/public/icons/.
 *
 * Source: Wowhead CDN (wow.zamimg.com) — Blizzard artwork.
 * For a pack you can self-host with clearer terms, see:
 * https://barrens.chat/viewtopic.php?f=5&t=901 (Classic icons, non-commercial + attribution)
 *
 * Usage: npm run icons:fetch
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'client', 'public', 'icons', 'features');

const ICONS = {
    vanilla: 'achievement_level_60',
    classes: 'inv_gizmo_02',
    zones: 'inv_misc_map_01',
    quests: 'inv_misc_book_11',
    paladin: 'classicon_paladin',
    necromancer: 'spell_shadow_animatedead',
    warden: 'spell_nature_spiritwolf',
    spellbreaker: 'spell_arcane_arcaneresilience',
    launcher: 'inv_misc_gear_01',
    addons: 'inv_misc_bag_08',
    realmlist: 'spell_arcane_portalstormwind',
    raids: 'achievement_boss_ragnaros',
    dungeons: 'achievement_dungeon_naxxramas',
};

const BASE = 'https://wow.zamimg.com/images/wow/icons/large';

fs.mkdirSync(outDir, { recursive: true });

for (const [name, file] of Object.entries(ICONS)) {
    const url = `${BASE}/${file}.jpg`;
    const dest = path.join(outDir, `${name}.jpg`);
    const res = await fetch(url);
    if (!res.ok) {
        console.error(`Failed ${name}: ${res.status} ${url}`);
        process.exitCode = 1;
        continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
    console.log(`Wrote ${dest}`);
}

console.log('\nIcons are Blizzard artwork. Consider barrens.chat pack + footer credit for fan-site use.');
