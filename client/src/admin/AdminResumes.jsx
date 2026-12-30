import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout.jsx';
import DeleteConfirmModal from '../components/DeleteConfirmModal.jsx';
import { LoadingSheet } from '../components/ui/index.js';
import {
    AdminSummaryStrip,
    AdminSearchBox,
    AdminRecordCard,
} from '../components/admin/AdminListKit.jsx';
import { getAllResumes, deleteResumeAdmin } from '../api/adminApi.js';
import { formatDate } from '../utils/formatDate.js';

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
            if (res.success) setResumes(res.data.resumes);
        } finally {
            setLoading(false);
        }
    };

    const filteredResumes = resumes.filter((resume) => {
        const term = searchTerm.toLowerCase();
        return (
            resume.resumeName.toLowerCase().includes(term) ||
            resume.user?.name?.toLowerCase().includes(term) ||
            resume.user?.email?.toLowerCase().includes(term)
        );
    });

    const avgAts = resumes.length
        ? Math.round(resumes.reduce((sum, r) => sum + (Number(r.atsScore) || 0), 0) / resumes.length)
        : 0;
    const uniqueStudents = new Set(resumes.map((r) => r.user?._id || r.user?.email).filter(Boolean)).size;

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
                <div className="py-3">
                    <LoadingSheet label="Loading resume analyses…" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
                <div>
                    <h2 className="mb-1">Manage Resumes</h2>
                    <p className="text-muted mb-0">
                        {searchTerm
                            ? `Found ${filteredResumes.length} matching resume(s)`
                            : `All ${resumes.length} analyzed student resume(s).`}
                    </p>
                </div>
                <AdminSearchBox
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search file name, student, or email…"
                />
            </div>

            <AdminSummaryStrip
                items={[
                    { label: 'Total Resumes', value: resumes.length, icon: 'fa-file-lines' },
                    { label: 'Average ATS', value: `${avgAts}/100`, icon: 'fa-chart-simple' },
                    { label: 'Students Active', value: uniqueStudents, icon: 'fa-user-check' },
                ]}
            />

            {filteredResumes.length === 0 ? (
                <div className="lr-adm-backdrop-note">
                    {searchTerm ? 'No resumes match your search.' : 'No resume analyses yet.'}
                </div>
            ) : (
                <div className="lr-rec-list">
                    {filteredResumes.map((resume, index) => (
                        <AdminRecordCard
                            key={resume._id}
                            name={resume.user?.name || 'Former student'}
                            subtitle={resume.user?.email || '—'}
                            avatarTone={index % 2 === 0 ? 'coral' : 'navy'}
                            metrics={[
                                { label: 'File', value: resume.resumeName },
                                {
                                    label: 'ATS Score',
                                    value: `${resume.atsScore}/100`,
                                    tone: resume.atsScore >= 70 ? 'ok' : resume.atsScore >= 40 ? '' : 'accent',
                                },
                                { label: 'Date', value: formatDate(resume.created_at, false) },
                            ]}
                            actions={
                                <>
                                    <Link
                                        to={`/resume/result/${resume._id}`}
                                        className="lr-rec-btn-view"
                                        target="_blank"
                                    >
                                        <i className="fa-solid fa-eye" aria-hidden="true"></i>
                                        <span>View</span>
                                    </Link>
                                    <button
                                        type="button"
                                        className="lr-rec-btn-del"
                                        title={`Delete ${resume.resumeName}`}
                                        aria-label={`Delete ${resume.resumeName}`}
                                        onClick={() => openDeleteModal(resume)}
                                    >
                                        <i className="fa-solid fa-trash" aria-hidden="true"></i>
                                    </button>
                                </>
                            }
                        />
                    ))}
                </div>
            )}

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
