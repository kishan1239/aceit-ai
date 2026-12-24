/**
 * ============================================================
 * AceIt.AI - Feedback Block Component
 * ============================================================
 * Reusable component to display a list of feedback items
 * (strengths, weaknesses, suggestions) or keyword chips
 * (missing keywords). Equivalent to the .feedback-block
 * sections repeated 4 times in the PHP version's result.php.
 * ============================================================
 */

/**
 * @param {string} type - 'strengths' | 'weaknesses' | 'keywords' | 'suggestions'
 * @param {string} title - Section heading
 * @param {string} icon - Font Awesome icon class (e.g., 'fa-circle-check')
 * @param {string[]} items - Array of strings to display
 * @param {string} emptyMessage - Message shown when items array is empty
 */
const FeedbackBlock = ({ type, title, icon, items = [], emptyMessage }) => {
    const isKeywordType = type === 'keywords';

    return (
        <div className={`feedback-block ${type}`}>
            <h6>
                <i className={`fa-solid ${icon} me-2`}></i>
                {title}
            </h6>

            {items.length === 0 ? (
                isKeywordType ? (
                    <p className="text-muted mb-0">{emptyMessage}</p>
                ) : (
                    <ul>
                        <li className="text-muted">{emptyMessage}</li>
                    </ul>
                )
            ) : isKeywordType ? (
                // Missing Keywords render as chips, not a bullet list
                <div>
                    {items.map((keyword, index) => (
                        <span key={index} className="keyword-chip">
                            {keyword}
                        </span>
                    ))}
                </div>
            ) : (
                // Strengths / Weaknesses / Suggestions render as bullet lists
                <ul>
                    {items.map((item, index) => (
                        <li key={index}>{item}</li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default FeedbackBlock;