/**
 * ============================================================
 * AceIt.AI - Animated ATS Score Circle
 * ============================================================
 * Renders an animated SVG circular progress indicator showing
 * the ATS score. Equivalent to the .score-circle-fill animation
 * logic in the PHP version's assets/js/script.js.
 * ============================================================
 */

import { useState, useEffect } from 'react';
import { getScoreHexColor } from '../utils/getScoreColorClass.js';

/**
 * @param {number} score - ATS score (0-100)
 */
const ScoreCircle = ({ score }) => {
    const [animatedOffset, setAnimatedOffset] = useState(0);

    const radius = 78;
    const circumference = 2 * Math.PI * radius;
    const strokeColor = getScoreHexColor(score);

    // ------------------------------------------------------------
    // Animate the circle fill on mount (same effect as the PHP
    // version's setTimeout-based stroke-dashoffset animation)
    // ------------------------------------------------------------
    useEffect(() => {
        // Start fully "empty" (offset = full circumference)
        setAnimatedOffset(circumference);

        // Then, after a tiny delay, animate to the actual score
        const timer = setTimeout(() => {
            const targetOffset = circumference - (score / 100) * circumference;
            setAnimatedOffset(targetOffset);
        }, 200);

        return () => clearTimeout(timer);
    }, [score, circumference]);

    const getScoreMessage = () => {
        if (score >= 80) return { icon: 'fa-circle-check', text: 'Excellent match for this role!', color: 'text-success' };
        if (score >= 60) return { icon: 'fa-circle-info', text: 'Good match, some improvements possible.', color: 'text-primary' };
        if (score >= 40) return { icon: 'fa-triangle-exclamation', text: 'Average match, needs work.', color: 'text-warning' };
        return { icon: 'fa-circle-exclamation', text: 'Low match, significant changes needed.', color: 'text-danger' };
    };

    const message = getScoreMessage();

    return (
        <div className="dashboard-panel text-center">
            <h6 className="panel-title text-center">ATS Compatibility Score</h6>

            <div className="score-circle-wrap my-4">
                <svg viewBox="0 0 180 180">
                    <circle className="score-circle-bg" cx="90" cy="90" r={radius}></circle>
                    <circle
                        className="score-circle-fill"
                        cx="90"
                        cy="90"
                        r={radius}
                        style={{
                            stroke: strokeColor,
                            strokeDasharray: circumference,
                            strokeDashoffset: animatedOffset,
                            transition: 'stroke-dashoffset 1.2s ease',
                        }}
                    ></circle>
                </svg>
                <div className="score-circle-text">
                    <span className="score-num" style={{ color: strokeColor }}>{score}</span>
                    <span className="score-label">out of 100</span>
                </div>
            </div>

            <p className={`text-muted small mb-0 ${message.color}`}>
                <i className={`fa-solid ${message.icon} me-1`}></i>
                {message.text}
            </p>
        </div>
    );
};

export default ScoreCircle;