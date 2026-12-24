import AdminLayout from '../components/AdminLayout.jsx';
import { useEffect, useState } from 'react';
import {
    getAdminPremiumPayments,
    approveAdminPayment,
    rejectAdminPayment,
} from '../api/premiumApi.js';
import { formatDate } from '../utils/formatDate.js';

const currency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount / 100);

const STATUS_META = {
    pending_payment: { label: 'Awaiting Payment', cls: 'bg-warning-subtle text-warning-emphasis' },
    pending_verification: { label: 'Pending Approval', cls: 'bg-info-subtle text-info-emphasis' },
    paid: { label: 'Approved & Paid', cls: 'bg-success-subtle text-success-emphasis' },
    rejected: { label: 'Rejected', cls: 'bg-danger-subtle text-danger-emphasis' },
    cancelled: { label: 'Cancelled', cls: 'bg-secondary-subtle text-secondary-emphasis' },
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
            <h2 className="mb-1">Premium Payments (UPI)</h2>
            <p className="text-muted mb-4">Verify incoming UPI UTR numbers in your bank/UPI app and approve or reject credit orders.</p>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {notice && <div className="alert alert-success" role="status">{notice}</div>}
            {!data && !error && <p>Loading payments…</p>}
            {data && <>
                <div className="row g-3 mb-4">
                    <div className="col-md-4">
                        <div className="dashboard-panel h-100">
                            <span className="text-muted small d-block">Approved revenue</span>
                            <strong className="fs-4">{currency(paid?.amount || 0)}</strong>
                            <div className="text-muted small">{paid?.count || 0} paid orders</div>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="dashboard-panel h-100">
                            <span className="text-muted small d-block">Pending approval</span>
                            <strong className="fs-4">{pendingApproval?.count || 0}</strong>
                            <div className="text-muted small">{currency(pendingApproval?.amount || 0)} awaiting review</div>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="dashboard-panel h-100">
                            <span className="text-muted small d-block">Rejected</span>
                            <strong className="fs-4">{rejected?.count || 0}</strong>
                            <div className="text-muted small">{currency(rejected?.amount || 0)}</div>
                        </div>
                    </div>
                </div>

                <div className="dashboard-panel">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <h5 className="panel-title mb-0">Payment records</h5>
                        <div className="d-flex flex-wrap gap-2">
                            {FILTERS.map(([value, label]) => (
                                <button
                                    key={value || 'all'}
                                    type="button"
                                    className={`btn btn-sm ${statusFilter === value ? 'btn-primary' : 'btn-outline-secondary'}`}
                                    onClick={() => { setStatusFilter(value); setPage(1); }}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {!data.payments.length && <p className="text-muted mb-0">No payment records found.</p>}
                    {data.payments.map((payment) => {
                        const meta = STATUS_META[payment.status] || { label: payment.status, cls: 'bg-secondary-subtle text-secondary-emphasis' };
                        const isBusy = busyId === payment._id;
                        return (
                            <div key={payment._id} className="border-top py-3">
                                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                                    <div>
                                        <div className="d-flex align-items-center gap-2 flex-wrap">
                                            <strong>{payment.user?.name || 'Former student'}</strong>
                                            <span className="text-muted small">({payment.user?.email || 'deleted'})</span>
                                            <span className={`badge rounded-pill ${meta.cls}`}>{meta.label}</span>
                                        </div>
                                        <div className="text-muted small mt-1">
                                            {payment.planName || 'Premium Credits'} · {payment.credits} credits · {formatDate(payment.createdAt)}
                                            {payment.orderRef && ` · Ref: ${payment.orderRef}`}
                                        </div>
                                        {payment.utrNumber && (
                                            <div className="d-flex align-items-center gap-2 mt-2">
                                                <span className="small fw-semibold">UTR:</span>
                                                <code className="px-2 py-1 bg-light border rounded text-dark">{payment.utrNumber}</code>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-link p-0 text-decoration-none"
                                                    onClick={() => copyUtr(payment._id, payment.utrNumber)}
                                                >
                                                    {copiedId === payment._id ? 'Copied!' : 'Copy'}
                                                </button>
                                            </div>
                                        )}
                                        {payment.reviewedNote && (
                                            <div className="text-muted small mt-1">Note: {payment.reviewedNote}</div>
                                        )}
                                    </div>
                                    <strong className="fs-5">{currency(payment.amount)}</strong>
                                </div>

                                {payment.status === 'pending_verification' && (
                                    <div className="d-flex align-items-center flex-wrap gap-2 mt-3">
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            style={{ maxWidth: '280px' }}
                                            placeholder="Optional note (e.g. Verified in GPay)"
                                            value={notes[payment._id] || ''}
                                            onChange={(event) => setNotes((prev) => ({ ...prev, [payment._id]: event.target.value }))}
                                            maxLength={240}
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-success"
                                            disabled={isBusy}
                                            onClick={() => handleApprove(payment)}
                                        >
                                            {isBusy ? 'Processing…' : `Approve & Add ${payment.credits} Credits`}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-danger"
                                            disabled={isBusy}
                                            onClick={() => handleReject(payment)}
                                        >
                                            Reject
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    <div className="d-flex gap-2 mt-3">
                        <button className="btn btn-outline-primary btn-sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
                        <span className="align-self-center small">Page {page}</span>
                        <button className="btn btn-outline-primary btn-sm" disabled={page * 50 >= data.total} onClick={() => setPage((value) => value + 1)}>Next</button>
                    </div>
                </div>
            </>}
        </AdminLayout>
    );
};

export default AdminPayments;
