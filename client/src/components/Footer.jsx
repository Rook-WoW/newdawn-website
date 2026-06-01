import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
    <footer className="site-footer">
        <div className="site-footer-inner">
            <div className="site-footer-brand">
                <span className="site-footer-logo">New Dawn</span>
                <p className="site-footer-tag">
                    3.3.5a Classic+ — Tinker, Necromancer, Warden, Spellbreaker, new zones, 400+ quests. Not
                    affiliated with Blizzard Entertainment.
                </p>
            </div>
            <nav className="site-footer-nav" aria-label="Footer">
                <Link to="/features">Features</Link>
                <Link to="/news">News</Link>
                <Link to="/signup">Sign Up</Link>
                <Link to="/login">Log In</Link>
                <a href="https://newdawn.gg/wiki" target="_blank" rel="noopener noreferrer">
                    Wiki
                </a>
                <a href="https://discord.gg/newdawn" target="_blank" rel="noopener noreferrer">
                    Discord
                </a>
            </nav>
        </div>
        <p className="site-footer-copy">
            © {new Date().getFullYear()} New Dawn · Game icons © Blizzard Entertainment
        </p>
        <p className="site-footer-icons">
            Icon textures from the WoW client via{' '}
            <a href="https://www.wowhead.com" target="_blank" rel="noopener noreferrer">
                Wowhead
            </a>
            . Fan pack alternative:{' '}
            <a href="https://barrens.chat/viewtopic.php?f=5&t=901" target="_blank" rel="noopener noreferrer">
                Barrens Chat Classic Icons
            </a>
        </p>
    </footer>
);

export default Footer;
