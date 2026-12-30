import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout.jsx';
import WelcomeBanner from '../components/WelcomeBanner.jsx';
import { LoadingSheet } from '../components/ui/index.js';
import { getAdminDashboardStats } from '../api/adminApi.js';
import { formatDate } from '../utils/formatDate.js';
import { getScoreColorClass } from '../utils/getScoreColorClass.js';

const currency = (paise) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format((paise || 0) / 100);

const FEED_BADGE = {
    Resume: 'lr-stamp lr-stamp-cobalt lr-stamp-flat',
    'Mock Interview': 'lr-stamp lr-stamp-cobalt lr-stamp-flat',
    'Voice Interview': 'lr-stamp lr-stamp-warn lr-stamp-flat',
    Aptitude: 'lr-stamp lr-stamp-ok lr-stamp-flat',
    Payment: 'lr-stamp lr-stamp-coral lr-stamp-flat',
};

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getAdminDashboardStats()
            .then((res) => { if (res.success) setStats(res.data); })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <AdminLayout>
                <div className="py-3">
                    <LoadingSheet label="Loading platform overview…" />
                </div>
            </AdminLayout>
        );
    }

    const m = stats?.modules || {};
    const moduleCards = [
        { label: 'Mock Interviews', value: m.mockInterviews || 0, sub: `${m.mockCompleted || 0} done · Avg ${m.mockAvgScore || 0}/100`, icon: 'fa-comments', link: '/admin/activity?tab=mock' },
        { label: 'Voice Interviews', value: m.voiceInterviews || 0, sub: `${m.voiceCompleted || 0} done · Clarity ${m.voiceAvgComm || 0}/100`, icon: 'fa-microphone-lines', link: '/admin/activity?tab=voice' },
        { label: 'Skill Gap Reports', value: m.skillGapReports || 0, sub: `Avg Readiness ${m.skillGapAvgReadiness || 0}/100`, icon: 'fa-list-check', link: '/admin/activity?tab=skillgap' },
        { label: 'Learning Roadmaps', value: m.roadmaps || 0, sub: `Overall progress ${m.roadmapPercent || 0}%`, icon: 'fa-route', link: '/admin/activity?tab=roadmap' },
        { label: 'Cover Letters', value: m.coverLetters || 0, sub: `${m.resumeDrafts || 0} resume drafts saved`, icon: 'fa-envelope-open-text', link: '/admin/activity?tab=coverletter' },
        { label: 'Job Tracker Apps', value: m.jobApplications || 0, sub: `${m.jobOffers || 0} offer(s) recorded`, icon: 'fa-briefcase', link: '/admin/activity?tab=tracker' },
        { label: 'Campus Drives', value: m.campusDrives || 0, sub: `${m.campusRegistrations || 0} student registrations`, icon: 'fa-building-columns', link: '/admin/placements' },
        { label: 'Recruiter Jobs', value: m.recruiterJobs || 0, sub: `${m.recruiterApplicants || 0} applicants`, icon: 'fa-users', link: '/admin/activity?tab=recruiter' },
        { label: 'Aptitude Tests', value: m.aptitudeAttempts || 0, sub: `Avg Score ${m.aptitudeAvgScore || 0}%`, icon: 'fa-clipboard-question', link: '/admin/activity?tab=aptitude' },
        { label: 'Student Feedback', value: m.feedbackCount || 0, sub: `${m.newFeedbackCount || 0} new unread`, icon: 'fa-comment-dots', link: '/admin/feedback' },
    ];

    return (
        <AdminLayout>
            <WelcomeBanner
                badge="Admin Command Center · Live"
                title="Platform"
                highlight="Overview"
                subtitle="Monitor every student, resume, mock & voice interview, aptitude test, placement drive, and UPI payment in real time."
                actionTo="/admin/activity"
                actionLabel="Inspect All Modules"
                actionIcon="fa-layer-group"
                secondaryTo="/admin/payments"
                secondaryLabel={`Payments (${m.pendingPayments || 0} pending)`}
            />

            {m.pendingPayments > 0 && (
                <div className="alert alert-warning d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                    <span>
                        <i className="fa-solid fa-triangle-exclamation me-2"></i>
                        <strong>{m.pendingPayments} UPI payment(s)</strong> waiting for your UTR verification &amp; approval.
                    </span>
                    <Link to="/admin/payments" className="btn btn-sm btn-warning fw-semibold">Review Payments</Link>
                </div>
            )}

            {/* Top KPI Cards */}
            <div className="row g-4 mb-4">
                <div className="col-lg-3 col-md-6">
                    <div className="stat-card">
                        <div className="stat-icon"><i className="fa-solid fa-users"></i></div>
                        <div>
                            <p className="stat-label mb-0">Total Students</p>
                            <h4 className="stat-value">{stats?.totalUsers || 0}</h4>
                            <span className="text-muted small">+{stats?.newUsersToday || 0} today</span>
                        </div>
                    </div>
                </div>
                <div className="col-lg-3 col-md-6">
                    <div className="stat-card">
                        <div className="stat-icon"><i className="fa-solid fa-file-lines"></i></div>
                        <div>
                            <p className="stat-label mb-0">Resumes Analyzed</p>
                            <h4 className="stat-value">{stats?.totalResumes || 0}</h4>
                            <span className="text-muted small">Avg ATS: {stats?.platformAvgScore || 0}/100</span>
                        </div>
                    </div>
                </div>
                <div className="col-lg-3 col-md-6">
                    <div className="stat-card">
                        <div className="stat-icon"><i className="fa-solid fa-indian-rupee-sign"></i></div>
                        <div>
                            <p className="stat-label mb-0">Confirmed Revenue</p>
                            <h4 className="stat-value">{currency(m.confirmedRevenuePaise)}</h4>
                            <span className="text-muted small">{m.paidPayments || 0} paid orders</span>
                        </div>
                    </div>
                </div>
                <div className="col-lg-3 col-md-6">
                    <div className="stat-card">
                        <div className="stat-icon"><i className="fa-solid fa-hourglass-half"></i></div>
                        <div>
                            <p className="stat-label mb-0">Pending UPI Approvals</p>
                            <h4 className="stat-value">{m.pendingPayments || 0}</h4>
                            <Link to="/admin/payments" className="small fw-semibold" style={{ color: 'var(--lr-coral-dark)' }}>Manage →</Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* All Platform Modules Grid */}
            <div className="dashboard-panel mb-4">
                <h6 className="panel-title">All Platform Modules (Live Usage)</h6>
                <div className="row g-3">
                    {moduleCards.map((card) => (
                        <div className="col-xl-3 col-lg-4 col-md-6" key={card.label}>
                            <Link to={card.link} className="ace-module-tile h-100">
                                <span className="ace-module-tile-icon">
                                    <i className={`fa-solid ${card.icon}`} aria-hidden="true"></i>
                                </span>
                                <div className="min-w-0">
                                    <div className="text-muted small fw-semibold text-truncate">{card.label}</div>
                                    <div className="fs-4 fw-bold lh-sm stat-value">{card.value}</div>
                                    <div className="text-muted" style={{ fontSize: '0.73rem' }}>{card.sub}</div>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            </div>

            <div className="row g-4">
                {/* Live Cross-Module Feed */}
                <div className="col-lg-5">
                    <div className="dashboard-panel h-100">
                        <h6 className="panel-title">Live Platform Activity</h6>
                        {!stats?.recentFeed?.length ? (
                            <p className="text-muted small mb-0">No platform activity yet.</p>
                        ) : (
                            stats.recentFeed.map((item, idx) => (
                                <Link key={idx} to={item.link} className="text-decoration-none text-reset d-block lr-feed-row">
                                    <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                                        <span className={FEED_BADGE[item.type] || 'lr-stamp lr-stamp-cobalt lr-stamp-flat'}>{item.type}</span>
                                        <span className="text-muted" style={{ fontSize: '0.73rem' }}>{formatDate(item.date)}</span>
                                    </div>
                                    <div className="small">
                                        <strong>{item.userName}</strong> — <span className="text-muted">{item.detail}</span>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>

                {/* Recent Resumes Table */}
                <div className="col-lg-7">
                    <div className="dashboard-panel h-100">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="panel-title mb-0">Recent Resume Analyses</h6>
                            <Link to="/admin/resumes" className="small fw-semibold" style={{ color: 'var(--lr-cobalt)' }}>View All →</Link>
                        </div>

                        {!stats?.recentActivity?.length ? (
                            <p className="text-muted text-center py-4 mb-0">No resume analyses yet.</p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table admin-table mb-0">
                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            <th>Resume</th>
                                            <th>Score</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stats.recentActivity.map((activity) => (
                                            <tr key={activity._id}>
                                                <td>
                                                    <div className="fw-semibold">{activity.user?.name}</div>
                                                    <div className="text-muted small">{activity.user?.email}</div>
                                                </td>
                                                <td className="small">{activity.resumeName}</td>
                                                <td>
                                                    <span className={`badge-score ${getScoreColorClass(activity.atsScore)}`}>
                                                        {activity.atsScore}/100
                                                    </span>
                                                </td>
                                                <td className="text-muted small">{formatDate(activity.created_at, false)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminDashboard;
