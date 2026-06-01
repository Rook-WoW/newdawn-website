import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client';

const TAGS = ['Launch', 'Patch', 'Update', 'Event'];
const emptyForm = {
    tag: 'Update',
    date: new Date().toISOString().slice(0, 10),
    title: '',
    summary: '',
    body: '',
    image: '',
    slug: '',
    pinned: false,
    published: true,
};

const AdminNewsEditPage = () => {
    const { id } = useParams();
    const isNew = id === 'new';
    const navigate = useNavigate();
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (isNew) return;
        (async () => {
            try {
                const data = await apiFetch(`/api/admin/news/${id}`);
                const p = data.post;
                setForm({
                    tag: p.tag,
                    date: p.date,
                    title: p.title,
                    summary: p.summary,
                    body: p.body || '',
                    image: p.image || '',
                    slug: p.slug,
                    pinned: p.pinned,
                    published: p.published,
                });
            } catch (e) {
                setError(e.message);
            }
        })();
    }, [id, isNew]);

    const handleChange = (field) => (e) => {
        const value =
            e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            const payload = {
                tag: form.tag,
                date: form.date,
                title: form.title,
                summary: form.summary,
                body: form.body || null,
                image: form.image || null,
                slug: form.slug || undefined,
                pinned: form.pinned,
                published: form.published,
            };
            if (isNew) {
                await apiFetch('/api/admin/news', {
                    method: 'POST',
                    body: JSON.stringify(payload),
                });
            } else {
                await apiFetch(`/api/admin/news/${id}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload),
                });
            }
            navigate('/admin');
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="page page-narrow">
            <Link to="/admin" className="article-back">
                ← Admin
            </Link>
            <header className="page-header">
                <h1>{isNew ? 'New post' : 'Edit post'}</h1>
            </header>

            <form className="auth-form admin-form" onSubmit={handleSubmit}>
                {error && <p className="form-error" role="alert">{error}</p>}

                <label className="field">
                    <span>Title</span>
                    <input value={form.title} onChange={handleChange('title')} required />
                </label>

                <label className="field">
                    <span>URL slug (optional)</span>
                    <input
                        value={form.slug}
                        onChange={handleChange('slug')}
                        placeholder="auto-generated from title"
                    />
                </label>

                <div className="field-row">
                    <label className="field">
                        <span>Tag</span>
                        <select value={form.tag} onChange={handleChange('tag')}>
                            {TAGS.map((t) => (
                                <option key={t} value={t}>
                                    {t}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="field">
                        <span>Date</span>
                        <input
                            type="date"
                            value={form.date}
                            onChange={handleChange('date')}
                            required
                        />
                    </label>
                </div>

                <label className="field">
                    <span>Summary</span>
                    <textarea
                        value={form.summary}
                        onChange={handleChange('summary')}
                        rows={3}
                        required
                    />
                </label>

                <label className="field">
                    <span>Body (optional)</span>
                    <textarea value={form.body} onChange={handleChange('body')} rows={6} />
                </label>

                <label className="field">
                    <span>Cover image URL (recommended)</span>
                    <input
                        type="url"
                        value={form.image}
                        onChange={handleChange('image')}
                        placeholder="https://cdn.newdawn.gg/news/your-banner.jpg"
                    />
                    <span className="field-hint">
                        Wide banner works best (about 1200×630). Shown on home carousel and news
                        cards — like Project Ascension.
                    </span>
                </label>
                {form.image && (
                    <div
                        className="admin-image-preview"
                        style={{ backgroundImage: `url(${form.image})` }}
                        role="img"
                        aria-label="Cover preview"
                    />
                )}

                <label className="field field-check">
                    <input
                        type="checkbox"
                        checked={form.pinned}
                        onChange={handleChange('pinned')}
                    />
                    <span>Pinned</span>
                </label>

                <label className="field field-check">
                    <input
                        type="checkbox"
                        checked={form.published}
                        onChange={handleChange('published')}
                    />
                    <span>Published</span>
                </label>

                <div className="form-actions">
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting ? 'Saving…' : 'Save'}
                    </button>
                    <Link to="/admin" className="btn btn-ghost">
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
    );
};

export default AdminNewsEditPage;
