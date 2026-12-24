import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ScoreCircle from '../components/ScoreCircle.jsx';
import { getPremiumOverview } from '../api/premiumApi.js';
import {
    listVoiceInterviews,
    startVoiceInterview,
    getVoiceInterviewById,
    submitVoiceInterview,
    deleteVoiceInterview,
} from '../api/voiceInterviewApi.js';
import { formatDate } from '../utils/formatDate.js';
import '../styles/voice-interview.css';

const ROLE_SUGGESTIONS = [
    'Frontend Developer',
    'MERN Stack Developer',
    'Software Engineer',
    'Data Analyst',
    'Business Analyst',
    'HR Executive',
];

const LANGUAGES = [
    { value: 'en-IN', label: 'English (India)' },
    { value: 'en-US', label: 'English (US)' },
    { value: 'hi-IN', label: 'Hindi (India)' },
    { value: 'gu-IN', label: 'Gujarati (India)' },
];

const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const countWords = (text) => {
    const cleaned = (text || '').trim();
    return cleaned ? cleaned.split(/\s+/).length : 0;
};

const scoreBadgeClass = (score) => {
    if (score >= 8) return 'bg-success-subtle text-success-emphasis';
    if (score >= 6) return 'bg-primary-subtle text-primary-emphasis';
    if (score >= 4) return 'bg-warning-subtle text-warning-emphasis';
    return 'bg-danger-subtle text-danger-emphasis';
};

const VoiceInterview = () => {
    const SpeechRecognition = typeof window !== 'undefined'
        ? (window.SpeechRecognition || window.webkitSpeechRecognition)
        : null;
    const micSupported = Boolean(SpeechRecognition);
    const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

    const [providers, setProviders] = useState({ groq: false, gemini: false });
    const [premiumCredits, setPremiumCredits] = useState(0);
    const [overviewLoaded, setOverviewLoaded] = useState(false);
    const [provider, setProvider] = useState('groq');
    const [role, setRole] = useState('');
    const [level, setLevel] = useState('Fresher');
    const [language, setLanguage] = useState('en-IN');
    const [questionCount, setQuestionCount] = useState(4);
    const [autoSpeak, setAutoSpeak] = useState(true);

    const [sessions, setSessions] = useState([]);
    const [activeInterview, setActiveInterview] = useState(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [responses, setResponses] = useState([]);

    const [isRecording, setIsRecording] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [interimText, setInterimText] = useState('');
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const recognitionRef = useRef(null);
    const timerRef = useRef(null);
    const activeIndexRef = useRef(0);

    useEffect(() => {
        activeIndexRef.current = currentIndex;
    }, [currentIndex]);

    useEffect(() => {
        Promise.allSettled([getPremiumOverview(), listVoiceInterviews()])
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
                        setError('Voice Interview backend route not found. Restart the backend server (cd server → npm run dev) and refresh.');
                    } else {
                        setError(failed?.response?.data?.message || 'Could not load voice interview workspace. Make sure the backend server is running.');
                    }
                }
            })
            .finally(() => setLoading(false));
    }, []);

    // Cleanup mic and speech synthesis on unmount
    useEffect(() => () => {
        try { recognitionRef.current?.stop(); } catch { /* ignore */ }
        if (timerRef.current) clearInterval(timerRef.current);
        try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    }, []);

    const stopSpeaking = () => {
        try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
        setIsSpeaking(false);
    };

    const speakQuestion = (text, lang) => {
        if (!ttsSupported || !text) return;
        stopSpeaking();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang || language;
        utterance.rate = 0.98;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
    };

    // Auto read-aloud when moving between active questions
    useEffect(() => {
        if (activeInterview?.status === 'in_progress' && autoSpeak && ttsSupported) {
            const qText = activeInterview.questions[currentIndex]?.question;
            if (qText) speakQuestion(qText, activeInterview.language);
        }
        return () => stopSpeaking();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeInterview?._id, activeInterview?.status, currentIndex, autoSpeak]);

    const stopRecording = () => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
        if (recognitionRef.current) {
            try { recognitionRef.current.stop(); } catch { /* ignore */ }
            recognitionRef.current = null;
        }
        setIsRecording(false);
        setInterimText('');
    };

    const startRecording = () => {
        if (!SpeechRecognition) {
            setError('Your browser does not support voice recognition. You can type your answer below (Chrome / Edge recommended for mic).');
            return;
        }
        stopSpeaking();
        setError('');

        const recognition = new SpeechRecognition();
        recognition.lang = activeInterview?.language || language;
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event) => {
            let finalChunk = '';
            let interimChunk = '';
            for (let i = event.resultIndex; i < event.results.length; i += 1) {
                const piece = event.results[i][0]?.transcript || '';
                if (event.results[i].isFinal) finalChunk += `${piece} `;
                else interimChunk += piece;
            }
            if (finalChunk.trim()) {
                const idx = activeIndexRef.current;
                setResponses((prev) => prev.map((item, i) => (
                    i === idx
                        ? { ...item, transcript: `${item.transcript} ${finalChunk}`.trim().slice(0, 3000) }
                        : item
                )));
            }
            setInterimText(interimChunk);
        };

        recognition.onerror = (event) => {
            if (event.error === 'not-allowed') {
                setError('Microphone permission denied. Allow mic access in your browser address bar or type your answer.');
            } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
                setError(`Voice recognition error: ${event.error}`);
            }
            stopRecording();
        };

        recognition.onend = () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
            setIsRecording(false);
            setInterimText('');
        };

        recognitionRef.current = recognition;
        try {
            recognition.start();
            setIsRecording(true);
            timerRef.current = setInterval(() => {
                const idx = activeIndexRef.current;
                setResponses((prev) => prev.map((item, i) => (
                    i === idx ? { ...item, durationSeconds: Math.min(600, (item.durationSeconds || 0) + 1) } : item
                )));
            }, 1000);
        } catch {
            setError('Could not start microphone. Please try again.');
            stopRecording();
        }
    };

    const refreshList = async () => {
        const res = await listVoiceInterviews();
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
            const res = await startVoiceInterview({
                role: role.trim(),
                level,
                language,
                questionCount: Number(questionCount),
                provider,
            });
            const interview = res.data.interview;
            setActiveInterview(interview);
            if (provider === 'gemini') setPremiumCredits((c) => Math.max(0, c - 1));
            setCurrentIndex(0);
            setResponses(interview.questions.map(() => ({ transcript: '', durationSeconds: 0 })));
            await refreshList();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not start voice interview. Please try again.');
        } finally {
            setBusy(false);
        }
    };

    const handleOpenSession = async (id) => {
        stopRecording();
        stopSpeaking();
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await getVoiceInterviewById(id);
            const interview = res.data.interview;
            setActiveInterview(interview);
            setCurrentIndex(0);
            setResponses(interview.questions.map((q) => ({
                transcript: q.transcript || '',
                durationSeconds: q.durationSeconds || 0,
            })));
        } catch (err) {
            setError(err.response?.data?.message || 'Could not open voice interview.');
        } finally {
            setBusy(false);
        }
    };

    const handleSubmit = async () => {
        stopRecording();
        stopSpeaking();
        if (!activeInterview) return;
        const hasAny = responses.some((item) => item.transcript.trim().length > 0);
        if (!hasAny) {
            setError('Please record or type at least one answer before finishing.');
            return;
        }
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await submitVoiceInterview(activeInterview._id, responses);
            setActiveInterview(res.data.interview);
            setNotice('Voice interview analyzed! Review your transcript, speaking metrics, and tips below.');
            await refreshList();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not analyze voice interview.');
        } finally {
            setBusy(false);
        }
    };

    const handleDelete = async (id) => {
        setError('');
        try {
            await deleteVoiceInterview(id);
            setSessions((prev) => prev.filter((item) => item._id !== id));
            if (activeInterview?._id === id) {
                stopRecording();
                stopSpeaking();
                setActiveInterview(null);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Could not delete voice interview.');
        }
    };

    const goToQuestion = (nextIdx) => {
        stopRecording();
        stopSpeaking();
        setCurrentIndex(nextIdx);
    };

    const updateTranscript = (value) => {
        setResponses((prev) => prev.map((item, i) => (
            i === currentIndex ? { ...item, transcript: value } : item
        )));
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
    const currentResponse = responses[currentIndex] || { transcript: '', durationSeconds: 0 };
    const progressPct = activeInterview?.questions?.length
        ? Math.round(((currentIndex + 1) / activeInterview.questions.length) * 100)
        : 0;
    const totalDuration = activeInterview?.questions?.reduce((sum, q) => sum + (q.durationSeconds || 0), 0) || 0;
    const totalWords = activeInterview?.questions?.reduce((sum, q) => sum + (q.wordCount || 0), 0) || 0;

    return (
        <div className="dashboard-wrapper">
            <div className="container">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="mb-1">
                            <i className="fa-solid fa-microphone-lines me-2" style={{ color: 'var(--primary)' }}></i>
                            Voice Interview
                        </h2>
                        <p className="text-muted mb-0">
                            Speak your answers live, hear questions read aloud, and review AI feedback with speaking pace and filler-word insights.
                        </p>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                        <span className={`badge rounded-pill px-3 py-2 ${micSupported ? 'bg-success-subtle text-success-emphasis' : 'bg-warning-subtle text-warning-emphasis'}`}>
                            <i className={`fa-solid ${micSupported ? 'fa-microphone' : 'fa-microphone-slash'} me-1`}></i>
                            {micSupported ? 'Voice Ready' : 'Typing Fallback Mode'}
                        </span>
                        {activeInterview && (
                            <button
                                type="button"
                                className="btn btn-outline-primary-soft"
                                onClick={() => { stopRecording(); stopSpeaking(); setActiveInterview(null); setError(''); setNotice(''); }}
                            >
                                <i className="fa-solid fa-plus me-2"></i>New Session
                            </button>
                        )}
                    </div>
                </div>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {notice && <div className="alert alert-success" role="status">{notice}</div>}

                {!activeInterview && (
                    <div className="row g-4">
                        <div className="col-lg-7">
                            <div className="dashboard-panel h-100">
                                <h5 className="panel-title">Start a voice practice session</h5>
                                {!hasAi && overviewLoaded && (
                                    <div className="alert alert-warning small">
                                        Configure <code>GROQ_API_KEY</code> or <code>GEMINI_API_KEY</code> in <code>server/.env</code> to run voice interviews.
                                    </div>
                                )}
                                {!micSupported && (
                                    <div className="alert alert-info small">
                                        For live microphone speech-to-text, use <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>. You can still type answers in any browser.
                                    </div>
                                )}

                                <form onSubmit={handleStart}>
                                    <label htmlFor="voiceRole" className="form-label fw-semibold">Target role</label>
                                    <input
                                        id="voiceRole"
                                        type="text"
                                        className="form-control mb-2"
                                        placeholder="e.g. Frontend Developer"
                                        value={role}
                                        onChange={(e) => setRole(e.target.value)}
                                        maxLength={120}
                                        required
                                    />
                                    <div className="d-flex flex-wrap gap-2 mb-3">
                                        {ROLE_SUGGESTIONS.map((item) => (
                                            <button
                                                key={item}
                                                type="button"
                                                className={`btn btn-sm rounded-pill ${role === item ? 'btn-primary' : 'btn-outline-secondary'}`}
                                                onClick={() => setRole(item)}
                                            >
                                                {item}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="row g-3 mb-3">
                                        <div className="col-sm-6">
                                            <label htmlFor="voiceLevel" className="form-label fw-semibold">Experience level</label>
                                            <select id="voiceLevel" className="form-select" value={level} onChange={(e) => setLevel(e.target.value)}>
                                                <option value="Fresher">Fresher</option>
                                                <option value="Intermediate">Intermediate</option>
                                                <option value="Experienced">Experienced</option>
                                            </select>
                                        </div>
                                        <div className="col-sm-6">
                                            <label htmlFor="voiceLang" className="form-label fw-semibold">Speech language</label>
                                            <select id="voiceLang" className="form-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                                                {LANGUAGES.map((lang) => (
                                                    <option key={lang.value} value={lang.value}>{lang.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="row g-3 mb-3">
                                        <div className="col-sm-6">
                                            <label htmlFor="voiceCount" className="form-label fw-semibold">Questions</label>
                                            <select id="voiceCount" className="form-select" value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))}>
                                                <option value={3}>3 questions (Quick)</option>
                                                <option value={4}>4 questions (Standard)</option>
                                                <option value={5}>5 questions (Full)</option>
                                                <option value={6}>6 questions (Extended)</option>
                                            </select>
                                        </div>
                                        <div className="col-sm-6">
                                            <label htmlFor="voiceProvider" className="form-label fw-semibold">AI Provider</label>
                                            <select id="voiceProvider" className="form-select" value={provider} onChange={(e) => setProvider(e.target.value)}>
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

                                    <div className="form-check mb-4">
                                        <input
                                            id="voiceAutoSpeak"
                                            type="checkbox"
                                            className="form-check-input"
                                            checked={autoSpeak}
                                            onChange={(e) => setAutoSpeak(e.target.checked)}
                                            disabled={!ttsSupported}
                                        />
                                        <label htmlFor="voiceAutoSpeak" className="form-check-label small">
                                            Automatically read each question aloud
                                        </label>
                                    </div>

                                    <button type="submit" className="btn btn-gradient-primary btn-lg w-100" disabled={busy || !hasAi}>
                                        {busy ? (
                                            <><span className="spinner-border spinner-border-sm me-2"></span>Preparing questions…</>
                                        ) : (
                                            <><i className="fa-solid fa-microphone me-2"></i>Start Voice Interview</>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>

                        <div className="col-lg-5">
                            <div className="dashboard-panel h-100">
                                <h5 className="panel-title">Past voice sessions</h5>
                                {!sessions.length ? (
                                    <p className="text-muted mb-0">No voice interviews yet. Start speaking to build your confidence!</p>
                                ) : (
                                    sessions.map((item) => (
                                        <div key={item._id} className="border-top py-3 d-flex justify-content-between align-items-center gap-2 flex-wrap">
                                            <div>
                                                <strong className="d-block">{item.role}</strong>
                                                <span className="text-muted small">
                                                    {item.level} · {item.language} · {item.questionCount} Qs · {formatDate(item.createdAt, false)}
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
                                                <button type="button" className="btn btn-sm btn-outline-danger" aria-label="Delete session" onClick={() => handleDelete(item._id)}>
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
                                <span className="text-muted small">{activeInterview.level} · {activeInterview.language}</span>
                            </div>
                            <strong className="small">Question {currentIndex + 1} of {activeInterview.questions.length}</strong>
                        </div>

                        <div className="progress mb-4" style={{ height: '8px' }}>
                            <div className="progress-bar" role="progressbar" style={{ width: `${progressPct}%` }} aria-valuenow={progressPct} aria-valuemin="0" aria-valuemax="100"></div>
                        </div>

                        <div className="p-4 rounded-4 bg-light border mb-4">
                            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                                <div className="flex-grow-1">
                                    <h5 className="fw-bold mb-2">{currentQuestion.question}</h5>
                                    {currentQuestion.expectedFocus && (
                                        <p className="text-muted small mb-0">
                                            <i className="fa-regular fa-lightbulb me-1 text-warning"></i>
                                            <strong>Hint:</strong> {currentQuestion.expectedFocus}
                                        </p>
                                    )}
                                </div>
                                {ttsSupported && (
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-primary rounded-pill"
                                        onClick={() => (isSpeaking ? stopSpeaking() : speakQuestion(currentQuestion.question, activeInterview.language))}
                                    >
                                        <i className={`fa-solid ${isSpeaking ? 'fa-volume-xmark' : 'fa-volume-high'} me-1`}></i>
                                        {isSpeaking ? 'Stop Audio' : 'Read Aloud'}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Live Mic Controls */}
                        <div className="text-center py-3 mb-3">
                            <button
                                type="button"
                                className={`voice-mic-btn ${isRecording ? 'is-recording' : ''}`}
                                onClick={() => (isRecording ? stopRecording() : startRecording())}
                                disabled={busy || !micSupported}
                                aria-label={isRecording ? 'Stop recording' : 'Start recording'}
                            >
                                <i className={`fa-solid ${isRecording ? 'fa-stop' : 'fa-microphone'}`}></i>
                            </button>

                            <div className="mt-3 d-flex align-items-center justify-content-center gap-3 flex-wrap">
                                <div className={`voice-wave ${isRecording ? 'is-active' : ''}`} aria-hidden="true">
                                    {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
                                        <span key={bar} style={{ '--bar': bar }}></span>
                                    ))}
                                </div>
                                <span className={`small fw-semibold ${isRecording ? 'text-danger' : 'text-muted'}`}>
                                    {isRecording ? 'Listening… speak clearly' : micSupported ? 'Tap mic to start speaking' : 'Mic unavailable — type below'}
                                </span>
                                <span className="badge text-bg-light border">
                                    <i className="fa-regular fa-clock me-1"></i>{formatTimer(currentResponse.durationSeconds || 0)}
                                </span>
                                <span className="badge text-bg-light border">
                                    {countWords(currentResponse.transcript)} words
                                </span>
                            </div>

                            {interimText && (
                                <p className="text-muted small fst-italic mt-2 mb-0">“{interimText}”</p>
                            )}
                        </div>

                        <label htmlFor="voiceTranscript" className="form-label fw-semibold">
                            Answer transcript <span className="text-muted fw-normal small">(auto-filled while speaking, editable)</span>
                        </label>
                        <textarea
                            id="voiceTranscript"
                            className="form-control mb-4"
                            rows={5}
                            placeholder="Your spoken answer will appear here automatically, or you can type/edit it..."
                            value={currentResponse.transcript}
                            onChange={(e) => updateTranscript(e.target.value)}
                            maxLength={3000}
                        />

                        <div className="d-flex justify-content-between flex-wrap gap-2">
                            <button
                                type="button"
                                className="btn btn-outline-primary-soft"
                                disabled={currentIndex === 0 || busy}
                                onClick={() => goToQuestion(Math.max(0, currentIndex - 1))}
                            >
                                <i className="fa-solid fa-arrow-left me-2"></i>Previous
                            </button>

                            <div className="d-flex gap-2">
                                {currentIndex < activeInterview.questions.length - 1 ? (
                                    <button
                                        type="button"
                                        className="btn btn-gradient-primary"
                                        disabled={busy}
                                        onClick={() => goToQuestion(currentIndex + 1)}
                                    >
                                        Next Question<i className="fa-solid fa-arrow-right ms-2"></i>
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        className="btn btn-gradient-primary"
                                        disabled={busy}
                                        onClick={handleSubmit}
                                    >
                                        {busy ? (
                                            <><span className="spinner-border spinner-border-sm me-2"></span>Analyzing transcripts…</>
                                        ) : (
                                            <><i className="fa-solid fa-wand-magic-sparkles me-2"></i>Finish &amp; Get Voice Report</>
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
                                <h6 className="panel-title">Speaking Metrics</h6>
                                <div className="mb-3">
                                    <div className="d-flex justify-content-between small mb-1">
                                        <span>Communication Clarity</span>
                                        <strong>{activeInterview.communicationScore}/100</strong>
                                    </div>
                                    <div className="progress" style={{ height: '8px' }}>
                                        <div className="progress-bar bg-success" style={{ width: `${activeInterview.communicationScore}%` }}></div>
                                    </div>
                                </div>
                                <div className="row g-2 text-center small mb-3">
                                    <div className="col-4">
                                        <div className="p-2 rounded bg-light border">
                                            <strong className="d-block fs-6">{totalWords}</strong>
                                            <span className="text-muted">Words</span>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className="p-2 rounded bg-light border">
                                            <strong className="d-block fs-6">{formatTimer(totalDuration)}</strong>
                                            <span className="text-muted">Time</span>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className="p-2 rounded bg-light border">
                                            <strong className="d-block fs-6">{activeInterview.fillerWordCount || 0}</strong>
                                            <span className="text-muted">Fillers</span>
                                        </div>
                                    </div>
                                </div>
                                <p className="text-muted small mb-0">{activeInterview.overallSummary}</p>
                            </div>
                        </div>

                        <div className="col-lg-8">
                            {activeInterview.questions.map((q, index) => {
                                const wpm = q.durationSeconds > 5 ? Math.round(((q.wordCount || 0) / q.durationSeconds) * 60) : null;
                                return (
                                    <div key={index} className="dashboard-panel mb-3">
                                        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                                            <h6 className="fw-bold mb-0">Q{index + 1}. {q.question}</h6>
                                            <span className={`badge rounded-pill ${scoreBadgeClass(q.score ?? 0)}`}>
                                                {q.score ?? 0}/10
                                            </span>
                                        </div>
                                        <div className="d-flex flex-wrap gap-2 mb-2 small text-muted">
                                            <span><i className="fa-regular fa-clock me-1"></i>{formatTimer(q.durationSeconds || 0)}</span>
                                            <span>· {q.wordCount || 0} words</span>
                                            {wpm !== null && <span>· ~{wpm} WPM</span>}
                                        </div>
                                        <div className="p-3 rounded-3 bg-light border mb-3 small">
                                            <strong className="d-block text-muted mb-1">Transcript:</strong>
                                            {q.transcript || <em className="text-muted">No response recorded.</em>}
                                        </div>
                                        <p className="small mb-2">
                                            <strong className="text-primary">Content feedback:</strong> {q.feedback}
                                        </p>
                                        <p className="small mb-0 text-success-emphasis">
                                            <i className="fa-solid fa-comment-dots me-1"></i>
                                            <strong>Speaking tip:</strong> {q.communicationTip}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VoiceInterview;
