import React from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHeaderScroll } from '../hooks/useHeaderScroll';
import WowCrest from './WowCrest';

const NAV = [
    { to: '/', label: 'Home', end: true },
    { to: '/features', label: 'Features' },
    { to: '/news', label: 'News' },
    { to: '/support', label: 'Shop' },
    { href: 'https://newdawn.gg/wiki', label: 'Wiki', external: true },
    { href: 'https://discord.gg/newdawn', label: 'Discord', external: true },
];

const Header = () => {
    const { user, isAdmin, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const isHome = location.pathname === '/';
    const headerScrolled = useHeaderScroll(isHome);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header
            className={`site-header ${isHome ? 'site-header--overlay' : ''} ${headerScrolled ? 'site-header--scrolled' : ''}`}
        >
            <Link to="/" className="site-logo" aria-label="New Dawn home">
                <WowCrest size={40} className="site-logo-crest" />
                <span className="site-logo-text">
                    <span className="site-logo-wow">World of Warcraft</span>
                    New Dawn
                </span>
            </Link>

            <nav className="site-nav" aria-label="Main">
                {NAV.map((item) =>
                    item.external ? (
                        <a
                            key={item.label}
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {item.label}
                        </a>
                    ) : (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) => (isActive ? 'active' : '')}
                        >
                            {item.label}
                        </NavLink>
                    )
                )}
            </nav>

            <div className="site-header-actions">
                {isAdmin && (
                    <Link to="/admin" className="nav-btn nav-btn--ghost">
                        Admin
                    </Link>
                )}
                {user ? (
                    <>
                        <span className="site-user-name">{user.username}</span>
                        <button type="button" className="nav-btn nav-btn--ghost" onClick={handleLogout}>
                            Log out
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="nav-btn nav-btn--ghost">
                            Log in
                        </Link>
                        <Link to="/signup" className="nav-btn nav-btn--play">
                            Sign up
                        </Link>
                    </>
                )}
                <Link to="/signup" className="nav-btn nav-btn--play nav-btn--hide-mobile">
                    Play Now
                </Link>
            </div>
        </header>
    );
};

export default Header;
