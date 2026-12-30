import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext.jsx';
import logo from '../assets/images/logo.png';

const navigation = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: 'fa-gauge-high' },
    { path: '/admin/users', label: 'Students', icon: 'fa-users' },
    { path: '/admin/resumes', label: 'Resumes', icon: 'fa-file-lines' },
    { path: '/admin/feedback', label: 'Feedback', icon: 'fa-comments' },
    { path: '/admin/payments', label: 'Payments', icon: 'fa-credit-card' },
    { path: '/admin/placements', label: 'Placements', icon: 'fa-building-columns' },
    { path: '/admin/activity', label: 'All Modules', icon: 'fa-layer-group' },
];

const AdminLayout = ({ children }) => {
    const { adminEmail, adminLogout } = useAdminAuth();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [logoutError, setLogoutError] = useState('');
    const current = navigation.find((item) => item.path === pathname)?.label || 'Workspace';

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!menuOpen) return undefined;
        const closeOnEscape = (event) => { if (event.key === 'Escape') setMenuOpen(false); };
        window.addEventListener('keydown', closeOnEscape);
        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [menuOpen]);

    const signOut = async () => {
        try {
            await adminLogout();
            navigate('/admin/login', { replace: true });
        } catch {
            setLogoutError('Could not sign out. Please try again.');
        }
    };

    return (
        <div className="lr-admin-shell">
            {menuOpen && (
                <button
                    type="button"
                    className="lr-admin-backdrop"
                    aria-label="Close navigation"
                    onClick={() => setMenuOpen(false)}
                ></button>
            )}

            <aside className={`lr-admin-rail ${menuOpen ? 'is-open' : ''}`} aria-label="Admin folder tabs">
                <div className="lr-admin-brand-row">
                    <Link to="/" className="lr-brand" onClick={() => setMenuOpen(false)}>
                        <span className="lr-brand-mark">
                            <img src={logo} alt="AceIt.AI logo" className="lr-brand-logo" />
                        </span>
                        <span className="lr-brand-word">
                            AceIt<span className="lr-brand-dot">.AI</span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        className="lr-sidebar-close"
                        aria-label="Close navigation"
                        onClick={() => setMenuOpen(false)}
                    >
                        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                    </button>
                </div>

                <div className="lr-admin-section-label">Administration Desk</div>

                <nav className="lr-admin-nav" aria-label="Admin navigation">
                    {navigation.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setMenuOpen(false)}
                            className={({ isActive }) => `lr-side-tab ${isActive ? 'is-active' : ''}`}
                        >
                            <i className={`fa-solid ${item.icon}`} aria-hidden="true"></i>
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="lr-admin-rail-foot">
                    <Link to="/" className="lr-side-tab">
                        <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                        <span>Back to site</span>
                    </Link>
                    <button type="button" className="lr-side-tab lr-admin-signout" onClick={signOut}>
                        <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                        <span>Sign out</span>
                    </button>
                </div>
            </aside>

            <div className="lr-admin-main">
                <header className="lr-admin-topbar">
                    <div className="lr-admin-crumb">
                        <button
                            type="button"
                            className="lr-admin-menu-btn"
                            onClick={() => setMenuOpen(true)}
                            aria-label="Open admin navigation"
                            aria-expanded={menuOpen}
                        >
                            <i className="fa-solid fa-bars" aria-hidden="true"></i>
                        </button>
                        <span className="lr-admin-crumb-muted">Admin</span>
                        <i className="fa-solid fa-chevron-right" style={{ fontSize: '0.7rem', opacity: 0.5 }} aria-hidden="true"></i>
                        <strong>{current}</strong>
                        <span className="lr-admin-live-stamp d-none d-sm-inline-flex">
                            <span className="lr-admin-live-dot" aria-hidden="true"></span>
                            Live
                        </span>
                    </div>
                    <div className="lr-admin-id">
                        <i className="fa-solid fa-shield-halved" aria-hidden="true"></i>
                        <span>{adminEmail || 'Administrator'}</span>
                    </div>
                </header>

                <main className="lr-admin-workspace">
                    {logoutError && (
                        <div className="alert alert-danger mb-3" role="alert">{logoutError}</div>
                    )}
                    <div key={pathname} className="ace-page-stage">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
