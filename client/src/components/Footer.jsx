import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import logo from '../assets/images/logo.png';

/**
 * Footer styled as the bottom edge of the living resume sheet:
 * - Tagline, quick links, product links, project info
 * - Self-drawing coral SVG signature line on scroll into view
 * - NO public Admin Login link
 */
const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="lr-footer">
            <div className="lr-footer-desk-grid" aria-hidden="true"></div>

            <div className="lr-footer-sheet">
                <div className="lr-sheet-grain" aria-hidden="true"></div>
                <div className="lr-footer-perf" aria-hidden="true"></div>

                <div className="lr-footer-grid" style={{ position: 'relative', zIndex: 2 }}>
                    {/* Brand & Tagline */}
                    <div>
                        <Link to="/" className="lr-footer-brand">
                            <img src={logo} alt="AceIt.AI logo" className="lr-footer-logo" />
                            <span className="lr-footer-brand-name">AceIt<span>.AI</span></span>
                        </Link>
                        <p className="lr-footer-tagline">
                            Score your resume. Practice every interview. Turn student drafts into offer letters.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h2 className="lr-footer-heading">Quick Links</h2>
                        <ul className="lr-footer-list">
                            <li><Link to="/">Home</Link></li>
                            <li><a href="/#career-preview">Skills preview</a></li>
                            <li><a href="/#features">15 Tools</a></li>
                            <li><a href="/#how-it-works">How it works</a></li>
                        </ul>
                    </div>

                    {/* Product Links (NO public Admin Login link!) */}
                    <div>
                        <h2 className="lr-footer-heading">Product</h2>
                        <ul className="lr-footer-list">
                            <li><Link to="/register">Create account</Link></li>
                            <li><Link to="/login">Login</Link></li>
                            <li><Link to="/resume/upload">Upload resume</Link></li>
                            <li><Link to="/resume/builder">Resume builder</Link></li>
                        </ul>
                    </div>

                    {/* Project Info */}
                    <div>
                        <h2 className="lr-footer-heading">Project Info</h2>
                        <ul className="lr-footer-list">
                            <li>
                                <i className="fa-solid fa-graduation-cap" aria-hidden="true"></i>
                                <span>College Mega Project</span>
                            </li>
                            <li>
                                <i className="fa-solid fa-code" aria-hidden="true"></i>
                                <span>Version 1.0.0 (MERN)</span>
                            </li>
                            <li>
                                <i className="fa-solid fa-pen-nib" aria-hidden="true"></i>
                                <span>Groq &amp; Gemini AI</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Self-Drawing Signature Row */}
                <div className="lr-footer-sig-row" style={{ position: 'relative', zIndex: 2 }}>
                    <div className="lr-sig-box">
                        <div className="lr-sig-label">Signed &amp; ready for placement</div>
                        <svg
                            className="lr-sig-svg"
                            viewBox="0 0 260 56"
                            fill="none"
                            aria-hidden="true"
                        >
                            {/* Stylized cursive "AceIt.AI" signature stroke */}
                            <motion.path
                                className="lr-sig-path"
                                d="M8 38 C16 14, 24 8, 28 38 M12 28 C18 25, 28 24, 34 26 C42 29, 38 38, 48 36 C56 35, 58 24, 66 25 C72 26, 70 37, 80 35 C88 34, 92 14, 92 14 L92 36 M84 23 L102 22 M108 35 C116 32, 118 20, 126 22 C132 24, 130 35, 138 35 C144 35, 148 26, 154 28 C160 30, 166 16, 174 36 M162 29 L180 28 M188 18 L188 36 M202 36 C214 34, 232 32, 248 33"
                                initial={{ pathLength: 0, opacity: 0.35 }}
                                whileInView={{ pathLength: 1, opacity: 1 }}
                                viewport={{ once: true, amount: 0.4 }}
                                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                            />
                            <motion.path
                                className="lr-sig-baseline"
                                d="M4 47 L254 47"
                                initial={{ pathLength: 0 }}
                                whileInView={{ pathLength: 1 }}
                                viewport={{ once: true, amount: 0.4 }}
                                transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                            />
                        </svg>
                    </div>

                    <div className="lr-footer-meta">
                        <div>&copy; {currentYear} AceIt.AI. All rights reserved.</div>
                        <div>Built for college career preparation.</div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
