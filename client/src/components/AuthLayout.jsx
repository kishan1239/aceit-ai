import { Link } from 'react-router-dom';
import logo from '../assets/images/logo.png';
import StampBadge from './ui/StampBadge.jsx';
import '../styles/living-resume-auth.css';

const AdminDeskVisual = () => (
    <div className="lr-id-scene">
        <div className="lr-id-caption">
            <StampBadge tone="paper" flat className="mb-3" icon="fa-shield-halved">
                Restricted desk
            </StampBadge>
            <h2>Your platform, <em>in focus.</em></h2>
            <p>Review students, resume activity, feedback reports, campus drives, and UPI verification requests.</p>
        </div>
    </div>
);

const AuthLayout = ({ mode = 'login', title, description, visual, children }) => {
    const isAdmin = mode === 'admin';

    return (
        <main className={`lr-auth-screen lr-auth-${mode}`}>
            <div className="lr-auth-grid-bg" aria-hidden="true"></div>

            <header className="lr-auth-topbar">
                <Link to="/" className="lr-auth-brand">
                    <span className="lr-auth-brand-mark">
                        <img src={logo} alt="AceIt.AI logo" />
                    </span>
                    <span className="lr-auth-brand-text">AceIt<span>.AI</span></span>
                </Link>
                <Link to="/" className="lr-auth-back">
                    <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                    <span>Back to home</span>
                </Link>
            </header>

            <div className="lr-auth-wrap">
                <section className="lr-auth-visual-col" aria-label={isAdmin ? 'Admin workspace' : 'Preview'}>
                    {visual || <AdminDeskVisual />}
                </section>

                <section className="lr-auth-form-sheet">
                    <div className="lr-sheet-grain" aria-hidden="true"></div>
                    <div className="lr-auth-form-inner">
                        <span className="lr-auth-kicker">
                            <i className={`fa-solid ${isAdmin ? 'fa-shield-halved' : mode === 'register' ? 'fa-file-pen' : 'fa-id-card'}`} aria-hidden="true"></i>
                            <span>{isAdmin ? 'Admin workspace' : mode === 'register' ? 'New student sheet' : 'Student sign in'}</span>
                        </span>
                        <h1 className="lr-auth-title">{title}</h1>
                        <p className="lr-auth-desc">{description}</p>
                        {children}
                    </div>
                </section>
            </div>
        </main>
    );
};

export default AuthLayout;
