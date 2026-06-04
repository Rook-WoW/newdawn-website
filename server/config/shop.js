/**
 * Shop catalog — prices in Donation Points (DP).
 * fulfillment: mail = SOAP send items | service = queued staff action (no Discord)
 * itemEntry: WoW item template id for mail delivery (set yours in .env or here)
 */

const envItem = (key, fallback) => {
    const v = process.env[key];
    if (v === undefined || v === '') return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
};

export const SHOP_ITEMS = [
    {
        id: 'support-pure',
        category: 'support',
        name: 'Support the realm',
        description: 'Donate with no in-game reward. Helps hosting, development, and patches.',
        priceDp: 0,
        purchasable: false,
        fulfillment: 'none',
    },
    {
        id: 'pet',
        category: 'vanity',
        name: 'Non-combat pet',
        description: 'A companion mailed to your character. No combat benefit.',
        priceDp: 500,
        purchasable: true,
        fulfillment: 'mail',
        itemEntry: envItem('SHOP_ITEM_PET', 0),
        badge: 'Cosmetic',
        cosmetic: true,
    },
    {
        id: 'tabard',
        category: 'vanity',
        name: 'Tabard',
        description: 'Vanity tabard mailed to your character.',
        priceDp: 350,
        purchasable: true,
        fulfillment: 'mail',
        itemEntry: envItem('SHOP_ITEM_TABARD', 0),
        badge: 'Cosmetic',
        cosmetic: true,
    },
    {
        id: 'name-change',
        category: 'services',
        name: 'Name change',
        description: 'Request a character rename. Processed automatically when staff tools are linked.',
        priceDp: 800,
        purchasable: true,
        fulfillment: 'service',
        serviceType: 'name_change',
        badge: 'Service',
        cosmetic: false,
    },
    {
        id: 'race-change',
        category: 'services',
        name: 'Race change',
        description: 'Request a race change when rules allow.',
        priceDp: 1200,
        purchasable: true,
        fulfillment: 'service',
        serviceType: 'race_change',
        badge: 'Service',
        cosmetic: false,
    },
    {
        id: 'faction-change',
        category: 'services',
        name: 'Faction change',
        description: 'Request a faction change for an eligible character.',
        priceDp: 1500,
        purchasable: true,
        fulfillment: 'service',
        serviceType: 'faction_change',
        badge: 'Service',
        cosmetic: false,
    },
];

export const getShopItem = (id) => SHOP_ITEMS.find((i) => i.id === id) ?? null;
