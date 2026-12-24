import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    getPublicPremiumPlan,
    getPremiumOverview,
    createPremiumOrder,
} from '../api/premiumApi.js';
import UpiPaymentModal from './UpiPaymentModal.jsx';

const formatPrice = (amount, currency = 'INR') => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
}).format(amount / 100);

const HomePremium = ({ isLoggedIn }) => {
    const [plans, setPlans] = useState([]);
    const [selectedPlanId, setSelectedPlanId] = useState('pro');
    const [loading, setLoading] = useState(true);
    const [overview, setOverview] = useState(null);
    const [activePayment, setActivePayment] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    useEffect(() => {
        let active = true;
        getPublicPremiumPlan()
            .then((response) => {
                if (!active) return;
                const loadedPlans = response.data?.plans?.length
                    ? response.data.plans
                    : response.data?.plan ? [response.data.plan] : [];
                setPlans(loadedPlans);
                if (loadedPlans.length && !loadedPlans.some((item) => item.id === 'pro')) {
                    setSelectedPlanId(loadedPlans[0].id);
                }
            })
            .catch(() => { if (active) setPlans([]); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        let active = true;
        setOverview(null);
        setActivePayment(null);
        setError('');
        setNotice('');
        if (isLoggedIn) {
            getPremiumOverview()
                .then((response) => {
                    if (!active) return;
                    setOverview(response.data);
                    if (response.data?.plans?.length) setPlans(response.data.plans);
                })
                .catch(() => { if (active) setError('Could not load your premium details. Open Premium to try again.'); });
        }
        return () => { active = false; };
    }, [isLoggedIn]);

    const selectedPlan = plans.find((item) => item.id === selectedPlanId) || plans[0] || null;
    const hasAiProvider = Boolean(overview?.providers?.groq || overview?.providers?.gemini);
    const canPay = Boolean(overview?.upiConfigured && hasAiProvider && selectedPlan);

    const startCheckout = async () => {
        if (!selectedPlan) return;
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await createPremiumOrder(selectedPlan.id);
            setActivePayment(res.data.payment);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not create UPI payment order.');
        } finally {
            setBusy(false);
        }
    };

    const handleUtrSubmitted = (_updated, message) => {
        setActivePayment(null);
        setNotice(message || 'UTR submitted! Credits will be added after admin verification.');
    };

    const price = selectedPlan ? formatPrice(selectedPlan.amount, selectedPlan.currency) : null;

    return <section className="home-premium" id="premium">
        <div className="home-shell home-premium-layout">
            <div className="home-premium-copy">
                <div className="section-overline"><span></span> Premium payments</div>
                <h2>More AI credits<span>.</span></h2>
                <p>Pick a credit pack and pay directly with any UPI app (GPay, PhonePe, Paytm, BHIM). Zero gateway fee, simple UTR verification.</p>
                <div className="home-premium-method"><i className="fa-solid fa-qrcode" aria-hidden="true"></i> Direct UPI QR · 0% Fee</div>
            </div>
            <div className="home-premium-card">
                <div className="home-premium-card-top">
                    <span className="home-premium-icon"><i className="fa-solid fa-gem" aria-hidden="true"></i></span>
                    <span className="home-premium-badge">{selectedPlan?.badge || 'One-time purchase'}</span>
                </div>

                {plans.length > 1 && (
                    <div className="home-premium-plans" role="group" aria-label="Choose a credit pack">
                        {plans.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className={item.id === selectedPlan?.id ? 'selected' : ''}
                                aria-pressed={item.id === selectedPlan?.id}
                                onClick={() => setSelectedPlanId(item.id)}
                                disabled={busy}
                            >
                                <strong>{item.name.replace(' Pack', '')}</strong>
                                <span>{formatPrice(item.amount, item.currency)} · {item.credits} cr</span>
                            </button>
                        ))}
                    </div>
                )}

                <h3>{selectedPlan?.name || 'Premium credits'}</h3>
                {price ? <p className="home-premium-price">{price} <span>for {selectedPlan.credits} credits</span></p>
                    : <p className="home-premium-price-note">{loading ? 'Loading current pricing…' : 'View current pricing in Premium.'}</p>}
                <ul>
                    <li><i className="fa-solid fa-check" aria-hidden="true"></i> Groq and Google Gemini options</li>
                    <li><i className="fa-solid fa-check" aria-hidden="true"></i> GPay, PhonePe, Paytm &amp; BHIM supported</li>
                    <li><i className="fa-solid fa-check" aria-hidden="true"></i> Zero commission · Direct UPI transfer</li>
                </ul>
                {!isLoggedIn ? <>
                    <Link className="hero-action hero-action-primary" to="/login" state={{ from: '/premium' }}>
                        Sign in to buy credits <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                    </Link>
                    <Link className="home-premium-register" to="/register" state={{ from: '/premium' }}>Create an account</Link>
                </> : <>
                    <button type="button" className="hero-action hero-action-primary" onClick={startCheckout} disabled={busy || !canPay}>
                        {busy ? 'Generating QR…' : !overview && !error ? 'Loading premium…' : `Pay ${price || ''} via UPI`} <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                    </button>
                    {overview && !canPay && <p className="home-premium-price-note mt-2 mb-0">UPI ID or AI providers are not configured yet.</p>}
                    <Link className="home-premium-register" to="/premium">View all plans and payment history</Link>
                </>}
                {error && <p className="home-premium-message home-premium-error" role="alert">{error}</p>}
                {notice && <p className="home-premium-message" role="status">{notice}</p>}
            </div>
        </div>

        <UpiPaymentModal
            payment={activePayment}
            merchantName={overview?.merchantName || 'AceIt.AI'}
            onClose={() => setActivePayment(null)}
            onSubmitted={handleUtrSubmitted}
        />
    </section>;
};

export default HomePremium;
