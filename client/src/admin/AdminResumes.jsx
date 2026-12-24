import AdminLayout from '../components/AdminLayout.jsx';
/**
 * ============================================================
 * AceIt.AI - Admin: Manage Resumes Page
 * ============================================================
 * Lists all resume analyses platform-wide, with search and
 * delete capability. Equivalent to admin/resumes.php.
 * ============================================================
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DeleteConfirmModal from '../components/DeleteConfirmModal.jsx';
import { getAllResumes, deleteResumeAdmin } from '../api/adminApi.js';
import { formatDate } from '../utils/formatDate.js';
import { getScoreColorClass } from '../utils/getScoreColorClass.js';

const AdminResumes = () => {

    const [resumes, setResumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [resumeToDelete, setResumeToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        fetchResumes();
    }, []);

    const fetchResumes = async () => {
        try {
            const res = await getAllResumes();
            if (res.success) {
                setResumes(res.data.resumes);
            }
        } finally {
            setLoading(false);
        }
    };

    // ------------------------------------------------------------
    // Live Search Filter (client-side)
    // ------------------------------------------------------------
    const filteredResumes = resumes.filter((resume) => {
        const term = searchTerm.toLowerCase();
        return (
            resume.resumeName.toLowerCase().includes(term) ||
            resume.user?.name?.toLowerCase().includes(term) ||
            resume.user?.email?.toLowerCase().includes(term)
        );
    });

    // ------------------------------------------------------------
    // Delete Flow
    // ------------------------------------------------------------
    const openDeleteModal = (resume) => {
        setResumeToDelete(resume);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!resumeToDelete) return;
        setIsDeleting(true);
        try {
            const res = await deleteResumeAdmin(resumeToDelete._id);
            if (res.success) {
                setResumes((prev) => prev.filter((r) => r._id !== resumeToDelete._id));
            }
        } finally {
            setIsDeleting(false);
            setShowDeleteModal(false);
            setResumeToDelete(null);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                        <div>
                            <h2 className="mb-1">Manage Resumes</h2>
                            <p className="text-muted mb-0">
                                {searchTerm
                                    ? `Found ${filteredResumes.length} matching resume(s)`
                                    : `Total analyses: ${resumes.length}`}
                            </p>
                        </div>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Type to search instantly..."
                            style={{ minWidth: '300px' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="dashboard-panel">
                        {filteredResumes.length === 0 ? (
                            <p className="text-muted text-center py-4 mb-0">
                                {searchTerm ? 'No resumes match your search.' : 'No resume analyses yet.'}
                            </p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table admin-table mb-0">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>User</th>
                                            <th>Resume File</th>
                                            <th>ATS Score</th>
                                            <th>Date</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredResumes.map((resume, index) => (
                                            <tr key={resume._id}>
                                                <td>{index + 1}</td>
                                                <td>
                                                    <div className="fw-semibold">{resume.user?.name}</div>
                                                    <div className="text-muted small">{resume.user?.email}</div>
                                                </td>
                                                <td>{resume.resumeName}</td>
                                                <td>
                                                    <span className={`badge-score ${getScoreColorClass(resume.atsScore)}`}>
                                                        {resume.atsScore}/100
                                                    </span>
                                                </td>
                                                <td className="text-muted small">{formatDate(resume.created_at)}</td>
                                                <td>
                                                    <div className="d-flex gap-2">
                                                        <Link
                                                            to={`/resume/result/${resume._id}`}
                                                            className="btn btn-outline-primary-soft btn-sm"
                                                            target="_blank"
                                                        >
                                                            <i className="fa-solid fa-eye"></i>
                                                        </Link>
                                                        <button
                                                            className="btn btn-outline-danger btn-sm"
                                                            onClick={() => openDeleteModal(resume)}
                                                        >
                                                            <i className="fa-solid fa-trash"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

            <DeleteConfirmModal
                show={showDeleteModal}
                itemName={resumeToDelete?.resumeName}
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteModal(false)}
                isDeleting={isDeleting}
            />
        </AdminLayout>
    );
};

export default AdminResumes;
