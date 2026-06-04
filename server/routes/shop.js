import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { SHOP_ITEMS } from '../config/shop.js';
import { isVmangosEnabled } from '../config/vmangos.js';
import { getVmangosStatus, listCharactersForAccount } from '../services/vmangosDb.js';
import { getLinkedAccountId } from '../services/vmangosAccounts.js';
import { purchaseShopItem, listUserOrders } from '../services/shopFulfillment.js';
import db from '../db.js';

const router = Router();

router.get('/status', (_, res) => {
    res.json({
        ok: true,
        vmangos: getVmangosStatus(),
    });
});

router.get('/items', (_, res) => {
    res.json({
        ok: true,
        items: SHOP_ITEMS.map(({ itemEntry, ...rest }) => ({
            ...rest,
            mailConfigured: rest.fulfillment !== 'mail' || (itemEntry > 0),
        })),
    });
});

router.get('/products', (_, res) => {
    const products = db
        .prepare(
            `SELECT slug, title, price_cents, currency, dp_amount, bonus_label
             FROM donation_products WHERE active = 1 ORDER BY sort_order ASC`
        )
        .all();
    res.json({ ok: true, products });
});

router.get('/characters', requireAuth, async (req, res) => {
    if (!isVmangosEnabled()) {
        return res.json({ ok: true, characters: [], vmangos: false });
    }
    const accountId = getLinkedAccountId(req.user.sub);
    if (!accountId) {
        return res.json({ ok: true, characters: [], linked: false });
    }
    try {
        const characters = await listCharactersForAccount(accountId);
        res.json({ ok: true, characters, linked: true });
    } catch (err) {
        res.status(503).json({ ok: false, error: 'Could not load characters from game database' });
    }
});

router.get('/orders', requireAuth, (req, res) => {
    res.json({ ok: true, orders: listUserOrders(req.user.sub) });
});

router.post('/purchase', requireAuth, async (req, res) => {
    if (!isVmangosEnabled()) {
        return res.status(503).json({
            ok: false,
            error: 'Shop is not connected to the game server. Set VMANGOS_* in server .env.',
        });
    }

    const { itemId, characterName, idempotencyKey } = req.body ?? {};
    if (!itemId || !characterName) {
        return res.status(400).json({ ok: false, error: 'itemId and characterName are required' });
    }

    const accountId = getLinkedAccountId(req.user.sub);
    try {
        const result = await purchaseShopItem({
            userId: req.user.sub,
            vmangosAccountId: accountId,
            itemId,
            characterName: String(characterName).trim(),
            idempotencyKey: idempotencyKey || null,
        });

        if (!result.ok) {
            return res.status(400).json(result);
        }
        res.json(result);
    } catch (err) {
        res.status(500).json({ ok: false, error: err.message || 'Purchase failed' });
    }
});

export default router;
