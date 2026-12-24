/**
 * ============================================================
 * AceIt.AI - Score Color Class Utility
 * ============================================================
 * Returns a CSS class name based on an ATS score value, used
 * to color-code score badges/circles. Equivalent to
 * getScoreColorClass() in the PHP version's functions.php.
 * ============================================================
 */

/**
 * Determines the color class based on the ATS score.
 * @param {number} score - ATS score (0-100)
 * @returns {string} CSS class name: 'score-excellent' | 'score-good' | 'score-average' | 'score-poor'
 */
export const getScoreColorClass = (score) => {
    if (score >= 80) {
        return 'score-excellent'; // green
    } else if (score >= 60) {
        return 'score-good'; // blue
    } else if (score >= 40) {
        return 'score-average'; // orange
    } else {
        return 'score-poor'; // red
    }
};

/**
 * Returns the actual hex color (used for SVG stroke colors in ScoreCircle.jsx,
 * where a CSS class alone isn't enough - SVG attributes need direct values).
 * @param {number} score
 * @returns {string} hex color code
 */
export const getScoreHexColor = (score) => {
    if (score >= 80) return '#10B981'; // green
    if (score >= 60) return '#3B82F6'; // blue
    if (score >= 40) return '#F59E0B'; // orange
    return '#EF4444'; // red
};