import { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout.jsx';
import DeleteConfirmModal from '../components/DeleteConfirmModal.jsx';
import { LoadingSheet } from '../components/ui/index.js';
import {
    AdminSummaryStrip,
    AdminSearchBox,
    AdminRecordCard,
} from '../components/admin/AdminListKit.jsx';
import { getAllUsers, deleteUser } from '../api/adminApi.js';
import { formatDate } from '../utils/formatDate.js';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await getAllUsers();
            if (res.success) setUsers(res.data.users);
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = users.filter((user) => {
        const term = searchTerm.toLowerCase();
        return (
            user.name.toLowerCase().includes(term) ||
            user.email.toLowerCase().includes(term)
        );
    });

    const totalResumes = users.reduce((sum, u) => sum + (Number(u.resumeCount) || 0), 0);
    const totalCredits = users.reduce((sum, u) => sum + (Number(u.premiumCredits) || 0), 0);

    const openDeleteModal = (user) => {
        setUserToDelete(user);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!userToDelete) return;
        setIsDeleting(true);
        try {
            const res = await deleteUser(userToDelete._id);
            if (res.success) {
                setUsers((prev) => prev.filter((u) => u._id !== userToDelete._id));
            }
        } finally {
            setIsDeleting(false);
            setShowDeleteModal(false);
            setUserToDelete(null);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="py-3">
                    <LoadingSheet label="Loading registered students…" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
                <div>
                    <h2 className="mb-1">Manage Students</h2>
                    <p className="text-muted mb-0">
                        {searchTerm
                            ? `Showing ${filteredUsers.length} matching student(s)`
                            : `Review and manage ${users.length} registered student account(s).`}
                    </p>
                </div>
                <AdminSearchBox
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search students by name or email…"
                />
            </div>

            <AdminSummaryStrip
                items={[
                    { label: 'Total Students', value: users.length, icon: 'fa-users' },
                    { label: 'Total Resumes', value: totalResumes, icon: 'fa-file-lines' },
                    { label: 'Total Credits', value: `${totalCredits} credits`, icon: 'fa-ticket' },
                ]}
            />

            {filteredUsers.length === 0 ? (
                <div className="lr-adm-backdrop-note">No students match your search.</div>
            ) : (
                <div className="lr-rec-list">
                    {filteredUsers.map((user, index) => {
                        const credits = Number(user.premiumCredits) || 0;
                        return (
                            <AdminRecordCard
                                key={user._id}
                                name={user.name}
                                subtitle={user.email}
                                avatarTone={index % 2 === 0 ? 'navy' : 'coral'}
                                metrics={[
                                    { label: 'Resumes', value: user.resumeCount ?? 0 },
                                    {
                                        label: 'Credits',
                                        value: `${credits} credits`,
                                        tone: credits > 0 ? 'ok' : '',
                                    },
                                    {
                                        label: 'Joined',
                                        value: user.created_at ? formatDate(user.created_at, false) : '—',
                                    },
                                ]}
                                actions={
                                    <button
                                        type="button"
                                        className="lr-rec-btn-del"
                                        title={`Delete ${user.name}`}
                                        aria-label={`Delete ${user.name}`}
                                        onClick={() => openDeleteModal(user)}
                                    >
                                        <i className="fa-solid fa-trash" aria-hidden="true"></i>
                                    </button>
                                }
                            />
                        );
                    })}
                </div>
            )}

            <DeleteConfirmModal
                show={showDeleteModal}
                itemName={userToDelete?.name}
                title="Delete User?"
                message={`Are you sure you want to delete ${userToDelete?.name}? This will permanently remove the user and all their resume analyses.`}
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteModal(false)}
                isDeleting={isDeleting}
            />
        </AdminLayout>
    );
};

export default AdminUsers;
