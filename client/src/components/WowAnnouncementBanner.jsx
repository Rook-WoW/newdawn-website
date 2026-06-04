import React from 'react';
import { Link } from 'react-router-dom';

const Rule = ({ className = '' }) => (
    <div className={`wow-ann-rule ${className}`} aria-hidden="true">
        <span className="wow-ann-rule-wing" />
        <span className="wow-ann-rule-gem" />
        <span className="wow-ann-rule-wing wow-ann-rule-wing--r" />
    </div>
);

const WowAnnouncementBanner = ({
    eyebrow,
    title,
    description,
    cta,
    ctaLabel = 'Learn More',
    ctaExternal = false,
    image,
    imagePosition = 'right',
    children,
}) => {
    const CtaTag = ctaExternal ? 'a' : Link;
    const ctaProps = ctaExternal
        ? { href: cta, target: '_blank', rel: 'noopener noreferrer' }
        : { to: cta };

    return (
        <div className={`wow-announcement wow-panel wow-panel-framed wow-announcement--img-${imagePosition}`}>
            {image && imagePosition === 'left' && (
                <div className="wow-announcement-art" style={{ backgroundImage: `url(${image})` }}>
                    <div className="wow-announcement-art-vignette wow-announcement-art-vignette--r" />
                </div>
            )}

            <div className="wow-announcement-content">
                {eyebrow && <p className="wow-announcement-eyebrow">{eyebrow}</p>}
                <Rule />
                <h2 className="wow-announcement-title">{title}</h2>
                <Rule className="wow-ann-rule--sub" />
                {description && <p className="wow-announcement-desc">{description}</p>}
                {(cta || children) && (
                    <div className="wow-announcement-actions">
                        {cta && (
                            <CtaTag className="btn-wow" {...ctaProps}>
                                {ctaLabel}
                            </CtaTag>
                        )}
                        {children}
                    </div>
                )}
            </div>

            {image && imagePosition === 'right' && (
                <div className="wow-announcement-art" style={{ backgroundImage: `url(${image})` }}>
                    <div className="wow-announcement-art-vignette" />
                </div>
            )}
        </div>
    );
};

export default WowAnnouncementBanner;
