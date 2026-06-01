import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = Router();

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const usernameOk = (v) => /^[a-zA-Z0-9_]{3,24}$/.test(v);

router.post('/register', async (req, res) => {
    const { email, username, password } = req.body ?? {};

    if (!emailOk(email)) {
        return res.status(400).json({ ok: false, error: 'Valid email is required' });
    }
    if (!usernameOk(username)) {
        return res.status(400).json({
            ok: false,
            error: 'Username must be 3–24 characters (letters, numbers, underscore)',
        });
    }
    if (!password || password.length < 8) {
        return res.status(400).json({ ok: false, error: 'Password must be at least 8 characters' });
    }

    const existing = db
        .prepare('SELECT id FROM users WHERE email = ? OR username = ?')
        .get(email, username);
    if (existing) {
        return res.status(409).json({ ok: false, error: 'Email or username already in use' });
    }

    const hash = await bcrypt.hash(password, 12);
    const result = db
        .prepare('INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)')
        .run(email, username, hash);

    const user = { id: result.lastInsertRowid, email, username, role: 'user' };
    const token = signToken(user);
    res.status(201).json({
        ok: true,
        token,
        user: { id: user.id, email, username, role: user.role },
    });
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
        return res.status(400).json({ ok: false, error: 'Email and password are required' });
    }

    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row) {
        return res.status(401).json({ ok: false, error: 'Invalid email or password' });
    }

    const match = await bcrypt.compare(password, row.password_hash);
    if (!match) {
        return res.status(401).json({ ok: false, error: 'Invalid email or password' });
    }

    const user = { id: row.id, email: row.email, username: row.username, role: row.role };
    res.json({ ok: true, token: signToken(user), user });
});

router.get('/me', requireAuth, (req, res) => {
    const row = db.prepare('SELECT id, email, username, role, created_at FROM users WHERE id = ?').get(
        req.user.sub
    );
    if (!row) return res.status(404).json({ ok: false, error: 'User not found' });
    res.json({ ok: true, user: row });
});

export default router;
