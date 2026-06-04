import React from 'react';

const BADGE = {
    raid:    { label: 'Raid Night',   color: '#c8922a' },
    dungeon: { label: 'Dungeon',      color: '#6ab0f5' },
    pvp:     { label: 'PvP',          color: '#e05050' },
    event:   { label: 'World Event',  color: '#c080e0' },
    patch:   { label: 'Patch',        color: '#60c080' },
    custom:  { label: 'Special',      color: '#f0d878' },
};

const WowEventCard = ({ type = 'event', title, date, description, image, href, children }) => {
    const badge = BADGE[type] ?? BADGE.event;
    const Tag = href ? 'a' : 'div';
    const linkProps = href ? { href, className: 'wow-event-card wow-panel wow-panel-framed' } : { className: 'wow-event-card wow-panel wow-panel-framed' };

    return (
        <Tag {...linkProps}>
            <div
                className="wow-event-card-media"
                style={image ? { backgroundImage: `url(${image})` } : undefined}
                aria-hidden="true"
            >
                <div className="wow-event-card-media-shade" />
            </div>

            <div className="wow-event-card-sep" aria-hidden="true">
                <span /><span className="wow-event-card-sep-gem" /><span />
            </div>

            <div className="wow-event-card-body">
                <span className="wow-event-badge" style={{ '--badge': badge.color }}>
                    {badge.label}
                </span>
                <h3 className="wow-event-card-title">{title}</h3>
                {date && <p className="wow-event-card-meta">{date}</p>}
                {description && <p className="wow-event-card-desc">{description}</p>}
                {children}
            </div>
        </Tag>
    );
};

export default WowEventCard;
