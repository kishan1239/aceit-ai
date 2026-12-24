import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import AuthField, { AuthNotice } from '../components/AuthField.jsx';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

    const submit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);
        try {
            const res = await login(form);
            if (res.success) {
                setSuccess(res.message || 'Signed in successfully.');
                setTimeout(() => navigate(location.state?.from || '/dashboard', { replace: true }), 800);
            } else {
                setError(res.message || 'Could not sign in.');
                setSubmitting(false);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
            setSubmitting(false);
        }
    };

    return <AuthLayout title="Welcome back" description="Sign in to continue your career workspace.">
        <AuthNotice error={error} success={success} />
        <form className="auth-form" onSubmit={submit}>
            <AuthField label="Email address" name="email" icon="fa-envelope" type="email" autoComplete="email"
                placeholder="you@example.com" value={form.email} onChange={change} required />
            <AuthField label="Password" name="password" icon="fa-lock" type="password" autoComplete="current-password"
                placeholder="Enter your password" value={form.password} onChange={change} required />
            <button className="auth-submit" type="submit" disabled={submitting}>
                {submitting ? 'Signing in…' : 'Sign in'} <i className={`fa-solid ${submitting ? 'fa-spinner fa-spin' : 'fa-arrow-right'}`} aria-hidden="true"></i>
            </button>
        </form>
        <p className="auth-switch">New to AceIt.AI? <Link to="/register" state={location.state}>Create an account</Link></p>
        <div className="auth-secondary-link"><Link to="/admin/login"><i className="fa-solid fa-chart-pie" aria-hidden="true"></i> Admin workspace</Link></div>
    </AuthLayout>;
};

export default Login;
