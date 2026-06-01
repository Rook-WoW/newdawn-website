import React from 'react';

/**
 * In-game style icon slot (gold border) around a square ability/item texture.
 */
const GameIcon = ({ src, alt = '', size = 56 }) => (
    <span className="game-icon" style={{ width: size, height: size }}>
        <img src={src} alt={alt} width={size - 8} height={size - 8} loading="lazy" />
    </span>
);

export default GameIcon;
