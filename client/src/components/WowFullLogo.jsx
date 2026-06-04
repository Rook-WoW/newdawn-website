import React from 'react';
import WowCrest from './WowCrest';

const Rule = () => (
    <div className="wow-logo-rule" aria-hidden="true">
        <span className="wow-logo-rule-wing" />
        <span className="wow-logo-rule-gem" />
        <span className="wow-logo-rule-wing wow-logo-rule-wing--r" />
    </div>
);

const WowFullLogo = ({
    title = 'New Dawn',
    eyebrow = 'World of Warcraft',
    tagline = 'Classic+ · Free to Play',
    size = 'md',
    as: Tag = 'div',
}) => {
    const crestSize = { sm: 56, md: 88, lg: 128 }[size] ?? 88;

    return (
        <Tag className={`wow-full-logo wow-full-logo--${size}`}>
            <p className="wow-full-logo-eyebrow">{eyebrow}</p>
            <Rule />
            <div className="wow-full-logo-crest-wrap">
                <div className="wow-full-logo-crest-ring" />
                <WowCrest size={crestSize} />
            </div>
            <Rule />
            <strong className="wow-full-logo-title">{title}</strong>
            <Rule />
            {tagline && <p className="wow-full-logo-tagline">{tagline}</p>}
        </Tag>
    );
};

export default WowFullLogo;
