import React from 'react';
import { Link } from 'react-router-dom';
import SectionHeading from './SectionHeading';
import FeatureSpotlight from './FeatureSpotlight';
import GameIcon from './GameIcon';
import { FEATURE_CATEGORIES, FEATURE_SPOTLIGHTS } from '../config/features';
import { SITE_COPY } from '../config/copy';
import '../styles/features.css';

const FeatureBragCard = ({ item }) => (
    <article className="feature-brag wow-panel">
        <GameIcon src={item.icon} alt="" size={48} />
        <h4 className="feature-brag-title">{item.title}</h4>
        <p className="feature-brag-text">{item.text}</p>
    </article>
);

const RealmFeatures = ({ showViewAll = true, compact = false, showHeading = true }) => (
    <section id="features" className={`realm-features ${compact ? 'realm-features--compact' : ''}`}>
        <div className="realm-features-inner">
            {showHeading && (
                <>
                    <SectionHeading
                        eyebrow="Features"
                        title="What makes"
                        subtitle="New Dawn different"
                    />
                    <p className="realm-features-lead">{SITE_COPY.featuresIntro}</p>
                </>
            )}

            <div className="feature-spotlights">
                {FEATURE_SPOTLIGHTS.map((s) => (
                    <FeatureSpotlight key={s.id} spotlight={s} />
                ))}
            </div>

            <div className="feature-categories">
                {FEATURE_CATEGORIES.map((cat) => (
                    <div key={cat.id} id={cat.id} className="feature-category">
                        <header className="feature-category-header">
                            <h3 className="feature-category-name">{cat.name}</h3>
                            <p className="feature-category-desc">{cat.description}</p>
                        </header>
                        <div className="feature-brag-grid">
                            {cat.items.map((item) => (
                                <FeatureBragCard key={item.title} item={item} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {showViewAll && (
                <div className="realm-features-footer">
                    <Link to="/features" className="btn-wow btn-wow-outline">
                        View all features
                    </Link>
                </div>
            )}
        </div>
    </section>
);

export default RealmFeatures;
