import { artUrl } from './art.js';

const icon = (name) => artUrl(`/icons/features/${name}.jpg`);

/** Donation shop catalog — edit prices and items to match your in-game store */
export const DONATION_SHOP = {
    title: 'Donation Shop',
    subtitle: 'Optional rewards · No pay-to-win',
    lead:
        'Spend donation points on vanity and character services, or contribute with no reward. The realm stays free to play.',
    inGameNote: 'Buy here with Donation Points — vanity items arrive by in-game mail. You can also use /shop in-game when enabled.',
    tokenLabel: 'Donation Points',
    policyShort: 'No gold, gear, levels, or power — ever.',

    categories: [
        { id: 'all', label: 'Browse All', icon: icon('vanilla') },
        { id: 'support', label: 'Support', icon: icon('launcher') },
        { id: 'vanity', label: 'Vanity', icon: icon('classes') },
        { id: 'services', label: 'Character', icon: icon('realmlist') },
    ],

    items: [
        {
            id: 'support-pure',
            category: 'support',
            name: 'Support the realm',
            description: 'Donate with no in-game reward. Helps hosting, development, and patches.',
            icon: icon('vanilla'),
            priceLabel: 'Any amount',
            badge: 'Thank you',
            cosmetic: false,
        },
        {
            id: 'pet',
            category: 'vanity',
            name: 'Non-combat pet',
            description: 'A companion that follows you. No combat benefit.',
            icon: icon('necromancer'),
            priceLabel: 'Varies',
            badge: 'Cosmetic',
            cosmetic: true,
        },
        {
            id: 'tabard',
            category: 'vanity',
            name: 'Tabard',
            description: 'Vanity tabard for your character’s look.',
            icon: icon('paladin'),
            priceLabel: 'Varies',
            badge: 'Cosmetic',
            cosmetic: true,
        },
        {
            id: 'name-change',
            category: 'services',
            name: 'Name change',
            description: 'Rename a character through our supported process.',
            icon: icon('realmlist'),
            priceLabel: 'Varies',
            badge: 'Service',
            cosmetic: false,
        },
        {
            id: 'race-change',
            category: 'services',
            name: 'Race change',
            description: 'Change your character’s race when rules allow.',
            icon: icon('warden'),
            priceLabel: 'Varies',
            badge: 'Service',
            cosmetic: false,
        },
        {
            id: 'faction-change',
            category: 'services',
            name: 'Faction change',
            description: 'Move a character to the other faction.',
            icon: icon('spellbreaker'),
            priceLabel: 'Varies',
            badge: 'Service',
            cosmetic: false,
        },
    ],

    never: [
        'Gold or currency',
        'Gear or loot',
        'Levels or boosts',
        'Combat or economy advantages',
    ],
};

/** @deprecated use DONATION_SHOP — kept for FAQ copy */
export const DONATION_POLICY = {
    title: DONATION_SHOP.title,
    lead: DONATION_SHOP.lead,
    how: 'Donate to receive Donation Points on your account, then buy rewards here for your characters.',
    faq: 'No. The game is free. Optional donations fund the realm. Rewards are pets, tabards, and character services only — never gold, gear, or power.',
};
