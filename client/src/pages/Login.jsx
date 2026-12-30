import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import AuthField, { AuthNotice } from '../components/AuthField.jsx';
import StampBadge from '../components/ui/StampBadge.jsx';

/**
 * Login Page — Student ID Card sliding out of a folder.
 * No public Admin workspace link. No Forgot password link.
 */
const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [stamped, setStamped] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

    const submit = async (event) => {
        event.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const res = await login({ email: form.email.trim(), password: form.password });
            if (res.success) {
                setStamped(true);
                setTimeout(() => navigate(location.state?.from || '/dashboard', { replace: true }), 900);
            } else {
                setError(res.message || 'Could not sign in.');
                setSubmitting(false);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
            setSubmitting(false);
        }
    };

    const emailLabel = form.email.trim();
    const initials = emailLabel ? emailLabel.charAt(0).toUpperCase() : 'S';

    const idCardVisual = (
        <div className="lr-id-scene">
            <div className="lr-id-caption">
                <h2>Slide back into your <em>workspace.</em></h2>
                <p>Your resume drafts, interview scores, and placement applications are filed right where you left them.</p>
            </div>

            <div className="lr-folder-pocket-wrap" aria-hidden="true">
                <div className="lr-folder-back">
                    <span className="lr-folder-back-tab">Student folder</span>
                </div>

                <motion.div
                    className="lr-id-card"
                    initial={{ y: 74, opacity: 0.4, rotate: 2 }}
                    animate={{ y: 0, opacity: 1, rotate: -1.4 }}
                    transition={{ type: 'spring', stiffness: 190, damping: 20, delay: 0.12 }}
                >
                    <div className="lr-id-stripe"></div>
                    <div className="lr-id-body">
                        <div className="lr-id-top">
                            <span className="lr-id-org">AceIt<span>.AI</span></span>
                            <StampBadge tone="cobalt" flat>Student ID</StampBadge>
                        </div>
                        <div className="lr-id-row">
                            <div className="lr-id-avatar">{initials}</div>
                            <div className="lr-id-meta">
                                <strong>{stamped ? 'Welcome back!' : 'Placement Pass'}</strong>
                                <span>{emailLabel || 'Enter your email to sign in'}</span>
                            </div>
                        </div>
                        <div className="lr-id-foot">
                            <span>Access · 15 tools</span>
                            <span>{stamped ? 'Stamped IN' : 'Ready'}</span>
                        </div>
                    </div>
                </motion.div>

                <div className="lr-folder-front">AceIt.AI Student Records</div>
            </div>
        </div>
    );

    return (
        <AuthLayout
            mode="login"
            title="Welcome back"
            description="Sign in to open your student resume workspace."
            visual={idCardVisual}
        >
            <AnimatePresence>
                {stamped && (
                    <motion.div
                        className="lr-auth-stamp-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        role="status"
                        aria-live="polite"
                    >
                        <motion.div
                            className="lr-big-stamp"
                            initial={{ scale: 1.9, opacity: 0, rotate: -16 }}
                            animate={{ scale: 1, opacity: 1, rotate: -6 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                        >
                            <span><i className="fa-solid fa-check me-2" aria-hidden="true"></i>Signed in</span>
                            <small>Opening your dashboard…</small>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AuthNotice error={error} />

            <form className="lr-auth-form" onSubmit={submit} noValidate={false}>
                <AuthField
                    label="Email address"
                    name="email"
                    icon="fa-envelope"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={change}
                    required
                />
                <AuthField
                    label="Password"
                    name="password"
                    icon="fa-lock"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={change}
                    required
                />
                <button className="lr-auth-submit" type="submit" disabled={submitting || stamped}>
                    {submitting ? (
                        <>
                            <i className="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
                            <span>Checking ID…</span>
                        </>
                    ) : (
                        <>
                            <span>Sign in</span>
                            <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                        </>
                    )}
                </button>
            </form>

            <p className="lr-auth-switch">
                New to AceIt.AI? <Link to="/register" state={location.state}>Create an account</Link>
            </p>
        </AuthLayout>
    );
};

export default Login;
