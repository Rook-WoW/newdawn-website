import React from 'react';
import { Link } from 'react-router-dom';
import { SITE_COPY } from '../config/copy';

const PlaySignupSection = ({ clientUrl, launcherUrl }) => (
    <section className="play-signup wow-panel">
        <div className="play-signup-inner">
            <p className="play-signup-eyebrow">For the Horde. For the Alliance.</p>
            <h2 className="play-signup-title">Sign Up &amp; Play Now</h2>
            <p className="play-signup-sub">
                Roll Tinker, Necromancer, Warden, or Spellbreaker — chase 400+ quests and explore new
                zones on a 3.3.5a realm built for true Classic+. Windows &amp; Linux supported.
            </p>
            <div className="play-signup-actions">
                <Link to="/signup" className="btn-wow">
                    Create Account
                </Link>
                <a
                    href={launcherUrl ?? '#'}
                    className="btn-wow btn-wow-outline"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Get Launcher
                </a>
                <a
                    href={clientUrl ?? '#'}
                    className="btn-wow btn-wow-outline"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Download Client
                </a>
            </div>
        </div>
    </section>
);

export default PlaySignupSection;
