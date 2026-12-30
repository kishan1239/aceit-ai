import { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout.jsx';
import { LoadingSheet } from '../components/ui/index.js';
import { AdminSummaryStrip, AdminRecordCard } from '../components/admin/AdminListKit.jsx';
import { getAdminFeedback, updateFeedbackStatus } from '../api/feedbackApi.js';
import { formatDate } from '../utils/formatDate.js';

const statuses = ['New', 'In Review', 'Resolved'];

const AdminFeedback = () => {
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState('');
    const [revision, setRevision] = useState(0);
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [updating, setUpdating] = useState('');

    useEffect(() => {
        let active = true;
        getAdminFeedback(page, filter)
            .then((res) => { if (active) setData(res.data); })
            .catch(() => { if (active) setError('Could not load student feedback.'); });
        return () => { active = false; };
    }, [page, filter, revision]);

    const changeStatus = async (id, status) => {
        setUpdating(id);
        setError('');
        try {
            await updateFeedbackStatus(id, status);
            setRevision((value) => value + 1);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not update feedback status.');
        } finally {
            setUpdating('');
        }
    };

    const count = data?.summary.reduce((sum, row) => sum + row.count, 0) || 0;
    const average = count ? data.summary.reduce((sum, row) => sum + row.average * row.count, 0) / count : 0;
    const newCount = data?.feedback.filter((item) => item.status === 'New').length || 0;

    return (
        <AdminLayout>
            <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
                <div>
                    <h2 className="mb-1">Student Feedback</h2>
                    <p className="text-muted mb-0">Review suggestions, ratings, and update their status.</p>
                </div>
                <select
                    className="form-select w-auto"
                    value={filter}
                    aria-label="Filter by status"
                    onChange={(event) => { setFilter(event.target.value); setPage(1); setError(''); }}
                >
                    <option value="">All statuses</option>
                    {statuses.map((status) => <option key={status}>{status}</option>)}
                </select>
            </div>

            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {!data && !error && <div className="py-3"><LoadingSheet label="Loading student feedback…" /></div>}

            {data && (
                <>
                    <AdminSummaryStrip
                        items={[
                            { label: 'Submissions', value: count, icon: 'fa-comments' },
                            { label: 'Average Rating', value: `${average.toFixed(1)}/5`, icon: 'fa-star' },
                            { label: 'New on Page', value: newCount, icon: 'fa-envelope-open-text' },
                        ]}
                    />

                    {!data.feedback.length ? (
                        <div className="lr-adm-backdrop-note">No feedback found.</div>
                    ) : (
                        <div className="lr-rec-list">
                            {data.feedback.map((item, index) => (
                                <AdminRecordCard
                                    key={item._id}
                                    name={item.user?.name || 'Former student'}
                                    subtitle={`${item.feature} · ${item.type}`}
                                    avatarTone={index % 2 === 0 ? 'navy' : 'coral'}
                                    metrics={[
                                        { label: 'Rating', value: `${item.rating}/5`, tone: item.rating >= 4 ? 'ok' : '' },
                                        { label: 'Date', value: formatDate(item.createdAt, false) },
                                    ]}
                                    actions={
                                        <select
                                            className="form-select form-select-sm w-auto"
                                            style={{ minHeight: '36px' }}
                                            aria-label="Feedback status"
                                            value={item.status}
                                            disabled={Boolean(updating)}
                                            onChange={(event) => changeStatus(item._id, event.target.value)}
                                        >
                                            {statuses.map((status) => <option key={status}>{status}</option>)}
                                        </select>
                                    }
                                    extra={
                                        <p className="mb-0 text-break" style={{ fontSize: '0.96rem', color: 'var(--lr-ink-body)' }}>
                                            {item.message}
                                        </p>
                                    }
                                />
                            ))}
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

export default AdminFeedback;
