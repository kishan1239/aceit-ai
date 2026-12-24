/**
 * ============================================================
 * AceIt.AI - Resume Result Page
 * ============================================================
 * Displays the full AI analysis for a single resume: score
 * circle, strengths, weaknesses, missing keywords, suggestions,
 * and overall feedback. Equivalent to resume/result.php.
 * ============================================================
 */

import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ScoreCircle from '../components/ScoreCircle.jsx';
import FeedbackBlock from '../components/FeedbackBlock.jsx';
import { getResumeById } from '../api/resumeApi.js';
import { formatDate } from '../utils/formatDate.js';

const ResumeResult = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [resume, setResume] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [resultProvider, setResultProvider] = useState('groq');

    useEffect(() => {
        const fetchResume = async () => {
            try {
                const res = await getResumeById(id);
                if (res.success) {
                    setResume(res.data.resume);
                } else {
                    setError(res.message);
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load resume analysis.');
                // Redirect after a short delay if unauthorized/not found
                setTimeout(() => navigate('/resume/history'), 2000);
            } finally {
                setLoading(false);
            }
        };

        fetchResume();
    }, [id, navigate]);

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (error || !resume) {
        return (
            <div className="container py-5 text-center">
                <div className="alert alert-danger">{error || 'Resume analysis not found.'}</div>
                <Link to="/resume/history" className="btn btn-gradient-primary mt-3">
                    Back to History
                </Link>
            </div>
        );
    }

    const result = resume.aiProvider === 'both' ? (resume.providerResults?.[resultProvider] || resume) : resume;

    return (
        <div className="dashboard-wrapper">
            <div className="container">

                {/* Page Header */}
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="mb-1">
                            <i className="fa-solid fa-chart-line me-2" style={{ color: 'var(--primary)' }}></i>
                            Analysis Result
                        </h2>
                        <p className="text-muted mb-0">
                            <i className="fa-solid fa-file-pdf me-1"></i>{resume.resumeName}
                            &nbsp;&bull;&nbsp;
                            <i className="fa-regular fa-clock me-1"></i>{formatDate(resume.created_at)}
                            &nbsp;&bull;&nbsp;{resume.aiProvider === 'both' ? 'Groq + Gemini' : resume.aiProvider === 'gemini' ? 'Google Gemini' : 'Groq'}
                        </p>
                    </div>
                    <div className="d-flex gap-2">
                        <Link to="/resume/history" className="btn btn-outline-primary-soft">
                            <i className="fa-solid fa-arrow-left me-2"></i>Back to History
                        </Link>
                        <Link to="/resume/upload" className="btn btn-gradient-primary">
                            <i className="fa-solid fa-plus me-2"></i>New Analysis
                        </Link>
                    </div>
                </div>

                {resume.aiProvider === 'both' && resume.providerResults && (
                    <div className="dashboard-panel mb-4">
                        <h6 className="panel-title">Compare AI results</h6>
                        <div className="d-flex flex-wrap gap-2">
                            {['groq', 'gemini'].map((name) => (
                                <button key={name} type="button" className={`btn ${resultProvider === name ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setResultProvider(name)}>
                                    {name === 'groq' ? 'Groq' : 'Gemini'} · {resume.providerResults[name]?.atsScore ?? '—'}/100
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div className="row g-4">

                    {/* ATS Score Circle + Overall Feedback */}
                    <div className="col-lg-4">
                        <ScoreCircle score={result.atsScore} />

                        <div className="dashboard-panel mt-4">
                            <h6 className="panel-title">
                                <i className="fa-solid fa-comment-dots me-2" style={{ color: 'var(--primary)' }}></i>Overall Feedback
                            </h6>
                            <p className="text-muted mb-0" style={{ fontSize: '0.92rem' }}>
                                {result.overallFeedback}
                            </p>
                        </div>
                    </div>

                    {/* Detailed Feedback Blocks */}
                    <div className="col-lg-8">
                        <FeedbackBlock
                            type="strengths"
                            title="Strengths"
                            icon="fa-circle-check"
                            items={result.strengths}
                            emptyMessage="No specific strengths identified."
                        />
                        <FeedbackBlock
                            type="weaknesses"
                            title="Weaknesses"
                            icon="fa-circle-exclamation"
                            items={result.weaknesses}
                            emptyMessage="No specific weaknesses identified."
                        />
                        <FeedbackBlock
                            type="keywords"
                            title="Missing Keywords"
                            icon="fa-key"
                            items={result.missingKeywords}
                            emptyMessage="Great! No major keywords are missing."
                        />
                        <FeedbackBlock
                            type="suggestions"
                            title="Suggestions for Improvement"
                            icon="fa-lightbulb"
                            items={result.suggestions}
                            emptyMessage="No specific suggestions at this time."
                        />
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ResumeResult;
