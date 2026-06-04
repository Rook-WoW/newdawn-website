import React from 'react';
import { Link } from 'react-router-dom';

const PlaySignupSection = ({ clientUrl, launcherUrl }) => (
    <section className="play-signup wow-panel">
        <div className="play-signup-inner">
            <p className="play-signup-eyebrow">Ready to roll?</p>
            <h2 className="play-signup-title">Create your account</h2>
            <p className="play-signup-sub">Windows &amp; Linux · Free to play</p>
            <div className="play-signup-actions">
                <Link to="/signup" className="btn-wow">
                    Sign Up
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
