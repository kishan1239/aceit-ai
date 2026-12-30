const AiLoadingOverlay = ({ show, text = 'Analyzing your resume with AI…' }) => {
    if (!show) return null;

    return (
        <div className="ai-loading-overlay active" role="status" aria-live="polite">
            <div className="lr-ai-loading-card">
                <div className="ai-spinner" aria-hidden="true"></div>
                <h3 style={{ fontFamily: 'var(--lr-font-serif)', fontSize: '1.45rem', marginBottom: '6px' }}>
                    {text}
                </h3>
                <p className="mb-0" style={{ color: 'var(--lr-ink-muted)', fontSize: '0.94rem' }}>
                    Reading sections and matching keywords. This can take up to 20 seconds.
                </p>
            </div>
        </div>
    );
};

export default AiLoadingOverlay;
