import React from 'react';
import ArtImage from './ArtImage';
import SectionHeading from './SectionHeading';
import { ART } from '../config/art';

const SHOWCASE_TILES = [
    {
        key: 'world',
        label: 'True Vanilla world',
        caption: 'Level through familiar Azeroth with Classic+ pacing.',
        image: ART.showcase.world,
    },
    {
        key: 'classes',
        label: 'Custom classes',
        caption: 'Tinker, Necromancer, Warden, and Spellbreaker — live today.',
        image: ART.showcase.classes,
    },
    {
        key: 'raid',
        label: 'Raid nights',
        caption: 'MC, BWL, AQ, and Naxx — guild clears on the realm now.',
        image: ART.showcase.raid,
    },
    {
        key: 'dungeon',
        label: 'Coming dungeons',
        caption: 'New 5-player content is next on the roadmap.',
        image: ART.showcase.dungeon,
    },
];

const VanillaShowcase = () => (
    <section className="home-showcase-section" aria-label="In-game showcase">
        <div className="home-section-inner">
            <SectionHeading
                eyebrow="In Azeroth"
                title="Classic+"
                subtitle="In screenshots"
            />
            <p className="home-showcase-lead">
                Add in-game shots as <code>world.jpg</code>, <code>classes.jpg</code>,{' '}
                <code>raid.jpg</code>, and <code>dungeon.jpg</code> in{' '}
                <code>client/public/art/showcase/</code>.
            </p>
            <div className="home-showcase-grid">
                {SHOWCASE_TILES.map((tile) => (
                    <figure key={tile.key} className="showcase-tile wow-panel wow-panel-framed">
                        <div className="showcase-tile-media">
                            <ArtImage src={tile.image} alt={tile.label} className="showcase-tile-img" />
                            <div className="showcase-tile-shade" aria-hidden="true" />
                        </div>
                        <figcaption className="showcase-tile-caption">
                            <strong>{tile.label}</strong>
                            <span>{tile.caption}</span>
                        </figcaption>
                    </figure>
                ))}
            </div>
        </div>
    </section>
);

export default VanillaShowcase;
