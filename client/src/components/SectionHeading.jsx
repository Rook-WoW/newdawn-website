import React from 'react';

const SectionHeading = ({ eyebrow, title, subtitle }) => (
    <div className="section-heading">
        {eyebrow && <p className="section-heading-eyebrow">{eyebrow}</p>}
        <h2 className="wow-section-title">
            {title}
            {subtitle && <span>{subtitle}</span>}
        </h2>
        <div className="wow-section-rule wow-section-rule--winged" aria-hidden="true">
            <span className="wow-section-rule-diamond" />
        </div>
    </div>
);

export default SectionHeading;
