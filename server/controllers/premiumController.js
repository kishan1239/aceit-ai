import mongoose from 'mongoose';
import User from '../models/User.js';
import Resume from '../models/Resume.js';
import PremiumPayment from '../models/PremiumPayment.js';
import { FREE_AI_ALLOWANCE } from '../utils/aiCredits.js';
import { geminiMode, providerAvailability } from '../utils/aiResumeAnalysis.js';
import { getDefaultPlan, getPremiumPlanById, getPremiumPlans } from '../config/premiumPlans.js';

const getMerchantUpiId = () => {
    const value = process.env.MERCHANT_UPI_ID?.trim() || '';
    if (!value || value.toLowerCase().startsWith('your_')) return '';
    return value;
};

const getMerchantName = () => process.env.MERCHANT_NAME?.trim() || 'AceIt.AI';

const upiConfigured = () => Boolean(getMerchantUpiId() && getMerchantUpiId().includes('@'));

const hasAnyAiProvider = () => {
    const providers = providerAvailability();
    return Boolean(providers.groq || providers.gemini);
};

const buildOrderRef = (paymentId) => `ACE${paymentId.toString().slice(-6).toUpperCase()}`;

const buildUpiUri = ({ upiId, merchantName, amountPaise, orderRef, planName }) => {
    const amountRupees = (amountPaise / 100).toFixed(2);
    const params = new URLSearchParams({
        pa: upiId,
        pn: merchantName,
        am: amountRupees,
        cu: 'INR',
        tn: `AceItAI ${planName} ${orderRef}`.slice(0, 50),
    });
    // UPI apps (GPay/PhonePe/Paytm) expect %20 rather than + for spaces.
    return `upi://pay?${params.toString().replace(/\+/g, '%20')}`;
};

const ALLOWED_STATUS_FILTERS = ['pending_payment', 'pending_verification', 'paid', 'rejected', 'cancelled'];
const UTR_REGEX = /^[A-Z0-9]{10,22}$/;

const resolveSelectedPlan = (rawPlanId) => {
    if (!rawPlanId) return getDefaultPlan();
    return getPremiumPlanById(rawPlanId);
};

export const getPublicPremiumPlan = (req, res) => res.json({
    success: true,
    data: {
        plan: getDefaultPlan(),
        plans: getPremiumPlans(),
        upiConfigured: upiConfigured(),
        paymentMode: upiConfigured() ? 'upi_qr' : 'none',
    },
});

export const getPremiumOverview = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('freeAiUsed premiumCredits');
        if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
        const [groq, gemini, recent] = await Promise.all([
            Resume.countDocuments({ user: user._id, $or: [
                { aiProvider: { $in: ['groq', 'both'] } }, { aiProvider: { $exists: false } },
            ] }),
            Resume.countDocuments({ user: user._id, aiProvider: { $in: ['gemini', 'both'] } }),
            Resume.find({ user: user._id }).select('resumeName aiProvider created_at').sort({ created_at: -1 }).limit(10),
        ]);
        return res.json({
            success: true,
            data: {
                freeRemaining: Math.max(0, FREE_AI_ALLOWANCE - (user.freeAiUsed || 0)),
                premiumCredits: user.premiumCredits || 0,
                providers: providerAvailability(),
                providerModes: { gemini: geminiMode() },
                upiConfigured: upiConfigured(),
                paymentConfigured: upiConfigured(),
                paymentMode: upiConfigured() ? 'upi_qr' : 'none',
                merchantUpiId: upiConfigured() ? getMerchantUpiId() : '',
                merchantName: getMerchantName(),
                plan: getDefaultPlan(),
                plans: getPremiumPlans(),
                usage: { groq, gemini },
                recent,
            },
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load premium details.' });
    }
};

/**
 * Create a direct UPI QR payment order with server-authoritative price & credits.
 */
export const createPremiumOrder = async (req, res) => {
    if (!upiConfigured()) {
        return res.status(503).json({
            success: false,
            message: 'Merchant UPI ID is not configured yet. Add MERCHANT_UPI_ID in server/.env.',
        });
    }
    if (!hasAnyAiProvider()) {
        return res.status(503).json({ success: false, message: 'No AI provider is configured yet.' });
    }
    const selected = resolveSelectedPlan(req.body?.planId);
    if (!selected) {
        return res.status(400).json({ success: false, message: 'Selected plan is invalid.' });
    }

    try {
        const merchantUpiId = getMerchantUpiId();
        const merchantName = getMerchantName();
        const payment = new PremiumPayment({
            user: req.user._id,
            planId: selected.id,
            planName: selected.name,
            amount: selected.amount,
            currency: selected.currency,
            credits: selected.credits,
            status: 'pending_payment',
            paymentMethod: 'upi_qr',
            merchantUpiId,
        });
        payment.orderRef = buildOrderRef(payment._id);
        payment.upiUri = buildUpiUri({
            upiId: merchantUpiId,
            merchantName,
            amountPaise: payment.amount,
            orderRef: payment.orderRef,
            planName: selected.name,
        });
        await payment.save();

        return res.status(201).json({
            success: true,
            data: {
                payment,
                merchantName,
            },
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not create UPI payment order. Please try again.' });
    }
};

/**
 * Student submits their 12-digit UPI UTR / Reference Number after paying.
 */
export const submitUtrReference = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Payment order not found.' });
    }
    const rawUtr = typeof req.body?.utrNumber === 'string' ? req.body.utrNumber : '';
    const utrNumber = rawUtr.trim().toUpperCase().replace(/\s+/g, '');

    if (!UTR_REGEX.test(utrNumber)) {
        return res.status(422).json({
            success: false,
            message: 'Enter a valid UPI UTR / Reference Number (10–22 letters or digits, usually 12 digits).',
        });
    }

    try {
        const payment = await PremiumPayment.findOne({ _id: req.params.id, user: req.user._id });
        if (!payment) {
            return res.status(404).json({ success: false, message: 'Payment order not found.' });
        }
        if (payment.status === 'paid') {
            return res.status(409).json({ success: false, message: 'This payment is already confirmed.' });
        }
        if (payment.status === 'cancelled') {
            return res.status(409).json({ success: false, message: 'This order was cancelled. Create a new order to pay.' });
        }

        const duplicate = await PremiumPayment.findOne({
            utrNumber,
            _id: { $ne: payment._id },
            status: { $in: ['pending_verification', 'paid'] },
        }).select('_id');

        if (duplicate) {
            return res.status(409).json({
                success: false,
                message: 'This UTR / Reference Number has already been submitted for another order.',
            });
        }

        payment.utrNumber = utrNumber;
        payment.status = 'pending_verification';
        payment.submittedAt = new Date();
        payment.reviewedNote = '';
        await payment.save();

        return res.json({
            success: true,
            message: 'UTR submitted! Credits will be added once the admin verifies your payment.',
            data: { payment },
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not submit UTR right now. Please try again.' });
    }
};

/**
 * Lets a student cancel an unpaid pending_payment order.
 */
export const cancelPremiumOrder = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Payment order not found.' });
    }
    try {
        const payment = await PremiumPayment.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id, status: 'pending_payment' },
            { $set: { status: 'cancelled' } },
            { new: true }
        );
        if (!payment) {
            return res.status(404).json({ success: false, message: 'Only unpaid pending orders can be cancelled.' });
        }
        return res.json({ success: true, data: { payment } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not cancel the order.' });
    }
};

export const getPremiumPayments = async (req, res) => {
    try {
        const payments = await PremiumPayment.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .limit(50);
        return res.json({ success: true, data: { payments } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load payment history.' });
    }
};

export const getAdminPremiumPayments = async (req, res) => {
    try {
        const page = Math.max(1, Math.min(100000, Number.parseInt(req.query.page, 10) || 1));
        const statusFilter = typeof req.query.status === 'string' && ALLOWED_STATUS_FILTERS.includes(req.query.status)
            ? { status: req.query.status }
            : {};

        const [payments, total, summary] = await Promise.all([
            PremiumPayment.find(statusFilter)
                .populate('user', 'name email')
                .sort({ createdAt: -1 })
                .skip((page - 1) * 50)
                .limit(50),
            PremiumPayment.countDocuments(statusFilter),
            PremiumPayment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' } } }]),
        ]);
        return res.json({ success: true, data: { payments, total, page, summary } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load payment reports.' });
    }
};

/**
 * Admin approves a UPI payment after verifying UTR in their bank/UPI app.
 * Atomically credits the user once (idempotent against repeated clicks).
 */
export const approveAdminPayment = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Payment not found.' });
    }
    try {
        const payment = await PremiumPayment.findById(req.params.id);
        if (!payment) {
            return res.status(404).json({ success: false, message: 'Payment not found.' });
        }
        if (payment.status === 'paid') {
            return res.json({ success: true, data: { payment } });
        }
        if (!payment.utrNumber) {
            return res.status(400).json({ success: false, message: 'Cannot approve an order without a submitted UTR number.' });
        }
        if (payment.status !== 'pending_verification') {
            return res.status(409).json({ success: false, message: `Order in status "${payment.status}" cannot be approved.` });
        }

        const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 240) : '';
        const paymentIdStr = payment._id.toString();

        await User.updateOne(
            { _id: payment.user, creditedPaymentIds: { $ne: paymentIdStr } },
            {
                $inc: { premiumCredits: payment.credits },
                $addToSet: { creditedPaymentIds: paymentIdStr },
            }
        );

        payment.status = 'paid';
        payment.paidAt = payment.paidAt || new Date();
        payment.reviewedAt = new Date();
        if (note) payment.reviewedNote = note;
        await payment.save();
        await payment.populate('user', 'name email');

        return res.json({
            success: true,
            message: `Approved! ${payment.credits} credits added to the user.`,
            data: { payment },
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not approve the payment.' });
    }
};

/**
 * Admin rejects a submitted UPI payment (e.g. invalid/unreceived UTR).
 */
export const rejectAdminPayment = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Payment not found.' });
    }
    try {
        const note = typeof req.body?.note === 'string' && req.body.note.trim()
            ? req.body.note.trim().slice(0, 240)
            : 'UTR could not be matched with received UPI payments. Please double-check and resubmit.';

        const payment = await PremiumPayment.findOneAndUpdate(
            { _id: req.params.id, status: 'pending_verification' },
            { $set: { status: 'rejected', reviewedAt: new Date(), reviewedNote: note } },
            { new: true }
        ).populate('user', 'name email');

        if (!payment) {
            return res.status(404).json({ success: false, message: 'Only pending verification payments can be rejected.' });
        }

        return res.json({
            success: true,
            message: 'Payment rejected.',
            data: { payment },
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not reject the payment.' });
    }
};
