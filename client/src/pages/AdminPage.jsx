import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';

const AdminPage = () => {
    const [posts, setPosts] = useState([]);
    const [manifestNews, setManifestNews] = useState(null);
    const [error, setError] = useState(null);

    const load = async () => {
        const data = await apiFetch('/api/admin/news');
        setPosts(data.posts);
    };

    useEffect(() => {
        load().catch((e) => setError(e.message));
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this post?')) return;
        try {
            await apiFetch(`/api/admin/news/${id}`, { method: 'DELETE' });
            setPosts((prev) => prev.filter((p) => p.id !== id));
        } catch (e) {
            setError(e.message);
        }
    };

    const handleExportManifest = async () => {
        try {
            const data = await apiFetch('/api/public/manifest-news');
            setManifestNews(JSON.stringify({ news: data.news }, null, 2));
        } catch (e) {
            setError(e.message);
        }
    };

    return (
        <div className="page">
            <header className="page-header admin-header">
                <div>
                    <h1>Admin — News</h1>
                    <p>Create and manage posts shown on the site and exportable to the launcher manifest.</p>
                </div>
                <div className="admin-actions">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={handleExportManifest}>
                        Export manifest JSON
                    </button>
                    <Link to="/admin/news/new" className="btn btn-primary btn-sm">
                        New post
                    </Link>
                </div>
            </header>

            {error && <p className="form-error">{error}</p>}

            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Title</th>
                        <th>Tag</th>
                        <th>Status</th>
                        <th />
                    </tr>
                </thead>
                <tbody>
                    {posts.map((post) => (
                        <tr key={post.id}>
                            <td>{post.date}</td>
                            <td>
                                <Link to={`/admin/news/${post.id}`}>{post.title}</Link>
                                {post.pinned && <span className="admin-badge">Pinned</span>}
                            </td>
                            <td>{post.tag}</td>
                            <td>{post.published ? 'Published' : 'Draft'}</td>
                            <td className="admin-row-actions">
                                <Link to={`/admin/news/${post.id}`} className="btn btn-ghost btn-sm">
                                    Edit
                                </Link>
                                <button
                                    type="button"
                                    className="btn btn-ghost btn-sm btn-danger"
                                    onClick={() => handleDelete(post.id)}
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {manifestNews && (
                <div className="manifest-export">
                    <h2>Manifest news snippet</h2>
                    <p className="admin-hint">
                        Copy the <code>news</code> array into your signed{' '}
                        <code>manifest.json</code> in the newdawn-manifest repo.
                    </p>
                    <pre>{manifestNews}</pre>
                </div>
            )}
        </div>
    );
};

export default AdminPage;
