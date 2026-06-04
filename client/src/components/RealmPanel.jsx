import React from 'react';

const RealmPanel = ({ site }) => {
    const online = site?.serverStatus === 'online';
    const realmlist = site?.realmlist ?? 'play.newdawn.gg';
    const players = site?.onlinePlayers ?? 0;

    const realms = [
        {
            name: 'New Dawn',
            type: 'Classic+ · True Vanilla',
            status: online ? 'online' : 'offline',
            players,
        },
        {
            name: 'Login Server',
            type: 'Authentication',
            status: online ? 'online' : 'offline',
            players: null,
        },
    ];

    return (
        <div className="realm-panel wow-panel wow-panel-framed">
            <div className="realm-panel-header">Realm Status</div>
            <ul className="realm-list">
                {realms.map((realm) => (
                    <li key={realm.name} className="realm-row">
                        <span
                            className={`realm-dot ${realm.status === 'online' ? 'realm-dot--online' : 'realm-dot--offline'}`}
                            aria-hidden="true"
                        />
                        <div className="realm-info">
                            <span className="realm-name">{realm.name}</span>
                            <span className="realm-type">{realm.type}</span>
                        </div>
                        <span className={`realm-status realm-status--${realm.status}`}>
                            {realm.status === 'online' ? 'Online' : 'Offline'}
                        </span>
                    </li>
                ))}
            </ul>
            <div className="realm-realmlist">
                <span className="realm-realmlist-label">Realmlist</span>
                <code>{realmlist}</code>
            </div>
        </div>
    );
};

export default RealmPanel;
