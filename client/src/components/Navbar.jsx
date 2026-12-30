import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import logo from '../assets/images/logo.png';

const GUEST_TABS = [
    { id: 'home', label: 'Home', to: '/', type: 'route' },
    { id: 'skills', label: 'Skills', href: '/#career-preview', type: 'hash' },
    { id: 'tools', label: '15 Tools', href: '/#features', type: 'hash' },
    { id: 'plans', label: 'Plans', href: '/#premium', type: 'hash' },
    { id: 'steps', label: 'How it works', href: '/#how-it-works', type: 'hash' },
];

const USER_TABS = [
    { id: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: 'fa-gauge' },
    { id: 'upload', label: 'Upload', to: '/resume/upload', icon: 'fa-file-arrow-up' },
    { id: 'builder', label: 'Builder', to: '/resume/builder', icon: 'fa-file-pen' },
    { id: 'history', label: 'History', to: '/resume/history', icon: 'fa-clock-rotate-left' },
    { id: 'premium', label: 'Plans', to: '/premium', icon: 'fa-ticket' },
    { id: 'feedback', label: 'Feedback', to: '/feedback', icon: 'fa-comment-dots' },
];

const PROFILE_LINKS = [
    { to: '/dashboard', label: 'Dashboard', icon: 'fa-gauge' },
    { to: '/profile', label: 'Profile & Credits', icon: 'fa-id-card' },
    { to: '/interview/mock', label: 'Mock Interview', icon: 'fa-comments' },
    { to: '/interview/voice', label: 'Voice Interview', icon: 'fa-microphone-lines' },
    { to: '/career/skill-gap', label: 'Skill Gap Checker', icon: 'fa-list-check' },
    { to: '/career/roadmap', label: 'Learning Roadmap', icon: 'fa-route' },
    { to: '/resume/cover-letter', label: 'Cover Letter', icon: 'fa-envelope-open-text' },
    { to: '/placement/tracker', label: 'Job Tracker', icon: 'fa-briefcase' },
    { to: '/placement/campus', label: 'Campus Placements', icon: 'fa-building-columns' },
    { to: '/placement/recruiter', label: 'Recruiter Portal', icon: 'fa-users' },
    { to: '/practice/aptitude', label: 'Aptitude Test', icon: 'fa-clipboard-question' },
    { to: '/analytics', label: 'Analytics & Reports', icon: 'fa-chart-line' },
];

const Navbar = () => {
    const { user, isLoggedIn, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Shrink navbar smoothly on scroll
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 18);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Close mobile unfold menu & dropdown on route change
    useEffect(() => {
        setMenuOpen(false);
        setProfileOpen(false);
    }, [location.pathname, location.hash]);

    // Lock body scroll & close on Escape for mobile unfold menu
    useEffect(() => {
        if (!menuOpen) return undefined;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (event) => {
            if (event.key === 'Escape') setMenuOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener('keydown', onKey);
        };
    }, [menuOpen]);

    // Close profile dropdown on outside click or Escape
    useEffect(() => {
        if (!profileOpen) return undefined;
        const onDocClick = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setProfileOpen(false);
            }
        };
        const onKey = (event) => {
            if (event.key === 'Escape') setProfileOpen(false);
        };
        document.addEventListener('mousedown', onDocClick);
        window.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onDocClick);
            window.removeEventListener('keydown', onKey);
        };
    }, [profileOpen]);

    const handleLogout = async () => {
        setMenuOpen(false);
        setProfileOpen(false);
        await logout();
        navigate('/login');
    };

    const isGuestTabActive = (tab) => {
        if (tab.type === 'route') return location.pathname === tab.to && !location.hash;
        const targetHash = tab.href.split('#')[1];
        return location.pathname === '/' && location.hash === `#${targetHash}`;
    };

    const isUserTabActive = (tab) => (
        location.pathname === tab.to || location.pathname.startsWith(`${tab.to}/`)
    );

    const isHome = location.pathname === '/';

    return (
        <>
            <header
                className={`lr-navbar ${isHome ? 'lr-navbar-home' : 'is-full'} ${scrolled ? 'is-scrolled' : ''}`}
            >
                <nav className="lr-nav-shell" aria-label="Main navigation">
                    {/* Brand */}
                    <Link className="lr-brand" to="/">
                        <span className="lr-brand-mark">
                            <img src={logo} alt="AceIt.AI logo" className="lr-brand-logo" />
                        </span>
                        <span className="lr-brand-word">
                            AceIt<span className="lr-brand-dot">.AI</span>
                        </span>
                    </Link>

                    {/* Desktop Folder-Tab Links */}
                    <div className="lr-desktop-nav">
                        <ul className="lr-tab-list">
                            {!isLoggedIn
                                ? GUEST_TABS.map((tab) => {
                                    const active = isGuestTabActive(tab);
                                    return (
                                        <li key={tab.id}>
                                            {tab.type === 'route' ? (
                                                <Link
                                                    to={tab.to}
                                                    className={`lr-tab-link ${active ? 'is-active' : ''}`}
                                                    aria-current={active ? 'page' : undefined}
                                                >
                                                    <span>{tab.label}</span>
                                                    {active && (
                                                        <motion.span
                                                            layoutId="lr-nav-pen"
                                                            className="lr-nav-coral-line"
                                                            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </Link>
                                            ) : (
                                                <a
                                                    href={tab.href}
                                                    className={`lr-tab-link ${active ? 'is-active' : ''}`}
                                                >
                                                    <span>{tab.label}</span>
                                                    {active && (
                                                        <motion.span
                                                            layoutId="lr-nav-pen"
                                                            className="lr-nav-coral-line"
                                                            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </a>
                                            )}
                                        </li>
                                    );
                                })
                                : USER_TABS.map((tab) => {
                                    const active = isUserTabActive(tab);
                                    return (
                                        <li key={tab.id}>
                                            <Link
                                                to={tab.to}
                                                className={`lr-tab-link ${active ? 'is-active' : ''}`}
                                                aria-current={active ? 'page' : undefined}
                                            >
                                                <span>{tab.label}</span>
                                                {active && (
                                                    <motion.span
                                                        layoutId="lr-nav-pen"
                                                        className="lr-nav-coral-line"
                                                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </Link>
                                        </li>
                                    );
                                })}
                        </ul>

                        <div className="lr-nav-actions">
                            {!isLoggedIn ? (
                                <>
                                    <Link className="lr-nav-login" to="/login">Login</Link>
                                    <Link className="lr-nav-cta" to="/register">
                                        <span>Create account</span>
                                        <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                                    </Link>
                                </>
                            ) : (
                                <div className="lr-user-item" ref={dropdownRef}>
                                    <button
                                        type="button"
                                        className="lr-user-toggle"
                                        aria-haspopup="menu"
                                        aria-expanded={profileOpen}
                                        onClick={() => setProfileOpen((open) => !open)}
                                    >
                                        <span className="lr-user-avatar" aria-hidden="true">
                                            {(user?.name || 'U').charAt(0).toUpperCase()}
                                        </span>
                                        <span className="lr-user-name">{user?.name || 'Account'}</span>
                                        <i
                                            className={`fa-solid ${profileOpen ? 'fa-chevron-up' : 'fa-chevron-down'}`}
                                            style={{ fontSize: '0.72rem', opacity: 0.8 }}
                                            aria-hidden="true"
                                        ></i>
                                    </button>

                                    <AnimatePresence>
                                        {profileOpen && (
                                            <motion.ul
                                                className="lr-dropdown-menu"
                                                role="menu"
                                                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                                                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                            >
                                                <li>
                                                    <span className="lr-dropdown-email">{user?.email}</span>
                                                </li>
                                                <li><hr className="lr-dropdown-divider" /></li>
                                                {PROFILE_LINKS.map((item) => (
                                                    <li key={item.to} role="none">
                                                        <Link
                                                            role="menuitem"
                                                            className="lr-dropdown-item"
                                                            to={item.to}
                                                            onClick={() => setProfileOpen(false)}
                                                        >
                                                            <i className={`fa-solid ${item.icon}`} aria-hidden="true"></i>
                                                            <span>{item.label}</span>
                                                        </Link>
                                                    </li>
                                                ))}
                                                <li><hr className="lr-dropdown-divider" /></li>
                                                <li role="none">
                                                    <button
                                                        type="button"
                                                        role="menuitem"
                                                        className="lr-dropdown-item lr-dropdown-logout"
                                                        onClick={handleLogout}
                                                    >
                                                        <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                                                        <span>Logout</span>
                                                    </button>
                                                </li>
                                            </motion.ul>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Mobile Full-Screen Unfold Menu Trigger */}
                    <button
                        type="button"
                        className="lr-mobile-trigger"
                        aria-label="Open navigation menu"
                        aria-expanded={menuOpen}
                        aria-controls="lr-mobile-unfold"
                        onClick={() => setMenuOpen(true)}
                    >
                        <i className="fa-solid fa-bars" aria-hidden="true"></i>
                        <span>Menu</span>
                    </button>
                </nav>
            </header>

            {/* Full-Screen Paper-Unfold Mobile Menu */}
            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        id="lr-mobile-unfold"
                        className="lr-unfold-menu"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Mobile navigation"
                        initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0.85 }}
                        animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
                        exit={{ clipPath: 'inset(0 0 100% 0)', opacity: 0.85 }}
                        transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <div className="lr-unfold-grain" aria-hidden="true"></div>
                        <div className="lr-unfold-inner">
                            <div className="lr-unfold-head">
                                <span className="lr-unfold-brand">AceIt<span>.AI</span></span>
                                <button
                                    type="button"
                                    className="lr-unfold-close"
                                    aria-label="Close navigation menu"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                                </button>
                            </div>

                            <ul className="lr-unfold-links">
                                {!isLoggedIn
                                    ? GUEST_TABS.map((tab, idx) => (
                                        <motion.li
                                            key={tab.id}
                                            initial={{ opacity: 0, y: 14 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.08 + idx * 0.04, duration: 0.28 }}
                                        >
                                            {tab.type === 'route' ? (
                                                <Link
                                                    to={tab.to}
                                                    className={`lr-unfold-link ${isGuestTabActive(tab) ? 'is-active' : ''}`}
                                                    onClick={() => setMenuOpen(false)}
                                                >
                                                    <span>{tab.label}</span>
                                                    <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                                                </Link>
                                            ) : (
                                                <a
                                                    href={tab.href}
                                                    className={`lr-unfold-link ${isGuestTabActive(tab) ? 'is-active' : ''}`}
                                                    onClick={() => setMenuOpen(false)}
                                                >
                                                    <span>{tab.label}</span>
                                                    <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                                                </a>
                                            )}
                                        </motion.li>
                                    ))
                                    : USER_TABS.map((tab, idx) => (
                                        <motion.li
                                            key={tab.id}
                                            initial={{ opacity: 0, y: 14 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.08 + idx * 0.04, duration: 0.28 }}
                                        >
                                            <Link
                                                to={tab.to}
                                                className={`lr-unfold-link ${isUserTabActive(tab) ? 'is-active' : ''}`}
                                                onClick={() => setMenuOpen(false)}
                                            >
                                                <span>{tab.label}</span>
                                                <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                                            </Link>
                                        </motion.li>
                                    ))}
                            </ul>

                            {isLoggedIn && (
                                <div className="lr-unfold-sub">
                                    {PROFILE_LINKS.filter((item) => item.to !== '/dashboard').map((item) => (
                                        <Link
                                            key={item.to}
                                            to={item.to}
                                            className="lr-unfold-sub-link"
                                            onClick={() => setMenuOpen(false)}
                                        >
                                            <i className={`fa-solid ${item.icon}`} aria-hidden="true"></i>
                                            <span>{item.label}</span>
                                        </Link>
                                    ))}
                                </div>
                            )}

                            <div className="lr-unfold-foot">
                                {!isLoggedIn ? (
                                    <>
                                        <Link
                                            to="/register"
                                            className="lr-pbtn lr-pbtn-coral lr-pbtn-lg lr-pbtn-full"
                                            onClick={() => setMenuOpen(false)}
                                        >
                                            <span>Create an account</span>
                                            <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                                        </Link>
                                        <Link
                                            to="/login"
                                            className="lr-pbtn lr-pbtn-outline lr-pbtn-lg lr-pbtn-full"
                                            onClick={() => setMenuOpen(false)}
                                        >
                                            <span>Login</span>
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <div style={{ fontFamily: 'var(--lr-font-mono)', fontSize: '0.82rem', color: 'var(--lr-ink-muted)' }}>
                                            Signed in as {user?.email}
                                        </div>
                                        <button
                                            type="button"
                                            className="lr-pbtn lr-pbtn-ink lr-pbtn-lg lr-pbtn-full"
                                            onClick={handleLogout}
                                        >
                                            <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                                            <span>Logout</span>
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
