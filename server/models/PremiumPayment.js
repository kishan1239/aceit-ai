import mongoose from 'mongoose';

const premiumPaymentSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    planId: { type: String, default: 'pro' },
    planName: { type: String, default: 'Pro Pack' },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    credits: { type: Number, required: true },
    status: {
        type: String,
        enum: ['pending_payment', 'pending_verification', 'paid', 'rejected', 'cancelled'],
        default: 'pending_payment',
        index: true,
    },
    paymentMethod: {
        type: String,
        enum: ['upi_qr'],
        default: 'upi_qr',
    },
    orderRef: { type: String, default: '', index: true },
    merchantUpiId: { type: String, default: '' },
    upiUri: { type: String, default: '' },
    utrNumber: { type: String, default: '', index: true },
    submittedAt: { type: Date },
    reviewedAt: { type: Date },
    reviewedNote: { type: String, default: '' },
    paidAt: { type: Date },
}, { timestamps: true });

export default mongoose.model('PremiumPayment', premiumPaymentSchema);
