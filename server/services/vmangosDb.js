import mysql from 'mysql2/promise';
import { vmangosConfig, isVmangosEnabled } from '../config/vmangos.js';

let realmdPool = null;
let charactersPool = null;

const getRealmdPool = () => {
    if (!realmdPool) {
        const { host, port, user, password, realmd } = vmangosConfig.db;
        realmdPool = mysql.createPool({
            host,
            port,
            user,
            password,
            database: realmd,
            waitForConnections: true,
            connectionLimit: 5,
        });
    }
    return realmdPool;
};

const getCharactersPool = () => {
    if (!charactersPool) {
        const { host, port, user, password, characters } = vmangosConfig.db;
        charactersPool = mysql.createPool({
            host,
            port,
            user,
            password,
            database: characters,
            waitForConnections: true,
            connectionLimit: 5,
        });
    }
    return charactersPool;
};

export const getVmangosStatus = () => ({
    connected: isVmangosEnabled(),
    realmd: vmangosConfig.db.realmd,
    characters: vmangosConfig.db.characters,
});

export const findAccountByUsername = async (username) => {
    const pool = getRealmdPool();
    const [rows] = await pool.query(
        `SELECT id, username, email, locked, banned
         FROM account WHERE username = ? LIMIT 1`,
        [username]
    );
    return rows[0] ?? null;
};

export const findAccountById = async (accountId) => {
    const pool = getRealmdPool();
    const [rows] = await pool.query(
        `SELECT id, username, email, locked, banned
         FROM account WHERE id = ? LIMIT 1`,
        [accountId]
    );
    return rows[0] ?? null;
};

export const syncAccountEmail = async (accountId, email) => {
    const pool = getRealmdPool();
    await pool.query(`UPDATE account SET email = ? WHERE id = ?`, [email, accountId]);
};

export const isAccountBlocked = (account) => {
    if (!account) return true;
    return Number(account.locked) > 0 || Number(account.banned) > 0;
};

export const listCharactersForAccount = async (accountId) => {
    const pool = getCharactersPool();
    const [rows] = await pool.query(
        `SELECT guid, name, level, race, class, gender
         FROM characters
         WHERE account = ?
         ORDER BY level DESC, name ASC`,
        [accountId]
    );
    return rows.map((r) => ({
        guid: r.guid,
        name: r.name,
        level: r.level,
        race: r.race,
        class: r.class,
        gender: r.gender,
    }));
};

export const getCharacterOwnedByAccount = async (accountId, characterName) => {
    const pool = getCharactersPool();
    const [rows] = await pool.query(
        `SELECT guid, name, level, race, class
         FROM characters
         WHERE account = ? AND name = ?
         LIMIT 1`,
        [accountId, characterName]
    );
    return rows[0] ?? null;
};
