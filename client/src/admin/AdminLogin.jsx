import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import AuthField, { AuthNotice } from '../components/AuthField.jsx';

const AdminLogin = () => {
    const { adminLogin } = useAdminAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

    const submit = async (event) => {
        event.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const res = await adminLogin(form);
            if (res.success) {
                navigate('/admin/dashboard');
            } else {
                setError(res.message || 'Could not sign in.');
                setSubmitting(false);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid admin credentials.');
            setSubmitting(false);
        }
    };

    return <AuthLayout mode="admin" title="Admin sign in" description="Access the AceIt.AI administration workspace.">
        <AuthNotice error={error} />
        <form className="auth-form" onSubmit={submit}>
            <AuthField label="Admin email" name="email" icon="fa-envelope" type="email" autoComplete="username"
                placeholder="admin@example.com" value={form.email} onChange={change} required />
            <AuthField label="Password" name="password" icon="fa-lock" type="password" autoComplete="current-password"
                placeholder="Enter your password" value={form.password} onChange={change} required />
            <button className="auth-submit" type="submit" disabled={submitting}>
                {submitting ? 'Signing in…' : 'Open admin workspace'} <i className={`fa-solid ${submitting ? 'fa-spinner fa-spin' : 'fa-arrow-right'}`} aria-hidden="true"></i>
            </button>
        </form>
        <div className="auth-secondary-link"><Link to="/login"><i className="fa-solid fa-arrow-left" aria-hidden="true"></i> Student sign in</Link></div>
    </AuthLayout>;
};

export default AdminLogin;
