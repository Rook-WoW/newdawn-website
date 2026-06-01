/**
 * Site art paths. Drop files into client/public/art/ (served at /art/...).
 * WoW UI icons: client/public/icons/features/ — run `npm run icons:fetch` to refresh.
 */
const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

export const artUrl = (path) => `${base}${path.startsWith('/') ? path : `/${path}`}`;

export const ART = {
    heroDefault: artUrl('/art/hero-default.svg'),
    features: {
        vanilla: artUrl('/art/features/vanilla.jpg'),
        classes: artUrl('/art/features/classes.jpg'),
        zones: artUrl('/art/features/zones.jpg'),
        launcher: artUrl('/art/features/launcher.jpg'),
    },
    /** Authentic WoW item/spell icons (from npm run icons:fetch) */
    icons: {
        vanilla: artUrl('/icons/features/vanilla.jpg'),
        classes: artUrl('/icons/features/classes.jpg'),
        zones: artUrl('/icons/features/zones.jpg'),
        quests: artUrl('/icons/features/quests.jpg'),
    },
};

export const resolveHeroImage = (siteHeroUrl) =>
    siteHeroUrl || import.meta.env.VITE_HERO_IMAGE || ART.heroDefault;
