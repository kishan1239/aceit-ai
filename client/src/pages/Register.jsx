import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import AuthField, { AuthNotice } from '../components/AuthField.jsx';
import PaperSheet from '../components/ui/PaperSheet.jsx';
import StampBadge from '../components/ui/StampBadge.jsx';

/**
 * Register Page — Blank resume sheet filling in line by line as the user types.
 * SECURITY: Password and confirmPassword are NEVER shown on the resume preview.
 */
const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [stamped, setStamped] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

    const submit = async (event) => {
        event.preventDefault();
        setError('');
        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setSubmitting(true);
        try {
            const res = await register({
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password,
                confirmPassword: form.confirmPassword,
            });
            if (res.success) {
                setStamped(true);
                setTimeout(() => navigate(location.state?.from || '/dashboard', { replace: true }), 1050);
            } else {
                setError(res.message || 'Could not create your account.');
                setSubmitting(false);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
            setSubmitting(false);
        }
    };

    const nameText = form.name.trim();
    const emailText = form.email.trim();
    const passwordReady = form.password.length >= 6 && form.password === form.confirmPassword;

    const liveResumeVisual = (
        <div className="lr-reg-preview-wrap">
            <PaperSheet padding="lg" stacked elevated clip>
                <div className="lr-reg-sheet-head">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <StampBadge tone="coral" flat>Live draft preview</StampBadge>
                        <StampBadge tone={stamped ? 'ok' : 'cobalt'} flat>
                            {stamped ? 'Account created' : 'Drafting…'}
                        </StampBadge>
                    </div>
                    <h2 className={`lr-reg-live-name ${nameText ? '' : 'is-empty'}`}>
                        {nameText || 'Your Full Name'}
                    </h2>
                    <p className={`lr-reg-live-email ${emailText ? '' : 'is-empty'}`}>
                        {emailText || 'your.email@college.edu'}
                    </p>
                </div>

                <div className="lr-reg-lines">
                    <div className="lr-reg-line-item">
                        <span className="lr-reg-line-label">01 Full name</span>
                        <span className={`lr-reg-line-val ${nameText.length >= 2 ? '' : 'is-pending'}`}>
                            {nameText.length >= 2 ? 'Filled in' : 'Waiting…'}
                        </span>
                    </div>
                    <div className="lr-reg-line-item">
                        <span className="lr-reg-line-label">02 Email</span>
                        <span className={`lr-reg-line-val ${emailText.includes('@') ? '' : 'is-pending'}`}>
                            {emailText.includes('@') ? 'Ready' : 'Waiting…'}
                        </span>
                    </div>
                    <div className="lr-reg-line-item">
                        <span className="lr-reg-line-label">03 Password</span>
                        <span className={`lr-reg-line-val ${passwordReady ? '' : 'is-pending'}`}>
                            {passwordReady ? 'Secured (hidden)' : 'Hidden for safety'}
                        </span>
                    </div>
                    <div className="lr-reg-line-item">
                        <span className="lr-reg-line-label">04 Workspace</span>
                        <span className={`lr-reg-line-val ${stamped ? '' : 'is-pending'}`}>
                            {stamped ? '15 tools unlocked' : 'Next step'}
                        </span>
                    </div>
                </div>

                <div className="lr-reg-lock-note">
                    <i className="fa-solid fa-lock" aria-hidden="true"></i>
                    <span>Your password is never printed or previewed on this sheet.</span>
                </div>
            </PaperSheet>
        </div>
    );

    return (
        <AuthLayout
            mode="register"
            title="Create your account"
            description="Watch your starter sheet fill in line by line as you type."
            visual={liveResumeVisual}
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
                            initial={{ scale: 1.9, opacity: 0, rotate: -14 }}
                            animate={{ scale: 1, opacity: 1, rotate: -6 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                        >
                            <span><i className="fa-solid fa-check me-2" aria-hidden="true"></i>Created</span>
                            <small>Setting up your workspace…</small>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AuthNotice error={error} />

            <form className="lr-auth-form" onSubmit={submit}>
                <AuthField
                    label="Full name"
                    name="name"
                    icon="fa-user"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={change}
                    minLength={2}
                    required
                />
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
                    autoComplete="new-password"
                    placeholder="Minimum 6 characters"
                    value={form.password}
                    onChange={change}
                    minLength={6}
                    required
                />
                <AuthField
                    label="Confirm password"
                    name="confirmPassword"
                    icon="fa-lock"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={form.confirmPassword}
                    onChange={change}
                    minLength={6}
                    error={form.confirmPassword && form.password !== form.confirmPassword ? 'Passwords do not match.' : ''}
                    required
                />
                <button className="lr-auth-submit" type="submit" disabled={submitting || stamped}>
                    {submitting ? (
                        <>
                            <i className="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
                            <span>Creating sheet…</span>
                        </>
                    ) : (
                        <>
                            <span>Create account</span>
                            <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                        </>
                    )}
                </button>
            </form>

            <p className="lr-auth-switch">
                Already have an account? <Link to="/login" state={location.state}>Sign in</Link>
            </p>
        </AuthLayout>
    );
};

export default Register;
