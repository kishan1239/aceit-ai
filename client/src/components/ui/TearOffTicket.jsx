/**
 * Perforated Tear-Off Ticket — built for ₹49 / ₹99 / ₹199 Premium Credit Packs.
 * Holographic foil is strictly allowed on the optional `foilSeal` badge.
 */
const TearOffTicket = ({
    foilSeal,
    top,
    stub,
    selected = false,
    className = '',
    ...rest
}) => (
    <article
        className={`lr-ticket ${selected ? 'is-selected' : ''} ${className}`.trim()}
        {...rest}
    >
        <div className="lr-ticket-top">
            {foilSeal && (
                <div className="mb-3">
                    <span className="lr-foil-seal lr-foil-surface">
                        <i className="fa-solid fa-certificate" aria-hidden="true"></i>
                        <span>{foilSeal}</span>
                    </span>
                </div>
            )}
            {top}
        </div>

        <div className="lr-ticket-perf" aria-hidden="true">
            <span className="lr-ticket-notch lr-ticket-notch-l"></span>
            <span className="lr-ticket-notch lr-ticket-notch-r"></span>
        </div>

        <div className="lr-ticket-stub">{stub}</div>
    </article>
);

export default TearOffTicket;
