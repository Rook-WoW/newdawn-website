import { artUrl } from './art.js';
import { NEW_DAWN_CLASSES } from './copy.js';

const icon = (name) => artUrl(`/icons/features/${name}.jpg`);

/** Large alternating hero blocks (Turtle “New Playable Races” style) */
export const FEATURE_SPOTLIGHTS = [
    {
        id: 'classic-plus',
        eyebrow: 'The foundation',
        title: 'True',
        titleAccent: 'Classic+',
        text: 'We run on a 3.3.5a client for stability — then meticulously strip and retune until pacing, tone, and progression feel like the Vanilla you remember. Not a Wrath leveling curve wearing a Classic badge.',
        bullets: [
            'Level-60 focused journey',
            'Vanilla cadence, modern client quality',
            'Every patch signed and delivered by our launcher',
        ],
        icon: icon('vanilla'),
        iconAlt: 'Classic Plus',
        stat: { value: '3.3.5a', label: 'Meticulously Vanilla' },
    },
    {
        id: 'new-classes',
        eyebrow: 'Characters',
        title: 'Six',
        titleAccent: 'Class Fantasies',
        text: `Roll what Classic never shipped. ${NEW_DAWN_CLASSES} — each designed for our Classic+ level-60 journey, not borrowed from a later expansion.`,
        bullets: [
            'Tinker — engineering, gadgets, and battlefield invention',
            'Necromancer — dark magic and mastery over death',
            'Warden — nature’s sentinel, traps, and relentless control',
            'Spellbreaker — anti-magic warrior, breaking casts and turning mana against foes',
            'Horde Paladins & Alliance Shamans on the creation screen',
        ],
        icons: [
            { src: icon('classes'), alt: 'Tinker' },
            { src: icon('necromancer'), alt: 'Necromancer' },
            { src: icon('warden'), alt: 'Warden' },
            { src: icon('spellbreaker'), alt: 'Spellbreaker' },
        ],
        stat: { value: '4', label: 'Custom classes' },
        reverse: true,
    },
    {
        id: 'world-story',
        eyebrow: 'World & story',
        title: '400+',
        titleAccent: 'New Quests',
        text: 'Original zones and over four hundred new quests weave into the same Classic+ journey — hubs, storylines, and discoveries that make Azeroth feel unexplored again.',
        bullets: [
            'Handcrafted zones beyond retail Classic',
            '400+ original quests and story threads',
            'Content that respects your existing progress',
        ],
        icon: icon('quests'),
        iconAlt: 'Quests',
        stat: { value: '400+', label: 'New quests' },
    },
];

/** Grouped brag grid (Turtle Features dropdown style) */
export const FEATURE_CATEGORIES = [
    {
        id: 'characters',
        name: 'Characters',
        description: 'Custom classes and combos built for Classic+.',
        items: [
            {
                title: 'Tinker',
                text: 'Engineering meets combat — gadgets, bombs, and invention on the front line.',
                icon: icon('classes'),
            },
            {
                title: 'Necromancer',
                text: 'Command undeath and forbidden shadow magic on a Classic-era ruleset.',
                icon: icon('necromancer'),
            },
            {
                title: 'Warden',
                text: 'A nature-bound guardian — traps, resilience, and battlefield control.',
                icon: icon('warden'),
            },
            {
                title: 'Spellbreaker',
                text: 'Break casts, reflect magic, and punish casters who rely on the arcane.',
                icon: icon('spellbreaker'),
            },
            {
                title: 'Cross-faction combos',
                text: 'Horde Paladins and Alliance Shamans at character creation.',
                icon: icon('paladin'),
            },
            {
                title: 'Classic+ tuning',
                text: 'Talents and pacing tuned for a true Vanilla feel at level 60.',
                icon: icon('vanilla'),
            },
        ],
    },
    {
        id: 'world',
        name: 'Zones & world',
        description: 'New land and stories across Azeroth.',
        items: [
            {
                title: 'New zones',
                text: 'Original areas wired into the leveling path and endgame.',
                icon: icon('zones'),
            },
            {
                title: '400+ quests',
                text: 'Fresh hubs, chains, and side content to chase.',
                icon: icon('quests'),
            },
            {
                title: 'Vanilla soul',
                text: 'Familiar Azeroth — not an out-of-era Northrend trip.',
                icon: icon('vanilla'),
            },
        ],
    },
    {
        id: 'client',
        name: 'Launcher & client',
        description: 'Patch, verify, and play from one place.',
        items: [
            {
                title: 'Signed patches',
                text: 'Ed25519-verified manifest — know exactly what you install.',
                icon: icon('launcher'),
            },
            {
                title: 'Addon delivery',
                text: 'Realm addons applied with your patches in one update flow.',
                icon: icon('addons'),
            },
            {
                title: 'Realmlist handled',
                text: 'Connect to play.newdawn.gg automatically after update.',
                icon: icon('realmlist'),
            },
        ],
    },
    {
        id: 'endgame',
        name: 'Raids & dungeons',
        description: 'Classic+ endgame with room to grow.',
        items: [
            {
                title: 'Vanilla raids',
                text: 'MC, BWL, AQ, Naxx — tuned for our Classic+ progression.',
                icon: icon('raids'),
            },
            {
                title: '5-man content',
                text: 'Dungeons that matter from first run to pre-raid gearing.',
                icon: icon('dungeons'),
            },
            {
                title: 'Ongoing updates',
                text: 'Patches and addons ship through the launcher as we expand.',
                icon: icon('launcher'),
            },
        ],
    },
];
