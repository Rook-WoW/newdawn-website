import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getBalance, getRecentLedger } from '../services/wallet.js';

const router = Router();

router.get('/balance', requireAuth, (req, res) => {
    const userId = req.user.sub;
    res.json({
        ok: true,
        balance: getBalance(userId),
        tokenLabel: 'Donation Points',
    });
});

router.get('/history', requireAuth, (req, res) => {
    const userId = req.user.sub;
    res.json({
        ok: true,
        balance: getBalance(userId),
        entries: getRecentLedger(userId, 30),
    });
});

export default router;
