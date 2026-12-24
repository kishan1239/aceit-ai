/**
 * ============================================================
 * AceIt.AI - Footer Component
 * ============================================================
 * Common footer shown on every page. Same structure as
 * includes/footer.php in the PHP version.
 * ============================================================
 */

import { Link } from 'react-router-dom';
import logo from '../assets/images/logo.png';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="app-footer">
            <div className="container">
                <div className="row gy-4">

                    {/* Brand Column */}
                    <div className="col-lg-4 col-md-6">
                        <div className="footer-brand mb-3">
                            <img
                                src={logo}
                                alt="AceIt.AI Logo"
                                className="footer-logo"
                            />
                            <span>AceIt.AI</span>
                        </div>
                        <p className="footer-text">
                            Score Your Resume. Master Every Interview. Get Hired.
                        </p>
                        <div className="footer-socials mt-3">
                            <a href="#" className="social-icon" aria-label="LinkedIn">
                                <i className="fa-brands fa-linkedin-in"></i>
                            </a>
                            <a href="#" className="social-icon" aria-label="Twitter">
                                <i className="fa-brands fa-x-twitter"></i>
                            </a>
                            <a href="#" className="social-icon" aria-label="Instagram">
                                <i className="fa-brands fa-instagram"></i>
                            </a>
                            <a href="#" className="social-icon" aria-label="GitHub">
                                <i className="fa-brands fa-github"></i>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links Column */}
                    <div className="col-lg-2 col-md-6">
                        <h6 className="footer-heading">Quick Links</h6>
                        <ul className="footer-links">
                            <li><Link to="/">Home</Link></li>
                            <li><a href="/#features">Features</a></li>
                            <li><a href="/#how-it-works">How It Works</a></li>
                            <li><Link to="/register">Get Started</Link></li>
                        </ul>
                    </div>

                    {/* Product Column */}
                    <div className="col-lg-3 col-md-6">
                        <h6 className="footer-heading">Product</h6>
                        <ul className="footer-links">
                            <li><Link to="/login">Login</Link></li>
                            <li><Link to="/register">Register</Link></li>
                            <li><Link to="/resume/upload">Upload Resume</Link></li>
                            <li><Link to="/admin/login">Admin Login</Link></li>
                        </ul>
                    </div>

                    {/* Academic Info Column */}
                    <div className="col-lg-3 col-md-6">
                        <h6 className="footer-heading">Project Info</h6>
                        <ul className="footer-links">
                            <li><i className="fa-solid fa-graduation-cap me-1"></i> College Mega Project</li>
                            <li><i className="fa-solid fa-code me-1"></i> Version 1.0.0 (MERN)</li>
                            <li><i className="fa-solid fa-robot me-1"></i> Groq & Gemini AI</li>
                        </ul>
                    </div>

                </div>

                <hr className="footer-divider" />

                <div className="footer-bottom text-center">
                    <p className="mb-0">
                        &copy; {currentYear} AceIt.AI. All Rights Reserved.
                        Built with <i className="fa-solid fa-heart text-danger"></i> for career preparation.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
