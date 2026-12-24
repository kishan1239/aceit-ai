/**
 * ============================================================
 * AceIt.AI - AI Loading Overlay Component
 * ============================================================
 * Full-screen overlay shown while the AI is analyzing a resume
 * (typically 10-20 seconds). Equivalent to the .ai-loading-overlay
 * in the PHP version's resume/upload.php + script.js.
 * ============================================================
 */

/**
 * @param {boolean} show - Whether the overlay is visible
 */
const AiLoadingOverlay = ({ show }) => {
    if (!show) return null;

    return (
        <div className="ai-loading-overlay active">
            <div className="ai-spinner"></div>
            <p className="ai-loading-text">
                Analyzing your resume with AI...
                <br />
                <small className="text-muted">This may take up to 20 seconds</small>
            </p>
        </div>
    );
};

export default AiLoadingOverlay;