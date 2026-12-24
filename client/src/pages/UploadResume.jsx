/**
 * ============================================================
 * AceIt.AI - Upload Resume Page
 * ============================================================
 * Resume upload form: PDF dropzone + job description textarea.
 * Equivalent to resume/upload.php + api/upload.php combined.
 * ============================================================
 */

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import UploadDropzone from '../components/UploadDropzone.jsx';
import AiLoadingOverlay from '../components/AiLoadingOverlay.jsx';
import { uploadResume } from '../api/resumeApi.js';
import { getPremiumOverview } from '../api/premiumApi.js';

const UploadResume = () => {
    const navigate = useNavigate();

    const [selectedFile, setSelectedFile] = useState(null);
    const [jobDescription, setJobDescription] = useState('');
    const [error, setError] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [provider, setProvider] = useState('groq');
    const [overview, setOverview] = useState(null);
    const [consent, setConsent] = useState(false);

    useEffect(() => {
        getPremiumOverview().then((res) => setOverview(res.data)).catch(() => {
            setError('Could not load AI options. Please refresh the page.');
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // ------------------------------------------------------------
        // Client-Side Validation
        // ------------------------------------------------------------
        if (!selectedFile) {
            setError('Please select a resume PDF file.');
            return;
        }

        if (!jobDescription.trim() || jobDescription.trim().length < 20) {
            setError('Please paste a valid job description (at least 20 characters).');
            return;
        }
        if (!consent) {
            setError('Please confirm the AI processing notice.');
            return;
        }

        // ------------------------------------------------------------
        // Build FormData (required for file upload)
        // ------------------------------------------------------------
        const formData = new FormData();
        formData.append('resume_file', selectedFile);
        formData.append('job_description', jobDescription);
        formData.append('ai_provider', provider);
        formData.append('ai_consent', String(consent));

        setIsAnalyzing(true);

        try {
            const res = await uploadResume(formData);

            if (res.success) {
                navigate(`/resume/result/${res.data.resumeId}`);
            } else {
                setError(res.message);
                setIsAnalyzing(false);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="dashboard-wrapper">
            <div className="container">

                {/* Page Header */}
                <div className="mb-4">
                    <h2 className="mb-1">
                        <i className="fa-solid fa-file-arrow-up me-2" style={{ color: 'var(--primary)' }}></i>
                        Upload Your Resume
                    </h2>
                    <p className="text-muted mb-0">
                        Upload your resume PDF and paste the job description to get your instant AI-powered ATS analysis.
                    </p>
                </div>

                {error && <div className="alert alert-danger alert-floating mb-4">{error}</div>}

                <div className="row g-4">
                    <div className="col-lg-8">
                        <div className="dashboard-panel">
                            <form onSubmit={handleSubmit}>

                                <UploadDropzone
                                    selectedFile={selectedFile}
                                    onFileSelect={setSelectedFile}
                                />

                                <label htmlFor="jobDescription" className="form-label fw-semibold mb-2 mt-4">
                                    <i className="fa-solid fa-briefcase me-1"></i> Job Description
                                </label>
                                <textarea
                                    className="form-control jd-textarea"
                                    id="jobDescription"
                                    placeholder="Paste the full job description here (minimum 20 characters)..."
                                    value={jobDescription}
                                    onChange={(e) => setJobDescription(e.target.value)}
                                    required
                                    minLength={20}
                                ></textarea>
                                <div className="form-text mb-4">
                                    The more complete the job description, the more accurate your ATS score and keyword analysis will be.
                                </div>

                                <label htmlFor="aiProvider" className="form-label fw-semibold">AI Provider</label>
                                <select id="aiProvider" className="form-select" value={provider} onChange={(e) => { setProvider(e.target.value); setConsent(false); }}>
                                    <option value="groq" disabled={!overview?.providers.groq || !(overview.freeRemaining || overview.premiumCredits)}>Groq</option>
                                    <option value="gemini" disabled={!overview?.providers.gemini || !overview.premiumCredits}>Google Gemini · 1 premium credit</option>
                                    <option value="both" disabled={!overview?.providers.groq || !overview?.providers.gemini || !(overview.premiumCredits >= 2)}>Compare both · 2 premium credits</option>
                                </select>
                                <div className="form-text mb-3">
                                    {overview && `${overview.freeRemaining} free Groq analyses and ${overview.premiumCredits} premium credits remaining. `}
                                    <Link to="/premium">View Premium Plans</Link>
                                </div>
                                <div className="form-check mb-4">
                                    <input id="aiConsent" type="checkbox" className="form-check-input" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                                    <label htmlFor="aiConsent" className="form-check-label">
                                        I agree to send my resume text and job description to {provider === 'both' ? 'Groq and Google Gemini' : provider === 'gemini' ? 'Google Gemini' : 'Groq'} for analysis.
                                    </label>
                                    {provider !== 'groq' && overview?.providerModes?.gemini === 'free' && (
                                        <div className="form-text text-warning-emphasis mt-1">
                                            Using Gemini free tier: Google may use submitted text to improve its products. Avoid uploading sensitive personal details.
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-gradient-primary btn-lg w-100"
                                    disabled={
                                        !overview ||
                                        (provider === 'groq' && (!overview.providers.groq || !(overview.freeRemaining || overview.premiumCredits))) ||
                                        (provider === 'gemini' && (!overview.providers.gemini || !overview.premiumCredits)) ||
                                        (provider === 'both' && (!overview.providers.groq || !overview.providers.gemini || overview.premiumCredits < 2))
                                    }
                                >
                                    <i className="fa-solid fa-wand-magic-sparkles me-2"></i>Analyze My Resume
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Sidebar Tips */}
                    <div className="col-lg-4">
                        <div className="dashboard-panel">
                            <h6 className="panel-title">
                                <i className="fa-solid fa-lightbulb me-2" style={{ color: 'var(--warning)' }}></i>Tips for Best Results
                            </h6>
                            <ul className="list-unstyled">
                                <li className="mb-3 d-flex">
                                    <i className="fa-solid fa-circle-check me-2 mt-1" style={{ color: 'var(--success)' }}></i>
                                    <span className="text-muted small">Use a text-based PDF, not a scanned image.</span>
                                </li>
                                <li className="mb-3 d-flex">
                                    <i className="fa-solid fa-circle-check me-2 mt-1" style={{ color: 'var(--success)' }}></i>
                                    <span className="text-muted small">Paste the complete job description for accurate keyword matching.</span>
                                </li>
                                <li className="mb-3 d-flex">
                                    <i className="fa-solid fa-circle-check me-2 mt-1" style={{ color: 'var(--success)' }}></i>
                                    <span className="text-muted small">Keep your resume updated with recent skills and experience.</span>
                                </li>
                                <li className="mb-0 d-flex">
                                    <i className="fa-solid fa-circle-check me-2 mt-1" style={{ color: 'var(--success)' }}></i>
                                    <span className="text-muted small">Analysis usually takes 10-20 seconds. Please be patient.</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

            </div>

            <AiLoadingOverlay show={isAnalyzing} />
        </div>
    );
};

export default UploadResume;
