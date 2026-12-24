import { useCallback, useEffect, useRef, useState } from 'react';
import ScoreCircle from '../components/ScoreCircle.jsx';
import {
    startAptitudeTest,
    submitAptitudeTest,
    listAptitudeAttempts,
    getAptitudeAttemptById,
} from '../api/aptitudeApi.js';
import { formatDate } from '../utils/formatDate.js';

const CATEGORIES = [
    { value: 'Mixed', label: 'Mixed (All Topics)', desc: 'Balanced practice from Quant, Logical, Verbal & CS' },
    { value: 'Quantitative', label: 'Quantitative', desc: 'Percentages, ratios, work, speed, SI, probability' },
    { value: 'Logical', label: 'Logical Reasoning', desc: 'Series, coding, directions, syllogisms, patterns' },
    { value: 'Verbal', label: 'Verbal Ability', desc: 'Synonyms, antonyms, grammar, idioms & spelling' },
    { value: 'Technical', label: 'Technical / CS', desc: 'DSA, SQL, HTTP, OOP, Git & MongoDB basics' },
];

const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const AptitudeTest = () => {
    const [category, setCategory] = useState('Mixed');
    const [questionCount, setQuestionCount] = useState(8);

    const [history, setHistory] = useState([]);
    const [mode, setMode] = useState('setup'); // 'setup' | 'quiz' | 'result'
    const [questions, setQuestions] = useState([]);
    const [selectedMap, setSelectedMap] = useState({});
    const [currentIdx, setCurrentIdx] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const [totalTime, setTotalTime] = useState(0);
    const [result, setResult] = useState(null);

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const submittingRef = useRef(false);
    const stateRef = useRef({ category: 'Mixed', questions: [], selectedMap: {}, totalTime: 0, timeLeft: 0 });
    stateRef.current = { category, questions, selectedMap, totalTime, timeLeft };

    useEffect(() => {
        listAptitudeAttempts()
            .then((res) => setHistory(res.data?.attempts || []))
            .catch((err) => {
                if (err?.response?.status === 404) {
                    setError('Aptitude Test backend route not found. Restart the backend server (cd server → npm run dev) and refresh.');
                } else {
                    setError(err.response?.data?.message || 'Could not load aptitude history.');
                }
            })
            .finally(() => setLoading(false));
    }, []);

    const handleFinish = useCallback(async () => {
        if (submittingRef.current) return;
        submittingRef.current = true;
        setBusy(true);
        setError('');
        try {
            const snap = stateRef.current;
            const answers = snap.questions.map((q) => ({
                questionId: q.id,
                selectedIndex: Number.isInteger(snap.selectedMap[q.id]) ? snap.selectedMap[q.id] : -1,
            }));
            const durationSeconds = Math.max(1, snap.totalTime - snap.timeLeft);
            const res = await submitAptitudeTest({ category: snap.category, answers, durationSeconds });
            setResult(res.data.attempt);
            setMode('result');
            const hist = await listAptitudeAttempts();
            setHistory(hist.data?.attempts || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not submit aptitude test.');
        } finally {
            setBusy(false);
            submittingRef.current = false;
        }
    }, []);

    // Live countdown timer during active quiz
    useEffect(() => {
        if (mode !== 'quiz') return undefined;
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleFinish();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [mode, handleFinish]);

    const handleStart = async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            const res = await startAptitudeTest({ category, questionCount: Number(questionCount) });
            setQuestions(res.data.questions);
            setSelectedMap({});
            setCurrentIdx(0);
            setTotalTime(res.data.timeLimitSeconds);
            setTimeLeft(res.data.timeLimitSeconds);
            setMode('quiz');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not start test.');
        } finally {
            setBusy(false);
        }
    };

    const handleOpenAttempt = async (id) => {
        setBusy(true);
        setError('');
        try {
            const res = await getAptitudeAttemptById(id);
            setResult(res.data.attempt);
            setMode('result');
        } catch {
            setError('Could not load past attempt.');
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

    const currentQ = questions[currentIdx];
    const answeredCount = questions.filter((q) => Number.isInteger(selectedMap[q.id])).length;

    return (
        <div className="dashboard-wrapper">
            <div className="container">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="mb-1">
                            <i className="fa-solid fa-clipboard-question me-2" style={{ color: 'var(--primary)' }}></i>
                            Aptitude Test
                        </h2>
                        <p className="text-muted mb-0">Practice timed placement MCQs with instant server-side scoring and detailed explanations.</p>
                    </div>
                    {mode !== 'setup' && (
                        <button type="button" className="btn btn-outline-primary-soft" disabled={busy} onClick={() => { setMode('setup'); setResult(null); setError(''); }}>
                            <i className="fa-solid fa-arrow-rotate-left me-2"></i>New Test
                        </button>
                    )}
                </div>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}

                {mode === 'setup' && (
                    <div className="row g-4">
                        <div className="col-lg-7">
                            <div className="dashboard-panel h-100">
                                <h5 className="panel-title">Start a timed test</h5>
                                <form onSubmit={handleStart}>
                                    <label className="form-label fw-semibold">Choose category</label>
                                    <div className="row g-2 mb-3">
                                        {CATEGORIES.map((item) => (
                                            <div className="col-sm-6" key={item.value}>
                                                <button
                                                    type="button"
                                                    className={`w-100 text-start p-3 rounded-3 border ${category === item.value ? 'border-primary bg-primary-subtle' : 'bg-light'}`}
                                                    onClick={() => {
                                                        setCategory(item.value);
                                                        if (item.value !== 'Mixed' && questionCount > 8) setQuestionCount(8);
                                                    }}
                                                >
                                                    <strong className="d-block small">{item.label}</strong>
                                                    <span className="text-muted" style={{ fontSize: '0.76rem' }}>{item.desc}</span>
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    <label htmlFor="aptCount" className="form-label fw-semibold">Number of questions (1 min each)</label>
                                    <select id="aptCount" className="form-select mb-4" value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))}>
                                        <option value={5}>5 questions (5 min)</option>
                                        <option value={8}>8 questions (8 min)</option>
                                        {category === 'Mixed' && <option value={12}>12 questions (12 min)</option>}
                                        {category === 'Mixed' && <option value={16}>16 questions (16 min)</option>}
                                    </select>

                                    <button type="submit" className="btn btn-gradient-primary btn-lg w-100" disabled={busy}>
                                        <i className="fa-solid fa-play me-2"></i>Start Aptitude Test
                                    </button>
                                </form>
                            </div>
                        </div>

                        <div className="col-lg-5">
                            <div className="dashboard-panel h-100">
                                <h5 className="panel-title">Past attempts</h5>
                                {!history.length ? (
                                    <p className="text-muted mb-0">No attempts yet. Take your first test to track accuracy!</p>
                                ) : (
                                    history.map((item) => (
                                        <div key={item._id} className="border-top py-3 d-flex justify-content-between align-items-center gap-2 flex-wrap">
                                            <div>
                                                <strong className="d-block">{item.category}</strong>
                                                <span className="text-muted small">
                                                    {item.correctCount}/{item.totalQuestions} correct · {formatTimer(item.durationSeconds)} · {formatDate(item.createdAt, false)}
                                                </span>
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                                <span className={`badge rounded-pill ${item.scorePercent >= 70 ? 'bg-success-subtle text-success-emphasis' : item.scorePercent >= 40 ? 'bg-warning-subtle text-warning-emphasis' : 'bg-danger-subtle text-danger-emphasis'}`}>
                                                    {item.scorePercent}%
                                                </span>
                                                <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleOpenAttempt(item._id)}>Review</button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {mode === 'quiz' && currentQ && (
                    <div className="row g-4">
                        <div className="col-lg-8">
                            <div className="dashboard-panel">
                                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                    <div>
                                        <span className="badge rounded-pill bg-primary-subtle text-primary-emphasis me-2">{currentQ.category}</span>
                                        <strong className="small">Question {currentIdx + 1} of {questions.length}</strong>
                                    </div>
                                    <span className={`badge rounded-pill px-3 py-2 fs-6 ${timeLeft <= 60 ? 'bg-danger text-white' : 'bg-light text-dark border'}`}>
                                        <i className="fa-regular fa-clock me-1"></i>{formatTimer(timeLeft)}
                                    </span>
                                </div>

                                <h5 className="fw-bold mb-4">{currentQ.question}</h5>

                                <div className="d-grid gap-2 mb-4">
                                    {currentQ.options.map((opt, optIdx) => {
                                        const isSelected = selectedMap[currentQ.id] === optIdx;
                                        return (
                                            <button
                                                key={optIdx}
                                                type="button"
                                                className={`text-start p-3 rounded-3 border ${isSelected ? 'border-primary bg-primary-subtle fw-semibold' : 'bg-light'}`}
                                                onClick={() => setSelectedMap((prev) => ({ ...prev, [currentQ.id]: optIdx }))}
                                            >
                                                <span className="badge bg-white text-dark border me-2">{String.fromCharCode(65 + optIdx)}</span>
                                                {opt}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="d-flex justify-content-between flex-wrap gap-2">
                                    <button type="button" className="btn btn-outline-primary-soft" disabled={currentIdx === 0} onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}>
                                        <i className="fa-solid fa-arrow-left me-2"></i>Previous
                                    </button>
                                    {currentIdx < questions.length - 1 ? (
                                        <button type="button" className="btn btn-gradient-primary" onClick={() => setCurrentIdx((i) => i + 1)}>
                                            Next<i className="fa-solid fa-arrow-right ms-2"></i>
                                        </button>
                                    ) : (
                                        <button type="button" className="btn btn-gradient-primary" disabled={busy} onClick={handleFinish}>
                                            {busy ? 'Grading…' : 'Submit Test'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-4">
                            <div className="dashboard-panel">
                                <h6 className="panel-title">Question Navigator</h6>
                                <p className="text-muted small mb-3">{answeredCount} of {questions.length} answered</p>
                                <div className="d-flex flex-wrap gap-2 mb-4">
                                    {questions.map((q, idx) => {
                                        const answered = Number.isInteger(selectedMap[q.id]);
                                        const isCurrent = idx === currentIdx;
                                        return (
                                            <button
                                                key={q.id}
                                                type="button"
                                                className={`btn btn-sm ${isCurrent ? 'btn-primary' : answered ? 'btn-success' : 'btn-outline-secondary'}`}
                                                style={{ width: '40px' }}
                                                onClick={() => setCurrentIdx(idx)}
                                            >
                                                {idx + 1}
                                            </button>
                                        );
                                    })}
                                </div>
                                <button type="button" className="btn btn-gradient-primary w-100" disabled={busy} onClick={handleFinish}>
                                    {busy ? 'Grading…' : 'Finish & Submit Early'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {mode === 'result' && result && (
                    <div className="row g-4">
                        <div className="col-lg-4">
                            <ScoreCircle score={result.scorePercent} />
                            <div className="dashboard-panel mt-4 text-center">
                                <h6 className="panel-title">{result.category} Test Summary</h6>
                                <div className="row g-2 small mb-2">
                                    <div className="col-4"><div className="p-2 rounded bg-success-subtle"><strong className="d-block fs-5 text-success-emphasis">{result.correctCount}</strong>Correct</div></div>
                                    <div className="col-4"><div className="p-2 rounded bg-danger-subtle"><strong className="d-block fs-5 text-danger-emphasis">{result.wrongCount}</strong>Wrong</div></div>
                                    <div className="col-4"><div className="p-2 rounded bg-secondary-subtle"><strong className="d-block fs-5">{result.skippedCount}</strong>Skipped</div></div>
                                </div>
                                <div className="text-muted small">Time taken: <strong>{formatTimer(result.durationSeconds)}</strong></div>
                            </div>
                        </div>

                        <div className="col-lg-8">
                            {result.answers.map((a, idx) => (
                                <div key={idx} className={`dashboard-panel mb-3 border-start border-4 ${a.isCorrect ? 'border-success' : a.selectedIndex < 0 ? 'border-secondary' : 'border-danger'}`}>
                                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                                        <h6 className="fw-bold mb-0">Q{idx + 1}. {a.question}</h6>
                                        <span className={`badge rounded-pill ${a.isCorrect ? 'bg-success-subtle text-success-emphasis' : a.selectedIndex < 0 ? 'bg-secondary-subtle text-secondary-emphasis' : 'bg-danger-subtle text-danger-emphasis'}`}>
                                            {a.isCorrect ? 'Correct' : a.selectedIndex < 0 ? 'Skipped' : 'Wrong'}
                                        </span>
                                    </div>
                                    <div className="small mb-2">
                                        <div className="text-muted">Your answer: <strong>{a.selectedIndex >= 0 ? a.options[a.selectedIndex] : '—'}</strong></div>
                                        {!a.isCorrect && <div className="text-success-emphasis">Correct answer: <strong>{a.options[a.correctIndex]}</strong></div>}
                                    </div>
                                    <p className="small text-muted mb-0">
                                        <i className="fa-regular fa-lightbulb me-1 text-warning"></i>
                                        {a.explanation}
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

export default AptitudeTest;
