import React, { useState } from 'react';

/**
 * Tries primary (user JPG), falls back to placeholder SVG on 404.
 * Pass { primary, fallback } from art.js or a single src string.
 */
const ArtImage = ({ src, alt = '', className, loading = 'lazy' }) => {
    const primary = typeof src === 'string' ? src : src?.primary;
    const fallback = typeof src === 'string' ? undefined : src?.fallback;
    const [url, setUrl] = useState(primary);

    const handleError = () => {
        if (fallback && url !== fallback) setUrl(fallback);
    };

    if (!url) return null;

    return (
        <img
            src={url}
            alt={alt}
            className={className}
            loading={loading}
            onError={handleError}
        />
    );
};

export default ArtImage;
