import { PaperButton, StampBadge } from './ui/index.js';

/**
 * Editorial Paper Welcome Banner shared by Student & Admin workspaces.
 */
const WelcomeBanner = ({
    badge = '15 Modules Active',
    title,
    highlight,
    subtitle,
    actionTo,
    actionLabel,
    actionIcon = 'fa-arrow-right',
    secondaryTo,
    secondaryLabel,
}) => (
    <section className="lr-welcome-sheet">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
                <StampBadge tone="coral" flat icon="fa-circle-check">{badge}</StampBadge>
                <h2 className="lr-welcome-title">
                    {title} {highlight && <span>{highlight}</span>}
                </h2>
                {subtitle && <p className="lr-welcome-sub">{subtitle}</p>}
            </div>
            {(actionTo || secondaryTo) && (
                <div className="d-flex flex-wrap gap-2">
                    {secondaryTo && (
                        <PaperButton to={secondaryTo} variant="outline">
                            {secondaryLabel}
                        </PaperButton>
                    )}
                    {actionTo && (
                        <PaperButton to={actionTo} variant="coral" iconRight={actionIcon}>
                            {actionLabel}
                        </PaperButton>
                    )}
                </div>
            )}
        </div>
    </section>
);

export default WelcomeBanner;
