import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext.jsx';
import logo from '../assets/images/logo.png';
import '../styles/auth-admin.css';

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

    return <div className="admin-shell">
        {menuOpen && <button className="admin-menu-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)}></button>}
        <aside className={`admin-rail ${menuOpen ? 'admin-rail-open' : ''}`}>
            <div className="admin-rail-brand">
                <Link to="/" className="admin-brand" onClick={() => setMenuOpen(false)}>
                    <img src={logo} alt="" /><span>AceIt<span>.AI</span></span>
                </Link>
                <button className="admin-rail-close" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><i className="fa-solid fa-xmark"></i></button>
            </div>
            <div className="admin-rail-label">Administration</div>
            <nav className="admin-nav" aria-label="Admin navigation">
                {navigation.map((item) => <NavLink key={item.path} to={item.path} onClick={() => setMenuOpen(false)}
                    className={({ isActive }) => `admin-nav-link ${isActive ? 'admin-nav-active' : ''}`}>
                    <i className={`fa-solid ${item.icon}`} aria-hidden="true"></i><span>{item.label}</span>
                </NavLink>)}
            </nav>
            <div className="admin-rail-bottom">
                <Link to="/" className="admin-nav-link"><i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Back to site</Link>
                <button className="admin-nav-link admin-signout" onClick={signOut}><i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i> Sign out</button>
            </div>
        </aside>
        <div className="admin-main">
            <header className="admin-topbar">
                <div className="admin-breadcrumb">
                    <button className="admin-menu-button" onClick={() => setMenuOpen(true)} aria-label="Open admin navigation" aria-expanded={menuOpen}>
                        <i className="fa-solid fa-bars" aria-hidden="true"></i>
                    </button>
                    <span>Administration</span><i className="fa-solid fa-chevron-right" aria-hidden="true"></i><strong>{current}</strong>
                    <span className="badge rounded-pill ms-2 d-none d-sm-inline-flex align-items-center gap-1" style={{ background: 'rgba(16, 185, 129, 0.14)', color: '#047857', fontSize: '0.68rem', letterSpacing: '0.08em' }}>
                        <span className="ace-live-dot" style={{ width: '6px', height: '6px', background: '#10b981' }}></span>LIVE
                    </span>
                </div>
                <div className="admin-identity"><span><i className="fa-solid fa-user-gear" aria-hidden="true"></i></span><strong>{adminEmail || 'Administrator'}</strong></div>
            </header>
            <main className="admin-workspace">
                {logoutError && <div className="alert alert-danger" role="alert">{logoutError}</div>}
                <div key={pathname} className="ace-page-stage">
                    {children}
                </div>
            </main>
        </div>
    </div>;
};

export default AdminLayout;
