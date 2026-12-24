import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ScoreCircle from '../components/ScoreCircle.jsx';
import { getPremiumOverview } from '../api/premiumApi.js';
import {
    listMockInterviews,
    startMockInterview,
    getMockInterviewById,
    submitMockInterview,
    deleteMockInterview,
} from '../api/mockInterviewApi.js';
import { formatDate } from '../utils/formatDate.js';

const ROLE_SUGGESTIONS = [
    'MERN Stack Developer',
    'React Developer',
    'Node.js Backend Developer',
    'Python Developer',
    'Data Analyst',
    'Software Engineer',
];

const scoreBadgeClass = (score) => {
    if (score >= 8) return 'bg-success-subtle text-success-emphasis';
    if (score >= 6) return 'bg-primary-subtle text-primary-emphasis';
    if (score >= 4) return 'bg-warning-subtle text-warning-emphasis';
    return 'bg-danger-subtle text-danger-emphasis';
};

const MockInterview = () => {
    const [providers, setProviders] = useState({ groq: false, gemini: false });
    const [premiumCredits, setPremiumCredits] = useState(0);
    const [overviewLoaded, setOverviewLoaded] = useState(false);
    const [provider, setProvider] = useState('groq');
    const [role, setRole] = useState('');
    const [level, setLevel] = useState('Fresher');
    const [category, setCategory] = useState('Mixed');
    const [questionCount, setQuestionCount] = useState(5);

    const [sessions, setSessions] = useState([]);
    const [activeInterview, setActiveInterview] = useState(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    useEffect(() => {
        Promise.allSettled([getPremiumOverview(), listMockInterviews()])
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
                    setSessions(listResult.value?.data?.interviews || []);
                }
                if (overviewResult.status === 'rejected' || listResult.status === 'rejected') {
                    const failed = listResult.status === 'rejected' ? listResult.reason : overviewResult.reason;
                    if (failed?.response?.status === 404) {
                        setError('Mock Interview backend route not found. Restart the backend server (cd server → npm run dev) and refresh.');
                    } else {
                        setError(failed?.response?.data?.message || 'Could not load mock interview workspace. Make sure the backend server is running.');
                    }
                }
            })
            .finally(() => setLoading(false));
    }, []);

    const refreshList = async () => {
        const res = await listMockInterviews();
        setSessions(res.data?.interviews || []);
    };

    const handleStart = async (event) => {
        event.preventDefault();
        if (role.trim().length < 2) {
            setError('Enter a target role (at least 2 characters).');
            return;
        }
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await startMockInterview({
                role: role.trim(),
                level,
                category,
                questionCount: Number(questionCount),
                provider,
            });
            const interview = res.data.interview;
            setActiveInterview(interview);
            if (provider === 'gemini') setPremiumCredits((c) => Math.max(0, c - 1));
            setCurrentIndex(0);
            setAnswers(interview.questions.map(() => ''));
            await refreshList();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not start mock interview. Please try again.');
        } finally {
            setBusy(false);
        }
    };

    const handleOpenSession = async (id) => {
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await getMockInterviewById(id);
            const interview = res.data.interview;
            setActiveInterview(interview);
            setCurrentIndex(0);
            setAnswers(interview.questions.map((q) => q.answer || ''));
        } catch (err) {
            setError(err.response?.data?.message || 'Could not open interview session.');
        } finally {
            setBusy(false);
        }
    };

    const handleSubmitInterview = async () => {
        if (!activeInterview) return;
        const hasAnyAnswer = answers.some((text) => text.trim().length > 0);
        if (!hasAnyAnswer) {
            setError('Please answer at least one question before submitting for AI feedback.');
            return;
        }
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await submitMockInterview(activeInterview._id, answers);
            setActiveInterview(res.data.interview);
            setNotice('Interview evaluated! Review your score and feedback below.');
            await refreshList();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not evaluate answers. Please try again.');
        } finally {
            setBusy(false);
        }
    };

    const handleDeleteSession = async (id) => {
        setError('');
        try {
            await deleteMockInterview(id);
            setSessions((prev) => prev.filter((item) => item._id !== id));
            if (activeInterview?._id === id) {
                setActiveInterview(null);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Could not delete session.');
        }
    };

    const updateAnswer = (index, value) => {
        setAnswers((prev) => prev.map((item, i) => (i === index ? value : item)));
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
    const currentQuestion = activeInterview?.questions?.[currentIndex];
    const progressPct = activeInterview?.questions?.length
        ? Math.round(((currentIndex + 1) / activeInterview.questions.length) * 100)
        : 0;

    return (
        <div className="dashboard-wrapper">
            <div className="container">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="mb-1">
                            <i className="fa-solid fa-comments me-2" style={{ color: 'var(--primary)' }}></i>
                            AI Mock Interview
                        </h2>
                        <p className="text-muted mb-0">
                            Practice role-specific technical and HR questions with instant AI scoring and improvement tips.
                        </p>
                    </div>
                    {activeInterview && (
                        <button
                            type="button"
                            className="btn btn-outline-primary-soft"
                            onClick={() => { setActiveInterview(null); setError(''); setNotice(''); }}
                        >
                            <i className="fa-solid fa-plus me-2"></i>New Interview
                        </button>
                    )}
                </div>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {notice && <div className="alert alert-success" role="status">{notice}</div>}

                {!activeInterview && (
                    <div className="row g-4">
                        <div className="col-lg-7">
                            <div className="dashboard-panel h-100">
                                <h5 className="panel-title">Start a practice session</h5>
                                {!hasAi && overviewLoaded && (
                                    <div className="alert alert-warning small">
                                        Configure <code>GROQ_API_KEY</code> or <code>GEMINI_API_KEY</code> in <code>server/.env</code> to run mock interviews.
                                    </div>
                                )}
                                <form onSubmit={handleStart}>
                                    <label htmlFor="mockRole" className="form-label fw-semibold">Target role</label>
                                    <input
                                        id="mockRole"
                                        type="text"
                                        className="form-control mb-2"
                                        placeholder="e.g. MERN Stack Developer"
                                        value={role}
                                        onChange={(e) => setRole(e.target.value)}
                                        maxLength={120}
                                        required
                                    />
                                    <div className="d-flex flex-wrap gap-2 mb-3">
                                        {ROLE_SUGGESTIONS.map((suggestion) => (
                                            <button
                                                key={suggestion}
                                                type="button"
                                                className={`btn btn-sm rounded-pill ${role === suggestion ? 'btn-primary' : 'btn-outline-secondary'}`}
                                                onClick={() => setRole(suggestion)}
                                            >
                                                {suggestion}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="row g-3 mb-3">
                                        <div className="col-sm-6">
                                            <label htmlFor="mockLevel" className="form-label fw-semibold">Experience level</label>
                                            <select id="mockLevel" className="form-select" value={level} onChange={(e) => setLevel(e.target.value)}>
                                                <option value="Fresher">Fresher</option>
                                                <option value="Intermediate">Intermediate</option>
                                                <option value="Experienced">Experienced</option>
                                            </select>
                                        </div>
                                        <div className="col-sm-6">
                                            <label htmlFor="mockCategory" className="form-label fw-semibold">Interview type</label>
                                            <select id="mockCategory" className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                                                <option value="Mixed">Mixed (Technical + HR)</option>
                                                <option value="Technical">Technical</option>
                                                <option value="HR / Behavioral">HR / Behavioral</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="row g-3 mb-4">
                                        <div className="col-sm-6">
                                            <label htmlFor="mockCount" className="form-label fw-semibold">Questions</label>
                                            <select id="mockCount" className="form-select" value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))}>
                                                <option value={3}>3 questions (Quick)</option>
                                                <option value={5}>5 questions (Standard)</option>
                                                <option value={7}>7 questions (Deep)</option>
                                            </select>
                                        </div>
                                        <div className="col-sm-6">
                                            <label htmlFor="mockProvider" className="form-label fw-semibold">AI Provider</label>
                                            <select id="mockProvider" className="form-select" value={provider} onChange={(e) => setProvider(e.target.value)}>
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
                                            <><span className="spinner-border spinner-border-sm me-2"></span>Generating questions…</>
                                        ) : (
                                            <><i className="fa-solid fa-play me-2"></i>Start Mock Interview</>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>

                        <div className="col-lg-5">
                            <div className="dashboard-panel h-100">
                                <h5 className="panel-title">Past sessions</h5>
                                {!sessions.length ? (
                                    <p className="text-muted mb-0">No mock interviews yet. Start your first practice session on the left.</p>
                                ) : (
                                    sessions.map((item) => (
                                        <div key={item._id} className="border-top py-3 d-flex justify-content-between align-items-center gap-2 flex-wrap">
                                            <div>
                                                <strong className="d-block">{item.role}</strong>
                                                <span className="text-muted small">
                                                    {item.level} · {item.category} · {item.questionCount} Qs · {formatDate(item.createdAt, false)}
                                                </span>
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                                {item.status === 'completed' ? (
                                                    <span className="badge rounded-pill bg-success-subtle text-success-emphasis">{item.overallScore}/100</span>
                                                ) : (
                                                    <span className="badge rounded-pill bg-warning-subtle text-warning-emphasis">In progress</span>
                                                )}
                                                <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleOpenSession(item._id)}>
                                                    {item.status === 'completed' ? 'Report' : 'Resume'}
                                                </button>
                                                <button type="button" className="btn btn-sm btn-outline-danger" aria-label="Delete session" onClick={() => handleDeleteSession(item._id)}>
                                                    <i className="fa-solid fa-trash"></i>
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeInterview && activeInterview.status === 'in_progress' && currentQuestion && (
                    <div className="dashboard-panel">
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                            <div>
                                <span className="badge rounded-pill bg-primary-subtle text-primary-emphasis me-2">{activeInterview.role}</span>
                                <span className="text-muted small">{activeInterview.level} · {activeInterview.category}</span>
                            </div>
                            <strong className="small">Question {currentIndex + 1} of {activeInterview.questions.length}</strong>
                        </div>

                        <div className="progress mb-4" style={{ height: '8px' }}>
                            <div className="progress-bar" role="progressbar" style={{ width: `${progressPct}%` }} aria-valuenow={progressPct} aria-valuemin="0" aria-valuemax="100"></div>
                        </div>

                        <div className="p-4 rounded-4 bg-light border mb-4">
                            <h5 className="fw-bold mb-2">{currentQuestion.question}</h5>
                            {currentQuestion.expectedFocus && (
                                <p className="text-muted small mb-0">
                                    <i className="fa-regular fa-lightbulb me-1 text-warning"></i>
                                    <strong>Focus hint:</strong> {currentQuestion.expectedFocus}
                                </p>
                            )}
                        </div>

                        <label htmlFor="mockAnswer" className="form-label fw-semibold">Your answer</label>
                        <textarea
                            id="mockAnswer"
                            className="form-control mb-2"
                            rows={6}
                            placeholder="Write your answer clearly, including examples where possible..."
                            value={answers[currentIndex] || ''}
                            onChange={(e) => updateAnswer(currentIndex, e.target.value)}
                            maxLength={3000}
                        />
                        <div className="text-end text-muted small mb-4">
                            {(answers[currentIndex] || '').length}/3000 characters
                        </div>

                        <div className="d-flex justify-content-between flex-wrap gap-2">
                            <button
                                type="button"
                                className="btn btn-outline-primary-soft"
                                disabled={currentIndex === 0 || busy}
                                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                            >
                                <i className="fa-solid fa-arrow-left me-2"></i>Previous
                            </button>

                            <div className="d-flex gap-2">
                                {currentIndex < activeInterview.questions.length - 1 ? (
                                    <button
                                        type="button"
                                        className="btn btn-gradient-primary"
                                        disabled={busy}
                                        onClick={() => setCurrentIndex((i) => i + 1)}
                                    >
                                        Next Question<i className="fa-solid fa-arrow-right ms-2"></i>
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        className="btn btn-gradient-primary"
                                        disabled={busy}
                                        onClick={handleSubmitInterview}
                                    >
                                        {busy ? (
                                            <><span className="spinner-border spinner-border-sm me-2"></span>Evaluating answers…</>
                                        ) : (
                                            <><i className="fa-solid fa-wand-magic-sparkles me-2"></i>Finish &amp; Get AI Feedback</>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeInterview && activeInterview.status === 'completed' && (
                    <div className="row g-4">
                        <div className="col-lg-4">
                            <ScoreCircle score={activeInterview.overallScore} />
                            <div className="dashboard-panel mt-4">
                                <h6 className="panel-title">Interview Summary</h6>
                                <p className="text-muted small mb-2">
                                    <strong>{activeInterview.role}</strong> · {activeInterview.level} · {activeInterview.category}
                                </p>
                                <p className="mb-0" style={{ fontSize: '0.92rem' }}>{activeInterview.overallSummary}</p>
                            </div>
                        </div>

                        <div className="col-lg-8">
                            {activeInterview.questions.map((q, index) => (
                                <div key={index} className="dashboard-panel mb-3">
                                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                                        <h6 className="fw-bold mb-0">Q{index + 1}. {q.question}</h6>
                                        <span className={`badge rounded-pill ${scoreBadgeClass(q.score ?? 0)}`}>
                                            {q.score ?? 0}/10
                                        </span>
                                    </div>
                                    <div className="p-3 rounded-3 bg-light border mb-3 small">
                                        <strong className="d-block text-muted mb-1">Your answer:</strong>
                                        {q.answer || <em className="text-muted">No answer submitted.</em>}
                                    </div>
                                    <p className="small mb-2">
                                        <strong className="text-primary">Feedback:</strong> {q.feedback}
                                    </p>
                                    <p className="small mb-0 text-success-emphasis">
                                        <i className="fa-solid fa-arrow-trend-up me-1"></i>
                                        <strong>Improvement tip:</strong> {q.improvement}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MockInterview;
