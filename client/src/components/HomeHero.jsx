import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import HeroResumeSheet from './HeroResumeSheet.jsx';

const PaperFoldCanvas = lazy(() => import('./PaperFoldCanvas.jsx'));

const HomeHero = ({ moduleCount, availableCount }) => {
    const { isLoggedIn } = useAuth();

    return (
        <section className="lr-hero" id="top">
            {/* Subtle drafting-desk grid on the deep cobalt surface */}
            <div className="lr-desk-grid" aria-hidden="true"></div>
            <div className="lr-desk-vignette" aria-hidden="true"></div>

            {/* Lazy-loaded R3F 3D bending sheet accent (desktop only, fails safely) */}
            <Suspense fallback={null}>
                <PaperFoldCanvas progress={0.15} className="lr-r3f-hero" />
            </Suspense>

            <div className="lr-hero-shell" style={{ position: 'relative', zIndex: 2 }}>
                {/* Huge Editorial Header on the Cobalt Desk */}
                <div className="lr-hero-header">
                    <div className="lr-hero-copy">
                        <div className="lr-kicker">
                            <span className="lr-kicker-dot" aria-hidden="true"></span>
                            <span>The living resume · {availableCount} live student tools</span>
                        </div>

                        <h1 className="lr-hero-title">
                            <span className="lr-title-line">From resume</span>
                            <span className="lr-title-line">
                                to{' '}
                                <span className="lr-title-highlight">
                                    <em>placement.</em>
                                    <svg
                                        className="lr-title-underline"
                                        viewBox="0 0 360 22"
                                        preserveAspectRatio="none"
                                        aria-hidden="true"
                                    >
                                        <path d="M4 14 Q95 6, 185 13 T356 11" />
                                    </svg>
                                </span>
                            </span>
                        </h1>
                    </div>

                    <div className="lr-hero-side">
                        <p className="lr-hero-lead">
                            Watch the hot coral AI pen fix a messy sample resume live — then scroll to build yours, practice interviews, and earn your offer letter.
                        </p>
                        <div className="lr-hero-actions">
                            <Link
                                className="lr-btn lr-btn-coral"
                                to={isLoggedIn ? '/resume/upload' : '/register'}
                            >
                                <i className="fa-solid fa-pen-nib" aria-hidden="true"></i>
                                <span>{isLoggedIn ? 'Fix my resume' : 'Start my resume'}</span>
                            </Link>
                            <a className="lr-btn lr-btn-paper" href="#features">
                                <span>See all {moduleCount} tools</span>
                                <i className="fa-solid fa-arrow-down" aria-hidden="true"></i>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Giant Textured White Paper Resume Sitting on the Cobalt Desk */}
                <div className="lr-hero-sheet-stage">
                    <HeroResumeSheet />
                </div>

                {/* Quiet Scroll Cue */}
                <div className="lr-hero-footer">
                    <a href="#career-preview" className="lr-scroll-cue">
                        <span className="lr-scroll-bar" aria-hidden="true"></span>
                        <span>Scroll down — your resume keeps improving</span>
                    </a>
                    <span className="lr-sample-disclaimer">
                        Sample draft shown above for preview. Real scores run on your own PDF.
                    </span>
                </div>
            </div>
        </section>
    );
};

export default HomeHero;
