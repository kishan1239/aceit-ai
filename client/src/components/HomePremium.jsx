import { useEffect, useState } from 'react';
import {
    getPublicPremiumPlan,
    getPremiumOverview,
    createPremiumOrder,
} from '../api/premiumApi.js';
import UpiPaymentModal from './UpiPaymentModal.jsx';
import TearOffTicket from './ui/TearOffTicket.jsx';
import PaperButton from './ui/PaperButton.jsx';

const formatPrice = (amount, currency = 'INR') => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
}).format(amount / 100);

/**
 * Section 5 — Real ₹49, ₹99, and ₹199 packs styled as perforated tear-off tickets
 * with holographic foil seals. Keeps 100% of existing UPI QR & order logic.
 */
const HomePremium = ({ isLoggedIn }) => {
    const [plans, setPlans] = useState([]);
    const [selectedPlanId, setSelectedPlanId] = useState('pro');
    const [loading, setLoading] = useState(true);
    const [overview, setOverview] = useState(null);
    const [activePayment, setActivePayment] = useState(null);
    const [busyPlanId, setBusyPlanId] = useState('');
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
                .catch(() => {
                    if (active) setError('Could not load your premium details. Open Plans to try again.');
                });
        }
        return () => { active = false; };
    }, [isLoggedIn]);

    const hasAiProvider = Boolean(overview?.providers?.groq || overview?.providers?.gemini);
    const canPay = Boolean(overview?.upiConfigured && hasAiProvider);

    const startCheckout = async (plan) => {
        setSelectedPlanId(plan.id);
        setBusyPlanId(plan.id);
        setError('');
        setNotice('');
        try {
            const res = await createPremiumOrder(plan.id);
            setActivePayment(res.data.payment);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not create UPI payment order.');
        } finally {
            setBusyPlanId('');
        }
    };

    const handleUtrSubmitted = (_updated, message) => {
        setActivePayment(null);
        setNotice(message || 'UTR submitted! Credits will be added after admin verification.');
    };

    return (
        <section className="lr-section lr-premium-section" id="premium">
            <div className="lr-shell">
                <div className="lr-section-head">
                    <div className="lr-eyebrow">
                        <span className="lr-eyebrow-line" aria-hidden="true"></span>
                        <span>Section 05 · Direct UPI credit packs</span>
                    </div>
                    <h2 className="lr-section-title">
                        Tear off a <em>credit ticket.</em>
                    </h2>
                    <p className="lr-section-sub">
                        One-time student packs paid straight with GPay, PhonePe, Paytm, or BHIM. Zero gateway fee, simple UTR verification.
                    </p>
                </div>

                {loading ? (
                    <p className="lr-sample-note">Loading current credit tickets…</p>
                ) : plans.length === 0 ? (
                    <div className="lr-premium-note">
                        <span>Credit packs are temporarily unavailable. Sign in to check Plans.</span>
                        <PaperButton to="/premium" variant="paper" iconRight="fa-arrow-right">
                            Open Plans
                        </PaperButton>
                    </div>
                ) : (
                    <div className="lr-tickets-grid">
                        {plans.map((plan) => {
                            const selected = plan.id === selectedPlanId;
                            const isBusy = busyPlanId === plan.id;
                            const price = formatPrice(plan.amount, plan.currency);

                            return (
                                <TearOffTicket
                                    key={plan.id}
                                    selected={selected}
                                    className="lr-ticket-card"
                                    foilSeal={plan.badge || (plan.id === 'pro' ? 'Popular foil seal' : 'One-time pack')}
                                    onClick={() => setSelectedPlanId(plan.id)}
                                    top={
                                        <>
                                            <h3 className="lr-ticket-name">{plan.name}</h3>
                                            <div className="lr-ticket-price">{price}</div>
                                            <div className="lr-ticket-credits">{plan.credits} AI credits</div>
                                            <ul className="lr-ticket-list">
                                                <li><i className="fa-solid fa-check" aria-hidden="true"></i> Groq &amp; Google Gemini access</li>
                                                <li><i className="fa-solid fa-check" aria-hidden="true"></i> Direct UPI QR · 0% fee</li>
                                                <li><i className="fa-solid fa-check" aria-hidden="true"></i> One-time, no auto-renewal</li>
                                            </ul>
                                        </>
                                    }
                                    stub={
                                        <>
                                            <span className="lr-ticket-serial">
                                                Ticket · {plan.id.toUpperCase()} · {plan.credits} credits
                                            </span>
                                            {!isLoggedIn ? (
                                                <PaperButton
                                                    to="/login"
                                                    state={{ from: '/premium' }}
                                                    variant={selected ? 'coral' : 'ink'}
                                                    fullWidth
                                                    iconRight="fa-arrow-right"
                                                >
                                                    Sign in to claim {price}
                                                </PaperButton>
                                            ) : (
                                                <PaperButton
                                                    variant={selected ? 'coral' : 'ink'}
                                                    fullWidth
                                                    loading={isBusy}
                                                    disabled={Boolean(busyPlanId) || !canPay}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        startCheckout(plan);
                                                    }}
                                                    icon="fa-qrcode"
                                                >
                                                    {isBusy ? 'Preparing QR…' : `Pay ${price} via UPI`}
                                                </PaperButton>
                                            )}
                                        </>
                                    }
                                />
                            );
                        })}
                    </div>
                )}

                {error && <div className="lr-premium-alert is-err" role="alert">{error}</div>}
                {notice && <div className="lr-premium-alert" role="status">{notice}</div>}

                <div className="lr-premium-note">
                    <span>
                        {isLoggedIn && overview && !canPay
                            ? 'UPI ID or AI provider is not configured on the server yet.'
                            : 'Credits are added once your UPI UTR reference is verified by admin.'}
                    </span>
                    <PaperButton to={isLoggedIn ? '/premium' : '/register'} variant="ghost-dark" size="sm" iconRight="fa-arrow-right">
                        {isLoggedIn ? 'View payment history' : 'Create free account first'}
                    </PaperButton>
                </div>
            </div>

            <UpiPaymentModal
                payment={activePayment}
                merchantName={overview?.merchantName || 'AceIt.AI'}
                onClose={() => setActivePayment(null)}
                onSubmitted={handleUtrSubmitted}
            />
        </section>
    );
};

export default HomePremium;
