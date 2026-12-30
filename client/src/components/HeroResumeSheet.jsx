import { useCallback, useEffect, useRef, useState } from 'react';

const REWRITE_ITEMS = [
    {
        id: 'objective',
        section: 'Career Objective',
        weak: 'Looking for a good job where I can learn and grow my skills.',
        strong: 'Final-year BCA developer building full-stack MERN apps ready for campus drives.',
        note: 'Too vague → Add role & stack',
        points: 15,
        strikePath: 'M 4 13 Q 110 8, 220 14 T 420 11',
        // Approximate timing inside the 6.8s timeline (ms)
        strikeAt: 550,
        rewriteAt: 1050,
        noteAt: 1200,
    },
    {
        id: 'skills',
        section: 'Technical Skills',
        weak: 'Know computer, MS Word, internet, and basic coding.',
        strong: 'React · Node.js · Express · MongoDB · REST API · SQL · Git',
        note: 'List searchable skills',
        points: 17,
        strikePath: 'M 4 12 Q 95 16, 200 10 T 395 14',
        strikeAt: 2050,
        rewriteAt: 2550,
        noteAt: 2700,
    },
    {
        id: 'project',
        section: 'College Project',
        weak: 'Made a website project for college submission last year.',
        strong: 'Built a Campus Job Board with JWT login, role filters & live search.',
        note: 'Show what you built',
        points: 13,
        strikePath: 'M 4 13 Q 130 7, 250 13 T 428 10',
        strikeAt: 3550,
        rewriteAt: 4050,
        noteAt: 4200,
    },
    {
        id: 'strengths',
        section: 'Strengths & Work',
        weak: 'Hard working, punctual, and good team player.',
        strong: 'Led a 3-student sprint; shipped live frontend & API on Vercel and Render.',
        note: 'Replace buzzwords with proof',
        points: 9,
        strikePath: 'M 4 11 Q 100 15, 195 9 T 365 13',
        strikeAt: 5050,
        rewriteAt: 5500,
        noteAt: 5650,
    },
];

const START_SCORE = 34;
const FINAL_SCORE = START_SCORE + REWRITE_ITEMS.reduce((sum, item) => sum + item.points, 0); // 88

/**
 * Interactive "Living Resume" Paper Sheet.
 * Starts as a messy, weak student draft. A hot coral AI pen strikes out
 * weak lines with hand-drawn SVG paths, writes sharper rewrites beneath them,
 * adds margin notes, and climbs the circled margin score (labelled "Sample").
 */
const HeroResumeSheet = () => {
    const [mode, setMode] = useState('play'); // 'play' | 'before' | 'after'
    const [activeStep, setActiveStep] = useState(0); // 0..4 items struck out
    const [rewrittenStep, setRewrittenStep] = useState(0); // 0..4 items rewritten
    const [score, setScore] = useState(START_SCORE);
    const [runKey, setRunKey] = useState(0);
    const [penTarget, setPenTarget] = useState(null); // index 0..3 or null
    const [isReduced, setIsReduced] = useState(false);

    const timersRef = useRef([]);
    const scoreRafRef = useRef(0);
    const scoreValRef = useRef(START_SCORE);

    const clearAllTimers = useCallback(() => {
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
        if (scoreRafRef.current) {
            cancelAnimationFrame(scoreRafRef.current);
            scoreRafRef.current = 0;
        }
    }, []);

    const animateScoreTo = useCallback((target) => {
        if (scoreRafRef.current) cancelAnimationFrame(scoreRafRef.current);
        const from = scoreValRef.current;
        const start = performance.now();
        const duration = 520;

        const tick = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            const next = Math.round(from + (target - from) * eased);
            scoreValRef.current = next;
            setScore(next);
            if (t < 1) {
                scoreRafRef.current = requestAnimationFrame(tick);
            } else {
                scoreRafRef.current = 0;
            }
        };
        scoreRafRef.current = requestAnimationFrame(tick);
    }, []);

    // Track prefers-reduced-motion
    useEffect(() => {
        const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        if (!mq) return undefined;
        const sync = () => setIsReduced(mq.matches);
        sync();
        mq.addEventListener('change', sync);
        return () => mq.removeEventListener('change', sync);
    }, []);

    // Main AI pen choreography sequence
    useEffect(() => {
        clearAllTimers();

        if (isReduced || mode === 'after') {
            setActiveStep(REWRITE_ITEMS.length);
            setRewrittenStep(REWRITE_ITEMS.length);
            setPenTarget(null);
            scoreValRef.current = FINAL_SCORE;
            setScore(FINAL_SCORE);
            return undefined;
        }

        if (mode === 'before') {
            setActiveStep(0);
            setRewrittenStep(0);
            setPenTarget(null);
            scoreValRef.current = START_SCORE;
            setScore(START_SCORE);
            return undefined;
        }

        // Start fresh live pen sequence
        setActiveStep(0);
        setRewrittenStep(0);
        setPenTarget(0);
        scoreValRef.current = START_SCORE;
        setScore(START_SCORE);

        let runningScore = START_SCORE;
        REWRITE_ITEMS.forEach((item, index) => {
            const strikeTimer = window.setTimeout(() => {
                setPenTarget(index);
                setActiveStep(index + 1);
            }, item.strikeAt);

            const rewriteTimer = window.setTimeout(() => {
                setRewrittenStep(index + 1);
                runningScore += item.points;
                animateScoreTo(runningScore);
            }, item.rewriteAt);

            timersRef.current.push(strikeTimer, rewriteTimer);
        });

        const finishTimer = window.setTimeout(() => {
            setPenTarget(null);
        }, 6250);
        timersRef.current.push(finishTimer);

        return clearAllTimers;
    }, [mode, runKey, isReduced, clearAllTimers, animateScoreTo]);

    const handleReplay = () => {
        if (isReduced) return;
        setMode('play');
        setRunKey((k) => k + 1);
    };

    const isDone = rewrittenStep >= REWRITE_ITEMS.length;
    const scoreProgress = Math.min(1, Math.max(0, (score - START_SCORE) / (FINAL_SCORE - START_SCORE)));
    // Hand-drawn SVG circle perimeter ~ 256
    const circleOffset = (1 - scoreProgress) * 210;

    return (
        <div className="lr-sheet-wrapper">
            {/* Interactive Editor Control Bar sitting on the cobalt desk */}
            <div className="lr-sheet-controls">
                <div className="lr-mode-tabs" role="group" aria-label="Resume view toggle">
                    <button
                        type="button"
                        className={`lr-ctrl-btn ${mode === 'before' ? 'is-active' : ''}`}
                        onClick={() => setMode('before')}
                    >
                        Before
                    </button>
                    <button
                        type="button"
                        className={`lr-ctrl-btn ${mode === 'play' && !isReduced ? 'is-active' : ''}`}
                        onClick={handleReplay}
                        disabled={isReduced}
                    >
                        <i className="fa-solid fa-pen-nib" aria-hidden="true"></i>
                        <span>{isDone && mode === 'play' ? 'Replay AI pen' : 'AI pen live'}</span>
                    </button>
                    <button
                        type="button"
                        className={`lr-ctrl-btn ${mode === 'after' || isReduced ? 'is-active' : ''}`}
                        onClick={() => setMode('after')}
                    >
                        After
                    </button>
                </div>
                <div className="lr-status-readout">
                    <span className={`lr-status-dot ${isDone ? 'is-done' : ''}`} aria-hidden="true"></span>
                    <span>
                        {mode === 'before'
                            ? 'Weak draft (Sample)'
                            : isDone
                                ? `${REWRITE_ITEMS.length}/${REWRITE_ITEMS.length} lines fixed`
                                : `Fixing line ${Math.min(REWRITE_ITEMS.length, activeStep + 1)} of ${REWRITE_ITEMS.length}`}
                    </span>
                </div>
            </div>

            {/* Physical stacked sheets on the cobalt desk */}
            <div className="lr-paper-stack">
                <div className="lr-paper-under lr-paper-under-1" aria-hidden="true"></div>
                <div className="lr-paper-under lr-paper-under-2" aria-hidden="true"></div>

                {/* Main Bright Paper Resume Sheet */}
                <article
                    className={`lr-paper ${isDone ? 'is-polished' : ''}`}
                    aria-label="Sample student resume being edited live by the AceIt.AI pen"
                >
                    {/* Subtle SVG paper grain texture */}
                    <div className="lr-paper-grain" aria-hidden="true"></div>

                    {/* Subtle horizontal center paper fold crease */}
                    <div className="lr-paper-fold" aria-hidden="true"></div>

                    {/* Small paper clip mark at top-left */}
                    <svg className="lr-paperclip" viewBox="0 0 36 84" fill="none" aria-hidden="true">
                        <path
                            d="M25 22V62C25 70 19 76 12 76C5 76 2 70 2 62V16C2 9 7 4 14 4C21 4 26 9 26 16V56C26 60 23 63 19 63C15 63 12 60 12 56V20"
                            stroke="#8E96A3"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                        />
                    </svg>

                    {/* Sheet Inner Layout: Main Resume + Coral Margin Notes Column */}
                    <div className="lr-paper-grid">
                        {/* Left/Main Resume Body */}
                        <div className="lr-doc-main">
                            <header className="lr-doc-head">
                                <div>
                                    <div className="lr-doc-eyebrow">
                                        <span className="lr-sample-stamp">Sample resume</span>
                                        <span className="lr-doc-draft-state">
                                            {isDone ? 'Edited with AceIt.AI' : 'Rough draft'}
                                        </span>
                                    </div>
                                    <h2 className="lr-doc-name">Riya Patel</h2>
                                    <p className="lr-doc-contact">
                                        Final-year BCA · Surat, Gujarat · riya.sample@college.edu
                                    </p>
                                </div>
                            </header>

                            {/* Editable Resume Sections */}
                            <div className="lr-doc-sections">
                                {REWRITE_ITEMS.map((item, idx) => {
                                    const struck = activeStep > idx;
                                    const rewritten = rewrittenStep > idx;
                                    const writingNow = penTarget === idx && !isDone;

                                    return (
                                        <section
                                            key={item.id}
                                            className={`lr-doc-row ${struck ? 'is-struck' : ''} ${rewritten ? 'is-rewritten' : ''} ${writingNow ? 'is-writing' : ''}`}
                                        >
                                            <div className="lr-doc-row-head">
                                                <span className="lr-doc-section-title">{item.section}</span>
                                                <span className={`lr-row-points ${rewritten ? 'is-visible' : ''}`}>
                                                    +{item.points} pts
                                                </span>
                                            </div>

                                            {/* Weak original line + hand-drawn SVG coral strike-through */}
                                            <div className="lr-weak-wrap">
                                                <p className="lr-weak-text">{item.weak}</p>
                                                <svg
                                                    className="lr-strike-svg"
                                                    viewBox="0 0 432 24"
                                                    preserveAspectRatio="none"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        d={item.strikePath}
                                                        className={struck ? 'is-drawn' : ''}
                                                    />
                                                </svg>

                                                {/* Moving Coral AI Pen Nib */}
                                                {writingNow && !isReduced && (
                                                    <span className="lr-ai-pen" aria-hidden="true">
                                                        <svg viewBox="0 0 36 36" fill="none">
                                                            <path d="M5 31L12 11L25 24L5 31Z" fill="#FF4D38" />
                                                            <path d="M12 11L27 2L34 9L25 24L12 11Z" fill="#141821" />
                                                            <circle cx="15" cy="21" r="2.2" fill="#FCFAF4" />
                                                        </svg>
                                                    </span>
                                                )}
                                            </div>

                                            {/* Rewritten strong line (handwritten feel in hot coral) */}
                                            <div className={`lr-rewrite-wrap ${rewritten ? 'is-visible' : ''}`}>
                                                <svg
                                                    className="lr-caret-svg"
                                                    viewBox="0 0 22 18"
                                                    fill="none"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        d="M2 14L8 4L14 14M10 10H20"
                                                        stroke="#FF4D38"
                                                        strokeWidth="2.2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                                <p className="lr-strong-text">{item.strong}</p>
                                            </div>
                                        </section>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Right Paper Margin Column (Red-Pen Score & Editor Notes) */}
                        <aside className="lr-doc-margin" aria-label="Sample score margin notes">
                            <div className="lr-margin-score-box">
                                <div className="lr-margin-label">Sample</div>

                                <div className="lr-score-ring-wrap">
                                    {/* Hand-drawn coral circle SVG around score */}
                                    <svg className="lr-score-circle-svg" viewBox="0 0 112 96" fill="none" aria-hidden="true">
                                        <path
                                            d="M54 8 C84 5, 106 24, 104 49 C102 74, 80 90, 52 88 C23 86, 6 70, 9 45 C12 22, 32 9, 64 11"
                                            stroke="#FF4D38"
                                            strokeWidth="3.2"
                                            strokeLinecap="round"
                                            strokeDasharray="310"
                                            strokeDashoffset={isDone ? 0 : Math.max(0, circleOffset)}
                                        />
                                    </svg>
                                    <div className="lr-score-number">
                                        <span>{score}</span>
                                        <small>/100</small>
                                    </div>
                                </div>

                                <div className={`lr-margin-verdict ${isDone ? 'is-done' : ''}`}>
                                    {isDone ? 'Strong draft!' : mode === 'before' ? 'Needs work' : 'Improving…'}
                                </div>
                            </div>

                            {/* Margin sticky-notes matching each rewrite */}
                            <div className="lr-margin-notes">
                                {REWRITE_ITEMS.map((item, idx) => {
                                    const showNote = rewrittenStep > idx;
                                    return (
                                        <div
                                            key={item.id}
                                            className={`lr-margin-note ${showNote ? 'is-visible' : ''}`}
                                        >
                                            <span className="lr-note-arrow" aria-hidden="true">←</span>
                                            <span>{item.note}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </aside>
                    </div>
                </article>
            </div>
        </div>
    );
};

export default HeroResumeSheet;
