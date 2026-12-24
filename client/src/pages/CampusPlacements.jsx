import { useEffect, useState } from 'react';
import { listCampusDrives, registerForDrive } from '../api/placementApi.js';
import { formatDate } from '../utils/formatDate.js';

const DRIVE_BADGE = {
    Open: 'bg-success-subtle text-success-emphasis',
    Upcoming: 'bg-info-subtle text-info-emphasis',
    Closed: 'bg-secondary-subtle text-secondary-emphasis',
};

const RESULT_BADGE = {
    Registered: 'bg-primary-subtle text-primary-emphasis',
    Shortlisted: 'bg-info-subtle text-info-emphasis',
    Interview: 'bg-warning-subtle text-warning-emphasis',
    Selected: 'bg-success-subtle text-success-emphasis',
    'Not Selected': 'bg-danger-subtle text-danger-emphasis',
};

const CampusPlacements = () => {
    const [drives, setDrives] = useState([]);
    const [tab, setTab] = useState('all');
    const [selectedDrive, setSelectedDrive] = useState(null);
    const [form, setForm] = useState({ branch: '', cgpa: '', graduationYear: String(new Date().getFullYear()), phone: '' });

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const loadDrives = () => {
        listCampusDrives()
            .then((res) => setDrives(res.data?.drives || []))
            .catch((err) => {
                if (err?.response?.status === 404) {
                    setError('Placement Portal backend route not found. Restart the backend server (cd server → npm run dev) and refresh.');
                } else {
                    setError(err.response?.data?.message || 'Could not load campus drives.');
                }
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadDrives();
    }, []);

    const handleRegister = async (event) => {
        event.preventDefault();
        if (!selectedDrive) return;
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await registerForDrive(selectedDrive._id, {
                branch: form.branch.trim(),
                cgpa: Number(form.cgpa),
                graduationYear: form.graduationYear.trim(),
                phone: form.phone.trim(),
            });
            setNotice(res.message || 'Registered successfully!');
            setSelectedDrive(null);
            loadDrives();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not register for this drive.');
        } finally {
            setBusy(false);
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

    const myDrives = drives.filter((d) => d.myRegistration);
    const visibleDrives = tab === 'mine' ? myDrives : drives;

    return (
        <div className="dashboard-wrapper">
            <div className="container">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="mb-1">
                            <i className="fa-solid fa-building-columns me-2" style={{ color: 'var(--primary)' }}></i>
                            College Placement Portal
                        </h2>
                        <p className="text-muted mb-0">Explore campus drives, check eligibility, register, and track your placement results.</p>
                    </div>
                    <div className="d-flex gap-2">
                        <button type="button" className={`btn btn-sm rounded-pill ${tab === 'all' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setTab('all')}>
                            All Drives ({drives.length})
                        </button>
                        <button type="button" className={`btn btn-sm rounded-pill ${tab === 'mine' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setTab('mine')}>
                            My Registrations ({myDrives.length})
                        </button>
                    </div>
                </div>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {notice && <div className="alert alert-success" role="status">{notice}</div>}

                {!visibleDrives.length ? (
                    <div className="dashboard-panel text-center py-5 text-muted">
                        <i className="fa-solid fa-building-columns fs-2 mb-2 opacity-50 d-block"></i>
                        {tab === 'mine' ? 'You have not registered for any campus drive yet.' : 'No campus placement drives announced yet. Check back soon!'}
                    </div>
                ) : (
                    <div className="row g-4">
                        {visibleDrives.map((drive) => (
                            <div className="col-lg-6" key={drive._id}>
                                <div className="dashboard-panel h-100 d-flex flex-column">
                                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                                        <div>
                                            <h5 className="fw-bold mb-0">{drive.company}</h5>
                                            <span className="text-muted small">{drive.role}</span>
                                        </div>
                                        <span className={`badge rounded-pill ${DRIVE_BADGE[drive.status] || ''}`}>{drive.status}</span>
                                    </div>

                                    <div className="d-flex flex-wrap gap-3 small text-muted mb-3">
                                        {drive.packageCtc && <span><i className="fa-solid fa-indian-rupee-sign me-1"></i>{drive.packageCtc}</span>}
                                        {drive.location && <span><i className="fa-solid fa-location-dot me-1"></i>{drive.location}</span>}
                                        <span><i className="fa-regular fa-calendar me-1"></i>Drive: {formatDate(drive.driveDate, false)}</span>
                                        {drive.deadline && <span><i className="fa-solid fa-hourglass-half me-1"></i>Deadline: {formatDate(drive.deadline, false)}</span>}
                                    </div>

                                    <div className="p-2 px-3 rounded-3 bg-light border small mb-3">
                                        <strong>Eligibility:</strong> {drive.eligibleBranches} · Min CGPA: <strong>{drive.minCgpa || 'None'}</strong>
                                    </div>

                                    {drive.description && <p className="small text-muted mb-3 flex-grow-1">{drive.description}</p>}

                                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 pt-2 border-top mt-auto">
                                        <span className="small text-muted">{drive.registrationCount} registered</span>
                                        {drive.myRegistration ? (
                                            <div className="text-end">
                                                <span className={`badge rounded-pill ${RESULT_BADGE[drive.myRegistration.status] || ''}`}>
                                                    {drive.myRegistration.status}
                                                </span>
                                                {drive.myRegistration.remark && (
                                                    <div className="small text-muted mt-1">{drive.myRegistration.remark}</div>
                                                )}
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-gradient-primary"
                                                disabled={drive.status !== 'Open'}
                                                onClick={() => { setSelectedDrive(drive); setError(''); setNotice(''); }}
                                            >
                                                {drive.status === 'Open' ? 'Register Now' : drive.status}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {selectedDrive && (
                <>
                    <div className="modal-backdrop fade show" onClick={() => !busy && setSelectedDrive(null)}></div>
                    <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content border-0 shadow-lg rounded-4">
                                <div className="modal-header border-bottom">
                                    <div>
                                        <h5 className="modal-title fw-bold mb-0">Register · {selectedDrive.company}</h5>
                                        <small className="text-muted">{selectedDrive.role} (Min CGPA: {selectedDrive.minCgpa || 'None'})</small>
                                    </div>
                                    <button type="button" className="btn-close" disabled={busy} onClick={() => setSelectedDrive(null)}></button>
                                </div>
                                <form onSubmit={handleRegister}>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold small">Branch / Course *</label>
                                            <input className="form-control" required maxLength={80} placeholder="e.g. BCA / B.Tech IT" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} />
                                        </div>
                                        <div className="row g-3 mb-3">
                                            <div className="col-6">
                                                <label className="form-label fw-semibold small">Current CGPA (0–10) *</label>
                                                <input className="form-control" type="number" step="0.01" min="0" max="10" required value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} placeholder="e.g. 7.8" />
                                            </div>
                                            <div className="col-6">
                                                <label className="form-label fw-semibold small">Graduation Year</label>
                                                <input className="form-control" maxLength={10} value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} placeholder="e.g. 2027" />
                                            </div>
                                        </div>
                                        <div className="mb-0">
                                            <label className="form-label fw-semibold small">Phone Number</label>
                                            <input className="form-control" maxLength={20} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Optional contact number" />
                                        </div>
                                    </div>
                                    <div className="modal-footer border-top">
                                        <button type="button" className="btn btn-outline-secondary" disabled={busy} onClick={() => setSelectedDrive(null)}>Cancel</button>
                                        <button type="submit" className="btn btn-gradient-primary" disabled={busy}>
                                            {busy ? 'Registering…' : 'Confirm Registration'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default CampusPlacements;
