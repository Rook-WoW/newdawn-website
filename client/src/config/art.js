/**
 * Site art paths. Drop files into client/public/art/ (served at /art/...).
 * WoW UI icons: client/public/icons/features/ — run `npm run icons:fetch` to refresh.
 * See client/public/art/README.md for screenshot filenames.
 */
const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

export const artUrl = (path) => `${base}${path.startsWith('/') ? path : `/${path}`}`;

/** Prefer user-provided JPG/WEBP; fall back to bundled placeholder SVG */
export const showcaseImage = (name) => ({
    primary: artUrl(`/art/showcase/${name}.jpg`),
    fallback: artUrl(`/art/showcase/${name}.svg`),
});

export const ART = {
    heroDefault: artUrl('/art/hero-default.svg'),
    features: {
        vanilla: artUrl('/art/features/vanilla.jpg'),
        classes: artUrl('/art/features/classes.jpg'),
        quests: artUrl('/art/features/quests.jpg'),
        zones: artUrl('/art/features/zones.jpg'),
        launcher: artUrl('/art/features/launcher.jpg'),
    },
    featuresFallback: {
        vanilla: artUrl('/art/showcase/world.svg'),
        classes: artUrl('/art/showcase/classes.svg'),
        quests: artUrl('/art/showcase/world.svg'),
    },
    showcase: {
        world: showcaseImage('world'),
        classes: showcaseImage('classes'),
        raid: showcaseImage('raid'),
        dungeon: showcaseImage('dungeon'),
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

export const resolveFeatureImage = (key) => ({
    primary: ART.features[key] ?? ART.features.vanilla,
    fallback: ART.featuresFallback[key] ?? ART.featuresFallback.vanilla,
});
