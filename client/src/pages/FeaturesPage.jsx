import React from 'react';
import { Link } from 'react-router-dom';
import RealmFeatures from '../components/RealmFeatures';
import { SITE_COPY } from '../config/copy';

const FeaturesPage = () => (
    <div className="page features-page">
        <header className="features-page-hero">
            <p className="section-heading-eyebrow">New Dawn</p>
            <h1 className="features-page-title">Realm Features</h1>
            <p className="features-page-sub">{SITE_COPY.featuresIntro}</p>
            <Link to="/signup" className="btn-wow">
                Play Now
            </Link>
        </header>
        <RealmFeatures showViewAll={false} compact showHeading={false} />
    </div>
);

export default FeaturesPage;
