import React from 'react';
import { Link } from 'react-router-dom';
import NewsPostMedia from './NewsPostMedia';
import { formatNewsDate, tagKey } from '../utils/newsDisplay';

const TAG_CLASS = {
    patch: 'news-tag-patch',
    update: 'news-tag-update',
    event: 'news-tag-event',
    launch: 'news-tag-launch',
};

const NewsCard = ({ post, variant = 'grid' }) => {
    const key = tagKey(post.tag);

    return (
        <Link
            to={`/news/${post.slug}`}
            className={`news-card wow-panel news-card--${variant}`}
        >
            <NewsPostMedia post={post} className="news-card-media" />
            <div className="news-card-overlay" aria-hidden="true" />
            <div className="news-card-body">
                <div className="news-card-meta">
                    <time className="news-card-date" dateTime={post.date}>
                        {formatNewsDate(post.date)}
                    </time>
                    <span className={`news-tag ${TAG_CLASS[key] ?? 'news-tag-update'}`}>
                        {post.tag ?? 'Update'}
                    </span>
                </div>
                <h3 className="news-card-title">{post.title}</h3>
                {post.summary && <p className="news-card-desc">{post.summary}</p>}
            </div>
        </Link>
    );
};

export default NewsCard;
