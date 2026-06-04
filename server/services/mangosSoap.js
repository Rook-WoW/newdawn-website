import { vmangosConfig, isVmangosEnabled } from '../config/vmangos.js';

const escapeXml = (s) =>
    String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

/**
 * MaNGOS / vMaNGOS SOAP RPC (urn:MaNGOS executeCommand).
 * @param {string} command - e.g. "account create user pass" or 'send items Name "Subj" "Body" 123'
 */
export const executeSoapCommand = async (command) => {
    if (!isVmangosEnabled()) {
        throw new Error('vMaNGOS SOAP is not configured');
    }

    const { host, port, user, password } = vmangosConfig.soap;
    const url = `http://${host}:${port}/`;
    const body = `<?xml version="1.0" encoding="utf-8"?>
<SOAP-ENV:Envelope xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/" xmlns:SOAP-ENC="http://schemas.xmlsoap.org/soap/encoding/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:ns1="urn:MaNGOS">
  <SOAP-ENV:Body>
    <ns1:executeCommand>
      <command xsi:type="xsd:string">${escapeXml(command)}</command>
    </ns1:executeCommand>
  </SOAP-ENV:Body>
</SOAP-ENV:Envelope>`;

    const auth = Buffer.from(`${user}:${password}`, 'utf8').toString('base64');
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'text/xml; charset=utf-8',
            SOAPAction: 'urn:MaNGOS#executeCommand',
            Authorization: `Basic ${auth}`,
        },
        body,
    });

    const text = await res.text();
    if (!res.ok) {
        throw new Error(`SOAP HTTP ${res.status}: ${text.slice(0, 200)}`);
    }

    const fault = text.match(/<faultstring[^>]*>([^<]+)</i);
    if (fault) {
        throw new Error(`SOAP fault: ${fault[1]}`);
    }

    const resultMatch = text.match(/<result[^>]*>([^<]*)</i) || text.match(/<executeCommandResult[^>]*>([^<]*)</i);
    return {
        ok: true,
        output: resultMatch?.[1]?.trim() || text,
        raw: text,
    };
};

/** Create game account; mangosd writes SRP v/s to realmd.account */
export const createGameAccount = async (username, password) => {
    const safeUser = username.replace(/[^a-zA-Z0-9_]/g, '');
    const safePass = password.replace(/"/g, '');
    return executeSoapCommand(`account create ${safeUser} ${safePass}`);
};

/** Mail item(s) to character name (offline mail supported by send items) */
export const sendItemsToCharacter = async (characterName, subject, body, itemEntries) => {
    const entries = itemEntries.filter((id) => id > 0);
    if (!entries.length) {
        throw new Error('No item entries configured for mail delivery');
    }
    const itemPart = entries.join(' ');
    const cmd = `send items ${characterName} "${subject.replace(/"/g, '')}" "${body.replace(/"/g, '')}" ${itemPart}`;
    return executeSoapCommand(cmd);
};
