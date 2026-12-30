import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getDashboardStats } from '../api/resumeApi.js';
import { formatDate } from '../utils/formatDate.js';
import { getScoreColorClass } from '../utils/getScoreColorClass.js';
import WelcomeBanner from '../components/WelcomeBanner.jsx';
import { LoadingSheet } from '../components/ui/index.js';

const QUICK_MODULES = [
    { to: '/resume/upload', title: 'AI Resume Analyzer', sub: 'ATS score & keywords', icon: 'fa-file-arrow-up', tone: '' },
    { to: '/resume/builder', title: 'AI Resume Builder', sub: 'Templates & PDF print', icon: 'fa-file-pen', tone: 'tone-mint' },
    { to: '/interview/mock', title: 'AI Mock Interview', sub: 'Q&A + AI evaluation', icon: 'fa-comments', tone: 'tone-violet' },
    { to: '/interview/voice', title: 'Voice Interview', sub: 'Speak live with mic', icon: 'fa-microphone-lines', tone: 'tone-rose' },
    { to: '/career/skill-gap', title: 'Skill Gap Analyzer', sub: 'Role readiness check', icon: 'fa-list-check', tone: 'tone-amber' },
    { to: '/career/roadmap', title: 'Learning Roadmap', sub: 'Weekly study tracker', icon: 'fa-route', tone: 'tone-mint' },
    { to: '/resume/cover-letter', title: 'Cover Letters', sub: 'Tailored & editable', icon: 'fa-envelope-open-text', tone: '' },
    { to: '/placement/tracker', title: 'Job Tracker', sub: 'Applications & offers', icon: 'fa-briefcase', tone: 'tone-amber' },
    { to: '/placement/campus', title: 'Campus Placements', sub: 'Drives & results', icon: 'fa-building-columns', tone: 'tone-violet' },
    { to: '/placement/recruiter', title: 'Recruiter Portal', sub: 'Post or apply to roles', icon: 'fa-users', tone: '' },
    { to: '/practice/aptitude', title: 'Aptitude Test', sub: 'Timed MCQs & solutions', icon: 'fa-clipboard-question', tone: 'tone-rose' },
    { to: '/analytics', title: 'Analytics & Reports', sub: 'Charts & CSV export', icon: 'fa-chart-line', tone: 'tone-mint' },
];

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalResumes: 0,
        avgScore: 0,
        bestScore: 0,
        monthTotal: 0,
        recentResumes: [],
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getDashboardStats()
            .then((res) => { if (res.success) setStats(res.data); })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="dashboard-wrapper">
                <div className="container py-3">
                    <LoadingSheet label="Opening your student dashboard…" />
                </div>
            </div>
        );
    }

    const firstName = user?.name?.split(' ')[0] || 'Student';

    return (
        <div className="dashboard-wrapper">
            <div className="container">
                <WelcomeBanner
                    badge="Career Workspace · 15 Modules Active"
                    title="Welcome back,"
                    highlight={`${firstName}!`}
                    subtitle="Your AI career studio — analyze resumes, practice voice & mock interviews, track placements, and measure your readiness."
                    actionTo="/resume/upload"
                    actionLabel="Analyze Resume"
                    actionIcon="fa-wand-magic-sparkles"
                    secondaryTo="/analytics"
                    secondaryLabel="View Analytics"
                />

                {/* KPI Stats */}
                <div className="row g-4 mb-4">
                    <div className="col-lg-3 col-md-6">
                        <div className="stat-card">
                            <div className="stat-icon bg-blue"><i className="fa-solid fa-file-lines"></i></div>
                            <div>
                                <p className="stat-label mb-0">Total Resumes</p>
                                <h4 className="stat-value">{stats.totalResumes}</h4>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-3 col-md-6">
                        <div className="stat-card">
                            <div className="stat-icon bg-green"><i className="fa-solid fa-chart-simple"></i></div>
                            <div>
                                <p className="stat-label mb-0">Average ATS Score</p>
                                <h4 className="stat-value">{stats.avgScore}/100</h4>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-3 col-md-6">
                        <div className="stat-card">
                            <div className="stat-icon bg-purple"><i className="fa-solid fa-trophy"></i></div>
                            <div>
                                <p className="stat-label mb-0">Best Score</p>
                                <h4 className="stat-value">{stats.bestScore}/100</h4>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-3 col-md-6">
                        <div className="stat-card">
                            <div className="stat-icon bg-orange"><i className="fa-solid fa-calendar-days"></i></div>
                            <div>
                                <p className="stat-label mb-0">This Month</p>
                                <h4 className="stat-value">{stats.monthTotal}</h4>
                            </div>
                        </div>
                    </div>
                </div>

                {/* All Tools Quick-Launch Grid */}
                <div className="dashboard-panel mb-4">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <h6 className="panel-title mb-0">Launch Career Studio Modules</h6>
                        <Link to="/premium" className="badge rounded-pill bg-primary-subtle text-primary-emphasis px-3 py-2 text-decoration-none">
                            <i className="fa-solid fa-crown me-1"></i>Upgrade / Buy Credits
                        </Link>
                    </div>
                    <div className="row g-3">
                        {QUICK_MODULES.map((mod, idx) => (
                            <div className="col-xl-3 col-lg-4 col-md-6" key={mod.to}>
                                <Link to={mod.to} className="ace-module-tile" style={{ '--ace-delay': `${Math.min(idx * 35, 350)}ms` }}>
                                    <span className={`ace-module-tile-icon ${mod.tone}`}>
                                        <i className={`fa-solid ${mod.icon}`} aria-hidden="true"></i>
                                    </span>
                                    <div className="min-w-0">
                                        <strong className="d-block small text-truncate">{mod.title}</strong>
                                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>{mod.sub}</span>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="row g-4">
                    {/* Recent Analyses */}
                    <div className="col-lg-8">
                        <div className="dashboard-panel h-100">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="panel-title mb-0">Recent Resume Analyses</h6>
                                <Link to="/resume/history" className="small fw-semibold" style={{ color: 'var(--lr-cobalt)' }}>
                                    View All <i className="fa-solid fa-arrow-right ms-1"></i>
                                </Link>
                            </div>

                            {stats.recentResumes.length === 0 ? (
                                <div className="text-center py-5">
                                    <i className="fa-solid fa-file-circle-question mb-3" style={{ fontSize: '2.5rem', color: 'var(--gray-300)' }}></i>
                                    <p className="text-muted mb-3">You haven&apos;t analyzed any resumes yet.</p>
                                    <Link to="/resume/upload" className="btn btn-gradient-primary btn-sm">
                                        <i className="fa-solid fa-file-arrow-up me-2"></i>Upload Your First Resume
                                    </Link>
                                </div>
                            ) : (
                                stats.recentResumes.map((item) => (
                                    <Link
                                        key={item._id}
                                        to={`/resume/result/${item._id}`}
                                        className="text-decoration-none"
                                    >
                                        <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
                                            <div className="d-flex align-items-center gap-3">
                                                <i className="fa-solid fa-file-pdf" style={{ color: 'var(--danger)', fontSize: '1.3rem' }}></i>
                                                <div>
                                                    <p className="mb-0 text-dark fw-semibold">{item.resumeName}</p>
                                                    <span className="text-muted small">{formatDate(item.created_at)}</span>
                                                </div>
                                            </div>
                                            <span className={`badge-score ${getScoreColorClass(item.atsScore)}`}>
                                                {item.atsScore}/100
                                            </span>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Account Snapshot */}
                    <div className="col-lg-4">
                        <div className="dashboard-panel h-100">
                            <h6 className="panel-title">Account Snapshot</h6>
                            <p className="text-muted small mb-2"><i className="fa-solid fa-user me-2" style={{ color: 'var(--lr-cobalt)' }}></i>{user?.name}</p>
                            <p className="text-muted small mb-2"><i className="fa-solid fa-envelope me-2" style={{ color: 'var(--lr-cobalt)' }}></i>{user?.email}</p>
                            {(user?.createdAt || user?.created_at) ? (
                                <p className="text-muted small mb-4">
                                    <i className="fa-solid fa-calendar me-2" style={{ color: 'var(--lr-cobalt)' }}></i>
                                    Joined {formatDate(user.createdAt || user.created_at, false)}
                                </p>
                            ) : (
                                <div className="mb-3"></div>
                            )}
                            <div className="d-grid gap-2">
                                <Link to="/profile" className="btn btn-outline-primary-soft btn-sm">
                                    <i className="fa-solid fa-id-card me-2"></i>View Profile &amp; Credits
                                </Link>
                                <Link to="/resume/history" className="btn btn-outline-primary-soft btn-sm">
                                    <i className="fa-solid fa-clock-rotate-left me-2"></i>Full Resume History
                                </Link>
                                <Link to="/feedback" className="btn btn-outline-primary-soft btn-sm">
                                    <i className="fa-solid fa-comment-dots me-2"></i>Share Feedback
                                </Link>
                                <Link to="/premium" className="btn btn-gradient-primary btn-sm">
                                    <i className="fa-solid fa-ticket me-2"></i>Premium AI Credits
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
