import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import NewsPostMedia from '../components/NewsPostMedia';
import { formatNewsDate, tagKey } from '../utils/newsDisplay';

const TAG_CLASS = {
    patch: 'news-tag-patch',
    update: 'news-tag-update',
    event: 'news-tag-event',
    launch: 'news-tag-launch',
};

const NewsArticlePage = () => {
    const { slug } = useParams();
    const [post, setPost] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        (async () => {
            try {
                const data = await apiFetch(`/api/public/news/${slug}`);
                setPost(data.post);
            } catch (e) {
                setError(e.message);
            }
        })();
    }, [slug]);

    if (error) {
        return (
            <div className="page">
                <p className="form-error">{error}</p>
                <Link to="/news">← Back to news</Link>
            </div>
        );
    }

    if (!post) {
        return <div className="page page-loading">Loading…</div>;
    }

    return (
        <article className="page article">
            <Link to="/news" className="article-back">
                ← News
            </Link>
            <div className="article-meta">
                <span className={`news-tag ${TAG_CLASS[tagKey(post.tag)] ?? 'news-tag-update'}`}>
                    {post.tag}
                </span>
                <time dateTime={post.date}>{formatNewsDate(post.date)}</time>
            </div>
            <h1>{post.title}</h1>
            <NewsPostMedia post={post} className="article-hero" />
            <p className="article-summary">{post.summary}</p>
            {post.body && <div className="article-body">{post.body}</div>}
        </article>
    );
};

export default NewsArticlePage;
