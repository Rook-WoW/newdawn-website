import db from '../db.js';
import { vmangosConfig, isVmangosEnabled } from '../config/vmangos.js';
import { createGameAccount } from './mangosSoap.js';
import {
    findAccountByUsername,
    findAccountById,
    syncAccountEmail,
    isAccountBlocked,
} from './vmangosDb.js';

export const linkUserToVmangos = (userId, vmangosAccountId) => {
    db.prepare(`UPDATE users SET vmangos_account_id = ? WHERE id = ?`).run(
        vmangosAccountId,
        userId
    );
};

/** Resolve or create vMaNGOS account for website user */
export const ensureGameAccount = async ({ userId, username, email, password }) => {
    if (!isVmangosEnabled()) {
        return { ok: true, linked: false, skipped: true };
    }

    const row = db.prepare(`SELECT vmangos_account_id FROM users WHERE id = ?`).get(userId);
    if (row?.vmangos_account_id) {
        const acc = await findAccountById(row.vmangos_account_id);
        if (acc && !isAccountBlocked(acc)) {
            if (email) await syncAccountEmail(acc.id, email).catch(() => {});
            return { ok: true, linked: true, accountId: acc.id };
        }
    }

    let account = await findAccountByUsername(username);

    if (!account) {
        try {
            await createGameAccount(username, password);
        } catch (err) {
            if (vmangosConfig.strict) {
                return {
                    ok: false,
                    error:
                        err.message ||
                        'Could not create game account. Is mangosd running with SOAP enabled?',
                };
            }
            return { ok: true, linked: false, skipped: true };
        }
        account = await findAccountByUsername(username);
        if (!account) {
            return { ok: false, error: 'Game account was created but could not be found in realmd' };
        }
    }

    if (isAccountBlocked(account)) {
        return { ok: false, error: 'This game account is banned or locked' };
    }

    linkUserToVmangos(userId, account.id);
    if (email) await syncAccountEmail(account.id, email).catch(() => {});

    return { ok: true, linked: true, accountId: account.id };
};

export const getLinkedAccountId = (userId) => {
    const row = db.prepare(`SELECT vmangos_account_id FROM users WHERE id = ?`).get(userId);
    return row?.vmangos_account_id ?? null;
};
