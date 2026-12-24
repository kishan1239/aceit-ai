import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { homeModules } from '../data/homeModules.js';
import HomeHero from '../components/HomeHero.jsx';
import HomePremium from '../components/HomePremium.jsx';
import ModuleExplorer from '../components/ModuleExplorer.jsx';
import CareerPathPreview from '../components/CareerPathPreview.jsx';
import useHomeReveal from '../hooks/useHomeReveal.js';
import '../styles/home.css';

const steps = [
    ['01', 'Create your workspace', 'Sign in to keep your resume drafts and analysis history together.', 'fa-user-plus'],
    ['02', 'Build or upload', 'Create a resume in the builder or upload a PDF with a job description.', 'fa-file-pen'],
    ['03', 'Review your feedback', 'Read the score and suggestions, then refine your resume.', 'fa-chart-line'],
];

const Home = () => {
    const { isLoggedIn } = useAuth();
    const { hash } = useLocation();
    const root = useRef(null);
    const progress = useRef(null);
    const availableCount = homeModules.filter((item) => item.status !== 'planned').length;
    useHomeReveal(root, null, '[data-section-reveal]');

    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
            else window.scrollTo(0, 0);
        });
        return () => cancelAnimationFrame(frame);
    }, [hash]);

    useEffect(() => {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        let frame = 0;
        const update = () => {
            frame = 0;
            const element = root.current;
            if (!element) return;
            const scroll = window.scrollY;
            const total = document.documentElement.scrollHeight - window.innerHeight;
            if (progress.current) progress.current.style.transform = `scaleX(${total > 0 ? Math.min(1, Math.max(0, scroll / total)) : 0})`;
            element.style.setProperty('--hero-shift', `${reduced?.matches ? 0 : Math.min(72, Math.max(0, scroll * .13))}px`);
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        reduced?.addEventListener('change', schedule);
        const observer = 'ResizeObserver' in window ? new ResizeObserver(schedule) : null;
        if (root.current) observer?.observe(root.current);
        schedule();
        return () => {
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            reduced?.removeEventListener('change', schedule);
            observer?.disconnect();
            if (frame) cancelAnimationFrame(frame);
        };
    }, []);

    return <main className="home-page" ref={root}>
        <div className="home-scroll-progress" ref={progress} aria-hidden="true"></div>
        <HomeHero moduleCount={homeModules.length} availableCount={availableCount} />
        <HomePremium isLoggedIn={isLoggedIn} />
        <CareerPathPreview isLoggedIn={isLoggedIn} />
        <ModuleExplorer isLoggedIn={isLoggedIn} />
        <section className="journey-section" id="how-it-works">
            <div className="home-shell">
                <div className="journey-heading" data-section-reveal>
                    <div className="section-overline"><span></span> Getting started</div>
                    <h2>Start with your resume<span>.</span></h2>
                    <p>Three steps to use the tools available in AceIt.AI today.</p>
                </div>
                <div className="journey-steps">
                    {steps.map(([number, title, description, icon], index) => <article key={number} className="journey-step" data-section-reveal style={{ '--step-index': index }}>
                        <div className="journey-step-top"><span>{number}</span><i className={`fa-solid ${icon}`} aria-hidden="true"></i></div>
                        <h3>{title}</h3><p>{description}</p>
                    </article>)}
                </div>
            </div>
        </section>
        <section className="home-end-section">
            <div className="home-shell"><div className="home-end-panel" data-section-reveal>
                <div><div className="section-overline"><span></span> AceIt.AI</div><h2>Ready to get started?</h2>
                    <p>Open your workspace and continue with your resume tools.</p></div>
                <Link className="hero-action hero-action-primary" to={isLoggedIn ? '/dashboard' : '/register'}>
                    {isLoggedIn ? 'Open dashboard' : 'Create an account'} <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </Link>
            </div></div>
        </section>
    </main>;
};

export default Home;
