/** vMaNGOS MySQL + SOAP connection settings (see .env.example) */

const parseBool = (v, fallback = false) => {
    if (v === undefined || v === '') return fallback;
    return v === '1' || v === 'true' || v === 'yes';
};

export const vmangosConfig = {
    enabled: parseBool(process.env.VMANGOS_ENABLED, false),

    db: {
        host: process.env.VMANGOS_DB_HOST || '127.0.0.1',
        port: Number(process.env.VMANGOS_DB_PORT || 3306),
        user: process.env.VMANGOS_DB_USER || 'mangos',
        password: process.env.VMANGOS_DB_PASSWORD || '',
        realmd: process.env.VMANGOS_REALM_DB || 'realmd',
        characters: process.env.VMANGOS_CHARACTERS_DB || 'characters',
    },

    soap: {
        host: process.env.VMANGOS_SOAP_HOST || '127.0.0.1',
        port: Number(process.env.VMANGOS_SOAP_PORT || 7878),
        user: process.env.VMANGOS_SOAP_USER || '',
        password: process.env.VMANGOS_SOAP_PASSWORD || '',
    },

    /** When true, registration fails if SOAP account create fails */
    strict: parseBool(process.env.VMANGOS_STRICT, true),

    mail: {
        subject: process.env.VMANGOS_SHOP_MAIL_SUBJECT || 'New Dawn Donation Shop',
        body: process.env.VMANGOS_SHOP_MAIL_BODY || 'Thank you for supporting the realm!',
    },
};

export const isVmangosEnabled = () => {
    const { enabled, db, soap } = vmangosConfig;
    return enabled && !!db.user && !!soap.user && !!soap.password;
};
