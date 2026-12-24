import { useEffect, useState } from 'react';
import {
    listJobApplications,
    createJobApplication,
    updateJobApplication,
    deleteJobApplication,
} from '../api/jobTrackerApi.js';
import { formatDate } from '../utils/formatDate.js';

const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];
const STATUS_COLORS = {
    Saved: 'bg-secondary-subtle text-secondary-emphasis',
    Applied: 'bg-primary-subtle text-primary-emphasis',
    Interview: 'bg-warning-subtle text-warning-emphasis',
    Offer: 'bg-success-subtle text-success-emphasis',
    Rejected: 'bg-danger-subtle text-danger-emphasis',
};

const emptyForm = {
    company: '',
    role: '',
    location: '',
    salary: '',
    jobUrl: '',
    status: 'Applied',
    appliedDate: new Date().toISOString().slice(0, 10),
    interviewDate: '',
    notes: '',
};

const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

const JobTracker = () => {
    const [applications, setApplications] = useState([]);
    const [filter, setFilter] = useState('');
    const [search, setSearch] = useState('');
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState('');
    const [showForm, setShowForm] = useState(false);

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    useEffect(() => {
        listJobApplications()
            .then((res) => setApplications(res.data?.applications || []))
            .catch((err) => {
                if (err?.response?.status === 404) {
                    setError('Job Tracker backend route not found. Restart the backend server (cd server → npm run dev) and refresh.');
                } else {
                    setError(err.response?.data?.message || 'Could not load job applications.');
                }
            })
            .finally(() => setLoading(false));
    }, []);

    const counts = STATUSES.reduce((acc, s) => {
        acc[s] = applications.filter((a) => a.status === s).length;
        return acc;
    }, {});

    const filtered = applications.filter((app) => {
        if (filter && app.status !== filter) return false;
        if (!search.trim()) return true;
        const term = search.trim().toLowerCase();
        return (
            app.company.toLowerCase().includes(term) ||
            app.role.toLowerCase().includes(term) ||
            (app.location || '').toLowerCase().includes(term)
        );
    });

    const openAdd = () => {
        setEditingId('');
        setForm(emptyForm);
        setShowForm(true);
        setError('');
        setNotice('');
    };

    const openEdit = (app) => {
        setEditingId(app._id);
        setForm({
            company: app.company || '',
            role: app.role || '',
            location: app.location || '',
            salary: app.salary || '',
            jobUrl: app.jobUrl || '',
            status: app.status || 'Applied',
            appliedDate: toDateInput(app.appliedDate),
            interviewDate: toDateInput(app.interviewDate),
            notes: app.notes || '',
        });
        setShowForm(true);
        setError('');
        setNotice('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');
        setNotice('');
        try {
            if (editingId) {
                const res = await updateJobApplication(editingId, form);
                setApplications((prev) => prev.map((a) => (a._id === editingId ? res.data.application : a)));
                setNotice('Application updated!');
            } else {
                const res = await createJobApplication(form);
                setApplications((prev) => [res.data.application, ...prev]);
                setNotice('Application added to your tracker!');
            }
            setShowForm(false);
            setEditingId('');
            setForm(emptyForm);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not save application.');
        } finally {
            setBusy(false);
        }
    };

    const handleQuickStatus = async (id, status) => {
        try {
            const res = await updateJobApplication(id, { status });
            setApplications((prev) => prev.map((a) => (a._id === id ? res.data.application : a)));
        } catch {
            setError('Could not update status.');
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteJobApplication(id);
            setApplications((prev) => prev.filter((a) => a._id !== id));
        } catch {
            setError('Could not delete application.');
        }
    };

    if (loading) {
        return (
            <div className="dashboard-wrapper">
                <div className="container text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-wrapper">
            <div className="container">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="mb-1">
                            <i className="fa-solid fa-briefcase me-2" style={{ color: 'var(--primary)' }}></i>
                            Job Application Tracker
                        </h2>
                        <p className="text-muted mb-0">Keep all your applications, interview dates, links, and notes organized in one place.</p>
                    </div>
                    <button type="button" className="btn btn-gradient-primary" onClick={() => (showForm ? setShowForm(false) : openAdd())}>
                        <i className={`fa-solid ${showForm ? 'fa-xmark' : 'fa-plus'} me-2`}></i>
                        {showForm ? 'Close Form' : 'Add Application'}
                    </button>
                </div>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {notice && <div className="alert alert-success" role="status">{notice}</div>}

                {/* Stat Cards */}
                <div className="row g-3 mb-4">
                    <div className="col-lg-3 col-6">
                        <div className="stat-card">
                            <div className="stat-icon bg-blue"><i className="fa-solid fa-paper-plane"></i></div>
                            <div>
                                <p className="stat-label mb-0">Total Tracked</p>
                                <h4 className="stat-value">{applications.length}</h4>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-3 col-6">
                        <div className="stat-card">
                            <div className="stat-icon bg-orange"><i className="fa-solid fa-calendar-check"></i></div>
                            <div>
                                <p className="stat-label mb-0">Interviews</p>
                                <h4 className="stat-value">{counts.Interview || 0}</h4>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-3 col-6">
                        <div className="stat-card">
                            <div className="stat-icon bg-green"><i className="fa-solid fa-trophy"></i></div>
                            <div>
                                <p className="stat-label mb-0">Offers</p>
                                <h4 className="stat-value">{counts.Offer || 0}</h4>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-3 col-6">
                        <div className="stat-card">
                            <div className="stat-icon bg-purple"><i className="fa-solid fa-bookmark"></i></div>
                            <div>
                                <p className="stat-label mb-0">Saved / Applied</p>
                                <h4 className="stat-value">{(counts.Saved || 0) + (counts.Applied || 0)}</h4>
                            </div>
                        </div>
                    </div>
                </div>

                {showForm && (
                    <div className="dashboard-panel mb-4">
                        <h5 className="panel-title">{editingId ? 'Edit Application' : 'Add New Application'}</h5>
                        <form onSubmit={handleSubmit}>
                            <div className="row g-3 mb-3">
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold small">Company *</label>
                                    <input className="form-control" required maxLength={120} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="e.g. Infosys" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold small">Role *</label>
                                    <input className="form-control" required maxLength={120} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="e.g. Software Developer" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold small">Status</label>
                                    <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold small">Location</label>
                                    <input className="form-control" maxLength={100} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Ahmedabad / Remote" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold small">Package / Salary</label>
                                    <input className="form-control" maxLength={80} value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} placeholder="e.g. 6 LPA" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold small">Job Link (https://...)</label>
                                    <input className="form-control" type="url" maxLength={400} value={form.jobUrl} onChange={(e) => setForm({ ...form, jobUrl: e.target.value })} placeholder="https://..." />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold small">Applied Date</label>
                                    <input className="form-control" type="date" value={form.appliedDate} onChange={(e) => setForm({ ...form, appliedDate: e.target.value })} />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold small">Interview Date</label>
                                    <input className="form-control" type="date" value={form.interviewDate} onChange={(e) => setForm({ ...form, interviewDate: e.target.value })} />
                                </div>
                                <div className="col-md-12">
                                    <label className="form-label fw-semibold small">Notes</label>
                                    <textarea className="form-control" rows={2} maxLength={1500} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="HR contact, round details, prep notes..." />
                                </div>
                            </div>
                            <div className="d-flex gap-2">
                                <button type="submit" className="btn btn-gradient-primary" disabled={busy}>
                                    {busy ? 'Saving…' : editingId ? 'Update Application' : 'Save Application'}
                                </button>
                                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="dashboard-panel">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
                        <div className="d-flex flex-wrap gap-2">
                            <button type="button" className={`btn btn-sm rounded-pill ${filter === '' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setFilter('')}>
                                All ({applications.length})
                            </button>
                            {STATUSES.map((s) => (
                                <button key={s} type="button" className={`btn btn-sm rounded-pill ${filter === s ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setFilter(s)}>
                                    {s} ({counts[s] || 0})
                                </button>
                            ))}
                        </div>
                        <input
                            type="text"
                            className="form-control form-control-sm"
                            style={{ maxWidth: '240px' }}
                            placeholder="Search company or role..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {!filtered.length ? (
                        <div className="text-center py-5 text-muted">
                            <i className="fa-solid fa-briefcase fs-2 mb-2 opacity-50 d-block"></i>
                            {applications.length ? 'No applications match your filter.' : 'No applications yet. Click "Add Application" to start tracking!'}
                        </div>
                    ) : (
                        filtered.map((app) => (
                            <div key={app._id} className="border-top py-3">
                                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                                    <div>
                                        <div className="d-flex align-items-center gap-2 flex-wrap">
                                            <strong className="fs-6">{app.company}</strong>
                                            <span className="text-muted">· {app.role}</span>
                                            <span className={`badge rounded-pill ${STATUS_COLORS[app.status] || ''}`}>{app.status}</span>
                                        </div>
                                        <div className="text-muted small mt-1 d-flex flex-wrap gap-3">
                                            {app.location && <span><i className="fa-solid fa-location-dot me-1"></i>{app.location}</span>}
                                            {app.salary && <span><i className="fa-solid fa-indian-rupee-sign me-1"></i>{app.salary}</span>}
                                            <span><i className="fa-regular fa-calendar me-1"></i>Applied {formatDate(app.appliedDate, false)}</span>
                                            {app.interviewDate && (
                                                <span className="text-warning-emphasis fw-semibold">
                                                    <i className="fa-solid fa-clock me-1"></i>Interview {formatDate(app.interviewDate, false)}
                                                </span>
                                            )}
                                        </div>
                                        {app.notes && <p className="small text-muted mb-0 mt-2">{app.notes}</p>}
                                    </div>
                                    <div className="d-flex align-items-center flex-wrap gap-2">
                                        <select className="form-select form-select-sm w-auto" value={app.status} aria-label="Change status" onChange={(e) => handleQuickStatus(app._id, e.target.value)}>
                                            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                        {app.jobUrl && (
                                            <a href={app.jobUrl} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-primary" title="Open job link">
                                                <i className="fa-solid fa-arrow-up-right-from-square"></i>
                                            </a>
                                        )}
                                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => openEdit(app)} title="Edit">
                                            <i className="fa-solid fa-pen"></i>
                                        </button>
                                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(app._id)} title="Delete">
                                            <i className="fa-solid fa-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default JobTracker;
