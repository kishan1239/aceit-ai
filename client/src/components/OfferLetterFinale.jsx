import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import PaperButton from './ui/PaperButton.jsx';
import StampBadge from './ui/StampBadge.jsx';

const PaperFoldCanvas = lazy(() => import('./PaperFoldCanvas.jsx'));

/**
 * Section 6 — Ending Finale:
 * The resume folds in 3D and opens into a HOLOGRAPHIC FOIL Offer Letter
 * with the visitor's own typed name printed live.
 */
const OfferLetterFinale = ({ isLoggedIn }) => {
    const [visitorName, setVisitorName] = useState('');
    const [opened, setOpened] = useState(false);
    const stageRef = useRef(null);
    const inView = useInView(stageRef, { once: false, amount: 0.28 });

    useEffect(() => {
        if (inView) setOpened(true);
    }, [inView]);

    const displayName = visitorName.trim() || 'Your Name';
    const todayLabel = new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    return (
        <section className="lr-section lr-finale-section" id="offer-letter" ref={stageRef}>
            {/* Subtle lazy-loaded R3F holographic paper fold backdrop (desktop only) */}
            <Suspense fallback={null}>
                <PaperFoldCanvas foil progress={opened ? 1 : 0.2} className="lr-r3f-finale" />
            </Suspense>

            <div className="lr-shell" style={{ position: 'relative', zIndex: 2 }}>
                <div className="lr-section-head lr-finale-head">
                    <div className="lr-eyebrow">
                        <span className="lr-eyebrow-line" aria-hidden="true"></span>
                        <span>Section 06 · The final fold</span>
                    </div>
                    <h2 className="lr-section-title">
                        Watch it open as your <em>offer letter.</em>
                    </h2>
                    <p className="lr-section-sub">
                        Type your name below to preview it on the holographic sample offer letter — then create your account to start for real.
                    </p>
                </div>

                {/* Live Name Input */}
                <div className="lr-finale-input-row">
                    <label htmlFor="lr-offer-name" className="lr-finale-input-label">
                        Print your name on this sample letter
                    </label>
                    <div className="lr-finale-input-wrap">
                        <i className="fa-solid fa-pen-nib" aria-hidden="true"></i>
                        <input
                            id="lr-offer-name"
                            type="text"
                            maxLength={40}
                            placeholder="Type your full name…"
                            value={visitorName}
                            onChange={(e) => {
                                setVisitorName(e.target.value);
                                setOpened(true);
                            }}
                        />
                    </div>
                </div>

                {/* 3D Folding Holographic Offer Letter */}
                <div className="lr-offer-perspective">
                    <motion.article
                        className={`lr-offer-letter lr-foil-surface ${opened ? 'is-open' : ''}`}
                        initial={{ rotateX: 38, scale: 0.92, opacity: 0.65 }}
                        animate={opened
                            ? { rotateX: 0, scale: 1, opacity: 1 }
                            : { rotateX: 38, scale: 0.92, opacity: 0.65 }}
                        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                        aria-label="Sample holographic offer letter preview"
                    >
                        <div className="lr-offer-inner">
                            <div className="lr-offer-top">
                                <div>
                                    <div className="lr-offer-brand">
                                        AceIt<span>.AI</span> Career Studio
                                    </div>
                                    <div className="lr-offer-date">{todayLabel}</div>
                                </div>
                                <StampBadge tone="cobalt" flat>Sample offer letter</StampBadge>
                            </div>

                            <div className="lr-offer-body">
                                <p className="lr-offer-salutation">
                                    Dear <em>{displayName}</em>,
                                </p>
                                <p className="lr-offer-copy">
                                    Congratulations on completing your preparation — from cleaning up your first rough resume to practicing interviews, closing skill gaps, and tracking campus drives with discipline.
                                </p>
                                <p className="lr-offer-copy">
                                    This holographic sheet is a <strong>sample preview</strong>. Create your free AceIt.AI workspace to analyze your real PDF resume and prepare for real offers.
                                </p>
                            </div>

                            <div className="lr-offer-bottom">
                                <div className="lr-offer-sign">
                                    <span className="lr-offer-sign-script">AceIt.AI</span>
                                    <span className="lr-offer-sign-caption">Placement Workspace</span>
                                </div>

                                <div className="lr-offer-seal lr-foil-surface" aria-hidden="true">
                                    <i className="fa-solid fa-award"></i>
                                    <span>SAMPLE</span>
                                </div>
                            </div>
                        </div>
                    </motion.article>
                </div>

                <div className="lr-finale-cta">
                    <PaperButton
                        to={isLoggedIn ? '/dashboard' : '/register'}
                        variant="coral"
                        size="lg"
                        iconRight="fa-arrow-right"
                    >
                        {isLoggedIn ? 'Open dashboard' : 'Create an account'}
                    </PaperButton>
                    <button
                        type="button"
                        className="lr-refold-btn"
                        onClick={() => {
                            setOpened(false);
                            window.setTimeout(() => setOpened(true), 220);
                        }}
                    >
                        <i className="fa-solid fa-rotate-left" aria-hidden="true"></i>
                        <span>Replay fold</span>
                    </button>
                </div>
            </div>
        </section>
    );
};

export default OfferLetterFinale;
