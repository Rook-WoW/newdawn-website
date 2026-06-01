import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import RealmPanel from '../components/RealmPanel';
import NewsCarousel from '../components/NewsCarousel';
import RealmFeatures from '../components/RealmFeatures';
import PlaySignupSection from '../components/PlaySignupSection';
import SectionHeading from '../components/SectionHeading';
import { resolveHeroImage } from '../config/art';
import { SITE_COPY } from '../config/copy';
import HeroHighlights from '../components/HeroHighlights';

const HomePage = () => {
    const [site, setSite] = useState(null);
    const [posts, setPosts] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        (async () => {
            try {
                const [siteRes, newsRes] = await Promise.all([
                    apiFetch('/api/public/site'),
                    apiFetch('/api/public/news'),
                ]);
                setSite(siteRes.site);
                setPosts(newsRes.posts.slice(0, 6));
            } catch (e) {
                setError(e.message);
            }
        })();
    }, []);

    const heroStyle = {
        backgroundImage: `url(${resolveHeroImage(site?.heroImage)})`,
    };

    return (
        <div className="home">
            <section className="home-hero" style={heroStyle}>
                <div className="home-hero-vignette" />
                <div className="home-hero-grain" aria-hidden="true" />

                <div className="home-hero-content">
                    <div className="home-hero-main">
                        <p className="home-expansion">{SITE_COPY.expansionLabel}</p>
                        <h1 className="home-title">
                            <span className="home-title-small">World of Warcraft</span>
                            New Dawn
                        </h1>
                        <p className="home-tagline">{site?.tagline ?? SITE_COPY.tagline}</p>
                        <p className="home-lead">{SITE_COPY.heroLead}</p>
                        <HeroHighlights />
                        <div className="home-cta">
                            <Link to="/signup" className="btn-wow">
                                Play Now
                            </Link>
                            <a
                                href={site?.launcherRepo ?? '#'}
                                className="btn-wow btn-wow-outline"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Download Launcher
                            </a>
                        </div>
                        <p className="home-platform">Windows &amp; Linux · Free to play</p>
                    </div>

                    <div className="home-hero-side">
                        <RealmPanel site={site} />
                        <a
                            href={site?.discordUrl ?? 'https://discord.gg/newdawn'}
                            className="discord-banner wow-panel"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <span className="discord-banner-mark" aria-hidden="true">
                                D
                            </span>
                            <span className="discord-banner-text">
                                <strong>Join the Community</strong>
                                <span className="discord-banner-sub">Discord · Wiki · Support</span>
                            </span>
                        </a>
                    </div>
                </div>

                <div className="home-hero-scroll" aria-hidden="true">
                    <span>Scroll</span>
                    <span className="home-hero-scroll-line" />
                </div>
            </section>

            <section className="home-news-section">
                <div className="home-section-inner">
                    <SectionHeading
                        eyebrow="Chronicle"
                        title="Latest News"
                        subtitle="From the realm"
                    />
                    {error && <p className="form-error">{error}</p>}
                    <NewsCarousel posts={posts} />
                    <div className="home-news-footer">
                        <Link to="/news" className="btn-wow btn-wow-outline">
                            View All News
                        </Link>
                    </div>
                </div>
            </section>

            <RealmFeatures />

            <section className="home-faq-section">
                <div className="home-section-inner">
                    <SectionHeading
                        eyebrow="FAQ"
                        title="Frequently Asked"
                        subtitle="Questions"
                    />
                    <dl className="faq-list">
                        <div className="faq-item wow-panel">
                            <dt>What is New Dawn?</dt>
                            <dd>{SITE_COPY.faq.what}</dd>
                        </div>
                        <div className="faq-item wow-panel">
                            <dt>Is this Wrath of the Lich King?</dt>
                            <dd>
                                The client is 3.3.5a — we use it for stability and tooling — but the
                                experience is meticulously tuned back toward Vanilla: Classic+ pacing,
                                not Northrend progression. New classes, zones, and 400+ quests sit on
                                that foundation.
                            </dd>
                        </div>
                        <div className="faq-item wow-panel">
                            <dt>Is it free to play?</dt>
                            <dd>{SITE_COPY.faq.free}</dd>
                        </div>
                        <div className="faq-item wow-panel">
                            <dt>How do I start playing?</dt>
                            <dd>{SITE_COPY.faq.start}</dd>
                        </div>
                    </dl>
                </div>
            </section>

            <div className="home-section-inner home-play-wrap">
                <PlaySignupSection
                    clientUrl={site?.clientDownloadUrl}
                    launcherUrl={site?.launcherRepo}
                />
            </div>
        </div>
    );
};

export default HomePage;
