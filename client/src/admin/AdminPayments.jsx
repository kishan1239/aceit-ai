import { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout.jsx';
import { LoadingSheet, StampBadge } from '../components/ui/index.js';
import { AdminSummaryStrip, AdminRecordCard } from '../components/admin/AdminListKit.jsx';
import {
    getAdminPremiumPayments,
    approveAdminPayment,
    rejectAdminPayment,
} from '../api/premiumApi.js';
import { formatDate } from '../utils/formatDate.js';

const currency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format((amount || 0) / 100);

const STATUS_META = {
    pending_payment: { label: 'Awaiting Payment', tone: 'warn' },
    pending_verification: { label: 'Pending Approval', tone: 'cobalt' },
    paid: { label: 'Approved & Paid', tone: 'ok' },
    rejected: { label: 'Rejected', tone: 'err' },
    cancelled: { label: 'Cancelled', tone: 'cobalt' },
};

const FILTERS = [
    ['', 'All'],
    ['pending_verification', 'Pending Approval'],
    ['paid', 'Approved'],
    ['rejected', 'Rejected'],
    ['pending_payment', 'Unpaid'],
];

const AdminPayments = () => {
    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState('');
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [notes, setNotes] = useState({});
    const [busyId, setBusyId] = useState('');
    const [copiedId, setCopiedId] = useState('');

    const loadPayments = (targetPage = page, targetStatus = statusFilter) => {
        getAdminPremiumPayments(targetPage, targetStatus)
            .then((res) => { setData(res.data); setError(''); })
            .catch(() => setError('Could not load payment reports.'));
    };

    useEffect(() => {
        let active = true;
        getAdminPremiumPayments(page, statusFilter)
            .then((res) => { if (active) { setData(res.data); setError(''); } })
            .catch(() => { if (active) setError('Could not load payment reports.'); });
        return () => { active = false; };
    }, [page, statusFilter]);

    const byStatus = (status) => data?.summary.find((row) => row._id === status);
    const paid = byStatus('paid');
    const pendingApproval = byStatus('pending_verification');
    const rejected = byStatus('rejected');

    const copyUtr = async (id, utr) => {
        try {
            await navigator.clipboard.writeText(utr);
            setCopiedId(id);
            setTimeout(() => setCopiedId(''), 1800);
        } catch {
            setCopiedId('');
        }
    };

    const handleApprove = async (payment) => {
        setBusyId(payment._id);
        setError('');
        setNotice('');
        try {
            const res = await approveAdminPayment(payment._id, notes[payment._id] || '');
            setNotice(res.message || 'Payment approved and credits added.');
            loadPayments();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not approve payment.');
        } finally {
            setBusyId('');
        }
    };

    const handleReject = async (payment) => {
        setBusyId(payment._id);
        setError('');
        setNotice('');
        try {
            const res = await rejectAdminPayment(payment._id, notes[payment._id] || '');
            setNotice(res.message || 'Payment rejected.');
            loadPayments();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not reject payment.');
        } finally {
            setBusyId('');
        }
    };

    return (
        <AdminLayout>
            <div className="mb-4">
                <h2 className="mb-1">Premium Payments (UPI)</h2>
                <p className="text-muted mb-0">Verify incoming UPI UTR numbers in your bank/UPI app and approve or reject credit orders.</p>
            </div>

            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {notice && <div className="alert alert-success" role="status">{notice}</div>}
            {!data && !error && <div className="py-3"><LoadingSheet label="Loading payment records…" /></div>}

            {data && (
                <>
                    <AdminSummaryStrip
                        items={[
                            { label: 'Approved Revenue', value: currency(paid?.amount || 0), sub: `${paid?.count || 0} paid orders`, icon: 'fa-indian-rupee-sign' },
                            { label: 'Pending Approval', value: pendingApproval?.count || 0, sub: `${currency(pendingApproval?.amount || 0)} awaiting review`, icon: 'fa-hourglass-half' },
                            { label: 'Rejected', value: rejected?.count || 0, sub: currency(rejected?.amount || 0), icon: 'fa-circle-xmark' },
                        ]}
                    />

                    <div className="lr-adm-backdrop-filters mb-3">
                        {FILTERS.map(([value, label]) => (
                            <button
                                key={value || 'all'}
                                type="button"
                                className={`lr-adm-pill ${statusFilter === value ? 'is-active' : ''}`}
                                onClick={() => { setStatusFilter(value); setPage(1); }}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    {!data.payments.length ? (
                        <div className="lr-adm-backdrop-note">No payment records found.</div>
                    ) : (
                        <div className="lr-rec-list">
                            {data.payments.map((payment, index) => {
                                const meta = STATUS_META[payment.status] || { label: payment.status, tone: 'cobalt' };
                                const isBusy = busyId === payment._id;

                                return (
                                    <AdminRecordCard
                                        key={payment._id}
                                        name={payment.user?.name || 'Former student'}
                                        subtitle={payment.user?.email || 'deleted'}
                                        avatarTone={index % 2 === 0 ? 'navy' : 'coral'}
                                        metrics={[
                                            { label: 'Pack', value: `${payment.credits} credits` },
                                            { label: 'Amount', value: currency(payment.amount), tone: 'accent' },
                                            { label: 'Date', value: formatDate(payment.createdAt, false) },
                                            {
                                                label: 'Status',
                                                node: <StampBadge tone={meta.tone} flat>{meta.label}</StampBadge>,
                                            },
                                        ]}
                                        extra={
                                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                                                <div className="d-flex align-items-center gap-2 flex-wrap small">
                                                    {payment.utrNumber ? (
                                                        <>
                                                            <span className="fw-semibold">UTR:</span>
                                                            <code className="px-2 py-1 border rounded">{payment.utrNumber}</code>
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-link p-0 text-decoration-none fw-semibold"
                                                                onClick={() => copyUtr(payment._id, payment.utrNumber)}
                                                            >
                                                                {copiedId === payment._id ? 'Copied!' : 'Copy'}
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <span className="text-muted">No UTR submitted yet.</span>
                                                    )}
                                                    {payment.orderRef && (
                                                        <span className="text-muted">· Ref: {payment.orderRef}</span>
                                                    )}
                                                    {payment.reviewedNote && (
                                                        <span className="text-muted">· Note: {payment.reviewedNote}</span>
                                                    )}
                                                </div>

                                                {payment.status === 'pending_verification' && (
                                                    <div className="d-flex align-items-center flex-wrap gap-2">
                                                        <input
                                                            type="text"
                                                            className="form-control form-control-sm"
                                                            style={{ maxWidth: '240px', minHeight: '36px' }}
                                                            placeholder="Optional note…"
                                                            value={notes[payment._id] || ''}
                                                            onChange={(event) => setNotes((prev) => ({ ...prev, [payment._id]: event.target.value }))}
                                                            maxLength={240}
                                                        />
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-success fw-semibold"
                                                            disabled={isBusy}
                                                            onClick={() => handleApprove(payment)}
                                                        >
                                                            {isBusy ? 'Processing…' : `Approve (+${payment.credits})`}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-danger fw-semibold"
                                                            disabled={isBusy}
                                                            onClick={() => handleReject(payment)}
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        }
                                    />
                                );
                            })}
                        </div>
                    )}

                    <div className="lr-adm-pager">
                        <button className="btn btn-outline-primary btn-sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
                        <span>Page {page}</span>
                        <button className="btn btn-outline-primary btn-sm" disabled={page * 50 >= data.total} onClick={() => setPage((value) => value + 1)}>Next</button>
                    </div>
                </>
            )}
        </AdminLayout>
    );
};

export default AdminPayments;
