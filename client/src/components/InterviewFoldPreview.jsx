import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import PaperButton from './ui/PaperButton.jsx';
import StampBadge from './ui/StampBadge.jsx';

const SAMPLE_QUESTIONS = [
    {
        role: 'MERN Developer',
        prompt: '“Walk me through how you protected user routes with JWT in your project.”',
        tip: 'Structure your answer: Context → Middleware check → Token storage trade-off.',
    },
    {
        role: 'Data Analyst',
        prompt: '“You found missing values in a sales CSV. How do you decide what to clean or drop?”',
        tip: 'Mention checking cause first, percentage missing, and documenting assumptions.',
    },
    {
        role: 'HR / Campus Drive',
        prompt: '“Tell me about one project bug that slowed your team down and how you fixed it.”',
        tip: 'Keep it concise: Bug symptom → Debug step → Final fix & lesson.',
    },
];

const BAR_HEIGHTS = [18, 34, 56, 42, 74, 52, 88, 62, 92, 58, 84, 48, 70, 38, 54, 30, 18];

/**
 * Section 4: The paper sheet folds cleanly into a speaking face-like waveform
 * that asks sample student interview questions.
 */
const InterviewFoldPreview = ({ isLoggedIn }) => {
    const [index, setIndex] = useState(0);
    const [speaking, setSpeaking] = useState(true);
    const current = SAMPLE_QUESTIONS[index];

    const nextQuestion = () => {
        setIndex((prev) => (prev + 1) % SAMPLE_QUESTIONS.length);
        setSpeaking(true);
    };

    return (
        <section className="lr-section lr-interview-section" id="interview-preview">
            <div className="lr-shell">
                <div className="lr-section-head">
                    <div className="lr-eyebrow">
                        <span className="lr-eyebrow-line" aria-hidden="true"></span>
                        <span>Section 04 · Practice out loud</span>
                    </div>
                    <h2 className="lr-section-title">
                        The sheet folds into your <em>interviewer.</em>
                    </h2>
                    <p className="lr-section-sub">
                        Practice answering real-style technical and HR questions by typing or speaking into your microphone.
                    </p>
                </div>

                <div className={`lr-fold-stage ${speaking ? 'is-speaking' : ''}`}>
                    {/* Top paper wing */}
                    <div className="lr-fold-wing lr-fold-wing-top" aria-hidden="true">
                        <div className="lr-sheet-grain"></div>
                        <span className="lr-fold-wing-label">Mock &amp; Voice Interview Sheet</span>
                    </div>

                    {/* Speaking Face-Like Paper Fold Center */}
                    <div className="lr-wave-face-card">
                        <div className="lr-wave-meta">
                            <StampBadge tone="coral" flat>Sample question</StampBadge>
                            <span className="lr-wave-role">{current.role}</span>
                        </div>

                        {/* Expressive minimal paper eyes + fold crease */}
                        <div className="lr-face-eyes" aria-hidden="true">
                            <span className="lr-face-eye"></span>
                            <span className="lr-face-eye"></span>
                        </div>

                        {/* Speaking mouth-like coral & ink waveform */}
                        <div className="lr-wave-bars" aria-hidden="true">
                            {BAR_HEIGHTS.map((height, i) => (
                                <span
                                    key={i}
                                    className="lr-wave-bar"
                                    style={{
                                        '--bar-h': `${height}%`,
                                        '--bar-d': `${(i % 6) * 0.09}s`,
                                    }}
                                ></span>
                            ))}
                        </div>

                        {/* Animated Sample Question */}
                        <div className="lr-question-box" aria-live="polite">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                                >
                                    <p className="lr-question-text">{current.prompt}</p>
                                    <p className="lr-question-tip">
                                        <i className="fa-solid fa-pen-nib" aria-hidden="true"></i>
                                        <span>{current.tip}</span>
                                    </p>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        <div className="lr-wave-actions">
                            <button
                                type="button"
                                className="lr-wave-toggle"
                                onClick={() => setSpeaking((s) => !s)}
                                aria-pressed={speaking}
                            >
                                <i className={`fa-solid ${speaking ? 'fa-pause' : 'fa-play'}`} aria-hidden="true"></i>
                                <span>{speaking ? 'Pause wave' : 'Animate wave'}</span>
                            </button>
                            <button type="button" className="lr-wave-next" onClick={nextQuestion}>
                                <span>Next sample question</span>
                                <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                            </button>
                        </div>
                    </div>

                    {/* Bottom paper wing */}
                    <div className="lr-fold-wing lr-fold-wing-bottom">
                        <div className="lr-sheet-grain" aria-hidden="true"></div>
                        <div className="lr-fold-wing-cta">
                            <PaperButton
                                to={isLoggedIn ? '/interview/mock' : '/register'}
                                variant="ink"
                                icon="fa-comments"
                            >
                                Open Mock Interview
                            </PaperButton>
                            <PaperButton
                                to={isLoggedIn ? '/interview/voice' : '/register'}
                                variant="coral"
                                icon="fa-microphone-lines"
                            >
                                Try Voice Interview
                            </PaperButton>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default InterviewFoldPreview;
