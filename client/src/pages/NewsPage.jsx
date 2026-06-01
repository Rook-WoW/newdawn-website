import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import NewsCard from '../components/NewsCard';
import SectionHeading from '../components/SectionHeading';

const NewsPage = () => {
    const [posts, setPosts] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const data = await apiFetch('/api/public/news');
                setPosts(data.posts);
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    return (
        <div className="page">
            <SectionHeading
                eyebrow="Chronicle"
                title="Realm News"
                subtitle="Announcements & patches"
            />

            {loading && <p className="page-loading">Loading…</p>}
            {error && <p className="form-error">{error}</p>}

            <div className="news-grid">
                {posts.map((post) => (
                    <NewsCard key={post.slug} post={post} />
                ))}
            </div>
        </div>
    );
};

export default NewsPage;
