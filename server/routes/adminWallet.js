import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { applyLedgerDelta, getBalance } from '../services/wallet.js';
import db from '../db.js';

const router = Router();
router.use(requireAuth, requireAdmin);

/** Grant DP after verified donation, giveaway, or bug bounty */
router.post('/grant', (req, res) => {
    const { userId, username, delta, reason, refId, idempotencyKey } = req.body ?? {};
    const amount = Number(delta);
    if (!Number.isInteger(amount) || amount === 0) {
        return res.status(400).json({ ok: false, error: 'delta must be a non-zero integer' });
    }
    if (!reason) {
        return res.status(400).json({ ok: false, error: 'reason is required' });
    }

    let targetId = userId;
    if (!targetId && username) {
        const row = db.prepare(`SELECT id FROM users WHERE username = ? COLLATE NOCASE`).get(username);
        if (!row) return res.status(404).json({ ok: false, error: 'User not found' });
        targetId = row.id;
    }
    if (!targetId) {
        return res.status(400).json({ ok: false, error: 'userId or username required' });
    }

    const result = applyLedgerDelta({
        userId: targetId,
        delta: amount,
        reason,
        refId: refId || null,
        idempotencyKey: idempotencyKey || null,
        createdBy: `admin:${req.user.sub}`,
    });

    if (!result.ok) {
        return res.status(400).json(result);
    }
    res.json({ ...result, userId: targetId });
});

router.get('/balance/:userId', (req, res) => {
    const id = Number(req.params.userId);
    const row = db.prepare(`SELECT id, username, email FROM users WHERE id = ?`).get(id);
    if (!row) return res.status(404).json({ ok: false, error: 'User not found' });
    res.json({ ok: true, user: row, balance: getBalance(id) });
});

export default router;
