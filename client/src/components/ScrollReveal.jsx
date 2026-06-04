import React, { useEffect, useRef } from 'react';

/**
 * Fades/slides content in when scrolled into view (unobserves after reveal).
 */
const ScrollReveal = ({
    as: Tag = 'section',
    children,
    className = '',
    id,
    delay = 0,
    ...rest
}) => {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.classList.add('is-visible');
            return undefined;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                if (delay > 0) {
                    el.style.transitionDelay = `${delay}ms`;
                }
                el.classList.add('is-visible');
                observer.unobserve(el);
            },
            { threshold: 0.1, rootMargin: '0px 0px -6% 0px' }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [delay]);

    return (
        <Tag ref={ref} id={id} className={`scroll-reveal ${className}`.trim()} {...rest}>
            {children}
        </Tag>
    );
};

export default ScrollReveal;
