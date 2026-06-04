import React from 'react';
import { Link } from 'react-router-dom';
import RealmFeatures from '../components/RealmFeatures';
import VanillaShowcase from '../components/VanillaShowcase';
import ScrollReveal from '../components/ScrollReveal';
import { SITE_COPY } from '../config/copy';

const FeaturesPage = () => (
    <div className="page features-page">
        <ScrollReveal as="header" className="features-page-hero">
            <p className="section-heading-eyebrow">New Dawn</p>
            <h1 className="features-page-title">Realm Features</h1>
            <p className="features-page-sub">{SITE_COPY.featuresIntro}</p>
            <Link to="/signup" className="btn-wow">
                Play Now
            </Link>
        </ScrollReveal>
        <ScrollReveal as="div" delay={80}>
            <VanillaShowcase />
        </ScrollReveal>
        <ScrollReveal as="div" delay={120}>
            <RealmFeatures showViewAll={false} compact showHeading={false} />
        </ScrollReveal>
    </div>
);

export default FeaturesPage;
