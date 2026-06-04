import db from '../db.js';

export const getBalance = (userId) => {
    const row = db
        .prepare(
            `SELECT COALESCE(SUM(delta), 0) AS balance FROM wallet_ledger WHERE user_id = ?`
        )
        .get(userId);
    return Number(row?.balance ?? 0);
};

export const getRecentLedger = (userId, limit = 20) => {
    return db
        .prepare(
            `SELECT id, delta, reason, ref_id, created_by, created_at
             FROM wallet_ledger
             WHERE user_id = ?
             ORDER BY created_at DESC
             LIMIT ?`
        )
        .all(userId, limit);
};

/**
 * @returns {{ ok: true, ledgerId: number, balance: number } | { ok: false, error: string }}
 */
export const applyLedgerDelta = ({
    userId,
    delta,
    reason,
    refId = null,
    idempotencyKey = null,
    createdBy = 'system',
}) => {
    if (!Number.isInteger(delta) || delta === 0) {
        return { ok: false, error: 'Invalid delta' };
    }

    if (idempotencyKey) {
        const existing = db
            .prepare(`SELECT id FROM wallet_ledger WHERE idempotency_key = ?`)
            .get(idempotencyKey);
        if (existing) {
            return { ok: true, ledgerId: existing.id, balance: getBalance(userId), duplicate: true };
        }
    }

    if (delta < 0) {
        const balance = getBalance(userId);
        if (balance + delta < 0) {
            return { ok: false, error: 'Insufficient Donation Points' };
        }
    }

    const insert = db.prepare(
        `INSERT INTO wallet_ledger (user_id, delta, reason, ref_id, idempotency_key, created_by)
         VALUES (?, ?, ?, ?, ?, ?)`
    );
    const result = insert.run(userId, delta, reason, refId, idempotencyKey, createdBy);

    return {
        ok: true,
        ledgerId: Number(result.lastInsertRowid),
        balance: getBalance(userId),
    };
};
