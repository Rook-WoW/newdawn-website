import React from 'react';

const WowCrest = ({ size = 40, className = '' }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
    >
        <defs>
            <radialGradient id="nd-fill" cx="38%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#f8e890" />
                <stop offset="42%" stopColor="#c8922a" />
                <stop offset="100%" stopColor="#3a2008" />
            </radialGradient>
            <radialGradient id="nd-inner-fill" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(255,220,100,0.18)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
            <filter id="nd-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="1.5" result="blur" />
                <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>

        {/* Outer decorative ring */}
        <circle cx="20" cy="20" r="19" fill="none" stroke="#f8e4a0" strokeWidth="0.6" opacity="0.55" />

        {/* Main crest fill */}
        <circle cx="20" cy="20" r="17" fill="url(#nd-fill)" />

        {/* Inner highlight overlay */}
        <circle cx="20" cy="20" r="17" fill="url(#nd-inner-fill)" />

        {/* Inner ring */}
        <circle cx="20" cy="20" r="13.5" fill="none" stroke="rgba(255,200,80,0.22)" strokeWidth="0.8" />

        {/* Cardinal tick marks */}
        <line x1="20" y1="1.5" x2="20" y2="5" stroke="#f8e4a0" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="20" y1="35" x2="20" y2="38.5" stroke="#f8e4a0" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="1.5" y1="20" x2="5" y2="20" stroke="#f8e4a0" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="35" y1="20" x2="38.5" y2="20" stroke="#f8e4a0" strokeWidth="1.5" strokeLinecap="round" />

        {/* Intercardinal small diamonds */}
        <circle cx="13.4" cy="13.4" r="1" fill="#f0d878" opacity="0.5" />
        <circle cx="26.6" cy="13.4" r="1" fill="#f0d878" opacity="0.5" />
        <circle cx="13.4" cy="26.6" r="1" fill="#f0d878" opacity="0.5" />
        <circle cx="26.6" cy="26.6" r="1" fill="#f0d878" opacity="0.5" />

        {/* ND Lettermark */}
        <text
            x="20"
            y="25"
            textAnchor="middle"
            fontFamily="Cinzel, Georgia, serif"
            fontSize="12.5"
            fontWeight="700"
            fill="#1a1208"
            filter="url(#nd-glow)"
            letterSpacing="0.5"
        >
            ND
        </text>
    </svg>
);

export default WowCrest;
