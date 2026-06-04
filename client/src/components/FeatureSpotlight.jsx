import React from 'react';
import ArtImage from './ArtImage';
import GameIcon from './GameIcon';

const FeatureSpotlight = ({ spotlight }) => (
    <article
        className={`feature-spotlight wow-panel ${spotlight.reverse ? 'feature-spotlight--reverse' : ''}`}
    >
        {spotlight.image && (
            <div className="feature-spotlight-bg" aria-hidden="true">
                <ArtImage src={spotlight.image} alt="" />
            </div>
        )}
        <div className="feature-spotlight-visual">
            {spotlight.icons?.length > 0 ? (
                <div className="feature-spotlight-icon-grid" aria-label="Custom classes">
                    {spotlight.icons.map((ic) => (
                        <GameIcon key={ic.alt} src={ic.src} alt={ic.alt} size={48} />
                    ))}
                </div>
            ) : (
                <GameIcon src={spotlight.icon} alt={spotlight.iconAlt} size={72} />
            )}
            {spotlight.stat && (
                <div className="feature-spotlight-stat">
                    <span className="feature-spotlight-stat-value">{spotlight.stat.value}</span>
                    <span className="feature-spotlight-stat-label">{spotlight.stat.label}</span>
                </div>
            )}
        </div>
        <div className="feature-spotlight-body">
            <p className="feature-spotlight-eyebrow">{spotlight.eyebrow}</p>
            <h3 className="feature-spotlight-title">
                {spotlight.title}
                <span>{spotlight.titleAccent}</span>
            </h3>
            <p className="feature-spotlight-text">{spotlight.text}</p>
            {spotlight.bullets?.length > 0 && (
                <ul className="feature-spotlight-bullets">
                    {spotlight.bullets.map((b) => (
                        <li key={b}>{b}</li>
                    ))}
                </ul>
            )}
        </div>
    </article>
);

export default FeatureSpotlight;
