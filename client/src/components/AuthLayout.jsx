import { Link } from 'react-router-dom';
import logo from '../assets/images/logo.png';
import '../styles/auth-admin.css';

const AuthLayout = ({ mode = 'login', title, description, children }) => {
    const isAdmin = mode === 'admin';
    return <main className={`auth-screen auth-screen-${mode}`}>
        <header className="auth-header">
            <Link to="/" className="auth-brand">
                <img src={logo} alt="" />
                <span>AceIt<span className="auth-brand-accent">.AI</span></span>
            </Link>
            <Link to="/" className="auth-home-link"><i className="fa-solid fa-arrow-left" aria-hidden="true"></i> Back to home</Link>
        </header>
        <div className="auth-layout">
            <section className="auth-story" aria-label={isAdmin ? 'Admin workspace' : 'Career platform'}>
                <div className="auth-story-grid" aria-hidden="true"></div>
                <div className="auth-story-content">
                    <span className="auth-eyebrow"><span></span> {isAdmin ? 'Platform administration' : 'AI career workspace'}</span>
                    <h2>{isAdmin ? 'Your platform, in focus.' : 'Your next career step starts here.'}</h2>
                    <p>{isAdmin ? 'Manage students, resume activity, feedback and premium payments from one workspace.' : 'Bring your resume, AI insights and placement preparation together in one workspace.'}</p>
                    <div className="auth-visual" aria-hidden="true">
                        <div className="auth-visual-orbit orbit-one"></div>
                        <div className="auth-visual-orbit orbit-two"></div>
                        <div className="auth-visual-orbit orbit-three"></div>
                        <div className="auth-visual-core"><i className={`fa-solid ${isAdmin ? 'fa-chart-pie' : 'fa-sparkles'}`}></i></div>
                        <span className="auth-visual-chip chip-top"><i className="fa-solid fa-file-lines"></i> Resumes</span>
                        <span className="auth-visual-chip chip-bottom"><i className={`fa-solid ${isAdmin ? 'fa-chart-line' : 'fa-route'}`}></i> {isAdmin ? 'Reports' : 'Career plan'}</span>
                    </div>
                </div>
            </section>
            <section className="auth-form-panel">
                <div className="auth-form-inner">
                    <span className="auth-form-icon"><i className={`fa-solid ${isAdmin ? 'fa-chart-pie' : mode === 'register' ? 'fa-user-plus' : 'fa-arrow-right-to-bracket'}`} aria-hidden="true"></i></span>
                    <div className="auth-form-heading">
                        <span className="auth-form-kicker">{isAdmin ? 'Admin workspace' : 'Student workspace'}</span>
                        <h1>{title}</h1>
                        <p>{description}</p>
                    </div>
                    {children}
                </div>
            </section>
        </div>
    </main>;
};

export default AuthLayout;
