import React from 'react';
import { Link } from 'react-router-dom';
import GameIcon from './GameIcon';
import SectionHeading from './SectionHeading';
import { artUrl } from '../config/art';

const TEASER_LINKS = [
    { hash: 'characters', label: 'Custom classes', icon: artUrl('/icons/features/classes.jpg') },
    { hash: 'client', label: 'Launcher', icon: artUrl('/icons/features/launcher.jpg') },
    { hash: 'endgame', label: 'Raids & dungeons', icon: artUrl('/icons/features/raids.jpg') },
];

const HomeFeaturesTeaser = () => (
    <section className="home-teaser-section" aria-label="More about the realm">
        <div className="home-section-inner home-teaser-inner wow-panel wow-panel-framed">
            <SectionHeading
                eyebrow="Explore"
                title="Go"
                subtitle="Deeper"
            />
            <p className="home-teaser-text">
                See how each custom class plays, how the launcher keeps you patched, and what awaits in
                raids and dungeons — your full realm guide is one click away.
            </p>
            <div className="home-teaser-links">
                {TEASER_LINKS.map((item) => (
                    <Link
                        key={item.hash}
                        to={`/features#${item.hash}`}
                        className="home-teaser-link"
                    >
                        <GameIcon src={item.icon} alt="" size={36} />
                        <span>{item.label}</span>
                    </Link>
                ))}
            </div>
            <Link to="/features" className="btn-wow btn-wow-outline">
                Explore all features
            </Link>
        </div>
    </section>
);

export default HomeFeaturesTeaser;
