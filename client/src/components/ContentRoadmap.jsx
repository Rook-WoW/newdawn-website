import React from 'react';
import ArtImage from './ArtImage';
import GameIcon from './GameIcon';
import SectionHeading from './SectionHeading';
import { CONTENT_ROADMAP } from '../config/roadmap';

const RoadmapItem = ({ item, showPriority = false }) => (
    <li className="roadmap-item">
        {item.image && (
            <div className="roadmap-item-media">
                <ArtImage src={item.image} alt="" className="roadmap-item-img" />
            </div>
        )}
        <div className="roadmap-item-body">
            <div className="roadmap-item-badges">
                {showPriority && item.priority != null && (
                    <span className="roadmap-priority" aria-label={`Priority ${item.priority}`}>
                        #{item.priority}
                    </span>
                )}
                {item.phase && (
                    <span className="roadmap-phase">{item.phase}</span>
                )}
                {item.status === 'live' && (
                    <span className="roadmap-status roadmap-status--live">Live</span>
                )}
            </div>
            <div className="roadmap-item-head">
                {item.icon && <GameIcon src={item.icon} alt="" size={40} />}
                <h4 className="roadmap-item-title">{item.title}</h4>
            </div>
            <p className="roadmap-item-blurb">{item.blurb}</p>
        </div>
    </li>
);

const ContentRoadmap = ({
    intro = CONTENT_ROADMAP.intro,
    live = CONTENT_ROADMAP.live,
    upcoming = CONTENT_ROADMAP.upcoming,
}) => (
    <section className="home-roadmap-section" aria-label="Content roadmap">
        <div className="home-section-inner">
            <SectionHeading eyebrow="Content Roadmap" title="Live &" subtitle="Up Next" />
            <p className="home-roadmap-lead">{intro}</p>

            <div className="home-roadmap-split">
                <div className="roadmap-block roadmap-block--live wow-panel wow-panel-framed">
                    <header className="roadmap-block-header">
                        <p className="roadmap-block-eyebrow">{live.eyebrow}</p>
                        <h3 className="roadmap-block-title">
                            {live.title}
                            <span>{live.subtitle}</span>
                        </h3>
                    </header>
                    <ul className="roadmap-list">
                        {live.items.map((item) => (
                            <RoadmapItem key={item.title} item={{ ...item, status: 'live' }} />
                        ))}
                    </ul>
                </div>

                <div className="roadmap-block roadmap-block--upcoming wow-panel-parchment">
                    <header className="roadmap-block-header">
                        <p className="roadmap-block-eyebrow">{upcoming.eyebrow}</p>
                        <h3 className="roadmap-block-title roadmap-block-title--parchment">
                            {upcoming.title}
                            <span>{upcoming.subtitle}</span>
                        </h3>
                    </header>
                    <ul className="roadmap-list">
                        {upcoming.items.map((item) => (
                            <RoadmapItem
                                key={item.title}
                                item={{ ...item, status: 'upcoming' }}
                                showPriority
                            />
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    </section>
);

export default ContentRoadmap;
