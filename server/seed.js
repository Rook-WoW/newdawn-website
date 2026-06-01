import bcrypt from 'bcryptjs';
import db from './db.js';
import { slugify, uniqueSlug } from './utils/slug.js';

export const seedIfEmpty = async () => {
    const userCount = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;

    if (userCount === 0) {
        const email = process.env.ADMIN_EMAIL || 'admin@newdawn.gg';
        const username = process.env.ADMIN_USERNAME || 'admin';
        const password = process.env.ADMIN_PASSWORD || 'admin123';
        const hash = await bcrypt.hash(password, 12);
        db.prepare(
            `INSERT INTO users (email, username, password_hash, role) VALUES (?, ?, ?, 'admin')`
        ).run(email, username, hash);
        console.log(`[seed] Created admin user "${username}" (${email})`);
    }

    const newsCount = db.prepare('SELECT COUNT(*) AS n FROM news_posts').get().n;
    if (newsCount === 0) {
        const samples = [
            {
                tag: 'Launch',
                post_date: '2026-05-31',
                title: 'Welcome to New Dawn',
                summary:
                    '3.3.5a, meticulously Vanilla — new classes, new zones, and 400+ original quests. The realm is open.',
                body: 'Create your account, download the launcher, and begin your Classic+ journey.',
                image: 'https://cdn.newdawn.gg/news/launch-banner.jpg',
                pinned: 1,
            },
            {
                tag: 'Patch',
                post_date: '2026-05-31',
                title: 'Server Update 0.1.0',
                summary:
                    'Tinker, Necromancer, Warden, and Spellbreaker are live — plus Horde Paladins and Alliance Shamans on the character creation screen.',
                body: null,
                image: 'https://cdn.newdawn.gg/news/patch-010-banner.jpg',
                pinned: 0,
            },
        ];

        const insert = db.prepare(`
            INSERT INTO news_posts (slug, tag, post_date, title, summary, body, image, pinned, published)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
        `);

        for (const post of samples) {
            const base = slugify(post.title);
            const slug = uniqueSlug(db, base);
            insert.run(
                slug,
                post.tag,
                post.post_date,
                post.title,
                post.summary,
                post.body,
                post.image,
                post.pinned
            );
        }
        console.log('[seed] Inserted sample news posts');
    }
};
