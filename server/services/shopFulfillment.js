import db from '../db.js';
import { getShopItem } from '../config/shop.js';
import { vmangosConfig } from '../config/vmangos.js';
import { sendItemsToCharacter } from './mangosSoap.js';
import { getCharacterOwnedByAccount } from './vmangosDb.js';
import { applyLedgerDelta } from './wallet.js';

const createOrder = (userId, itemId, characterName, dpCost, status, ledgerSpendId, detail = null) => {
    const r = db
        .prepare(
            `INSERT INTO shop_orders (user_id, item_id, character_name, dp_cost, status, ledger_spend_id, detail)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(userId, itemId, characterName, dpCost, status, ledgerSpendId, detail);
    return Number(r.lastInsertRowid);
};

const updateOrderStatus = (orderId, status, detail = null) => {
    db.prepare(
        `UPDATE shop_orders SET status = ?, detail = COALESCE(?, detail), fulfilled_at = datetime('now')
         WHERE id = ?`
    ).run(status, detail, orderId);
};

/**
 * Purchase shop item for a character on the linked vMaNGOS account.
 */
export const purchaseShopItem = async ({
    userId,
    vmangosAccountId,
    itemId,
    characterName,
    idempotencyKey,
}) => {
    const item = getShopItem(itemId);
    if (!item || !item.purchasable) {
        return { ok: false, error: 'Item not available' };
    }
    if (!vmangosAccountId) {
        return { ok: false, error: 'Game account not linked. Log out and back in, or contact support.' };
    }

    const character = await getCharacterOwnedByAccount(vmangosAccountId, characterName);
    if (!character) {
        return { ok: false, error: 'Character not found on your account' };
    }

    if (item.fulfillment === 'mail' && (!item.itemEntry || item.itemEntry <= 0)) {
        return {
            ok: false,
            error: 'This reward is not configured yet (ask staff to set SHOP_ITEM_* in server .env).',
        };
    }

    const spendKey =
        idempotencyKey || `shop:${userId}:${itemId}:${characterName}:${Date.now()}`;
    const spend = applyLedgerDelta({
        userId,
        delta: -item.priceDp,
        reason: `shop:${itemId}`,
        refId: characterName,
        idempotencyKey: spendKey,
        createdBy: `user:${userId}`,
    });

    if (!spend.ok) {
        return spend;
    }

    if (spend.duplicate) {
        const existing = db
            .prepare(
                `SELECT * FROM shop_orders WHERE user_id = ? AND item_id = ? AND character_name = ?
                 ORDER BY id DESC LIMIT 1`
            )
            .get(userId, itemId, characterName);
        return {
            ok: true,
            duplicate: true,
            orderId: existing?.id,
            balance: spend.balance,
            status: existing?.status,
        };
    }

    const orderId = createOrder(
        userId,
        itemId,
        characterName,
        item.priceDp,
        'pending',
        spend.ledgerId,
        null
    );

    try {
        if (item.fulfillment === 'mail') {
            if (!item.itemEntry || item.itemEntry <= 0) {
                throw new Error(
                    'Item delivery is not configured (set SHOP_ITEM_* in .env). DP was not charged.'
                );
            }
            await sendItemsToCharacter(
                characterName,
                vmangosConfig.mail.subject,
                vmangosConfig.mail.body,
                [item.itemEntry]
            );
            updateOrderStatus(orderId, 'fulfilled', 'mailed');
            return {
                ok: true,
                orderId,
                balance: spend.balance,
                status: 'fulfilled',
                message: `Sent to ${characterName} via in-game mail.`,
            };
        }

        if (item.fulfillment === 'service') {
            updateOrderStatus(
                orderId,
                'queued',
                `service:${item.serviceType}`
            );
            return {
                ok: true,
                orderId,
                balance: spend.balance,
                status: 'queued',
                message: `Service request queued for ${characterName}. Staff will apply it in-game — no Discord needed.`,
            };
        }

        throw new Error('Unknown fulfillment type');
    } catch (err) {
        applyLedgerDelta({
            userId,
            delta: item.priceDp,
            reason: `shop:rollback:${itemId}`,
            refId: String(orderId),
            idempotencyKey: `${spendKey}:rollback`,
            createdBy: 'system',
        });
        updateOrderStatus(orderId, 'failed', err.message);
        return { ok: false, error: err.message || 'Delivery failed' };
    }
};

export const listUserOrders = (userId, limit = 15) =>
    db
        .prepare(
            `SELECT id, item_id, character_name, dp_cost, status, detail, created_at, fulfilled_at
             FROM shop_orders WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`
        )
        .all(userId, limit);
