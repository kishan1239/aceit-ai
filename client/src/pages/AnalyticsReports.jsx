import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ScoreCircle from '../components/ScoreCircle.jsx';
import { getUserAnalytics } from '../api/analyticsApi.js';

const FUNNEL_ITEMS = [
    { key: 'Saved', color: 'bg-secondary' },
    { key: 'Applied', color: 'bg-primary' },
    { key: 'Interview', color: 'bg-warning' },
    { key: 'Offer', color: 'bg-success' },
    { key: 'Rejected', color: 'bg-danger' },
];

const AnalyticsReports = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        getUserAnalytics()
            .then((res) => setData(res.data))
            .catch((err) => {
                if (err?.response?.status === 404) {
                    setError('Analytics backend route not found. Restart the backend server (cd server → npm run dev) and refresh.');
                } else {
                    setError(err.response?.data?.message || 'Could not load analytics report.');
                }
            })
            .finally(() => setLoading(false));
    }, []);

    const exportCsv = () => {
        if (!data) return;
        const rows = [
            ['Metric', 'Value'],
            ['Overall Career Readiness', `${data.overallReadiness}/100`],
            ['Resumes Analyzed', data.resume.total],
            ['Average ATS Score', `${data.resume.avgScore}/100`],
            ['Best ATS Score', `${data.resume.bestScore}/100`],
            ['Resume Drafts', data.resume.drafts],
            ['Mock Interviews Completed', data.interviews.mockCompleted],
            ['Mock Interview Avg Score', `${data.interviews.mockAvgScore}/100`],
            ['Voice Interviews Completed', data.interviews.voiceCompleted],
            ['Voice Interview Avg Score', `${data.interviews.voiceAvgScore}/100`],
            ['Communication Clarity Avg', `${data.interviews.avgCommunication}/100`],
            ['Skill Gap Reports', data.career.skillGapCount],
            ['Skill Readiness Avg', `${data.career.avgReadiness}/100`],
            ['Roadmap Tasks Completed', `${data.career.doneTasks}/${data.career.totalTasks} (${data.career.roadmapPercent}%)`],
            ['Cover Letters', data.career.coverLetters],
            ['Job Applications Tracked', data.placement.trackerTotal],
            ['Campus Drives Registered', data.placement.campusRegistered],
            ['Recruiter Roles Applied', data.placement.recruiterApplied],
            ['Aptitude Attempts', data.aptitude.totalAttempts],
            ['Aptitude Avg Score', `${data.aptitude.avgScore}%`],
        ];
        const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'aceit-ai-career-report.csv';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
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

    const totalApps = data?.placement?.trackerTotal || 0;
    const trend = data?.resume?.trend || [];

    return (
        <div className="dashboard-wrapper">
            <div className="container">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="mb-1">
                            <i className="fa-solid fa-chart-line me-2" style={{ color: 'var(--primary)' }}></i>
                            Analytics &amp; Career Reports
                        </h2>
                        <p className="text-muted mb-0">Unified performance insights across your resumes, interviews, aptitude tests, roadmaps, and placements.</p>
                    </div>
                    {data && (
                        <div className="d-flex gap-2 flex-wrap">
                            <button type="button" className="btn btn-outline-primary-soft btn-sm" onClick={() => window.print()}>
                                <i className="fa-solid fa-print me-1"></i>Print Report
                            </button>
                            <button type="button" className="btn btn-gradient-primary btn-sm" onClick={exportCsv}>
                                <i className="fa-solid fa-file-csv me-1"></i>Export CSV
                            </button>
                        </div>
                    )}
                </div>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}

                {data && <>
                    {/* Hero KPI Row */}
                    <div className="row g-4 mb-4">
                        <div className="col-lg-3 col-md-6">
                            <div className="stat-card">
                                <div className="stat-icon bg-blue"><i className="fa-solid fa-file-lines"></i></div>
                                <div>
                                    <p className="stat-label mb-0">Resumes Analyzed</p>
                                    <h4 className="stat-value">{data.resume.total}</h4>
                                    <span className="text-muted small">Best: {data.resume.bestScore}/100</span>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-3 col-md-6">
                            <div className="stat-card">
                                <div className="stat-icon bg-purple"><i className="fa-solid fa-comments"></i></div>
                                <div>
                                    <p className="stat-label mb-0">Interviews Done</p>
                                    <h4 className="stat-value">{data.interviews.mockCompleted + data.interviews.voiceCompleted}</h4>
                                    <span className="text-muted small">Mock: {data.interviews.mockAvgScore} · Voice: {data.interviews.voiceAvgScore}</span>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-3 col-md-6">
                            <div className="stat-card">
                                <div className="stat-icon bg-green"><i className="fa-solid fa-briefcase"></i></div>
                                <div>
                                    <p className="stat-label mb-0">Applications</p>
                                    <h4 className="stat-value">{totalApps + data.placement.campusRegistered + data.placement.recruiterApplied}</h4>
                                    <span className="text-muted small">Offers: {data.placement.statusCounts.Offer || 0}</span>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-3 col-md-6">
                            <div className="stat-card">
                                <div className="stat-icon bg-orange"><i className="fa-solid fa-clipboard-question"></i></div>
                                <div>
                                    <p className="stat-label mb-0">Aptitude Avg</p>
                                    <h4 className="stat-value">{data.aptitude.avgScore}%</h4>
                                    <span className="text-muted small">{data.aptitude.totalAttempts} attempts</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Overall Readiness + ATS Trend SVG Chart */}
                    <div className="row g-4 mb-4">
                        <div className="col-lg-4">
                            <div className="dashboard-panel h-100 text-center d-flex flex-column justify-content-center">
                                <h6 className="panel-title">Career Readiness Index</h6>
                                <ScoreCircle score={data.overallReadiness} />
                                <p className="text-muted small mt-3 mb-0">
                                    Calculated from {data.activeSignals} active module{data.activeSignals === 1 ? '' : 's'} (Resume, Interviews, Skill Gap, Roadmap &amp; Aptitude).
                                </p>
                            </div>
                        </div>

                        <div className="col-lg-8">
                            <div className="dashboard-panel h-100">
                                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                                    <h6 className="panel-title mb-0">ATS Score Trend (Last 8 Resumes)</h6>
                                    <Link to="/resume/upload" className="small fw-semibold">Upload New →</Link>
                                </div>
                                {!trend.length ? (
                                    <div className="text-center py-5 text-muted small">
                                        No resume analyses yet. Upload a resume to see your score trend!
                                    </div>
                                ) : (
                                    <svg viewBox="0 0 600 220" className="w-100" role="img" aria-label="ATS score trend bar chart">
                                        <defs>
                                            <linearGradient id="aceBarGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#8df5cd" />
                                                <stop offset="100%" stopColor="#4F46E5" />
                                            </linearGradient>
                                        </defs>
                                        {[0, 25, 50, 75, 100].map((tick) => {
                                            const y = 180 - (tick / 100) * 145;
                                            return (
                                                <g key={tick}>
                                                    <line x1="36" y1={y} x2="588" y2={y} stroke="#e5e7eb" strokeDasharray="3 4" />
                                                    <text x="28" y={y + 4} textAnchor="end" fontSize="10" fill="#6b7280">{tick}</text>
                                                </g>
                                            );
                                        })}
                                        {trend.map((pt, idx) => {
                                            const slot = 540 / trend.length;
                                            const barW = Math.min(46, slot * 0.56);
                                            const x = 44 + idx * slot + (slot - barW) / 2;
                                            const barH = Math.max(4, (pt.score / 100) * 145);
                                            const y = 180 - barH;
                                            return (
                                                <g key={idx}>
                                                    <rect x={x} y={y} width={barW} height={barH} rx="6" fill="url(#aceBarGrad)" />
                                                    <text x={x + barW / 2} y={y - 6} textAnchor="middle" fontSize="11" fontWeight="700" fill="#111827">{pt.score}</text>
                                                    <text x={x + barW / 2} y="198" textAnchor="middle" fontSize="9.5" fill="#6b7280">{pt.label.slice(0, 9)}</text>
                                                </g>
                                            );
                                        })}
                                    </svg>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Funnel + Aptitude Breakdown */}
                    <div className="row g-4 mb-4">
                        <div className="col-lg-6">
                            <div className="dashboard-panel h-100">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h6 className="panel-title mb-0">Job Application Funnel</h6>
                                    <Link to="/placement/tracker" className="small fw-semibold">Open Tracker →</Link>
                                </div>
                                {FUNNEL_ITEMS.map(({ key, color }) => {
                                    const count = data.placement.statusCounts[key] || 0;
                                    const pct = totalApps ? Math.round((count / totalApps) * 100) : 0;
                                    return (
                                        <div key={key} className="mb-3">
                                            <div className="d-flex justify-content-between small mb-1">
                                                <span>{key}</span>
                                                <strong>{count} ({pct}%)</strong>
                                            </div>
                                            <div className="progress" style={{ height: '8px' }}>
                                                <div className={`progress-bar ${color}`} style={{ width: `${pct}%` }}></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="col-lg-6">
                            <div className="dashboard-panel h-100">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h6 className="panel-title mb-0">Aptitude Category Performance</h6>
                                    <Link to="/practice/aptitude" className="small fw-semibold">Take Test →</Link>
                                </div>
                                {!data.aptitude.categoryBreakdown.length ? (
                                    <p className="text-muted small mb-0">No aptitude tests taken yet. Start a timed test to unlock category analytics!</p>
                                ) : (
                                    data.aptitude.categoryBreakdown.map((cat) => (
                                        <div key={cat.category} className="mb-3">
                                            <div className="d-flex justify-content-between small mb-1">
                                                <span>{cat.category} <span className="text-muted">({cat.attempts}×)</span></span>
                                                <strong>{cat.avgScore}%</strong>
                                            </div>
                                            <div className="progress" style={{ height: '8px' }}>
                                                <div className={`progress-bar ${cat.avgScore >= 70 ? 'bg-success' : cat.avgScore >= 40 ? 'bg-warning' : 'bg-danger'}`} style={{ width: `${cat.avgScore}%` }}></div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Cross-Module Summary */}
                    <div className="dashboard-panel">
                        <h6 className="panel-title">Cross-Module Activity Summary</h6>
                        <div className="row g-3 small">
                            <div className="col-md-4 col-sm-6">
                                <div className="p-3 rounded-3 bg-light border h-100">
                                    <strong className="d-block mb-1"><i className="fa-solid fa-microphone-lines me-1 text-primary"></i>Voice Delivery</strong>
                                    <div>Avg Clarity: <strong>{data.interviews.avgCommunication}/100</strong></div>
                                    <div className="text-muted">Filler words tracked: {data.interviews.totalFillers}</div>
                                </div>
                            </div>
                            <div className="col-md-4 col-sm-6">
                                <div className="p-3 rounded-3 bg-light border h-100">
                                    <strong className="d-block mb-1"><i className="fa-solid fa-route me-1 text-success"></i>Learning Roadmap</strong>
                                    <div>Progress: <strong>{data.career.roadmapPercent}%</strong></div>
                                    <div className="text-muted">{data.career.doneTasks} / {data.career.totalTasks} tasks completed</div>
                                </div>
                            </div>
                            <div className="col-md-4 col-sm-6">
                                <div className="p-3 rounded-3 bg-light border h-100">
                                    <strong className="d-block mb-1"><i className="fa-solid fa-list-check me-1 text-warning"></i>Skill Gap Readiness</strong>
                                    <div>Avg Readiness: <strong>{data.career.avgReadiness}/100</strong></div>
                                    <div className="text-muted">{data.career.skillGapCount} report(s) saved</div>
                                </div>
                            </div>
                            <div className="col-md-4 col-sm-6">
                                <div className="p-3 rounded-3 bg-light border h-100">
                                    <strong className="d-block mb-1"><i className="fa-solid fa-envelope-open-text me-1 text-info"></i>Documents Created</strong>
                                    <div>Resume Drafts: <strong>{data.resume.drafts}</strong></div>
                                    <div className="text-muted">Cover Letters: {data.career.coverLetters}</div>
                                </div>
                            </div>
                            <div className="col-md-4 col-sm-6">
                                <div className="p-3 rounded-3 bg-light border h-100">
                                    <strong className="d-block mb-1"><i className="fa-solid fa-building-columns me-1 text-primary"></i>Campus Placements</strong>
                                    <div>Registered: <strong>{data.placement.campusRegistered}</strong></div>
                                    <div className="text-muted">Selected: {data.placement.campusSelected}</div>
                                </div>
                            </div>
                            <div className="col-md-4 col-sm-6">
                                <div className="p-3 rounded-3 bg-light border h-100">
                                    <strong className="d-block mb-1"><i className="fa-solid fa-users me-1 text-success"></i>Recruiter Portal</strong>
                                    <div>Applied: <strong>{data.placement.recruiterApplied}</strong></div>
                                    <div className="text-muted">Shortlisted/Active: {data.placement.recruiterShortlisted}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </>}
            </div>
        </div>
    );
};

export default AnalyticsReports;
