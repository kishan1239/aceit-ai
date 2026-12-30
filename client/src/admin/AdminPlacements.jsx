import AdminLayout from '../components/AdminLayout.jsx';
import { LoadingSheet } from '../components/ui/index.js';
import { useEffect, useState } from 'react';
import {
    listAdminDrives,
    createAdminDrive,
    updateAdminDriveStatus,
    updateRegistrationResult,
    deleteAdminDrive,
} from '../api/placementApi.js';
import { formatDate } from '../utils/formatDate.js';

const DRIVE_STATUSES = ['Open', 'Upcoming', 'Closed'];
const RESULT_STATUSES = ['Registered', 'Shortlisted', 'Interview', 'Selected', 'Not Selected'];

const emptyForm = {
    company: '',
    role: '',
    packageCtc: '',
    location: '',
    driveDate: '',
    deadline: '',
    minCgpa: '0',
    eligibleBranches: 'All Branches',
    description: '',
    status: 'Open',
};

const AdminPlacements = () => {
    const [drives, setDrives] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [showForm, setShowForm] = useState(false);
    const [expandedId, setExpandedId] = useState('');
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    useEffect(() => {
        listAdminDrives()
            .then((res) => setDrives(res.data?.drives || []))
            .catch(() => setError('Could not load campus placement drives.'))
            .finally(() => setLoading(false));
    }, []);

    const handleCreate = async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await createAdminDrive({ ...form, minCgpa: Number(form.minCgpa) || 0 });
            setDrives((prev) => [res.data.drive, ...prev]);
            setForm(emptyForm);
            setShowForm(false);
            setNotice('Placement drive created!');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not create drive.');
        } finally {
            setBusy(false);
        }
    };

    const handleDriveStatus = async (id, status) => {
        try {
            const res = await updateAdminDriveStatus(id, status);
            setDrives((prev) => prev.map((d) => (d._id === id ? res.data.drive : d)));
        } catch {
            setError('Could not update drive status.');
        }
    };

    const handleResultUpdate = async (driveId, regId, status, remark) => {
        try {
            const res = await updateRegistrationResult(driveId, regId, { status, remark });
            setDrives((prev) => prev.map((d) => (d._id === driveId ? res.data.drive : d)));
            setNotice('Student result updated!');
        } catch {
            setError('Could not update student result.');
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteAdminDrive(id);
            setDrives((prev) => prev.filter((d) => d._id !== id));
            setNotice('Drive deleted.');
        } catch {
            setError('Could not delete drive.');
        }
    };

    return (
        <AdminLayout>
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                <div>
                    <h2 className="mb-1">College Placement Drives</h2>
                    <p className="text-muted mb-0">Publish campus drives, review registered students, and announce placement results.</p>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
                    <i className={`fa-solid ${showForm ? 'fa-xmark' : 'fa-plus'} me-2`}></i>
                    {showForm ? 'Close Form' : 'New Drive'}
                </button>
            </div>

            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {notice && <div className="alert alert-success" role="status">{notice}</div>}

            {showForm && (
                <div className="dashboard-panel mb-4">
                    <h5 className="panel-title">Create Campus Drive</h5>
                    <form onSubmit={handleCreate}>
                        <div className="row g-3 mb-3">
                            <div className="col-md-4"><label className="form-label small fw-semibold">Company *</label><input className="form-control" required value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></div>
                            <div className="col-md-4"><label className="form-label small fw-semibold">Role *</label><input className="form-control" required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></div>
                            <div className="col-md-4"><label className="form-label small fw-semibold">Package / CTC</label><input className="form-control" placeholder="e.g. 5.5 LPA" value={form.packageCtc} onChange={(e) => setForm({ ...form, packageCtc: e.target.value })} /></div>
                            <div className="col-md-4"><label className="form-label small fw-semibold">Location</label><input className="form-control" placeholder="e.g. Gandhinagar" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
                            <div className="col-md-4"><label className="form-label small fw-semibold">Drive Date *</label><input className="form-control" type="date" required value={form.driveDate} onChange={(e) => setForm({ ...form, driveDate: e.target.value })} /></div>
                            <div className="col-md-4"><label className="form-label small fw-semibold">Reg. Deadline</label><input className="form-control" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></div>
                            <div className="col-md-4"><label className="form-label small fw-semibold">Min CGPA (0–10)</label><input className="form-control" type="number" step="0.1" min="0" max="10" value={form.minCgpa} onChange={(e) => setForm({ ...form, minCgpa: e.target.value })} /></div>
                            <div className="col-md-4"><label className="form-label small fw-semibold">Eligible Branches</label><input className="form-control" value={form.eligibleBranches} onChange={(e) => setForm({ ...form, eligibleBranches: e.target.value })} /></div>
                            <div className="col-md-4"><label className="form-label small fw-semibold">Status</label><select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{DRIVE_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
                            <div className="col-12"><label className="form-label small fw-semibold">Description</label><textarea className="form-control" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Publish Drive'}</button>
                    </form>
                </div>
            )}

            {loading ? <div className="py-3"><LoadingSheet label="Loading placement drives…" /></div> : !drives.length ? (
                <div className="dashboard-panel text-muted">No placement drives created yet.</div>
            ) : (
                drives.map((drive) => (
                    <div key={drive._id} className="dashboard-panel mb-3">
                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                            <div>
                                <h5 className="fw-bold mb-1">{drive.company} · {drive.role}</h5>
                                <div className="text-muted small">
                                    Drive: {formatDate(drive.driveDate, false)} · Min CGPA: {drive.minCgpa || 'None'} · {drive.eligibleBranches} · <strong>{drive.registrations.length} students registered</strong>
                                </div>
                            </div>
                            <div className="d-flex align-items-center gap-2 flex-wrap">
                                <select className="form-select form-select-sm w-auto" value={drive.status} onChange={(e) => handleDriveStatus(drive._id, e.target.value)}>
                                    {DRIVE_STATUSES.map((s) => <option key={s}>{s}</option>)}
                                </select>
                                <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setExpandedId(expandedId === drive._id ? '' : drive._id)}>
                                    {expandedId === drive._id ? 'Hide Students' : `View Students (${drive.registrations.length})`}
                                </button>
                                <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(drive._id)}>
                                    <i className="fa-solid fa-trash"></i>
                                </button>
                            </div>
                        </div>

                        {expandedId === drive._id && (
                            <div className="mt-3 pt-3 border-top">
                                {!drive.registrations.length ? (
                                    <p className="text-muted small mb-0">No students registered yet.</p>
                                ) : (
                                    drive.registrations.map((reg) => (
                                        <div key={reg._id} className="d-flex justify-content-between align-items-center flex-wrap gap-2 border-bottom py-2">
                                            <div className="small">
                                                <strong>{reg.user?.name || 'Student'}</strong> ({reg.user?.email || '—'})
                                                <div className="text-muted">Branch: {reg.branch} · CGPA: {reg.cgpa} {reg.graduationYear && `· ${reg.graduationYear}`} {reg.phone && `· ${reg.phone}`}</div>
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                                <select className="form-select form-select-sm w-auto" value={reg.status} onChange={(e) => handleResultUpdate(drive._id, reg._id, e.target.value, reg.remark)}>
                                                    {RESULT_STATUSES.map((s) => <option key={s}>{s}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                ))
            )}
        </AdminLayout>
    );
};

export default AdminPlacements;
