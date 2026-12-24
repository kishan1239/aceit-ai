import AdminLayout from '../components/AdminLayout.jsx';
import { useEffect, useState } from 'react';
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
        getAdminFeedback(page, filter).then((res) => { if (active) setData(res.data); })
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

    return <AdminLayout>
                <h2 className="mb-1">Student Feedback</h2>
                <p className="text-muted mb-4">Review suggestions and track their status.</p>
                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {!data && !error && <p>Loading feedback…</p>}
                {data && <>
                    <div className="dashboard-panel mb-4">
                        <h5 className="panel-title">Ratings overview</h5>
                        <p>{count} submissions · Average {average.toFixed(1)}/5</p>
                        {data.summary.map((row) => <span className="badge text-bg-light border me-2 mb-2" key={row._id}>{row._id} {row.average.toFixed(1)}/5 ({row.count})</span>)}
                    </div>
                    <div className="dashboard-panel">
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
                            <h5 className="panel-title mb-0">Submissions</h5>
                            <select className="form-select w-auto" value={filter} aria-label="Filter by status" onChange={(event) => { setFilter(event.target.value); setPage(1); setError(''); }}>
                                <option value="">All statuses</option>
                                {statuses.map((status) => <option key={status}>{status}</option>)}
                            </select>
                        </div>
                        {!data.feedback.length && <p className="text-muted">No feedback found.</p>}
                        {data.feedback.map((item) => <div key={item._id} className="border-top py-3">
                            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                                <div><strong>{item.feature} · {item.rating}/5</strong>
                                    <div className="text-muted small">{item.user?.name || 'Former student'} · {item.type} · {formatDate(item.createdAt)}</div>
                                </div>
                                <select className="form-select form-select-sm w-auto" aria-label="Feedback status" value={item.status}
                                    disabled={Boolean(updating)} onChange={(event) => changeStatus(item._id, event.target.value)}>
                                    {statuses.map((status) => <option key={status}>{status}</option>)}
                                </select>
                            </div>
                            <p className="mb-0 mt-2 text-break">{item.message}</p>
                        </div>)}
                        <div className="d-flex gap-2 mt-3">
                            <button className="btn btn-outline-primary btn-sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
                            <span className="align-self-center small">Page {page}</span>
                            <button className="btn btn-outline-primary btn-sm" disabled={page * 50 >= data.total} onClick={() => setPage((value) => value + 1)}>Next</button>
                        </div>
                    </div>
                </>}
    </AdminLayout>;
};

export default AdminFeedback;
