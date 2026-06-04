import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import GameIcon from './GameIcon';
import SectionHeading from './SectionHeading';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api/client';
import { DONATION_SHOP } from '../config/donation';

const formatDp = (n) => (Number(n) || 0).toLocaleString();

const PurchaseModal = ({ item, characters, balance, onClose, onSuccess }) => {
    const [characterName, setCharacterName] = useState(characters[0]?.name ?? '');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const handlePurchase = async () => {
        if (!characterName) {
            setError('Select a character');
            return;
        }
        setBusy(true);
        setError('');
        try {
            const key = `purchase:${item.id}:${characterName}`;
            const res = await apiFetch('/api/shop/purchase', {
                method: 'POST',
                body: JSON.stringify({
                    itemId: item.id,
                    characterName,
                    idempotencyKey: key,
                }),
            });
            onSuccess(res);
            onClose();
        } catch (e) {
            setError(e.message || 'Purchase failed');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="shop-modal-backdrop" role="presentation" onClick={onClose}>
            <div
                className="shop-modal wow-panel wow-panel-framed"
                role="dialog"
                aria-labelledby="shop-modal-title"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 id="shop-modal-title" className="shop-modal-title">
                    Buy {item.name}
                </h2>
                <p className="shop-modal-cost">
                    Cost: <strong>{formatDp(item.priceDp)} DP</strong> · Your balance:{' '}
                    <strong>{formatDp(balance)} DP</strong>
                </p>
                {characters.length === 0 ? (
                    <p className="shop-modal-error">
                        No characters on this account. Create one in-game first.
                    </p>
                ) : (
                    <label className="shop-modal-label">
                        Deliver to character
                        <select
                            className="shop-modal-select"
                            value={characterName}
                            onChange={(e) => setCharacterName(e.target.value)}
                        >
                            {characters.map((c) => (
                                <option key={c.guid} value={c.name}>
                                    {c.name} — Level {c.level}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
                {item.fulfillment === 'mail' && (
                    <p className="shop-modal-hint">Items are sent via in-game mail to this character.</p>
                )}
                {item.fulfillment === 'service' && (
                    <p className="shop-modal-hint">
                        Service requests are queued for staff — tracked on your account.
                    </p>
                )}
                {error && <p className="shop-modal-error">{error}</p>}
                <div className="shop-modal-actions">
                    <button type="button" className="btn-wow btn-wow-outline" onClick={onClose} disabled={busy}>
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="btn-wow"
                        onClick={handlePurchase}
                        disabled={busy || characters.length === 0 || balance < item.priceDp}
                    >
                        {busy ? 'Processing…' : 'Confirm purchase'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const ShopItemCard = ({ item, balance, shopConnected, onBuy, donateUrl }) => {
    if (item.category === 'support') {
        return (
            <article className="shop-item wow-panel wow-panel-framed">
                <ShopItemBody item={item} priceText="Support only — no DP" />
                {donateUrl ? (
                    <a
                        href={donateUrl}
                        className="btn-wow shop-item-btn"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Donate
                    </a>
                ) : null}
            </article>
        );
    }

    const canBuy =
        item.purchasable &&
        shopConnected &&
        item.mailConfigured !== false &&
        item.priceDp > 0;

    return (
        <article className="shop-item wow-panel wow-panel-framed">
            <ShopItemBody
                item={item}
                priceText={item.priceDp ? `${formatDp(item.priceDp)} DP` : item.priceLabel}
            />
            {canBuy ? (
                <button
                    type="button"
                    className="btn-wow shop-item-btn"
                    onClick={() => onBuy(item)}
                    disabled={balance < item.priceDp}
                >
                    {balance < item.priceDp ? 'Not enough DP' : 'Buy'}
                </button>
            ) : (
                <p className="shop-item-unavailable">
                    {!shopConnected
                        ? 'Log in and connect to the realm'
                        : item.mailConfigured === false
                          ? 'Not configured yet'
                          : 'Unavailable'}
                </p>
            )}
        </article>
    );
};

const ShopItemBody = ({ item, priceText }) => (
    <>
        <div className="shop-item-icon-wrap">
            <GameIcon src={item.icon} alt="" size={56} />
        </div>
        <div className="shop-item-body">
            <span className={`shop-item-badge ${item.cosmetic ? 'shop-item-badge--cosmetic' : ''}`}>
                {item.badge}
            </span>
            <h3 className="shop-item-name">{item.name}</h3>
            <p className="shop-item-desc">{item.description}</p>
            <p className="shop-item-price">{priceText}</p>
        </div>
    </>
);

const DonationShop = ({ donateUrl }) => {
    const { user, loading: authLoading } = useAuth();
    const [category, setCategory] = useState('all');
    const [balance, setBalance] = useState(0);
    const [items, setItems] = useState([]);
    const [characters, setCharacters] = useState([]);
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [shopConnected, setShopConnected] = useState(false);
    const [purchaseItem, setPurchaseItem] = useState(null);
    const [toast, setToast] = useState('');

    const refreshWallet = useCallback(async () => {
        if (!user) return;
        const [bal, chars, ords] = await Promise.all([
            apiFetch('/api/wallet/balance'),
            apiFetch('/api/shop/characters'),
            apiFetch('/api/shop/orders'),
        ]);
        setBalance(bal.balance);
        setCharacters(chars.characters || []);
        setOrders(ords.orders || []);
    }, [user]);

    useEffect(() => {
        apiFetch('/api/shop/items')
            .then((res) => setItems(res.items || []))
            .catch(() => setItems([]));
        apiFetch('/api/shop/status')
            .then((res) => setShopConnected(!!res.vmangos?.connected))
            .catch(() => setShopConnected(false));
        apiFetch('/api/shop/products')
            .then((res) => setProducts(res.products || []))
            .catch(() => {});
    }, []);

    useEffect(() => {
        if (!user) {
            setBalance(0);
            setCharacters([]);
            setOrders([]);
            return;
        }
        refreshWallet().catch(() => {});
    }, [user, refreshWallet]);

    const mergedItems = useMemo(() => {
        const icons = Object.fromEntries(
            DONATION_SHOP.items.map((i) => [i.id, i.icon])
        );
        const badges = Object.fromEntries(
            DONATION_SHOP.items.map((i) => [i.id, { badge: i.badge, cosmetic: i.cosmetic }])
        );
        return items.map((item) => ({
            ...item,
            icon: icons[item.id],
            ...badges[item.id],
            priceLabel: DONATION_SHOP.items.find((d) => d.id === item.id)?.priceLabel,
        }));
    }, [items]);

    const filteredItems = useMemo(() => {
        if (category === 'all') return mergedItems;
        return mergedItems.filter((item) => item.category === category);
    }, [mergedItems, category]);

    const handlePurchaseSuccess = (res) => {
        setToast(res.message || 'Purchase complete');
        refreshWallet();
        setTimeout(() => setToast(''), 5000);
    };

    return (
        <div className="shop-page">
            {purchaseItem && user && (
                <PurchaseModal
                    item={purchaseItem}
                    characters={characters}
                    balance={balance}
                    onClose={() => setPurchaseItem(null)}
                    onSuccess={handlePurchaseSuccess}
                />
            )}

            <section className="shop-page-section">
                <div className="home-section-inner">
                    <SectionHeading
                        eyebrow="New Dawn"
                        title="Donation"
                        subtitle="Shop"
                    />

                    <p className="shop-page-lead">{DONATION_SHOP.lead}</p>
                    <p className="shop-page-sub">{DONATION_SHOP.subtitle}</p>

                    <div className="shop-toolbar wow-panel wow-panel-framed">
                        <div className="shop-balance" aria-label="Donation points balance">
                            <span className="shop-balance-label">{DONATION_SHOP.tokenLabel}</span>
                            <span className="shop-balance-value">
                                {authLoading ? '…' : user ? formatDp(balance) : '—'}
                            </span>
                            {!user && !authLoading && (
                                <span className="shop-balance-hint">
                                    <Link to="/login">Log in</Link> to view balance
                                </span>
                            )}
                        </div>
                        <div className="shop-toolbar-actions">
                            {donateUrl && (
                                <a
                                    href={donateUrl}
                                    className="btn-wow"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Get points
                                </a>
                            )}
                            <Link to="/signup" className="btn-wow btn-wow-outline">
                                Play free
                            </Link>
                        </div>
                    </div>

                    {!shopConnected && (
                        <p className="shop-notice shop-notice--warn">
                            Game server not connected. Set <code>VMANGOS_ENABLED=1</code> in the API{' '}
                            <code>.env</code> to link accounts and deliver items.
                        </p>
                    )}

                    {user && !authLoading && (
                        <p className="shop-notice shop-notice--hint">
                            Choose a reward below and deliver it to one of your characters — no Discord
                            required.
                        </p>
                    )}

                    {toast && <p className="shop-notice shop-notice--ok">{toast}</p>}

                    {products.length > 0 && donateUrl && (
                        <div className="shop-bundles wow-panel wow-panel-framed">
                            <h2 className="shop-bundles-title">Point bundles</h2>
                            <ul className="shop-bundles-list">
                                {products.map((p) => (
                                    <li key={p.slug}>
                                        {p.title} — ${(p.price_cents / 100).toFixed(2)} →{' '}
                                        {formatDp(p.dp_amount)} DP
                                        {p.bonus_label ? ` (${p.bonus_label})` : ''}
                                    </li>
                                ))}
                            </ul>
                            <p className="shop-bundles-note">
                                Pay via Get points above; DP is credited after payment is confirmed.
                            </p>
                        </div>
                    )}

                    <div className="shop-layout">
                        <nav
                            className="shop-nav wow-panel wow-panel-framed"
                            aria-label="Shop categories"
                        >
                            {DONATION_SHOP.categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    className={`shop-nav-tab ${category === cat.id ? 'is-active' : ''}`}
                                    onClick={() => setCategory(cat.id)}
                                    aria-pressed={category === cat.id}
                                >
                                    <GameIcon src={cat.icon} alt="" size={36} />
                                    <span>{cat.label}</span>
                                </button>
                            ))}
                        </nav>

                        <div className="shop-main">
                            <div className="shop-grid" role="list">
                                {filteredItems.map((item) => (
                                    <ShopItemCard
                                        key={item.id}
                                        item={item}
                                        balance={balance}
                                        shopConnected={shopConnected && !!user}
                                        onBuy={setPurchaseItem}
                                        donateUrl={donateUrl}
                                    />
                                ))}
                            </div>

                            {user && orders.length > 0 && (
                                <section className="shop-orders" aria-label="Recent orders">
                                    <h2 className="shop-orders-title">Recent orders</h2>
                                    <ul className="shop-orders-list">
                                        {orders.map((o) => (
                                            <li
                                                key={o.id}
                                                className="shop-orders-item wow-panel wow-panel-framed"
                                            >
                                                <span>
                                                    {o.item_id} → {o.character_name}
                                                </span>
                                                <span
                                                    className={`shop-order-status shop-order-status--${o.status}`}
                                                >
                                                    {o.status}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}
                        </div>
                    </div>

                    <footer className="shop-footer">
                        <p className="shop-footer-note">{DONATION_SHOP.inGameNote}</p>
                        <p className="shop-footer-policy">
                            <strong>Policy:</strong> {DONATION_SHOP.policyShort}{' '}
                            {DONATION_SHOP.never.join(' · ')}.
                        </p>
                    </footer>
                </div>
            </section>
        </div>
    );
};

export default DonationShop;
