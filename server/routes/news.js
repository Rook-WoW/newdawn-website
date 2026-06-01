import { Router } from 'express';
import db from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { slugify, uniqueSlug } from '../utils/slug.js';

const router = Router();

router.use(requireAuth, requireAdmin);

const rowToAdmin = (row) => ({
    id: row.id,
    slug: row.slug,
    tag: row.tag,
    date: row.post_date,
    title: row.title,
    summary: row.summary,
    body: row.body,
    image: row.image,
    pinned: !!row.pinned,
    published: !!row.published,
    authorId: row.author_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
});

router.get('/', (req, res) => {
    const rows = db
        .prepare('SELECT * FROM news_posts ORDER BY pinned DESC, post_date DESC, id DESC')
        .all();
    res.json({ ok: true, posts: rows.map(rowToAdmin) });
});

router.get('/:id', (req, res) => {
    const row = db.prepare('SELECT * FROM news_posts WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ ok: false, error: 'Post not found' });
    res.json({ ok: true, post: rowToAdmin(row) });
});

router.post('/', (req, res) => {
    const {
        tag = 'Update',
        date,
        title,
        summary = '',
        body = null,
        image = null,
        pinned = false,
        published = true,
        slug: slugInput,
    } = req.body ?? {};

    if (!title?.trim()) {
        return res.status(400).json({ ok: false, error: 'Title is required' });
    }
    const postDate = date || new Date().toISOString().slice(0, 10);
    const base = slugInput?.trim() ? slugify(slugInput) : slugify(title);
    const slug = uniqueSlug(db, base);

    const result = db
        .prepare(
            `INSERT INTO news_posts
             (slug, tag, post_date, title, summary, body, image, pinned, published, author_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
            slug,
            tag,
            postDate,
            title.trim(),
            summary,
            body,
            image,
            pinned ? 1 : 0,
            published ? 1 : 0,
            req.user.sub
        );

    const row = db.prepare('SELECT * FROM news_posts WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ ok: true, post: rowToAdmin(row) });
});

router.put('/:id', (req, res) => {
    const existing = db.prepare('SELECT * FROM news_posts WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ ok: false, error: 'Post not found' });

    const {
        tag = existing.tag,
        date = existing.post_date,
        title = existing.title,
        summary = existing.summary,
        body = existing.body,
        image = existing.image,
        pinned = !!existing.pinned,
        published = !!existing.published,
        slug: slugInput,
    } = req.body ?? {};

    if (!title?.trim()) {
        return res.status(400).json({ ok: false, error: 'Title is required' });
    }

    let slug = existing.slug;
    if (slugInput?.trim()) {
        slug = uniqueSlug(db, slugify(slugInput), existing.id);
    }

    db.prepare(
        `UPDATE news_posts SET
           slug = ?, tag = ?, post_date = ?, title = ?, summary = ?, body = ?,
           image = ?, pinned = ?, published = ?, updated_at = datetime('now')
         WHERE id = ?`
    ).run(
        slug,
        tag,
        date,
        title.trim(),
        summary,
        body,
        image,
        pinned ? 1 : 0,
        published ? 1 : 0,
        existing.id
    );

    const row = db.prepare('SELECT * FROM news_posts WHERE id = ?').get(existing.id);
    res.json({ ok: true, post: rowToAdmin(row) });
});

router.delete('/:id', (req, res) => {
    const result = db.prepare('DELETE FROM news_posts WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: 'Post not found' });
    res.json({ ok: true });
});

export default router;
