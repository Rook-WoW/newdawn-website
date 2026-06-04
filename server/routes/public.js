import { Router } from 'express';
import db from '../db.js';
import { isVmangosEnabled } from '../config/vmangos.js';

const router = Router();

const siteInfo = () => ({
    realmlist: process.env.SITE_REALMLIST || 'play.newdawn.gg',
    heroImage: process.env.SITE_HERO_IMAGE || '',
    clientDownloadUrl: process.env.SITE_CLIENT_DOWNLOAD || 'https://newdawn.gg/client',
    serverStatus: process.env.SITE_SERVER_STATUS || 'online',
    onlinePlayers: Number(process.env.SITE_ONLINE_PLAYERS || 0),
    discordUrl: process.env.SITE_DISCORD_URL || 'https://discord.gg/newdawn',
    launcherRepo: process.env.SITE_LAUNCHER_REPO || 'https://github.com/Rook-WoW/newdawn-launcher',
    donateUrl: process.env.SITE_DONATE_URL || '',
    shopConnected: isVmangosEnabled(),
    tagline:
        'Authentic Vanilla Classic+ — built to expand, not replace, the era you remember.',
    newQuestCount: 400,
});

/** Shape matches launcher manifest `news[]` entries */
const rowToManifest = (row, baseUrl) => ({
    tag: row.tag,
    date: row.post_date,
    title: row.title,
    summary: row.summary,
    image: row.image || null,
    url: `${baseUrl}/news/${row.slug}`,
    pinned: !!row.pinned,
});

const rowToPublic = (row) => ({
    slug: row.slug,
    tag: row.tag,
    date: row.post_date,
    title: row.title,
    summary: row.summary,
    body: row.body,
    image: row.image,
    pinned: !!row.pinned,
});

router.get('/site', (req, res) => {
    res.json({ ok: true, site: siteInfo() });
});

router.get('/news', (req, res) => {
    const rows = db
        .prepare(
            `SELECT * FROM news_posts WHERE published = 1
             ORDER BY pinned DESC, post_date DESC, id DESC`
        )
        .all();
    res.json({ ok: true, posts: rows.map(rowToPublic) });
});

router.get('/news/:slug', (req, res) => {
    const row = db
        .prepare('SELECT * FROM news_posts WHERE slug = ? AND published = 1')
        .get(req.params.slug);
    if (!row) return res.status(404).json({ ok: false, error: 'Post not found' });
    res.json({ ok: true, post: rowToPublic(row) });
});

/** Export news array for copying into signed manifest.json */
router.get('/manifest-news', (req, res) => {
    const baseUrl =
        process.env.PUBLIC_SITE_URL ||
        `${req.protocol}://${req.get('host')}`.replace(/:\d+$/, ':5173');
    const rows = db
        .prepare(
            `SELECT * FROM news_posts WHERE published = 1
             ORDER BY pinned DESC, post_date DESC, id DESC`
        )
        .all();
    res.json({ ok: true, news: rows.map((r) => rowToManifest(r, baseUrl)) });
});

export default router;
