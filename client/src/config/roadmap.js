import { ART, artUrl } from './art.js';

const icon = (name) => artUrl(`/icons/features/${name}.jpg`);

const showcase = (name) => ART.showcase[name];

/** Content roadmap — edit order, titles, and phases as releases ship */
export const CONTENT_ROADMAP = {
    intro: 'What you can log in for today, and what we are building next (in order).',

    live: {
        eyebrow: 'Already in Azeroth',
        title: 'Live',
        subtitle: 'Today',
        items: [
            {
                title: 'True Vanilla Classic+',
                blurb: 'Level-60 pacing and tone from the era you remember.',
                image: showcase('world'),
                icon: icon('vanilla'),
            },
            {
                title: 'New Dawn launcher',
                blurb: 'Signed patches, addons, and realmlist in one update.',
                icon: icon('launcher'),
            },
            {
                title: 'Tinker, Necromancer, Warden, Spellbreaker',
                blurb: 'Four custom classes for the Classic+ journey.',
                image: showcase('classes'),
                icon: icon('classes'),
            },
            {
                title: 'Horde Paladins & Alliance Shamans',
                blurb: 'Cross-faction combos at character creation.',
                icon: icon('paladin'),
            },
            {
                title: '400+ original quests',
                blurb: 'New hubs and chains across Vanilla Azeroth.',
                icon: icon('quests'),
            },
            {
                title: 'Vanilla raid tier',
                blurb: 'MC, BWL, AQ, and Naxx — tuned for Classic+.',
                image: showcase('raid'),
                icon: icon('raids'),
            },
            {
                title: 'Classic PvP & world events',
                blurb: 'Battlegrounds, open-world PvP, and seasonal events.',
                icon: icon('realmlist'),
            },
        ],
    },

    upcoming: {
        eyebrow: 'Development queue',
        title: 'Up',
        subtitle: 'Next',
        items: [
            {
                priority: 1,
                phase: 'Next patch',
                title: 'New world zones',
                blurb: 'Original regions wired into leveling and endgame.',
                image: showcase('world'),
                icon: icon('zones'),
            },
            {
                priority: 2,
                phase: 'In development',
                title: 'New 5-player dungeons',
                blurb: 'Instances from leveling through pre-raid.',
                image: showcase('dungeon'),
                icon: icon('dungeons'),
            },
            {
                priority: 3,
                phase: 'On the horizon',
                title: 'New raid tiers',
                blurb: 'Original 40-player progression for Classic+.',
                image: showcase('raid'),
                icon: icon('raids'),
            },
        ],
    },
};
