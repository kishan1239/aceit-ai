/**
 * ============================================================
 * AceIt.AI - Reusable Delete Confirmation Modal
 * ============================================================
 * A styled Bootstrap modal for confirming delete actions.
 * Equivalent to the custom-styled deleteModal we added to
 * admin/users.php, admin/resumes.php, and resume/history.php
 * in the PHP version (replacing the ugly native confirm()).
 * ============================================================
 */

/**
 * @param {boolean} show - Whether the modal is visible
 * @param {string} itemName - Name of the item being deleted (shown in the message)
 * @param {string} title - Modal title (default: "Delete Item?")
 * @param {string} message - Custom confirmation message (optional)
 * @param {function} onConfirm - Called when "Yes, Delete" is clicked
 * @param {function} onCancel - Called when "Cancel" or backdrop is clicked
 * @param {boolean} isDeleting - Shows a loading spinner on the confirm button
 */
const DeleteConfirmModal = ({
    show,
    itemName = '',
    title = 'Delete Item?',
    message = '',
    onConfirm,
    onCancel,
    isDeleting = false,
}) => {
    if (!show) return null;

    return (
        <>
            {/* Modal Backdrop */}
            <div className="modal-backdrop fade show" onClick={onCancel}></div>

            {/* Modal */}
            <div className="modal fade show d-block" tabIndex="-1" style={{ display: 'block' }}>
                <div className="modal-dialog modal-dialog-centered">
                    <div
                        className="modal-content"
                        style={{
                            borderRadius: 'var(--radius-lg)',
                            border: 'none',
                            boxShadow: 'var(--shadow-lg)',
                        }}
                    >
                        <div className="modal-body text-center p-4">
                            <div
                                className="auth-icon-circle mb-3"
                                style={{
                                    background: 'linear-gradient(135deg, #EF4444, #F87171)',
                                    width: '64px',
                                    height: '64px',
                                }}
                            >
                                <i className="fa-solid fa-triangle-exclamation"></i>
                            </div>
                            <h5 className="mb-2">{title}</h5>
                            <p className="text-muted mb-0">
                                {message || (
                                    <>
                                        Are you sure you want to delete <strong>{itemName}</strong>?
                                        This action cannot be undone.
                                    </>
                                )}
                            </p>
                        </div>
                        <div className="modal-footer border-0 justify-content-center pb-4">
                            <button
                                type="button"
                                className="btn btn-outline-primary-soft px-4"
                                onClick={onCancel}
                                disabled={isDeleting}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="btn btn-danger px-4 rounded-pill"
                                onClick={onConfirm}
                                disabled={isDeleting}
                            >
                                {isDeleting ? (
                                    <>
                                        <i className="fa-solid fa-spinner fa-spin me-2"></i>Deleting...
                                    </>
                                ) : (
                                    <>
                                        <i className="fa-solid fa-trash me-2"></i>Yes, Delete
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default DeleteConfirmModal;