/**
 * ============================================================
 * AceIt.AI - Navbar Component
 * ============================================================
 * Common navigation bar shown on every page. Adapts based on
 * login state (guest / user), same as includes/navbar.php in
 * the PHP version.
 * ============================================================
 */

import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import logo from '../assets/images/logo.png';

const Navbar = () => {
    const { user, isLoggedIn, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <nav className={`navbar navbar-expand-xl navbar-glass sticky-top ${location.pathname === '/' ? 'navbar-home' : ''}`}>
            <div className="container">

                {/* Brand Logo */}
                <Link className="navbar-brand" to="/">
                    <img
                        src={logo}
                        alt="AceIt.AI Logo"
                        className="brand-logo"
                    />
                    <span className="brand-text">AceIt.AI</span>
                </Link>

                {/* Mobile Toggler */}
                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#mainNavbar"
                    aria-controls="mainNavbar"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="mainNavbar">
                    {!isLoggedIn ? (
                        // ==================================================
                        // GUEST NAVIGATION
                        // ==================================================
                        <ul className="navbar-nav ms-auto align-items-xl-center">
                            <li className="nav-item">
                                <a className="nav-link" href="/#features">Features</a>
                            </li>
                            <li className="nav-item">
                                <a className="nav-link" href="/#career-preview">Career preview</a>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/#premium">Premium</Link>
                            </li>
                            <li className="nav-item">
                                <a className="nav-link" href="/#how-it-works">How It Works</a>
                            </li>
                            <li className="nav-item ms-xl-3">
                                <NavLink className="nav-link" to="/login">Login</NavLink>
                            </li>
                            <li className="nav-item ms-xl-2">
                                <Link className="btn btn-gradient-primary rounded-pill px-4" to="/register">
                                    Get Started
                                </Link>
                            </li>
                        </ul>
                    ) : (
                        // ==================================================
                        // LOGGED-IN USER NAVIGATION
                        // ==================================================
                        <ul className="navbar-nav ms-auto align-items-xl-center">
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/dashboard">
                                    <i className="fa-solid fa-gauge me-1"></i> Dashboard
                                </NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/resume/upload">
                                    <i className="fa-solid fa-file-arrow-up me-1"></i> Upload Resume
                                </NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/resume/builder">
                                    <i className="fa-solid fa-file-pen me-1"></i> Resume Builder
                                </NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/resume/history">
                                    <i className="fa-solid fa-clock-rotate-left me-1"></i> History
                                </NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/premium">
                                    <i className="fa-solid fa-crown me-1"></i> Premium
                                </NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/feedback">
                                    <i className="fa-solid fa-comment me-1"></i> Feedback
                                </NavLink>
                            </li>

                            {/* User Dropdown */}
                            <li className="nav-item dropdown ms-xl-3">
                                <a
                                    className="nav-link dropdown-toggle user-dropdown-toggle"
                                    href="#"
                                    role="button"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
                                >
                                    <span className="user-avatar-circle">
                                        {(user?.name || 'U').charAt(0).toUpperCase()}
                                    </span>
                                    <span className="d-none d-lg-inline ms-2">{user?.name || 'User'}</span>
                                </a>
                                <ul className="dropdown-menu dropdown-menu-end shadow-glass">
                                    <li>
                                        <span className="dropdown-item-text text-muted small">
                                            {user?.email}
                                        </span>
                                    </li>
                                    <li><hr className="dropdown-divider" /></li>
                                    <li>
                                        <Link className="dropdown-item" to="/dashboard">
                                            <i className="fa-solid fa-gauge me-2"></i> Dashboard
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/interview/mock">
                                            <i className="fa-solid fa-comments me-2"></i> AI Mock Interview
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/interview/voice">
                                            <i className="fa-solid fa-microphone-lines me-2"></i> Voice Interview
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/career/skill-gap">
                                            <i className="fa-solid fa-list-check me-2"></i> Skill Gap Analyzer
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/career/roadmap">
                                            <i className="fa-solid fa-route me-2"></i> Learning Roadmap
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/resume/cover-letter">
                                            <i className="fa-solid fa-envelope-open-text me-2"></i> Cover Letter Generator
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/placement/tracker">
                                            <i className="fa-solid fa-briefcase me-2"></i> Job Tracker
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/placement/campus">
                                            <i className="fa-solid fa-building-columns me-2"></i> Campus Placements
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/placement/recruiter">
                                            <i className="fa-solid fa-users me-2"></i> Recruiter Portal
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/practice/aptitude">
                                            <i className="fa-solid fa-clipboard-question me-2"></i> Aptitude Test
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/analytics">
                                            <i className="fa-solid fa-chart-line me-2"></i> Analytics &amp; Reports
                                        </Link>
                                    </li>
                                    <li>
                                        <button className="dropdown-item text-danger" onClick={handleLogout}>
                                            <i className="fa-solid fa-right-from-bracket me-2"></i> Logout
                                        </button>
                                    </li>
                                </ul>
                            </li>
                        </ul>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
