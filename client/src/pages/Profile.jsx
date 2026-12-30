import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { getPremiumOverview } from '../api/premiumApi.js';
import { formatDate } from '../utils/formatDate.js';
import { PaperSheet, PaperButton, StampBadge, LoadingSheet } from '../components/ui/index.js';

/**
 * Student Profile Sheet (/profile)
 * Displays verified account details and live AI credit balance from existing endpoints.
 */
const Profile = () => {
    const { user } = useAuth();
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        getPremiumOverview()
            .then((res) => {
                if (active && res.success) setOverview(res.data);
            })
            .catch(() => {
                if (active) setError('Could not load live AI credit details right now.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, []);

    if (loading) {
        return (
            <div className="dashboard-wrapper">
                <div className="container py-3">
                    <LoadingSheet label="Opening your student profile…" />
                </div>
            </div>
        );
    }

    const initials = (user?.name || 'S').charAt(0).toUpperCase();
    const freeUsed = overview?.credits?.freeUsed ?? overview?.freeAiUsed ?? 0;
    const freeLimit = overview?.credits?.freeLimit ?? overview?.freeLimit ?? null;
    const premiumCredits = overview?.credits?.premiumCredits ?? overview?.premiumCredits ?? 0;

    return (
        <div className="dashboard-wrapper">
            <div className="container">
                <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
                    <div>
                        <StampBadge tone="paper" flat className="mb-2">Student ID</StampBadge>
                        <h2 className="mb-1">Your Profile</h2>
                        <p className="text-muted mb-0">Account details and AI credit balance for your AceIt.AI workspace.</p>
                    </div>
                    <PaperButton to="/dashboard" variant="paper" icon="fa-arrow-left" size="sm">
                        Back to Dashboard
                    </PaperButton>
                </div>

                {error && (
                    <div className="alert alert-warning mb-4" role="alert">
                        <i className="fa-solid fa-circle-info me-2" aria-hidden="true"></i>
                        {error}
                    </div>
                )}

                <div className="lr-profile-grid">
                    {/* Student Record Sheet */}
                    <PaperSheet padding="lg" stacked>
                        <div className="lr-profile-id-row">
                            <div className="lr-profile-avatar" aria-hidden="true">{initials}</div>
                            <div>
                                <h3 className="mb-1" style={{ fontFamily: 'var(--lr-font-serif)', fontSize: '1.75rem', fontWeight: 700 }}>
                                    {user?.name || 'Student'}
                                </h3>
                                <StampBadge tone="ok" flat icon="fa-circle-check">Active student</StampBadge>
                            </div>
                        </div>

                        <dl className="lr-profile-dl">
                            <div>
                                <dt>Full name</dt>
                                <dd>{user?.name || '—'}</dd>
                            </div>
                            <div>
                                <dt>Email address</dt>
                                <dd>{user?.email || '—'}</dd>
                            </div>
                            {(user?.createdAt || user?.created_at) && (
                                <div>
                                    <dt>Joined on</dt>
                                    <dd>{formatDate(user.createdAt || user.created_at, false)}</dd>
                                </div>
                            )}
                            <div>
                                <dt>Workspace access</dt>
                                <dd>15 Student Modules</dd>
                            </div>
                        </dl>
                    </PaperSheet>

                    {/* AI Credits Ticket Summary */}
                    <PaperSheet padding="lg">
                        <div className="d-flex justify-content-between align-items-center mb-3 pb-2" style={{ borderBottom: '1.5px solid var(--lr-rule)' }}>
                            <span style={{ fontFamily: 'var(--lr-font-mono)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--lr-ink-muted)' }}>
                                AI Credit Balance
                            </span>
                            {premiumCredits > 0 && (
                                <span className="lr-foil-seal lr-foil-surface">
                                    <i className="fa-solid fa-certificate" aria-hidden="true"></i>
                                    <span>Premium</span>
                                </span>
                            )}
                        </div>

                        <div className="row g-3 mb-4">
                            <div className="col-6">
                                <div className="p-3 rounded-2" style={{ background: 'var(--lr-paper-2)', border: '1px solid var(--lr-rule-strong)' }}>
                                    <div style={{ fontFamily: 'var(--lr-font-mono)', fontSize: '0.72rem', color: 'var(--lr-ink-muted)', textTransform: 'uppercase' }}>
                                        Premium credits
                                    </div>
                                    <div style={{ fontFamily: 'var(--lr-font-mono)', fontSize: '2rem', fontWeight: 700, color: 'var(--lr-coral-dark)' }}>
                                        {premiumCredits}
                                    </div>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="p-3 rounded-2" style={{ background: 'var(--lr-paper-2)', border: '1px solid var(--lr-rule-strong)' }}>
                                    <div style={{ fontFamily: 'var(--lr-font-mono)', fontSize: '0.72rem', color: 'var(--lr-ink-muted)', textTransform: 'uppercase' }}>
                                        Free AI used
                                    </div>
                                    <div style={{ fontFamily: 'var(--lr-font-mono)', fontSize: '2rem', fontWeight: 700, color: 'var(--lr-cobalt)' }}>
                                        {freeLimit !== null ? `${freeUsed}/${freeLimit}` : freeUsed}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <p className="mb-4" style={{ fontSize: '0.96rem', color: 'var(--lr-ink-body)', lineHeight: 1.6 }}>
                            Google Gemini runs strictly on Premium credits. Buy a one-time UPI pack anytime with zero gateway fee.
                        </p>

                        <div className="d-grid gap-2">
                            <PaperButton to="/premium" variant="coral" fullWidth icon="fa-ticket">
                                View Credit Packs &amp; UPI History
                            </PaperButton>
                            <PaperButton to="/resume/history" variant="outline" fullWidth icon="fa-clock-rotate-left">
                                Open Resume History
                            </PaperButton>
                        </div>
                    </PaperSheet>
                </div>
            </div>
        </div>
    );
};

export default Profile;
