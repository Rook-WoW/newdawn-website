import React from 'react';
import { SITE_COPY } from '../config/copy';

const HeroHighlights = () => (
    <ul className="home-highlights" aria-label="Realm highlights">
        {SITE_COPY.highlights.map((item) => (
            <li key={item.label} className="home-highlight wow-panel">
                <span className="home-highlight-value">{item.value}</span>
                <span className="home-highlight-label">{item.label}</span>
            </li>
        ))}
    </ul>
);

export default HeroHighlights;
