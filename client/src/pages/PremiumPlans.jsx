import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    getPremiumOverview,
    getPremiumPayments,
    createPremiumOrder,
    cancelPremiumOrder,
} from '../api/premiumApi.js';
import UpiPaymentModal from '../components/UpiPaymentModal.jsx';
import { formatDate } from '../utils/formatDate.js';

const currency = (amount) => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
}).format(amount / 100);

const STATUS_META = {
    pending_payment: { label: 'Awaiting Payment', cls: 'bg-warning-subtle text-warning-emphasis' },
    pending_verification: { label: 'Pending Approval', cls: 'bg-info-subtle text-info-emphasis' },
    paid: { label: 'Approved & Paid', cls: 'bg-success-subtle text-success-emphasis' },
    rejected: { label: 'Rejected', cls: 'bg-danger-subtle text-danger-emphasis' },
    cancelled: { label: 'Cancelled', cls: 'bg-secondary-subtle text-secondary-emphasis' },
};

const PremiumPlans = () => {
    const [overview, setOverview] = useState(null);
    const [payments, setPayments] = useState([]);
    const [activePayment, setActivePayment] = useState(null);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [noticeType, setNoticeType] = useState('info');
    const [busyPlanId, setBusyPlanId] = useState('');
    const [cancellingId, setCancellingId] = useState('');

    useEffect(() => {
        Promise.all([getPremiumOverview(), getPremiumPayments()])
            .then(([details, history]) => {
                setOverview(details.data);
                setPayments(history.data.payments);
            })
            .catch((err) => setError(err.response?.data?.message || 'Could not load premium details.'));
    }, []);

    const buyPlan = async (plan) => {
        setBusyPlanId(plan.id);
        setError('');
        setNotice('');
        try {
            const res = await createPremiumOrder(plan.id);
            const payment = res.data.payment;
            setPayments((previous) => [payment, ...previous]);
            setActivePayment(payment);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not create UPI payment order.');
        } finally {
            setBusyPlanId('');
        }
    };

    const handleUtrSubmitted = (updatedPayment, message) => {
        setPayments((previous) => previous.map((item) => item._id === updatedPayment._id ? updatedPayment : item));
        setActivePayment(null);
        setNoticeType('success');
        setNotice(message || 'UTR submitted! Credits will be added once the admin verifies your payment.');
    };

    const handleCancel = async (id) => {
        setCancellingId(id);
        setError('');
        setNotice('');
        try {
            const res = await cancelPremiumOrder(id);
            setPayments((previous) => previous.map((item) => item._id === id ? res.data.payment : item));
            setNoticeType('info');
            setNotice('Order cancelled.');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not cancel the order.');
        } finally {
            setCancellingId('');
        }
    };

    if (!overview && !error) return <div className="container py-5 text-center">Loading premium details…</div>;

    const plans = overview?.plans?.length ? overview.plans : (overview?.plan ? [overview.plan] : []);
    const hasAiProvider = Boolean(overview?.providers?.groq || overview?.providers?.gemini);
    const canPay = Boolean(overview?.upiConfigured && hasAiProvider);

    return (
        <div className="dashboard-wrapper">
            <div className="container">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="mb-1">Premium AI Access</h2>
                        <p className="text-muted mb-0">Pay directly via UPI QR (GPay, PhonePe, Paytm, BHIM) — 0% gateway fee.</p>
                    </div>
                    {overview && (
                        <span className={`badge rounded-pill px-3 py-2 ${
                            overview.upiConfigured
                                ? 'bg-success-subtle text-success-emphasis'
                                : 'bg-secondary-subtle text-secondary-emphasis'
                        }`}>
                            {overview.upiConfigured ? 'Direct UPI Enabled (0% Fee)' : 'UPI Not Configured'}
                        </span>
                    )}
                </div>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {notice && <div className={`alert alert-${noticeType}`} role="status">{notice}</div>}

                {overview && <>
                    <div className="dashboard-panel mb-4">
                        <div className="row g-3 align-items-center">
                            <div className="col-md-4">
                                <span className="text-muted small d-block">Free Groq analyses remaining</span>
                                <strong className="fs-4">{overview.freeRemaining}</strong>
                            </div>
                            <div className="col-md-4">
                                <span className="text-muted small d-block">Premium AI credits</span>
                                <strong className="fs-4">{overview.premiumCredits}</strong>
                            </div>
                            <div className="col-md-4 text-md-end">
                                <Link className="btn btn-outline-primary" to="/resume/upload">
                                    <i className="fa-solid fa-file-arrow-up me-2"></i>Analyze a resume
                                </Link>
                            </div>
                        </div>
                        <p className="text-muted small mb-0 mt-3">
                            Groq or Gemini uses 1 credit. Comparing both uses 2 credits. Free Groq analyses are used first.
                            {' '}Active providers: <strong>{overview.providers.groq ? 'Groq' : 'Groq (off)'}</strong> · <strong>{overview.providers.gemini ? 'Gemini' : 'Gemini (off)'}</strong>.
                        </p>
                    </div>

                    {!overview.upiConfigured && (
                        <div className="alert alert-warning">
                            Merchant UPI ID is not configured yet. Add <code>MERCHANT_UPI_ID</code> and <code>MERCHANT_NAME</code> in <code>server/.env</code> to accept UPI payments.
                        </div>
                    )}
                    {overview.upiConfigured && !hasAiProvider && (
                        <div className="alert alert-warning">
                            Configure at least one AI provider (Groq or Gemini) in <code>server/.env</code> before accepting payments.
                        </div>
                    )}

                    <div className="row g-4 mb-4">
                        {plans.map((plan) => {
                            const perCredit = (plan.amount / 100 / plan.credits).toFixed(2);
                            const isPopular = plan.id === 'pro';
                            const isBusy = busyPlanId === plan.id;
                            return (
                                <div className="col-lg-4 col-md-6" key={plan.id}>
                                    <div className={`dashboard-panel h-100 d-flex flex-column ${isPopular ? 'border border-2 border-primary' : ''}`}>
                                        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                                            <h5 className="panel-title mb-0">{plan.name}</h5>
                                            {plan.badge && (
                                                <span className={`badge rounded-pill ${isPopular ? 'text-bg-primary' : 'bg-success-subtle text-success-emphasis'}`}>
                                                    {plan.badge}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-muted small mb-3">{plan.description}</p>
                                        <div className="mb-1">
                                            <span className="fs-2 fw-bold">{currency(plan.amount)}</span>
                                            <span className="text-muted small ms-1">one-time</span>
                                        </div>
                                        <p className="small fw-semibold mb-3" style={{ color: 'var(--primary)' }}>
                                            {plan.credits} credits · ₹{perCredit}/credit
                                        </p>
                                        <ul className="list-unstyled small text-muted mb-4 flex-grow-1">
                                            {(plan.features || []).map((feature) => (
                                                <li key={feature} className="mb-2">
                                                    <i className="fa-solid fa-check text-success me-2"></i>{feature}
                                                </li>
                                            ))}
                                        </ul>
                                        <button
                                            type="button"
                                            className={`btn w-100 ${isPopular ? 'btn-gradient-primary' : 'btn-outline-primary-soft'}`}
                                            onClick={() => buyPlan(plan)}
                                            disabled={Boolean(busyPlanId) || !canPay}
                                        >
                                            {isBusy ? 'Generating QR…' : `Pay ${currency(plan.amount)} via UPI`}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="dashboard-panel mb-4">
                        <h5 className="panel-title">Resume analysis usage</h5>
                        <p className="mb-2">Groq <strong>{overview.usage.groq}</strong> · Gemini <strong>{overview.usage.gemini}</strong></p>
                        {overview.recent.map((item) => (
                            <div key={item._id} className="d-flex justify-content-between flex-wrap gap-2 border-top py-2">
                                <Link to={`/resume/result/${item._id}`}>{item.resumeName}</Link>
                                <span className="text-muted small">{item.aiProvider || 'groq'} · {formatDate(item.created_at)}</span>
                            </div>
                        ))}
                        {!overview.recent.length && <p className="text-muted mb-0">No analyses yet.</p>}
                    </div>

                    <div className="dashboard-panel">
                        <h5 className="panel-title">Payment history</h5>
                        {!payments.length && <p className="text-muted mb-0">No payments yet.</p>}
                        {payments.map((payment) => {
                            const meta = STATUS_META[payment.status] || { label: payment.status, cls: 'bg-secondary-subtle text-secondary-emphasis' };
                            return (
                                <div key={payment._id} className="d-flex align-items-center justify-content-between flex-wrap gap-3 border-top py-3">
                                    <div>
                                        <div className="d-flex align-items-center gap-2 flex-wrap">
                                            <strong>{payment.planName || 'Premium Credits'}</strong>
                                            <span>· {currency(payment.amount)} · {payment.credits} credits</span>
                                            <span className={`badge rounded-pill ${meta.cls}`}>{meta.label}</span>
                                        </div>
                                        <div className="text-muted small">
                                            {formatDate(payment.createdAt)}
                                            {payment.orderRef && ` · Ref: ${payment.orderRef}`}
                                            {payment.utrNumber && ` · UTR: ${payment.utrNumber}`}
                                        </div>
                                        {payment.reviewedNote && (payment.status === 'rejected' || payment.status === 'paid') && (
                                            <div className={`small mt-1 ${payment.status === 'rejected' ? 'text-danger' : 'text-success'}`}>
                                                Admin note: {payment.reviewedNote}
                                            </div>
                                        )}
                                    </div>

                                    <div className="d-flex gap-2">
                                        {payment.status === 'pending_payment' && (
                                            <>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-primary"
                                                    onClick={() => setActivePayment(payment)}
                                                >
                                                    Pay / Enter UTR
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-danger"
                                                    disabled={cancellingId === payment._id}
                                                    onClick={() => handleCancel(payment._id)}
                                                >
                                                    {cancellingId === payment._id ? 'Cancelling…' : 'Cancel'}
                                                </button>
                                            </>
                                        )}
                                        {payment.status === 'rejected' && (
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-primary"
                                                onClick={() => setActivePayment(payment)}
                                            >
                                                Resubmit UTR
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>}
            </div>

            <UpiPaymentModal
                payment={activePayment}
                merchantName={overview?.merchantName || 'AceIt.AI'}
                onClose={() => setActivePayment(null)}
                onSubmitted={handleUtrSubmitted}
            />
        </div>
    );
};

export default PremiumPlans;
