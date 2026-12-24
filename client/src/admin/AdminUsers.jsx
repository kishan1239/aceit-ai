import AdminLayout from '../components/AdminLayout.jsx';
/**
 * ============================================================
 * AceIt.AI - Admin: Manage Users Page
 * ============================================================
 * Lists all registered users with resume count, live search,
 * and delete capability. Equivalent to admin/users.php.
 * ============================================================
 */

import { useState, useEffect } from 'react';
import DeleteConfirmModal from '../components/DeleteConfirmModal.jsx';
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
            if (res.success) {
                setUsers(res.data.users);
            }
        } finally {
            setLoading(false);
        }
    };

    // ------------------------------------------------------------
    // Live Search Filter (client-side, instant - no API call)
    // ------------------------------------------------------------
    const filteredUsers = users.filter((user) => {
        const term = searchTerm.toLowerCase();
        return (
            user.name.toLowerCase().includes(term) ||
            user.email.toLowerCase().includes(term)
        );
    });

    // ------------------------------------------------------------
    // Delete Flow
    // ------------------------------------------------------------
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
                            <h2 className="mb-1">Manage Users</h2>
                            <p className="text-muted mb-0">
                                {searchTerm
                                    ? `Found ${filteredUsers.length} matching user(s)`
                                    : `Total registered users: ${users.length}`}
                            </p>
                        </div>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Type to search users..."
                            style={{ minWidth: '300px' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="dashboard-panel">
                        {filteredUsers.length === 0 ? (
                            <p className="text-muted text-center py-4 mb-0">No users found.</p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table admin-table mb-0">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Resumes</th>
                                            <th>Credits</th>
                                            <th>Joined</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredUsers.map((user, index) => (
                                            <tr key={user._id}>
                                                <td>{index + 1}</td>
                                                <td className="fw-semibold">{user.name}</td>
                                                <td>{user.email}</td>
                                                <td>
                                                    <span className="badge-score score-good">{user.resumeCount}</span>
                                                </td>
                                                <td>
                                                    <span className={`badge rounded-pill ${(user.premiumCredits || 0) > 0 ? 'bg-success-subtle text-success-emphasis' : 'bg-secondary-subtle text-secondary-emphasis'}`}>
                                                        {user.premiumCredits || 0} cr
                                                    </span>
                                                </td>
                                                <td className="text-muted small">{formatDate(user.created_at, false)}</td>
                                                <td>
                                                    <button
                                                        className="btn btn-outline-danger btn-sm"
                                                        onClick={() => openDeleteModal(user)}
                                                    >
                                                        <i className="fa-solid fa-trash"></i>
                                                    </button>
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
