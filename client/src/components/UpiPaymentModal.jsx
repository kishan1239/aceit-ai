import { useEffect, useState } from 'react';
import { submitUtrReference } from '../api/premiumApi.js';

const currency = (amount) => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
}).format(amount / 100);

const UpiPaymentModal = ({ payment, merchantName = 'AceIt.AI', onClose, onSubmitted }) => {
    const [utr, setUtr] = useState(payment?.utrNumber || '');
    const [copied, setCopied] = useState(false);
    const [qrFailed, setQrFailed] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        setUtr(payment?.utrNumber || '');
        setQrFailed(false);
        setError('');
        setCopied(false);
    }, [payment?._id]);

    useEffect(() => {
        if (!payment) return undefined;
        const onKey = (event) => {
            if (event.key === 'Escape' && !busy) onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [payment, busy, onClose]);

    if (!payment) return null;

    const qrUrl = payment.upiUri
        ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(payment.upiUri)}`
        : '';

    const copyUpi = async () => {
        try {
            await navigator.clipboard.writeText(payment.merchantUpiId);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const cleaned = utr.trim().toUpperCase().replace(/\s+/g, '');
        if (!/^[A-Z0-9]{10,22}$/.test(cleaned)) {
            setError('Enter a valid UPI UTR / Reference Number (10–22 letters or digits, usually 12 digits).');
            return;
        }
        setBusy(true);
        setError('');
        try {
            const res = await submitUtrReference(payment._id, cleaned);
            onSubmitted(res.data.payment, res.message);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not submit UTR. Please try again.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <div className="modal-backdrop fade show" onClick={() => !busy && onClose()}></div>
            <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby="upiModalTitle">
                <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                    <div className="modal-content lr-upi-modal-content border-0 shadow-lg">
                        <div className="modal-header border-bottom">
                            <div>
                                <h5 className="modal-title fw-bold mb-0" id="upiModalTitle">
                                    Pay via UPI · {currency(payment.amount)}
                                </h5>
                                <small className="text-muted">
                                    {payment.planName} · {payment.credits} AI credits · Ref: {payment.orderRef}
                                </small>
                            </div>
                            <button type="button" className="btn-close" aria-label="Close" disabled={busy} onClick={onClose}></button>
                        </div>

                        <div className="modal-body text-center">
                            {payment.status === 'rejected' && payment.reviewedNote && (
                                <div className="alert alert-danger text-start small py-2 mb-3">
                                    <strong>Previous UTR rejected:</strong> {payment.reviewedNote}
                                </div>
                            )}

                            <p className="small text-muted mb-3">
                                Scan with <strong>GPay, PhonePe, Paytm, BHIM</strong>, or any UPI app and pay the exact amount to <strong>{merchantName}</strong>.
                            </p>

                            <div className="d-inline-flex flex-column align-items-center p-3 bg-white border rounded-4 mb-3">
                                {!qrFailed && qrUrl ? (
                                    <img
                                        src={qrUrl}
                                        alt={`UPI QR code to pay ${currency(payment.amount)}`}
                                        width="220"
                                        height="220"
                                        className="rounded-2"
                                        onError={() => setQrFailed(true)}
                                    />
                                ) : (
                                    <div className="p-4 text-muted small" style={{ width: '220px' }}>
                                        <i className="fa-solid fa-qrcode fs-1 d-block mb-2 opacity-50"></i>
                                        QR image could not load. Copy the UPI ID below or tap Open UPI App.
                                    </div>
                                )}
                                <strong className="mt-2 fs-5 text-dark">{currency(payment.amount)}</strong>
                            </div>

                            <div className="d-flex align-items-center justify-content-center gap-2 flex-wrap mb-3">
                                <code className="px-3 py-2 bg-light border rounded-3 text-dark fw-semibold">
                                    {payment.merchantUpiId}
                                </code>
                                <button type="button" className="btn btn-sm btn-outline-primary rounded-pill" onClick={copyUpi}>
                                    <i className={`fa-solid ${copied ? 'fa-check' : 'fa-copy'} me-1`}></i>
                                    {copied ? 'Copied!' : 'Copy UPI ID'}
                                </button>
                            </div>

                            {payment.upiUri && (
                                <div className="mb-4">
                                    <a href={payment.upiUri} className="btn btn-outline-primary-soft btn-sm px-4">
                                        <i className="fa-solid fa-mobile-screen-button me-2"></i>
                                        Open UPI App (Mobile)
                                    </a>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="text-start border-top pt-3">
                                <label htmlFor="upiUtrInput" className="form-label fw-semibold mb-1">
                                    Step 2: Enter 12-digit UTR / Reference Number
                                </label>
                                <p className="text-muted small mb-2">
                                    After paying, find the <strong>UTR / UPI Ref No.</strong> in your payment receipt and enter it below.
                                </p>
                                {error && <div className="alert alert-danger py-2 small" role="alert">{error}</div>}
                                <input
                                    id="upiUtrInput"
                                    type="text"
                                    className="form-control mb-3"
                                    placeholder="e.g. 412345678901"
                                    value={utr}
                                    onChange={(event) => setUtr(event.target.value)}
                                    maxLength={22}
                                    autoComplete="off"
                                    required
                                />
                                <button type="submit" className="btn btn-gradient-primary w-100" disabled={busy}>
                                    {busy ? 'Submitting UTR…' : 'Submit UTR for Verification'}
                                </button>
                                <p className="text-muted small text-center mt-2 mb-0">
                                    0% gateway fee · Credits are added once the admin verifies your payment.
                                </p>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default UpiPaymentModal;
