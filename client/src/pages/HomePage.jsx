import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiFetch } from '../api/client';
import RealmPanel from '../components/RealmPanel';
import NewsCarousel from '../components/NewsCarousel';
import PlaySignupSection from '../components/PlaySignupSection';
import SectionHeading from '../components/SectionHeading';
import WowEventCard from '../components/WowEventCard';
import ContentRoadmap from '../components/ContentRoadmap';
import HomeFeaturesTeaser from '../components/HomeFeaturesTeaser';
import ScrollReveal from '../components/ScrollReveal';
import { resolveHeroImage } from '../config/art';
import { SITE_COPY } from '../config/copy';
import HeroHighlights from '../components/HeroHighlights';

const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const HomePage = () => {
    const location = useLocation();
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

    useEffect(() => {
        if (!location.hash) return;
        const id = location.hash.replace('#', '');
        const timer = window.setTimeout(() => scrollToSection(id), 100);
        return () => window.clearTimeout(timer);
    }, [location.hash, posts]);

    const heroStyle = {
        backgroundImage: `url(${resolveHeroImage(site?.heroImage)})`,
    };

    return (
        <div className="home">
            <section className="home-hero home-snap-section" style={heroStyle}>
                <div className="home-hero-vignette" />
                <div className="home-hero-grain" aria-hidden="true" />

                <div className="home-hero-content">
                    <div className="home-hero-main">
                        <div className="home-hero-brand">
                            <div className="wow-hero-logo wow-hero-logo--center">
                                <div className="wow-hero-logo-rule" aria-hidden="true">
                                    <span />
                                    <span />
                                    <span />
                                </div>
                                <p className="wow-hero-logo-eyebrow">World of Warcraft</p>
                                <h1 className="wow-hero-logo-name">New Dawn</h1>
                                <div className="wow-hero-logo-rule" aria-hidden="true">
                                    <span />
                                    <span />
                                    <span />
                                </div>
                            </div>
                            <p className="home-hero-badge">Now live · Free to play</p>
                        </div>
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

                <button
                    type="button"
                    className="home-hero-scroll"
                    onClick={() => scrollToSection('news')}
                    aria-label="Scroll to latest news"
                >
                    <span>Scroll</span>
                    <span className="home-hero-scroll-line" aria-hidden="true" />
                </button>
            </section>

            <ScrollReveal id="news" className="home-news-section home-snap-section">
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
            </ScrollReveal>

            <ScrollReveal id="events" className="home-events-section home-snap-section" delay={80}>
                <div className="home-section-inner">
                    <SectionHeading
                        eyebrow="Realm Calendar"
                        title="This Week"
                        subtitle="On the realm"
                    />
                    <div className="home-events-grid">
                        {SITE_COPY.events.map((ev, index) => (
                            <ScrollReveal
                                key={ev.title}
                                as="div"
                                className="home-event-reveal"
                                delay={120 + index * 60}
                            >
                                <WowEventCard
                                    type={ev.type}
                                    title={ev.title}
                                    date={ev.date}
                                    description={ev.description}
                                />
                            </ScrollReveal>
                        ))}
                    </div>
                </div>
            </ScrollReveal>

            <ScrollReveal as="div" id="roadmap" className="home-snap-section" delay={60}>
                <ContentRoadmap />
            </ScrollReveal>

            <ScrollReveal as="div" id="explore" className="home-snap-section" delay={80}>
                <HomeFeaturesTeaser />
            </ScrollReveal>

            <ScrollReveal id="faq" className="home-faq-section home-snap-section" delay={60}>
                <div className="home-section-inner">
                    <SectionHeading
                        eyebrow="FAQ"
                        title="Quick"
                        subtitle="Answers"
                    />
                    <dl className="faq-list faq-list--compact">
                        <div className="faq-item wow-panel wow-panel-framed">
                            <dt>What is New Dawn?</dt>
                            <dd>{SITE_COPY.faq.what}</dd>
                        </div>
                        <div className="faq-item wow-panel wow-panel-framed">
                            <dt>Is this true Vanilla?</dt>
                            <dd>{SITE_COPY.faq.vanilla}</dd>
                        </div>
                        <div className="faq-item wow-panel wow-panel-framed">
                            <dt>How do I start?</dt>
                            <dd>{SITE_COPY.faq.start}</dd>
                        </div>
                        <div className="faq-item wow-panel wow-panel-framed">
                            <dt>Are donations required?</dt>
                            <dd>
                                {SITE_COPY.faq.donate}{' '}
                                <Link to="/support">Donation shop</Link>
                            </dd>
                        </div>
                    </dl>
                </div>
            </ScrollReveal>

            <ScrollReveal
                as="div"
                id="play"
                className="home-section-inner home-play-wrap home-snap-section"
                delay={80}
            >
                <PlaySignupSection
                    clientUrl={site?.clientDownloadUrl}
                    launcherUrl={site?.launcherRepo}
                />
            </ScrollReveal>
        </div>
    );
};

export default HomePage;
