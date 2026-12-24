import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPremiumOverview } from '../api/premiumApi.js';
import {
    listRoadmaps,
    generateRoadmap,
    getRoadmapById,
    toggleRoadmapTask,
    deleteRoadmap,
} from '../api/roadmapApi.js';
import { formatDate } from '../utils/formatDate.js';

const ROLE_CHIPS = ['MERN Stack Developer', 'React Developer', 'Python Developer', 'Data Analyst', 'Java Full Stack', 'AI / ML Engineer'];

const getProgress = (weeks = []) => {
    let total = 0;
    let done = 0;
    weeks.forEach((w) => (w.tasks || []).forEach((t) => {
        total += 1;
        if (t.completed) done += 1;
    }));
    return { total, done, percent: total ? Math.round((done / total) * 100) : 0 };
};

const LearningRoadmap = () => {
    const [providers, setProviders] = useState({ groq: false, gemini: false });
    const [premiumCredits, setPremiumCredits] = useState(0);
    const [overviewLoaded, setOverviewLoaded] = useState(false);
    const [provider, setProvider] = useState('groq');
    const [targetRole, setTargetRole] = useState('');
    const [level, setLevel] = useState('Beginner');
    const [weeksCount, setWeeksCount] = useState(4);
    const [dailyHours, setDailyHours] = useState(2);
    const [focusAreas, setFocusAreas] = useState('');

    const [roadmaps, setRoadmaps] = useState([]);
    const [active, setActive] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.allSettled([getPremiumOverview(), listRoadmaps()])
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
                    setRoadmaps(listResult.value?.data?.roadmaps || []);
                }
                if (overviewResult.status === 'rejected' || listResult.status === 'rejected') {
                    const failed = listResult.status === 'rejected' ? listResult.reason : overviewResult.reason;
                    if (failed?.response?.status === 404) {
                        setError('Learning Roadmap backend route not found. Restart the backend server (cd server → npm run dev) and refresh.');
                    } else {
                        setError(failed?.response?.data?.message || 'Could not load Learning Roadmap.');
                    }
                }
            })
            .finally(() => setLoading(false));
    }, []);

    const refreshList = async () => {
        const res = await listRoadmaps();
        setRoadmaps(res.data?.roadmaps || []);
    };

    const handleGenerate = async (event) => {
        event.preventDefault();
        if (targetRole.trim().length < 2) {
            setError('Enter a target role (at least 2 characters).');
            return;
        }
        setBusy(true);
        setError('');
        try {
            const res = await generateRoadmap({
                targetRole: targetRole.trim(),
                level,
                weeksCount: Number(weeksCount),
                dailyHours: Number(dailyHours),
                focusAreas: focusAreas.trim(),
                provider,
            });
            setActive(res.data.roadmap);
            if (provider === 'gemini') setPremiumCredits((c) => Math.max(0, c - 1));
            await refreshList();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not generate roadmap.');
        } finally {
            setBusy(false);
        }
    };

    const openRoadmap = async (id) => {
        setBusy(true);
        setError('');
        try {
            const res = await getRoadmapById(id);
            setActive(res.data.roadmap);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not open roadmap.');
        } finally {
            setBusy(false);
        }
    };

    const handleToggle = async (weekIndex, taskIndex, nextValue) => {
        if (!active) return;
        const optimistic = {
            ...active,
            weeks: active.weeks.map((week, wIdx) => wIdx !== weekIndex ? week : ({
                ...week,
                tasks: week.tasks.map((task, tIdx) => tIdx !== taskIndex ? task : ({ ...task, completed: nextValue })),
            })),
        };
        setActive(optimistic);
        try {
            const res = await toggleRoadmapTask(active._id, weekIndex, taskIndex, nextValue);
            setActive(res.data.roadmap);
            setRoadmaps((prev) => prev.map((item) => item._id === active._id ? { ...item, progress: res.data.progress } : item));
        } catch {
            setError('Could not save task progress. Please try again.');
            setActive(active);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteRoadmap(id);
            setRoadmaps((prev) => prev.filter((item) => item._id !== id));
            if (active?._id === id) setActive(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not delete roadmap.');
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
    const progress = active ? getProgress(active.weeks) : { total: 0, done: 0, percent: 0 };

    return (
        <div className="dashboard-wrapper">
            <div className="container">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="mb-1">
                            <i className="fa-solid fa-route me-2" style={{ color: 'var(--primary)' }}></i>
                            Learning Roadmap
                        </h2>
                        <p className="text-muted mb-0">
                            Generate a personalized week-by-week study plan and check off tasks as you progress.
                        </p>
                    </div>
                    {active && (
                        <button type="button" className="btn btn-outline-primary-soft" onClick={() => setActive(null)}>
                            <i className="fa-solid fa-plus me-2"></i>New Roadmap
                        </button>
                    )}
                </div>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}

                {!active ? (
                    <div className="row g-4">
                        <div className="col-lg-7">
                            <div className="dashboard-panel h-100">
                                <h5 className="panel-title">Create your roadmap</h5>
                                {!hasAi && overviewLoaded && (
                                    <div className="alert alert-warning small">
                                        Configure <code>GROQ_API_KEY</code> or <code>GEMINI_API_KEY</code> in <code>server/.env</code>.
                                    </div>
                                )}
                                <form onSubmit={handleGenerate}>
                                    <label htmlFor="roadRole" className="form-label fw-semibold">Target role</label>
                                    <input
                                        id="roadRole"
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

                                    <div className="row g-3 mb-3">
                                        <div className="col-sm-4">
                                            <label htmlFor="roadLevel" className="form-label fw-semibold">Current level</label>
                                            <select id="roadLevel" className="form-select" value={level} onChange={(e) => setLevel(e.target.value)}>
                                                <option value="Beginner">Beginner</option>
                                                <option value="Intermediate">Intermediate</option>
                                                <option value="Advanced">Advanced</option>
                                            </select>
                                        </div>
                                        <div className="col-sm-4">
                                            <label htmlFor="roadWeeks" className="form-label fw-semibold">Duration</label>
                                            <select id="roadWeeks" className="form-select" value={weeksCount} onChange={(e) => setWeeksCount(Number(e.target.value))}>
                                                <option value={2}>2 weeks</option>
                                                <option value={4}>4 weeks</option>
                                                <option value={6}>6 weeks</option>
                                                <option value={8}>8 weeks</option>
                                                <option value={12}>12 weeks</option>
                                            </select>
                                        </div>
                                        <div className="col-sm-4">
                                            <label htmlFor="roadHours" className="form-label fw-semibold">Hours / day</label>
                                            <select id="roadHours" className="form-select" value={dailyHours} onChange={(e) => setDailyHours(Number(e.target.value))}>
                                                <option value={1}>1 hr/day</option>
                                                <option value={2}>2 hrs/day</option>
                                                <option value={3}>3 hrs/day</option>
                                                <option value={4}>4 hrs/day</option>
                                                <option value={6}>6 hrs/day</option>
                                            </select>
                                        </div>
                                    </div>

                                    <label htmlFor="roadFocus" className="form-label fw-semibold">
                                        Focus areas or weak skills <span className="text-muted fw-normal small">(optional)</span>
                                    </label>
                                    <textarea
                                        id="roadFocus"
                                        className="form-control mb-3"
                                        rows={2}
                                        placeholder="e.g. DSA, Docker, System Design, Authentication, Deployment..."
                                        value={focusAreas}
                                        onChange={(e) => setFocusAreas(e.target.value)}
                                        maxLength={500}
                                    />

                                    <label htmlFor="roadProvider" className="form-label fw-semibold">AI Provider</label>
                                    <select id="roadProvider" className="form-select mb-1" value={provider} onChange={(e) => setProvider(e.target.value)}>
                                        <option value="groq" disabled={!providers.groq}>Groq (Free)</option>
                                        <option value="gemini" disabled={!providers.gemini || premiumCredits < 1}>
                                            Google Gemini (Premium · 1 credit)
                                        </option>
                                    </select>
                                    <div className="form-text mb-4">
                                        Gemini is for Premium users only ({premiumCredits} credits left).{' '}
                                        <Link to="/premium">Get credits</Link>
                                    </div>

                                    <button type="submit" className="btn btn-gradient-primary btn-lg w-100" disabled={busy || !hasAi}>
                                        {busy ? (
                                            <><span className="spinner-border spinner-border-sm me-2"></span>Building roadmap…</>
                                        ) : (
                                            <><i className="fa-solid fa-route me-2"></i>Generate Learning Roadmap</>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>

                        <div className="col-lg-5">
                            <div className="dashboard-panel h-100">
                                <h5 className="panel-title">Your roadmaps</h5>
                                {!roadmaps.length ? (
                                    <p className="text-muted mb-0">No roadmaps saved yet. Generate your first personalized plan!</p>
                                ) : (
                                    roadmaps.map((item) => (
                                        <div key={item._id} className="border-top py-3">
                                            <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                                                <div>
                                                    <strong className="d-block">{item.title}</strong>
                                                    <span className="text-muted small">
                                                        {item.level} · {item.weeksCount} wks · {item.dailyHours}h/day · {formatDate(item.createdAt, false)}
                                                    </span>
                                                </div>
                                                <div className="d-flex gap-2">
                                                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => openRoadmap(item._id)}>Open</button>
                                                    <button type="button" className="btn btn-sm btn-outline-danger" aria-label="Delete roadmap" onClick={() => handleDelete(item._id)}>
                                                        <i className="fa-solid fa-trash"></i>
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="progress flex-grow-1" style={{ height: '6px' }}>
                                                    <div className="progress-bar bg-success" style={{ width: `${item.progress?.percent || 0}%` }}></div>
                                                </div>
                                                <span className="small text-muted">{item.progress?.percent || 0}%</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="dashboard-panel mb-4">
                            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-2">
                                <div>
                                    <h4 className="fw-bold mb-1">{active.title}</h4>
                                    <p className="text-muted small mb-0">
                                        {active.targetRole} · {active.level} · {active.weeksCount} weeks · {active.dailyHours} hrs/day
                                    </p>
                                </div>
                                <span className="badge rounded-pill bg-success-subtle text-success-emphasis px-3 py-2 fs-6">
                                    {progress.done}/{progress.total} tasks ({progress.percent}%)
                                </span>
                            </div>
                            {active.summary && <p className="small mb-3">{active.summary}</p>}
                            <div className="progress" style={{ height: '10px' }}>
                                <div className="progress-bar bg-success" role="progressbar" style={{ width: `${progress.percent}%` }} aria-valuenow={progress.percent} aria-valuemin="0" aria-valuemax="100"></div>
                            </div>
                        </div>

                        <div className="row g-4">
                            {active.weeks.map((week, wIndex) => {
                                const weekDone = week.tasks.filter((t) => t.completed).length;
                                const isComplete = weekDone === week.tasks.length && week.tasks.length > 0;
                                return (
                                    <div className="col-lg-6" key={wIndex}>
                                        <div className={`dashboard-panel h-100 ${isComplete ? 'border border-success' : ''}`}>
                                            <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                                                <div>
                                                    <span className="badge rounded-pill bg-primary-subtle text-primary-emphasis mb-1">Week {week.week}</span>
                                                    <h5 className="fw-bold mb-0">{week.theme}</h5>
                                                </div>
                                                <span className={`badge rounded-pill ${isComplete ? 'bg-success-subtle text-success-emphasis' : 'text-bg-light border'}`}>
                                                    {weekDone}/{week.tasks.length}
                                                </span>
                                            </div>
                                            {week.milestone && (
                                                <p className="text-muted small mb-3">
                                                    <i className="fa-solid fa-flag-checkered me-1 text-success"></i>
                                                    <strong>Milestone:</strong> {week.milestone}
                                                </p>
                                            )}

                                            {week.tasks.map((task, tIndex) => (
                                                <label
                                                    key={tIndex}
                                                    className={`d-flex align-items-start gap-3 p-3 rounded-3 border mb-2 ${task.completed ? 'bg-success-subtle border-success-subtle' : 'bg-light'}`}
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input mt-1 flex-shrink-0"
                                                        checked={Boolean(task.completed)}
                                                        onChange={(e) => handleToggle(wIndex, tIndex, e.target.checked)}
                                                    />
                                                    <div>
                                                        <strong className={`d-block small ${task.completed ? 'text-decoration-line-through text-muted' : ''}`}>
                                                            {task.title}
                                                        </strong>
                                                        {task.description && <p className="text-muted small mb-1">{task.description}</p>}
                                                        {task.resourceHint && (
                                                            <span className="badge text-bg-light border fw-normal">
                                                                <i className="fa-solid fa-book-open me-1"></i>{task.resourceHint}
                                                            </span>
                                                        )}
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default LearningRoadmap;
