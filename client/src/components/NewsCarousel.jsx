import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import NewsPostMedia from './NewsPostMedia';
import { formatNewsDate, tagKey } from '../utils/newsDisplay';

const TAG_CLASS = {
    patch: 'news-tag-patch',
    update: 'news-tag-update',
    event: 'news-tag-event',
    launch: 'news-tag-launch',
};

const NewsCarousel = ({ posts = [] }) => {
    const [index, setIndex] = useState(0);

    const go = useCallback(
        (delta) => {
            setIndex((i) => {
                const next = i + delta;
                if (next < 0) return posts.length - 1;
                if (next >= posts.length) return 0;
                return next;
            });
        },
        [posts.length]
    );

    if (posts.length === 0) {
        return (
            <p className="news-showcase-empty">No news posts yet. Check back soon, Hero.</p>
        );
    }

    const featured = posts[index];
    const tag = tagKey(featured.tag);

    return (
        <div className="news-showcase">
            <div className="news-showcase-stage wow-panel">
                <NewsPostMedia post={featured} className="news-showcase-hero-media" />
                <div className="news-showcase-hero-shade" aria-hidden="true" />

                {posts.length > 1 && (
                    <>
                        <button
                            type="button"
                            className="news-showcase-arrow news-showcase-arrow--prev"
                            onClick={() => go(-1)}
                            aria-label="Previous news"
                        >
                            ‹
                        </button>
                        <button
                            type="button"
                            className="news-showcase-arrow news-showcase-arrow--next"
                            onClick={() => go(1)}
                            aria-label="Next news"
                        >
                            ›
                        </button>
                    </>
                )}

                <Link to={`/news/${featured.slug}`} className="news-showcase-hero-link">
                    <div className="news-showcase-hero-meta">
                        <span className={`news-tag ${TAG_CLASS[tag] ?? 'news-tag-update'}`}>
                            {featured.tag}
                        </span>
                        <time dateTime={featured.date}>{formatNewsDate(featured.date)}</time>
                    </div>
                    <h3 className="news-showcase-hero-title">{featured.title}</h3>
                    {featured.summary && (
                        <p className="news-showcase-hero-summary">{featured.summary}</p>
                    )}
                    <span className="news-showcase-hero-cta">Read more</span>
                </Link>
            </div>

            {posts.length > 1 && (
                <div className="news-showcase-strip" role="tablist" aria-label="News articles">
                    {posts.map((post, i) => (
                        <button
                            key={post.slug}
                            type="button"
                            role="tab"
                            aria-selected={i === index}
                            className={`news-strip-card wow-panel ${i === index ? 'is-active' : ''}`}
                            onClick={() => setIndex(i)}
                        >
                            <NewsPostMedia post={post} className="news-strip-card-media" />
                            <div className="news-strip-card-shade" aria-hidden="true" />
                            <div className="news-strip-card-body">
                                <time dateTime={post.date}>{formatNewsDate(post.date)}</time>
                                <span className="news-strip-card-title">{post.title}</span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default NewsCarousel;
