import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import AuthField, { AuthNotice } from '../components/AuthField.jsx';

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

    const submit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setSubmitting(true);
        try {
            const res = await register(form);
            if (res.success) {
                setSuccess(res.message || 'Account created.');
                setTimeout(() => navigate(location.state?.from || '/dashboard', { replace: true }), 1000);
            } else {
                setError(res.message || 'Could not create your account.');
                setSubmitting(false);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
            setSubmitting(false);
        }
    };

    return <AuthLayout mode="register" title="Create your account" description="Start building your career workspace.">
        <AuthNotice error={error} success={success} />
        <form className="auth-form" onSubmit={submit}>
            <AuthField label="Full name" name="name" icon="fa-user" autoComplete="name" placeholder="Your full name"
                value={form.name} onChange={change} minLength={2} required />
            <AuthField label="Email address" name="email" icon="fa-envelope" type="email" autoComplete="email"
                placeholder="you@example.com" value={form.email} onChange={change} required />
            <AuthField label="Password" name="password" icon="fa-lock" type="password" autoComplete="new-password"
                placeholder="Minimum 6 characters" value={form.password} onChange={change} minLength={6} required />
            <AuthField label="Confirm password" name="confirmPassword" icon="fa-lock" type="password" autoComplete="new-password"
                placeholder="Re-enter your password" value={form.confirmPassword} onChange={change} minLength={6} required />
            <button className="auth-submit" type="submit" disabled={submitting}>
                {submitting ? 'Creating account…' : 'Create account'} <i className={`fa-solid ${submitting ? 'fa-spinner fa-spin' : 'fa-arrow-right'}`} aria-hidden="true"></i>
            </button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login" state={location.state}>Sign in</Link></p>
    </AuthLayout>;
};

export default Register;
