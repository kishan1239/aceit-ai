import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPremiumOverview } from '../api/premiumApi.js';
import {
    listCoverLetters,
    generateCoverLetter,
    getCoverLetterById,
    updateCoverLetter,
    deleteCoverLetter,
} from '../api/coverLetterApi.js';
import { formatDate } from '../utils/formatDate.js';

const CoverLetterGenerator = () => {
    const [providers, setProviders] = useState({ groq: false, gemini: false });
    const [premiumCredits, setPremiumCredits] = useState(0);
    const [overviewLoaded, setOverviewLoaded] = useState(false);
    const [provider, setProvider] = useState('groq');

    const [company, setCompany] = useState('');
    const [role, setRole] = useState('');
    const [tone, setTone] = useState('Professional');
    const [highlights, setHighlights] = useState('');
    const [jobDescription, setJobDescription] = useState('');

    const [letters, setLetters] = useState([]);
    const [active, setActive] = useState(null);
    const [editSubject, setEditSubject] = useState('');
    const [editContent, setEditContent] = useState('');

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    useEffect(() => {
        Promise.allSettled([getPremiumOverview(), listCoverLetters()])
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
                    setLetters(listResult.value?.data?.letters || []);
                }
                if (overviewResult.status === 'rejected' || listResult.status === 'rejected') {
                    const failed = listResult.status === 'rejected' ? listResult.reason : overviewResult.reason;
                    if (failed?.response?.status === 404) {
                        setError('Cover Letter backend route not found. Restart the backend server (cd server → npm run dev) and refresh.');
                    } else {
                        setError(failed?.response?.data?.message || 'Could not load Cover Letter Generator.');
                    }
                }
            })
            .finally(() => setLoading(false));
    }, []);

    const refreshList = async () => {
        const res = await listCoverLetters();
        setLetters(res.data?.letters || []);
    };

    const loadLetterIntoEditor = (letter) => {
        setActive(letter);
        setEditSubject(letter.subjectLine || '');
        setEditContent(letter.content || '');
        setNotice('');
        setError('');
    };

    const handleGenerate = async (event) => {
        event.preventDefault();
        if (company.trim().length < 2 || role.trim().length < 2) {
            setError('Enter both company name and target role.');
            return;
        }
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await generateCoverLetter({
                company: company.trim(),
                role: role.trim(),
                tone,
                highlights: highlights.trim(),
                jobDescription: jobDescription.trim(),
                provider,
            });
            if (provider === 'gemini') setPremiumCredits((c) => Math.max(0, c - 1));
            loadLetterIntoEditor(res.data.letter);
            setNotice('Cover letter drafted! You can edit, save, copy, or download it below.');
            await refreshList();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not generate cover letter.');
        } finally {
            setBusy(false);
        }
    };

    const handleOpen = async (id) => {
        setBusy(true);
        setError('');
        try {
            const res = await getCoverLetterById(id);
            loadLetterIntoEditor(res.data.letter);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not open cover letter.');
        } finally {
            setBusy(false);
        }
    };

    const handleSave = async () => {
        if (!active) return;
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await updateCoverLetter(active._id, {
                subjectLine: editSubject,
                content: editContent,
            });
            setActive(res.data.letter);
            setNotice('Changes saved!');
            await refreshList();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not save edits.');
        } finally {
            setBusy(false);
        }
    };

    const handleCopy = async () => {
        try {
            const text = editSubject ? `Subject: ${editSubject}\n\n${editContent}` : editContent;
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
        }
    };

    const handleDownload = () => {
        const text = editSubject ? `Subject: ${editSubject}\n\n${editContent}` : editContent;
        const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `${(active?.company || 'cover-letter').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-cover-letter.txt`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    const handleDelete = async (id) => {
        try {
            await deleteCoverLetter(id);
            setLetters((prev) => prev.filter((item) => item._id !== id));
            if (active?._id === id) {
                setActive(null);
                setEditSubject('');
                setEditContent('');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Could not delete cover letter.');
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
                            <i className="fa-solid fa-envelope-open-text me-2" style={{ color: 'var(--primary)' }}></i>
                            Cover Letter Generator
                        </h2>
                        <p className="text-muted mb-0">
                            Draft a tailored, editable cover letter for any company and job role in seconds.
                        </p>
                    </div>
                    {active && (
                        <button type="button" className="btn btn-outline-primary-soft" onClick={() => setActive(null)}>
                            <i className="fa-solid fa-plus me-2"></i>New Cover Letter
                        </button>
                    )}
                </div>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {notice && <div className="alert alert-success" role="status">{notice}</div>}

                {!active ? (
                    <div className="row g-4">
                        <div className="col-lg-7">
                            <div className="dashboard-panel h-100">
                                <h5 className="panel-title">Generate a cover letter</h5>
                                {!hasAi && overviewLoaded && (
                                    <div className="alert alert-warning small">
                                        Configure <code>GROQ_API_KEY</code> or <code>GEMINI_API_KEY</code> in <code>server/.env</code>.
                                    </div>
                                )}
                                <form onSubmit={handleGenerate}>
                                    <div className="row g-3 mb-3">
                                        <div className="col-sm-6">
                                            <label htmlFor="clCompany" className="form-label fw-semibold">Company name</label>
                                            <input id="clCompany" type="text" className="form-control" placeholder="e.g. TCS / Infosys / Startup" value={company} onChange={(e) => setCompany(e.target.value)} maxLength={120} required />
                                        </div>
                                        <div className="col-sm-6">
                                            <label htmlFor="clRole" className="form-label fw-semibold">Target role</label>
                                            <input id="clRole" type="text" className="form-control" placeholder="e.g. Frontend Developer" value={role} onChange={(e) => setRole(e.target.value)} maxLength={120} required />
                                        </div>
                                    </div>

                                    <div className="row g-3 mb-3">
                                        <div className="col-sm-6">
                                            <label htmlFor="clTone" className="form-label fw-semibold">Tone</label>
                                            <select id="clTone" className="form-select" value={tone} onChange={(e) => setTone(e.target.value)}>
                                                <option value="Professional">Professional</option>
                                                <option value="Enthusiastic">Enthusiastic</option>
                                                <option value="Concise">Concise</option>
                                                <option value="Formal">Formal</option>
                                            </select>
                                        </div>
                                        <div className="col-sm-6">
                                            <label htmlFor="clProvider" className="form-label fw-semibold">AI Provider</label>
                                            <select id="clProvider" className="form-select" value={provider} onChange={(e) => setProvider(e.target.value)}>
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

                                    <label htmlFor="clHighlights" className="form-label fw-semibold">
                                        Your key skills / projects <span className="text-muted fw-normal small">(optional)</span>
                                    </label>
                                    <textarea id="clHighlights" className="form-control mb-3" rows={3} placeholder="e.g. Built a MERN e-commerce project, strong in React/Node.js, BCA Sem 5 student..." value={highlights} onChange={(e) => setHighlights(e.target.value)} maxLength={2000} />

                                    <label htmlFor="clJd" className="form-label fw-semibold">
                                        Job description <span className="text-muted fw-normal small">(optional)</span>
                                    </label>
                                    <textarea id="clJd" className="form-control mb-4" rows={3} placeholder="Paste the job posting to tailor the letter tightly..." value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} maxLength={4000} />

                                    <button type="submit" className="btn btn-gradient-primary btn-lg w-100" disabled={busy || !hasAi}>
                                        {busy ? (
                                            <><span className="spinner-border spinner-border-sm me-2"></span>Drafting cover letter…</>
                                        ) : (
                                            <><i className="fa-solid fa-wand-magic-sparkles me-2"></i>Generate Cover Letter</>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>

                        <div className="col-lg-5">
                            <div className="dashboard-panel h-100">
                                <h5 className="panel-title">Saved cover letters</h5>
                                {!letters.length ? (
                                    <p className="text-muted mb-0">No cover letters saved yet. Generate your first tailored letter!</p>
                                ) : (
                                    letters.map((item) => (
                                        <div key={item._id} className="border-top py-3 d-flex justify-content-between align-items-center gap-2 flex-wrap">
                                            <div>
                                                <strong className="d-block">{item.role}</strong>
                                                <span className="text-muted small">
                                                    {item.company} · {item.tone} · {formatDate(item.updatedAt, false)}
                                                </span>
                                            </div>
                                            <div className="d-flex gap-2">
                                                <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleOpen(item._id)}>Edit</button>
                                                <button type="button" className="btn btn-sm btn-outline-danger" aria-label="Delete letter" onClick={() => handleDelete(item._id)}>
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
                    <div className="dashboard-panel">
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                            <div>
                                <span className="badge rounded-pill bg-primary-subtle text-primary-emphasis me-2">{active.company}</span>
                                <span className="text-muted small">{active.role} · {active.tone}</span>
                            </div>
                            <div className="d-flex flex-wrap gap-2">
                                <button type="button" className="btn btn-sm btn-outline-primary" onClick={handleCopy}>
                                    <i className={`fa-solid ${copied ? 'fa-check' : 'fa-copy'} me-1`}></i>
                                    {copied ? 'Copied!' : 'Copy'}
                                </button>
                                <button type="button" className="btn btn-sm btn-outline-primary" onClick={handleDownload}>
                                    <i className="fa-solid fa-download me-1"></i>Download .txt
                                </button>
                                <button type="button" className="btn btn-sm btn-gradient-primary" disabled={busy} onClick={handleSave}>
                                    {busy ? 'Saving…' : 'Save Edits'}
                                </button>
                            </div>
                        </div>

                        <label htmlFor="editClSubject" className="form-label fw-semibold">Email subject line</label>
                        <input id="editClSubject" type="text" className="form-control mb-3" value={editSubject} onChange={(e) => setEditSubject(e.target.value)} maxLength={180} />

                        <label htmlFor="editClBody" className="form-label fw-semibold">Cover letter body</label>
                        <textarea id="editClBody" className="form-control" rows={14} value={editContent} onChange={(e) => setEditContent(e.target.value)} maxLength={6000} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default CoverLetterGenerator;
