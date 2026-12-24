import { Link } from 'react-router-dom';

/**
 * Animated dark aurora glass greeting banner shared by User & Admin dashboards.
 */
const WelcomeBanner = ({ badge = 'ALL 15 MODULES ACTIVE', title, highlight, subtitle, actionTo, actionLabel, actionIcon = 'fa-arrow-right', secondaryTo, secondaryLabel }) => (
    <section className="ace-hero-banner mb-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
                <span className="ace-live-pill">
                    <span className="ace-live-dot" aria-hidden="true"></span>
                    {badge}
                </span>
                <h2>
                    {title}{' '}
                    {highlight && <span className="ace-hero-banner-gradient">{highlight}</span>}
                </h2>
                {subtitle && <p className="small">{subtitle}</p>}
            </div>
            {(actionTo || secondaryTo) && (
                <div className="d-flex flex-wrap gap-2">
                    {secondaryTo && (
                        <Link to={secondaryTo} className="hero-action hero-action-secondary">
                            {secondaryLabel}
                        </Link>
                    )}
                    {actionTo && (
                        <Link to={actionTo} className="hero-action hero-action-primary">
                            {actionLabel} <i className={`fa-solid ${actionIcon}`} aria-hidden="true"></i>
                        </Link>
                    )}
                </div>
            )}
        </div>
    </section>
);

export default WelcomeBanner;
