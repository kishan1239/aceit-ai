import HomeOrbit from './HomeOrbit.jsx';
import heroImage from '../assets/images/hero.png';

const HomeHero = ({ moduleCount, availableCount }) => <section className="home-hero">
    <div className="hero-atmosphere" aria-hidden="true"></div>
    <div className="hero-floor" aria-hidden="true"></div>
    <div className="home-shell hero-layout">
        <div className="hero-copy">
            <div className="hero-kicker"><span></span> AI career & placement platform</div>
            <h1><span className="hero-line">From resume to</span><span className="hero-line hero-gradient">placement.</span></h1>
            <p>Build your resume, explore AI feedback and prepare for the next step in your career with AceIt.AI.</p>
            <div className="hero-actions">
                <a className="hero-action hero-action-primary" href="#career-preview">Try career preview <i className="fa-solid fa-arrow-down" aria-hidden="true"></i></a>
                <a className="hero-action hero-action-secondary" href="#features">Explore modules <i className="fa-solid fa-layer-group" aria-hidden="true"></i></a>
            </div>
            <a className="hero-payment-link" href="#premium"><i className="fa-solid fa-credit-card" aria-hidden="true"></i> Explore premium payments <i className="fa-solid fa-arrow-down" aria-hidden="true"></i></a>
            <div className="hero-metrics">
                <div><strong>{moduleCount}</strong><span>Modules</span></div>
                <div><strong>{availableCount}</strong><span>Available now</span></div>
                <div><strong>{moduleCount - availableCount}</strong><span>Coming soon</span></div>
            </div>
        </div>
        <figure className="hero-art">
            <div className="hero-orbit-glow" aria-hidden="true"></div>
            <HomeOrbit />
            <div className="hero-orbit-ring" aria-hidden="true"></div>
            <img className="hero-main-image" src={heroImage} width="669" height="373" loading="eager" fetchPriority="high"
                alt="A student reviewing AI resume analysis on a laptop" />
            <figcaption className="hero-art-caption"><span></span> AI career workspace</figcaption>
        </figure>
    </div>
    <div className="hero-scroll-hint" aria-hidden="true"><span></span> Scroll to explore</div>
</section>;

export default HomeHero;
