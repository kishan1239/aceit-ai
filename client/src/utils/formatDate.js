/**
 * ============================================================
 * AceIt.AI - Date Formatting Utility
 * ============================================================
 * Formats ISO date strings (from MongoDB timestamps) into a
 * readable format. Equivalent to formatDate() in the PHP
 * version's includes/functions.php (which used DateTime).
 * ============================================================
 */

/**
 * Formats a date string into "d M Y, h:i A" style
 * (e.g., "07 Aug 2026, 03:45 PM").
 *
 * @param {string} dateString - ISO date string from MongoDB (e.g., created_at)
 * @param {boolean} includeTime - Whether to include the time portion
 * @returns {string}
 */
export const formatDate = (dateString, includeTime = true) => {
    if (!dateString) return '';

    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, '0');
    const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    let formatted = `${day} ${month} ${year}`;

    if (includeTime) {
        let hours = date.getHours();
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12; // Convert 0 -> 12 for 12-hour format
        formatted += `, ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
    }

    return formatted;
};