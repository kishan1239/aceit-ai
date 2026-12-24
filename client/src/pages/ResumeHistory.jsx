/**
 * ============================================================
 * AceIt.AI - Resume History Page
 * ============================================================
 * Lists all past resume analyses for the logged-in user, with
 * delete capability via the reusable DeleteConfirmModal.
 * Equivalent to resume/history.php + api/delete.php combined.
 * ============================================================
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DeleteConfirmModal from '../components/DeleteConfirmModal.jsx';
import { getResumeHistory, deleteResume } from '../api/resumeApi.js';
import { formatDate } from '../utils/formatDate.js';
import { getScoreColorClass } from '../utils/getScoreColorClass.js';

const ResumeHistory = () => {
    const [resumes, setResumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Delete modal state
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [resumeToDelete, setResumeToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const res = await getResumeHistory();
            if (res.success) {
                setResumes(res.data.resumes);
            }
        } catch (err) {
            setError('Failed to load resume history.');
        } finally {
            setLoading(false);
        }
    };

    // ------------------------------------------------------------
    // Delete Flow
    // ------------------------------------------------------------
    const openDeleteModal = (resume) => {
        setResumeToDelete(resume);
        setShowDeleteModal(true);
    };

    const closeDeleteModal = () => {
        setShowDeleteModal(false);
        setResumeToDelete(null);
    };

    const confirmDelete = async () => {
        if (!resumeToDelete) return;

        setIsDeleting(true);
        try {
            const res = await deleteResume(resumeToDelete._id);
            if (res.success) {
                // Remove the deleted resume from local state (no need to refetch)
                setResumes((prev) => prev.filter((r) => r._id !== resumeToDelete._id));
            }
        } catch (err) {
            setError('Failed to delete resume.');
        } finally {
            setIsDeleting(false);
            closeDeleteModal();
        }
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-wrapper">
            <div className="container">

                {error && <div className="alert alert-danger alert-floating mb-4">{error}</div>}

                {/* Page Header */}
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                    <div>
                        <h2 className="mb-1">
                            <i className="fa-solid fa-clock-rotate-left me-2" style={{ color: 'var(--primary)' }}></i>
                            Resume History
                        </h2>
                        <p className="text-muted mb-0">View and manage all your past resume analyses.</p>
                    </div>
                    <Link to="/resume/upload" className="btn btn-gradient-primary">
                        <i className="fa-solid fa-plus me-2"></i>New Analysis
                    </Link>
                </div>

                {/* Resume List */}
                {resumes.length === 0 ? (
                    <div className="dashboard-panel text-center py-5">
                        <i className="fa-solid fa-file-circle-question mb-3" style={{ fontSize: '3rem', color: 'var(--gray-300)' }}></i>
                        <h5 className="mb-2">No Resume Analyses Yet</h5>
                        <p className="text-muted mb-4">Upload your first resume to get an instant AI-powered ATS score.</p>
                        <Link to="/resume/upload" className="btn btn-gradient-primary">
                            <i className="fa-solid fa-file-arrow-up me-2"></i>Upload Resume
                        </Link>
                    </div>
                ) : (
                    resumes.map((item) => (
                        <div className="resume-history-card d-flex justify-content-between align-items-center flex-wrap gap-3" key={item._id}>
                            <div className="d-flex align-items-center gap-3 flex-grow-1">
                                <div className="stat-icon bg-blue" style={{ width: '48px', height: '48px', flexShrink: 0 }}>
                                    <i className="fa-solid fa-file-pdf"></i>
                                </div>
                                <div>
                                    <h6 className="mb-1">{item.resumeName}</h6>
                                    <p className="text-muted small mb-1">
                                        {item.jobDescription?.substring(0, 120)}
                                        {item.jobDescription?.length > 120 ? '...' : ''}
                                    </p>
                                    <span className="text-muted small">
                                        <i className="fa-regular fa-clock me-1"></i>{formatDate(item.created_at)}
                                    </span>
                                </div>
                            </div>

                            <div className="d-flex align-items-center gap-3">
                                <span className={`badge-score ${getScoreColorClass(item.atsScore)}`}>
                                    {item.atsScore}/100
                                </span>
                                <Link to={`/resume/result/${item._id}`} className="btn btn-outline-primary-soft btn-sm">
                                    <i className="fa-solid fa-eye me-1"></i>View
                                </Link>
                                <button
                                    type="button"
                                    className="btn btn-outline-danger btn-sm"
                                    onClick={() => openDeleteModal(item)}
                                >
                                    <i className="fa-solid fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    ))
                )}

            </div>

            <DeleteConfirmModal
                show={showDeleteModal}
                itemName={resumeToDelete?.resumeName}
                onConfirm={confirmDelete}
                onCancel={closeDeleteModal}
                isDeleting={isDeleting}
            />
        </div>
    );
};

export default ResumeHistory;