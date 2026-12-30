import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAuth } from '../context/AuthContext.jsx';
import { homeModules } from '../data/homeModules.js';
import HomeHero from '../components/HomeHero.jsx';
import CareerPathPreview from '../components/CareerPathPreview.jsx';
import ModuleExplorer from '../components/ModuleExplorer.jsx';
import InterviewFoldPreview from '../components/InterviewFoldPreview.jsx';
import HomePremium from '../components/HomePremium.jsx';
import OfferLetterFinale from '../components/OfferLetterFinale.jsx';
import '../styles/living-resume-home.css';

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
    ['01', 'Create your workspace', 'Sign in to keep your resume drafts, scores, and interview notes together.', 'fa-user-plus'],
    ['02', 'Build or upload', 'Write a resume in the builder or upload your PDF with a job description.', 'fa-file-pen'],
    ['03', 'Improve & apply', 'Fix flagged gaps, practice interviews, and track every campus drive.', 'fa-check-double'],
];

const Home = () => {
    const { isLoggedIn } = useAuth();
    const { hash } = useLocation();
    const rootRef = useRef(null);
    const progressRef = useRef(null);
    const availableCount = homeModules.filter((item) => item.status !== 'planned').length;

    // Handle hash anchors cleanly
    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
            else window.scrollTo(0, 0);
        });
        return () => cancelAnimationFrame(frame);
    }, [hash]);

    // Lenis smooth scroll on the landing page ONLY (cleaned up on route exit)
    useEffect(() => {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        if (reduced) return undefined;

        const lenis = new Lenis({
            duration: 1.05,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
        });

        lenis.on('scroll', ScrollTrigger.update);
        const onTick = (time) => lenis.raf(time * 1000);
        gsap.ticker.add(onTick);
        gsap.ticker.lagSmoothing(0);

        return () => {
            gsap.ticker.remove(onTick);
            lenis.destroy();
        };
    }, []);

    // Top coral progress bar + GSAP ScrollTrigger subtle section entrances
    useEffect(() => {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        const rootEl = rootRef.current;
        if (!rootEl) return undefined;

        const ctx = gsap.context(() => {
            if (progressRef.current) {
                gsap.to(progressRef.current, {
                    scaleX: 1,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: rootEl,
                        start: 'top top',
                        end: 'bottom bottom',
                        scrub: 0.15,
                    },
                });
            }

            if (!reduced) {
                gsap.utils.toArray('.lr-section-head').forEach((head) => {
                    gsap.fromTo(
                        head,
                        { opacity: 0, y: 26 },
                        {
                            opacity: 1,
                            y: 0,
                            duration: 0.72,
                            ease: 'power3.out',
                            scrollTrigger: {
                                trigger: head,
                                start: 'top 86%',
                                once: true,
                            },
                        }
                    );
                });

                gsap.fromTo(
                    '.lr-step-card',
                    { opacity: 0, y: 24 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.65,
                        stagger: 0.1,
                        ease: 'power3.out',
                        scrollTrigger: {
                            trigger: '.lr-steps-grid',
                            start: 'top 84%',
                            once: true,
                        },
                    }
                );
            }
        }, rootEl);

        return () => ctx.revert();
    }, []);

    return (
        <main className="lr-home" ref={rootRef}>
            <div
                className="home-scroll-progress"
                ref={progressRef}
                style={{ transform: 'scaleX(0)' }}
                aria-hidden="true"
            ></div>

            {/* 1. Hero — Weak sample resume rewritten live by hot coral AI pen */}
            <HomeHero moduleCount={homeModules.length} availableCount={availableCount} />

            {/* 2. Career Preview — Draggable skill stickers onto paper resume */}
            <CareerPathPreview isLoggedIn={isLoggedIn} />

            {/* 3. Modules — All 15 live tools as side folder tabs with 3D flip */}
            <ModuleExplorer isLoggedIn={isLoggedIn} />

            {/* 4. Interview — Paper folds into speaking face-like waveform */}
            <InterviewFoldPreview isLoggedIn={isLoggedIn} />

            {/* 3 Simple Steps */}
            <section className="lr-section" id="how-it-works">
                <div className="lr-shell">
                    <div className="lr-section-head">
                        <div className="lr-eyebrow">
                            <span className="lr-eyebrow-line" aria-hidden="true"></span>
                            <span>Getting started</span>
                        </div>
                        <h2 className="lr-section-title">
                            Three steps from draft to <em>ready.</em>
                        </h2>
                    </div>

                    <div className="lr-steps-grid">
                        {STEPS.map(([num, title, desc, icon]) => (
                            <article key={num} className="lr-step-card">
                                <div className="lr-step-top">
                                    <span className="lr-step-num">{num}</span>
                                    <i className={`fa-solid ${icon}`} aria-hidden="true"></i>
                                </div>
                                <h3>{title}</h3>
                                <p>{desc}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. Premium — ₹49, ₹99 & ₹199 perforated tear-off tickets */}
            <HomePremium isLoggedIn={isLoggedIn} />

            {/* 6. Ending — 3D folding holographic Offer Letter with visitor's typed name */}
            <OfferLetterFinale isLoggedIn={isLoggedIn} />
        </main>
    );
};

export default Home;
