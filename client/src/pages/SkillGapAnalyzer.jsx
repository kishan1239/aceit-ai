import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ScoreCircle from '../components/ScoreCircle.jsx';
import { getPremiumOverview } from '../api/premiumApi.js';
import {
    listSkillGapReports,
    analyzeSkillGap,
    getSkillGapReportById,
    deleteSkillGapReport,
} from '../api/skillGapApi.js';
import { formatDate } from '../utils/formatDate.js';

const ROLE_CHIPS = ['MERN Stack Developer', 'React Developer', 'Python Developer', 'Data Analyst', 'DevOps Engineer', 'AI / ML Engineer'];
const SKILL_CHIPS = ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'MongoDB', 'Express', 'SQL', 'Python', 'Git', 'REST API', 'TypeScript'];

const priorityBadge = (priority) => {
    if (priority === 'High') return 'bg-danger-subtle text-danger-emphasis';
    if (priority === 'Low') return 'bg-secondary-subtle text-secondary-emphasis';
    return 'bg-warning-subtle text-warning-emphasis';
};

const SkillGapAnalyzer = () => {
    const [providers, setProviders] = useState({ groq: false, gemini: false });
    const [premiumCredits, setPremiumCredits] = useState(0);
    const [overviewLoaded, setOverviewLoaded] = useState(false);
    const [provider, setProvider] = useState('groq');
    const [targetRole, setTargetRole] = useState('');
    const [level, setLevel] = useState('Fresher');
    const [skillsText, setSkillsText] = useState('');
    const [jobDescription, setJobDescription] = useState('');

    const [reports, setReports] = useState([]);
    const [activeReport, setActiveReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.allSettled([getPremiumOverview(), listSkillGapReports()])
            .then(([overviewResult, listResult]) => {
                if (overviewResult.status === 'fulfilled') {
                    const avail = overviewResult.value?.data?.providers || { groq: false, gemini: false };
                    const credits = overviewResult.value?.data?.premiumCredits || 0;
                    setProviders(avail);
                    setPremiumCredits(credits);
                    if (!avail.groq && avail.gemini && credits > 0) setProvider('gemini');
                    setOverviewLoaded(true);
                }
                if (listResult.status === 'fulfilled') {
                    setReports(listResult.value?.data?.reports || []);
                }
                if (overviewResult.status === 'rejected' || listResult.status === 'rejected') {
                    const failed = listResult.status === 'rejected' ? listResult.reason : overviewResult.reason;
                    if (failed?.response?.status === 404) {
                        setError('Skill Gap backend route not found. Restart the backend server (cd server → npm run dev) and refresh.');
                    } else {
                        setError(failed?.response?.data?.message || 'Could not load Skill Gap Analyzer.');
                    }
                }
            })
            .finally(() => setLoading(false));
    }, []);

    const addSkillChip = (skill) => {
        const current = skillsText.split(',').map((s) => s.trim()).filter(Boolean);
        if (current.some((s) => s.toLowerCase() === skill.toLowerCase())) return;
        setSkillsText([...current, skill].join(', '));
    };

    const handleAnalyze = async (event) => {
        event.preventDefault();
        const skills = skillsText.split(',').map((s) => s.trim()).filter(Boolean);
        if (targetRole.trim().length < 2) {
            setError('Enter a target role (at least 2 characters).');
            return;
        }
        if (!skills.length) {
            setError('Add at least one skill you already know.');
            return;
        }
        setBusy(true);
        setError('');
        try {
            const res = await analyzeSkillGap({
                targetRole: targetRole.trim(),
                level,
                currentSkills: skills,
                jobDescription: jobDescription.trim(),
                provider,
            });
            setActiveReport(res.data.report);
            if (provider === 'gemini') setPremiumCredits((c) => Math.max(0, c - 1));
            const listRes = await listSkillGapReports();
            setReports(listRes.data?.reports || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not analyze skill gap. Please try again.');
        } finally {
            setBusy(false);
        }
    };

    const openReport = async (id) => {
        setBusy(true);
        setError('');
        try {
            const res = await getSkillGapReportById(id);
            setActiveReport(res.data.report);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not open report.');
        } finally {
            setBusy(false);
        }
    };

    const deleteReport = async (id) => {
        try {
            await deleteSkillGapReport(id);
            setReports((prev) => prev.filter((item) => item._id !== id));
            if (activeReport?._id === id) setActiveReport(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not delete report.');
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

    const hasAi = providers.groq || providers.gemini;

    return (
        <div className="dashboard-wrapper">
            <div className="container">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="mb-1">
                            <i className="fa-solid fa-list-check me-2" style={{ color: 'var(--primary)' }}></i>
                            Skill Gap Analyzer
                        </h2>
                        <p className="text-muted mb-0">
                            Compare your current skills against any target role and get a prioritized plan to become job-ready.
                        </p>
                    </div>
                    {activeReport && (
                        <button type="button" className="btn btn-outline-primary-soft" onClick={() => setActiveReport(null)}>
                            <i className="fa-solid fa-plus me-2"></i>New Analysis
                        </button>
                    )}
                </div>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}

                {!activeReport ? (
                    <div className="row g-4">
                        <div className="col-lg-7">
                            <div className="dashboard-panel h-100">
                                <h5 className="panel-title">Analyze your skill gap</h5>
                                {!hasAi && overviewLoaded && (
                                    <div className="alert alert-warning small">
                                        Configure <code>GROQ_API_KEY</code> or <code>GEMINI_API_KEY</code> in <code>server/.env</code>.
                                    </div>
                                )}
                                <form onSubmit={handleAnalyze}>
                                    <label htmlFor="gapRole" className="form-label fw-semibold">Target role</label>
                                    <input
                                        id="gapRole"
                                        type="text"
                                        className="form-control mb-2"
                                        placeholder="e.g. MERN Stack Developer"
                                        value={targetRole}
                                        onChange={(e) => setTargetRole(e.target.value)}
                                        maxLength={120}
                                        required
                                    />
                                    <div className="d-flex flex-wrap gap-2 mb-3">
                                        {ROLE_CHIPS.map((role) => (
                                            <button
                                                key={role}
                                                type="button"
                                                className={`btn btn-sm rounded-pill ${targetRole === role ? 'btn-primary' : 'btn-outline-secondary'}`}
                                                onClick={() => setTargetRole(role)}
                                            >
                                                {role}
                                            </button>
                                        ))}
                                    </div>

                                    <label htmlFor="gapSkills" className="form-label fw-semibold">Skills you already know (comma-separated)</label>
                                    <textarea
                                        id="gapSkills"
                                        className="form-control mb-2"
                                        rows={2}
                                        placeholder="e.g. HTML, CSS, JavaScript, React, Git"
                                        value={skillsText}
                                        onChange={(e) => setSkillsText(e.target.value)}
                                        required
                                    />
                                    <div className="d-flex flex-wrap gap-2 mb-3">
                                        {SKILL_CHIPS.map((skill) => (
                                            <button
                                                key={skill}
                                                type="button"
                                                className="btn btn-sm rounded-pill btn-outline-primary"
                                                onClick={() => addSkillChip(skill)}
                                            >
                                                + {skill}
                                            </button>
                                        ))}
                                    </div>

                                    <label htmlFor="gapJd" className="form-label fw-semibold">
                                        Job description <span className="text-muted fw-normal small">(optional, for more accurate match)</span>
                                    </label>
                                    <textarea
                                        id="gapJd"
                                        className="form-control mb-3"
                                        rows={3}
                                        placeholder="Paste a target job description here if you have one..."
                                        value={jobDescription}
                                        onChange={(e) => setJobDescription(e.target.value)}
                                        maxLength={4000}
                                    />

                                    <div className="row g-3 mb-4">
                                        <div className="col-sm-6">
                                            <label htmlFor="gapLevel" className="form-label fw-semibold">Experience level</label>
                                            <select id="gapLevel" className="form-select" value={level} onChange={(e) => setLevel(e.target.value)}>
                                                <option value="Fresher">Fresher</option>
                                                <option value="Intermediate">Intermediate</option>
                                                <option value="Experienced">Experienced</option>
                                            </select>
                                        </div>
                                        <div className="col-sm-6">
                                            <label htmlFor="gapProvider" className="form-label fw-semibold">AI Provider</label>
                                            <select id="gapProvider" className="form-select" value={provider} onChange={(e) => setProvider(e.target.value)}>
                                                <option value="groq" disabled={!providers.groq}>Groq (Free)</option>
                                                <option value="gemini" disabled={!providers.gemini || premiumCredits < 1}>
                                                    Google Gemini (Premium · 1 credit)
                                                </option>
                                            </select>
                                            <div className="form-text">
                                                Gemini is for Premium users only ({premiumCredits} credits left).{' '}
                                                <Link to="/premium">Get credits</Link>
                                            </div>
                                        </div>
                                    </div>

                                    <button type="submit" className="btn btn-gradient-primary btn-lg w-100" disabled={busy || !hasAi}>
                                        {busy ? (
                                            <><span className="spinner-border spinner-border-sm me-2"></span>Analyzing skills…</>
                                        ) : (
                                            <><i className="fa-solid fa-wand-magic-sparkles me-2"></i>Analyze Skill Gap</>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>

                        <div className="col-lg-5">
                            <div className="dashboard-panel h-100">
                                <h5 className="panel-title">Saved reports</h5>
                                {!reports.length ? (
                                    <p className="text-muted mb-0">No skill gap reports yet. Run your first analysis to track your readiness!</p>
                                ) : (
                                    reports.map((item) => (
                                        <div key={item._id} className="border-top py-3 d-flex justify-content-between align-items-center gap-2 flex-wrap">
                                            <div>
                                                <strong className="d-block">{item.targetRole}</strong>
                                                <span className="text-muted small">
                                                    {item.level} · {item.matchedCount} matched · {item.missingCount} missing · {formatDate(item.createdAt, false)}
                                                </span>
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                                <span className="badge rounded-pill bg-primary-subtle text-primary-emphasis">{item.readinessScore}/100</span>
                                                <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => openReport(item._id)}>View</button>
                                                <button type="button" className="btn btn-sm btn-outline-danger" aria-label="Delete report" onClick={() => deleteReport(item._id)}>
                                                    <i className="fa-solid fa-trash"></i>
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="row g-4">
                        <div className="col-lg-4">
                            <ScoreCircle score={activeReport.readinessScore} />
                            <div className="dashboard-panel mt-4">
                                <h6 className="panel-title">Readiness Summary</h6>
                                <p className="text-muted small mb-2">
                                    <strong>{activeReport.targetRole}</strong> · {activeReport.level}
                                </p>
                                <p className="small mb-3">{activeReport.summary}</p>
                                <h6 className="fw-semibold small mb-2">Matched Skills ({activeReport.matchedSkills.length})</h6>
                                <div className="d-flex flex-wrap gap-2">
                                    {activeReport.matchedSkills.length ? activeReport.matchedSkills.map((skill) => (
                                        <span key={skill} className="badge rounded-pill bg-success-subtle text-success-emphasis px-3 py-2">
                                            <i className="fa-solid fa-check me-1"></i>{skill}
                                        </span>
                                    )) : <span className="text-muted small">No direct matches yet.</span>}
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-8">
                            <div className="dashboard-panel mb-4">
                                <h5 className="panel-title">Priority Missing Skills ({activeReport.missingSkills.length})</h5>
                                {!activeReport.missingSkills.length ? (
                                    <p className="text-success mb-0">Great! No major skill gaps detected for this role.</p>
                                ) : (
                                    activeReport.missingSkills.map((item, idx) => (
                                        <div key={idx} className="border-top py-3">
                                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-1">
                                                <strong>{item.skill}</strong>
                                                <div className="d-flex gap-2">
                                                    <span className={`badge rounded-pill ${priorityBadge(item.priority)}`}>{item.priority} priority</span>
                                                    <span className="badge rounded-pill text-bg-light border">~{item.estimatedWeeks} wk{item.estimatedWeeks > 1 ? 's' : ''}</span>
                                                </div>
                                            </div>
                                            <p className="text-muted small mb-0">{item.reason}</p>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="dashboard-panel">
                                <h5 className="panel-title">Recommended Portfolio Projects</h5>
                                {!activeReport.recommendedProjects.length ? (
                                    <p className="text-muted mb-0">No project suggestions returned.</p>
                                ) : (
                                    <ul className="mb-3 ps-3">
                                        {activeReport.recommendedProjects.map((project, idx) => (
                                            <li key={idx} className="mb-2 small">{project}</li>
                                        ))}
                                    </ul>
                                )}
                                <Link to="/resume/builder" className="btn btn-sm btn-outline-primary-soft">
                                    <i className="fa-solid fa-file-pen me-1"></i>Add skills to Resume Builder
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SkillGapAnalyzer;
