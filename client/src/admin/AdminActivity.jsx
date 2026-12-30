import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout.jsx';
import { LoadingSheet } from '../components/ui/index.js';
import { getAdminModuleRecords, deleteAdminRecruiterJob } from '../api/adminApi.js';
import { formatDate } from '../utils/formatDate.js';

const TABS = [
    { key: 'mock', label: 'Mock Interviews', icon: 'fa-comments' },
    { key: 'voice', label: 'Voice Interviews', icon: 'fa-microphone-lines' },
    { key: 'skillgap', label: 'Skill Gap', icon: 'fa-list-check' },
    { key: 'roadmap', label: 'Roadmaps', icon: 'fa-route' },
    { key: 'coverletter', label: 'Cover Letters', icon: 'fa-envelope-open-text' },
    { key: 'tracker', label: 'Job Tracker', icon: 'fa-briefcase' },
    { key: 'recruiter', label: 'Recruiter Jobs', icon: 'fa-users' },
    { key: 'aptitude', label: 'Aptitude Tests', icon: 'fa-clipboard-question' },
];

const AdminActivity = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialTab = TABS.some((t) => t.key === searchParams.get('tab')) ? searchParams.get('tab') : 'mock';
    const [tab, setTab] = useState(initialTab);
    const [records, setRecords] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError('');
        getAdminModuleRecords(tab)
            .then((res) => { if (active) setRecords(res.data?.records || []); })
            .catch(() => { if (active) setError('Could not load module records.'); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [tab]);

    const switchTab = (nextKey) => {
        setTab(nextKey);
        setSearch('');
        setNotice('');
        setSearchParams({ tab: nextKey });
    };

    const handleDeleteJob = async (jobId) => {
        setError('');
        setNotice('');
        try {
            await deleteAdminRecruiterJob(jobId);
            setRecords((prev) => prev.filter((r) => r._id !== jobId));
            setNotice('Recruiter job post removed.');
        } catch {
            setError('Could not delete recruiter job post.');
        }
    };

    const filtered = records.filter((rec) => {
        if (!search.trim()) return true;
        const term = search.trim().toLowerCase();
        const blob = JSON.stringify({
            u: rec.user?.name || rec.postedBy?.name || '',
            e: rec.user?.email || rec.postedBy?.email || '',
            r: rec.role || rec.targetRole || rec.title || '',
            c: rec.company || rec.category || '',
        }).toLowerCase();
        return blob.includes(term);
    });

    return (
        <AdminLayout>
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                <div>
                    <h2 className="mb-1">All Platform Modules</h2>
                    <p className="text-muted mb-0">Inspect student activity across interviews, career prep, tracker, recruiter posts, and aptitude tests.</p>
                </div>
                <input
                    type="text"
                    className="form-control form-control-sm"
                    style={{ maxWidth: '280px' }}
                    placeholder="Search student, role, or company..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {notice && <div className="alert alert-success" role="status">{notice}</div>}

            <div className="d-flex flex-wrap gap-2 mb-4">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        type="button"
                        className={`btn btn-sm rounded-pill ${tab === t.key ? 'btn-primary' : 'btn-outline-secondary'}`}
                        onClick={() => switchTab(t.key)}
                    >
                        <i className={`fa-solid ${t.icon} me-1`}></i>{t.label}
                    </button>
                ))}
            </div>

            <div className="dashboard-panel">
                {loading ? (
                    <div className="py-3"><LoadingSheet label="Loading module records…" /></div>
                ) : !filtered.length ? (
                    <p className="text-muted text-center py-4 mb-0">No records found for this module yet.</p>
                ) : (
                    <div className="table-responsive">
                        <table className="table admin-table mb-0">
                            <thead>
                                <tr>
                                    <th>{tab === 'recruiter' ? 'Posted By' : 'Student'}</th>
                                    <th>Details</th>
                                    <th>Status / Score</th>
                                    <th>Date</th>
                                    {tab === 'recruiter' && <th>Action</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((rec) => {
                                    const person = tab === 'recruiter' ? rec.postedBy : rec.user;
                                    return (
                                        <tr key={rec._id}>
                                            <td>
                                                <div className="fw-semibold">{person?.name || 'Former student'}</div>
                                                <div className="text-muted small">{person?.email || '—'}</div>
                                            </td>
                                            <td className="small">
                                                {tab === 'mock' && <><strong>{rec.role}</strong> · {rec.level} · {rec.category} · {rec.questions?.length || 0} Qs ({rec.provider})</>}
                                                {tab === 'voice' && <><strong>{rec.role}</strong> · {rec.level} · {rec.language} · {rec.fillerWordCount || 0} fillers ({rec.provider})</>}
                                                {tab === 'skillgap' && <><strong>{rec.targetRole}</strong> · {rec.level} · {rec.matchedSkills?.length || 0} matched / {rec.missingSkills?.length || 0} missing ({rec.provider})</>}
                                                {tab === 'roadmap' && <><strong>{rec.title}</strong> · {rec.targetRole} · {rec.weeksCount} wks · {rec.doneTasks}/{rec.totalTasks} tasks</>}
                                                {tab === 'coverletter' && <><strong>{rec.role}</strong> at {rec.company} · {rec.tone} ({rec.provider})</>}
                                                {tab === 'tracker' && <><strong>{rec.company}</strong> — {rec.role} {rec.salary && `· ${rec.salary}`} {rec.location && `· ${rec.location}`}</>}
                                                {tab === 'recruiter' && <><strong>{rec.role}</strong> at {rec.company} · {rec.jobType} · {rec.applicants?.length || 0} applicant(s)</>}
                                                {tab === 'aptitude' && <><strong>{rec.category}</strong> · {rec.correctCount}/{rec.totalQuestions} correct · {rec.durationSeconds}s</>}
                                            </td>
                                            <td>
                                                {tab === 'mock' && (rec.status === 'completed' ? <span className="badge rounded-pill bg-success-subtle text-success-emphasis">{rec.overallScore}/100</span> : <span className="badge rounded-pill bg-warning-subtle text-warning-emphasis">In progress</span>)}
                                                {tab === 'voice' && (rec.status === 'completed' ? <span className="badge rounded-pill bg-success-subtle text-success-emphasis">{rec.overallScore}/100 · Comm {rec.communicationScore}</span> : <span className="badge rounded-pill bg-warning-subtle text-warning-emphasis">In progress</span>)}
                                                {tab === 'skillgap' && <span className="badge rounded-pill bg-primary-subtle text-primary-emphasis">{rec.readinessScore}/100</span>}
                                                {tab === 'roadmap' && <span className="badge rounded-pill bg-success-subtle text-success-emphasis">{rec.percent}% done</span>}
                                                {tab === 'coverletter' && <span className="badge rounded-pill bg-info-subtle text-info-emphasis">Saved</span>}
                                                {tab === 'tracker' && <span className="badge rounded-pill bg-primary-subtle text-primary-emphasis">{rec.status}</span>}
                                                {tab === 'recruiter' && <span className="badge rounded-pill bg-info-subtle text-info-emphasis">{rec.status}</span>}
                                                {tab === 'aptitude' && <span className={`badge rounded-pill ${rec.scorePercent >= 70 ? 'bg-success-subtle text-success-emphasis' : rec.scorePercent >= 40 ? 'bg-warning-subtle text-warning-emphasis' : 'bg-danger-subtle text-danger-emphasis'}`}>{rec.scorePercent}%</span>}
                                            </td>
                                            <td className="text-muted small">{formatDate(rec.createdAt, false)}</td>
                                            {tab === 'recruiter' && (
                                                <td>
                                                    <button type="button" className="btn btn-sm btn-outline-danger" title="Remove job post" onClick={() => handleDeleteJob(rec._id)}>
                                                        <i className="fa-solid fa-trash"></i>
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export default AdminActivity;
