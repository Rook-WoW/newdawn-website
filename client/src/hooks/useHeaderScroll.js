import { useEffect, useState } from 'react';

/** Solid header after user scrolls past the hero on the home page */
export const useHeaderScroll = (enabled, threshold = 72) => {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        if (!enabled) {
            setScrolled(false);
            return undefined;
        }

        const handleScroll = () => {
            setScrolled(window.scrollY > threshold);
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [enabled, threshold]);

    return scrolled;
};
