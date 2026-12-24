import { useEffect, useState } from 'react';
import {
    listOpenJobs,
    listMyPostedJobs,
    createRecruiterJob,
    updateRecruiterJobStatus,
    deleteRecruiterJob,
    applyToRecruiterJob,
    updateApplicantStatus,
} from '../api/recruiterApi.js';
import { formatDate } from '../utils/formatDate.js';

const JOB_TYPES = ['Full-Time', 'Internship', 'Part-Time', 'Contract'];
const JOB_STATUSES = ['Open', 'Paused', 'Closed'];
const APP_STATUSES = ['Applied', 'Shortlisted', 'Interview', 'Hired', 'Rejected'];

const APP_BADGE = {
    Applied: 'bg-primary-subtle text-primary-emphasis',
    Shortlisted: 'bg-info-subtle text-info-emphasis',
    Interview: 'bg-warning-subtle text-warning-emphasis',
    Hired: 'bg-success-subtle text-success-emphasis',
    Rejected: 'bg-danger-subtle text-danger-emphasis',
};

const emptyPostForm = { company: '', role: '', jobType: 'Full-Time', location: 'Remote', salary: '', skills: '', description: '' };

const RecruiterPortal = () => {
    const [tab, setTab] = useState('browse');
    const [openJobs, setOpenJobs] = useState([]);
    const [myJobs, setMyJobs] = useState([]);
    const [search, setSearch] = useState('');
    const [postForm, setPostForm] = useState(emptyPostForm);
    const [showPostForm, setShowPostForm] = useState(false);
    const [expandedJobId, setExpandedJobId] = useState('');
    const [applyingJob, setApplyingJob] = useState(null);
    const [applyForm, setApplyForm] = useState({ resumeLink: '', note: '' });

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const loadAll = () => {
        Promise.allSettled([listOpenJobs(), listMyPostedJobs()])
            .then(([openRes, mineRes]) => {
                if (openRes.status === 'fulfilled') setOpenJobs(openRes.value?.data?.jobs || []);
                if (mineRes.status === 'fulfilled') setMyJobs(mineRes.value?.data?.jobs || []);
                if (openRes.status === 'rejected' || mineRes.status === 'rejected') {
                    const err = openRes.status === 'rejected' ? openRes.reason : mineRes.reason;
                    if (err?.response?.status === 404) {
                        setError('Recruiter Portal backend route not found. Restart the backend server (cd server → npm run dev) and refresh.');
                    } else {
                        setError(err?.response?.data?.message || 'Could not load Recruiter Portal.');
                    }
                }
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadAll();
    }, []);

    const handlePostJob = async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await createRecruiterJob(postForm);
            setMyJobs((prev) => [res.data.job, ...prev]);
            setPostForm(emptyPostForm);
            setShowPostForm(false);
            setTab('manage');
            setNotice('Job role posted!');
            const openRes = await listOpenJobs();
            setOpenJobs(openRes.data?.jobs || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not post role.');
        } finally {
            setBusy(false);
        }
    };

    const handleApply = async (event) => {
        event.preventDefault();
        if (!applyingJob) return;
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await applyToRecruiterJob(applyingJob._id, applyForm);
            setNotice(res.message || 'Application sent!');
            setApplyingJob(null);
            setApplyForm({ resumeLink: '', note: '' });
            const openRes = await listOpenJobs();
            setOpenJobs(openRes.data?.jobs || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not submit application.');
        } finally {
            setBusy(false);
        }
    };

    const handleJobStatus = async (id, status) => {
        try {
            const res = await updateRecruiterJobStatus(id, status);
            setMyJobs((prev) => prev.map((j) => (j._id === id ? res.data.job : j)));
            const openRes = await listOpenJobs();
            setOpenJobs(openRes.data?.jobs || []);
        } catch {
            setError('Could not update role status.');
        }
    };

    const handleDeleteJob = async (id) => {
        try {
            await deleteRecruiterJob(id);
            setMyJobs((prev) => prev.filter((j) => j._id !== id));
            setOpenJobs((prev) => prev.filter((j) => j._id !== id));
        } catch {
            setError('Could not delete role.');
        }
    };

    const handleApplicantUpdate = async (jobId, appId, status, interviewDate, remark) => {
        try {
            const res = await updateApplicantStatus(jobId, appId, { status, interviewDate, remark });
            setMyJobs((prev) => prev.map((j) => (j._id === jobId ? res.data.job : j)));
            setNotice('Candidate status updated!');
        } catch {
            setError('Could not update candidate status.');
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

    const filteredOpen = openJobs.filter((j) => {
        if (!search.trim()) return true;
        const term = search.trim().toLowerCase();
        return (
            j.company.toLowerCase().includes(term) ||
            j.role.toLowerCase().includes(term) ||
            (j.skills || []).some((s) => s.toLowerCase().includes(term))
        );
    });

    return (
        <div className="dashboard-wrapper">
            <div className="container">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="mb-1">
                            <i className="fa-solid fa-users me-2" style={{ color: 'var(--primary)' }}></i>
                            Recruiter Portal
                        </h2>
                        <p className="text-muted mb-0">Post roles, review applicants, schedule interviews, or browse open positions.</p>
                    </div>
                    <div className="d-flex gap-2 flex-wrap">
                        <button type="button" className={`btn btn-sm rounded-pill ${tab === 'browse' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setTab('browse')}>
                            Open Roles ({openJobs.length})
                        </button>
                        <button type="button" className={`btn btn-sm rounded-pill ${tab === 'manage' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setTab('manage')}>
                            My Posted Roles ({myJobs.length})
                        </button>
                        <button type="button" className="btn btn-sm btn-gradient-primary" onClick={() => { setShowPostForm((v) => !v); setTab('manage'); }}>
                            <i className={`fa-solid ${showPostForm ? 'fa-xmark' : 'fa-plus'} me-1`}></i>
                            {showPostForm ? 'Close' : 'Post a Role'}
                        </button>
                    </div>
                </div>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {notice && <div className="alert alert-success" role="status">{notice}</div>}

                {showPostForm && (
                    <div className="dashboard-panel mb-4">
                        <h5 className="panel-title">Post a New Job / Internship</h5>
                        <form onSubmit={handlePostJob}>
                            <div className="row g-3 mb-3">
                                <div className="col-md-4"><label className="form-label small fw-semibold">Company *</label><input className="form-control" required value={postForm.company} onChange={(e) => setPostForm({ ...postForm, company: e.target.value })} /></div>
                                <div className="col-md-4"><label className="form-label small fw-semibold">Role *</label><input className="form-control" required value={postForm.role} onChange={(e) => setPostForm({ ...postForm, role: e.target.value })} /></div>
                                <div className="col-md-4"><label className="form-label small fw-semibold">Type</label><select className="form-select" value={postForm.jobType} onChange={(e) => setPostForm({ ...postForm, jobType: e.target.value })}>{JOB_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
                                <div className="col-md-4"><label className="form-label small fw-semibold">Location</label><input className="form-control" value={postForm.location} onChange={(e) => setPostForm({ ...postForm, location: e.target.value })} /></div>
                                <div className="col-md-4"><label className="form-label small fw-semibold">Salary / Stipend</label><input className="form-control" placeholder="e.g. ₹20k/month or 6 LPA" value={postForm.salary} onChange={(e) => setPostForm({ ...postForm, salary: e.target.value })} /></div>
                                <div className="col-md-4"><label className="form-label small fw-semibold">Skills (comma-separated)</label><input className="form-control" placeholder="React, Node.js, SQL" value={postForm.skills} onChange={(e) => setPostForm({ ...postForm, skills: e.target.value })} /></div>
                                <div className="col-12"><label className="form-label small fw-semibold">Role Description *</label><textarea className="form-control" rows={3} required minLength={10} value={postForm.description} onChange={(e) => setPostForm({ ...postForm, description: e.target.value })} /></div>
                            </div>
                            <button type="submit" className="btn btn-gradient-primary" disabled={busy}>{busy ? 'Posting…' : 'Publish Role'}</button>
                        </form>
                    </div>
                )}

                {tab === 'browse' && (
                    <>
                        <div className="mb-3">
                            <input type="text" className="form-control" style={{ maxWidth: '340px' }} placeholder="Search by role, company, or skill..." value={search} onChange={(e) => setSearch(e.target.value)} />
                        </div>
                        {!filteredOpen.length ? (
                            <div className="dashboard-panel text-center py-5 text-muted">No open roles posted yet. Click "Post a Role" to publish the first opening!</div>
                        ) : (
                            <div className="row g-4">
                                {filteredOpen.map((job) => (
                                    <div className="col-lg-6" key={job._id}>
                                        <div className="dashboard-panel h-100 d-flex flex-column">
                                            <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                                                <div>
                                                    <h5 className="fw-bold mb-0">{job.role}</h5>
                                                    <span className="text-muted small">{job.company} · Posted by {job.postedByName}</span>
                                                </div>
                                                <span className="badge rounded-pill bg-primary-subtle text-primary-emphasis">{job.jobType}</span>
                                            </div>
                                            <div className="d-flex flex-wrap gap-3 text-muted small mb-2">
                                                <span><i className="fa-solid fa-location-dot me-1"></i>{job.location}</span>
                                                {job.salary && <span><i className="fa-solid fa-indian-rupee-sign me-1"></i>{job.salary}</span>}
                                                <span>{job.applicantCount} applicants</span>
                                            </div>
                                            {job.skills?.length > 0 && (
                                                <div className="d-flex flex-wrap gap-1 mb-2">
                                                    {job.skills.map((s) => <span key={s} className="badge text-bg-light border fw-normal">{s}</span>)}
                                                </div>
                                            )}
                                            <p className="small text-muted flex-grow-1 mb-3">{job.description}</p>
                                            <div className="pt-2 border-top d-flex justify-content-between align-items-center flex-wrap gap-2 mt-auto">
                                                <span className="small text-muted">{formatDate(job.createdAt, false)}</span>
                                                {job.isOwner ? (
                                                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => { setTab('manage'); setExpandedJobId(job._id); }}>Manage Applicants</button>
                                                ) : job.myApplication ? (
                                                    <div className="text-end">
                                                        <span className={`badge rounded-pill ${APP_BADGE[job.myApplication.status] || ''}`}>{job.myApplication.status}</span>
                                                        {job.myApplication.interviewDate && (
                                                            <div className="small text-warning-emphasis">Interview: {formatDate(job.myApplication.interviewDate, false)}</div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <button type="button" className="btn btn-sm btn-gradient-primary" onClick={() => { setApplyingJob(job); setApplyForm({ resumeLink: '', note: '' }); }}>Apply Now</button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {tab === 'manage' && (
                    !myJobs.length ? (
                        <div className="dashboard-panel text-center py-5 text-muted">You haven&apos;t posted any roles yet. Click &ldquo;Post a Role&rdquo; to hire candidates!</div>
                    ) : (
                        myJobs.map((job) => (
                            <div key={job._id} className="dashboard-panel mb-3">
                                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                                    <div>
                                        <h5 className="fw-bold mb-1">{job.role} · {job.company}</h5>
                                        <div className="text-muted small">{job.jobType} · {job.location} · <strong>{job.applicants.length} applicants</strong></div>
                                    </div>
                                    <div className="d-flex align-items-center gap-2 flex-wrap">
                                        <select className="form-select form-select-sm w-auto" value={job.status} onChange={(e) => handleJobStatus(job._id, e.target.value)}>
                                            {JOB_STATUSES.map((s) => <option key={s}>{s}</option>)}
                                        </select>
                                        <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setExpandedJobId(expandedJobId === job._id ? '' : job._id)}>
                                            {expandedJobId === job._id ? 'Hide Applicants' : `Applicants (${job.applicants.length})`}
                                        </button>
                                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteJob(job._id)}>
                                            <i className="fa-solid fa-trash"></i>
                                        </button>
                                    </div>
                                </div>

                                {expandedJobId === job._id && (
                                    <div className="mt-3 pt-3 border-top">
                                        {!job.applicants.length ? (
                                            <p className="text-muted small mb-0">No applicants yet.</p>
                                        ) : (
                                            job.applicants.map((app) => (
                                                <div key={app._id} className="border-bottom py-3 d-flex justify-content-between align-items-start flex-wrap gap-3">
                                                    <div className="small">
                                                        <strong>{app.user?.name || 'Candidate'}</strong> ({app.user?.email || '—'})
                                                        {app.resumeLink && (
                                                            <div><a href={app.resumeLink} target="_blank" rel="noreferrer">View Resume / Portfolio <i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                                                        )}
                                                        {app.note && <div className="text-muted mt-1">{app.note}</div>}
                                                    </div>
                                                    <div className="d-flex align-items-center gap-2 flex-wrap">
                                                        <input
                                                            type="date"
                                                            className="form-control form-control-sm w-auto"
                                                            value={app.interviewDate ? new Date(app.interviewDate).toISOString().slice(0, 10) : ''}
                                                            title="Interview date"
                                                            onChange={(e) => handleApplicantUpdate(job._id, app._id, app.status, e.target.value, app.remark)}
                                                        />
                                                        <select
                                                            className="form-select form-select-sm w-auto"
                                                            value={app.status}
                                                            onChange={(e) => handleApplicantUpdate(job._id, app._id, e.target.value, app.interviewDate, app.remark)}
                                                        >
                                                            {APP_STATUSES.map((s) => <option key={s}>{s}</option>)}
                                                        </select>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                        ))
                    )
                )}
            </div>

            {applyingJob && (
                <>
                    <div className="modal-backdrop fade show" onClick={() => !busy && setApplyingJob(null)}></div>
                    <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content border-0 shadow-lg rounded-4">
                                <div className="modal-header border-bottom">
                                    <div>
                                        <h5 className="modal-title fw-bold mb-0">Apply · {applyingJob.role}</h5>
                                        <small className="text-muted">{applyingJob.company}</small>
                                    </div>
                                    <button type="button" className="btn-close" disabled={busy} onClick={() => setApplyingJob(null)}></button>
                                </div>
                                <form onSubmit={handleApply}>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold small">Resume / Portfolio Link (optional)</label>
                                            <input type="url" className="form-control" placeholder="https://drive.google.com/... or portfolio URL" value={applyForm.resumeLink} onChange={(e) => setApplyForm({ ...applyForm, resumeLink: e.target.value })} />
                                        </div>
                                        <div className="mb-0">
                                            <label className="form-label fw-semibold small">Short pitch note (optional)</label>
                                            <textarea className="form-control" rows={3} maxLength={1000} placeholder="Why are you a great fit for this role?" value={applyForm.note} onChange={(e) => setApplyForm({ ...applyForm, note: e.target.value })} />
                                        </div>
                                    </div>
                                    <div className="modal-footer border-top">
                                        <button type="button" className="btn btn-outline-secondary" disabled={busy} onClick={() => setApplyingJob(null)}>Cancel</button>
                                        <button type="submit" className="btn btn-gradient-primary" disabled={busy}>{busy ? 'Submitting…' : 'Submit Application'}</button>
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

export default RecruiterPortal;
