/**
 * Reusable Admin List Kit — Shared across Manage Users, Resumes, Payments & Feedback
 * - AdminSummaryStrip: 3 compact summary cards on soft paper tone
 * - AdminSearchBox: max 420px search input with icon & clear button
 * - AdminRecordCard: separate row card on cobalt desk (hover lifts + coral left border)
 */

export const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const AdminSummaryStrip = ({ items = [] }) => (
    <div className="lr-adm-summary">
        {items.map((item) => (
            <div className="lr-adm-stat-box" key={item.label}>
                <span className="lr-adm-stat-icon" aria-hidden="true">
                    <i className={`fa-solid ${item.icon}`}></i>
                </span>
                <div className="min-w-0">
                    <div className="lr-adm-stat-label">{item.label}</div>
                    <div className="lr-adm-stat-val">{item.value}</div>
                    {item.sub && <div className="lr-adm-stat-sub">{item.sub}</div>}
                </div>
            </div>
        ))}
    </div>
);

export const AdminSearchBox = ({ value, onChange, placeholder = 'Search…' }) => (
    <div className="lr-adm-search-wrap">
        <i className="fa-solid fa-magnifying-glass lr-adm-search-icon" aria-hidden="true"></i>
        <input
            type="text"
            className="lr-adm-search-input"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={placeholder}
        />
        {value && (
            <button
                type="button"
                className="lr-adm-search-clear"
                aria-label="Clear search"
                onClick={() => onChange('')}
            >
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
        )}
    </div>
);

export const AdminRecordCard = ({
    name,
    subtitle,
    avatarTone = 'navy',
    avatarText,
    metrics = [],
    actions,
    extra,
}) => (
    <article className="lr-rec-card">
        <div className="lr-rec-main">
            <div className="lr-rec-identity">
                <span className={`lr-rec-avatar tone-${avatarTone}`} aria-hidden="true">
                    {avatarText || getInitials(name)}
                </span>
                <div className="lr-rec-person">
                    <div className="lr-rec-name">{name}</div>
                    {subtitle && <div className="lr-rec-email">{subtitle}</div>}
                </div>
            </div>

            {metrics.length > 0 && (
                <div className="lr-rec-metrics">
                    {metrics.map((metric) => (
                        <div className="lr-rec-stat" key={metric.label}>
                            <span className="lr-rec-label">{metric.label}</span>
                            {metric.node ? (
                                metric.node
                            ) : (
                                <strong className={`lr-rec-val ${metric.tone ? `is-${metric.tone}` : ''}`.trim()}>
                                    {metric.value}
                                </strong>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {actions && <div className="lr-rec-actions">{actions}</div>}
        </div>

        {extra && <div className="lr-rec-extra">{extra}</div>}
    </article>
);
