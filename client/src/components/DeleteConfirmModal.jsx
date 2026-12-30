import { PaperModal, PaperButton, StampBadge } from './ui/index.js';

/**
 * Reusable Delete Confirmation Modal styled as a stamped paper dialog.
 * Preserves the exact original props API so zero callers break.
 */
const DeleteConfirmModal = ({
    show,
    itemName = '',
    title = 'Delete Item?',
    message = '',
    onConfirm,
    onCancel,
    isDeleting = false,
}) => (
    <PaperModal
        open={Boolean(show)}
        title={title}
        onClose={onCancel}
        disableClose={isDeleting}
        footer={
            <>
                <PaperButton variant="outline" onClick={onCancel} disabled={isDeleting}>
                    Cancel
                </PaperButton>
                <PaperButton variant="danger" icon="fa-trash" loading={isDeleting} onClick={onConfirm}>
                    {isDeleting ? 'Deleting…' : 'Yes, Delete'}
                </PaperButton>
            </>
        }
    >
        <div className="mb-3">
            <StampBadge tone="err" flat icon="fa-triangle-exclamation">
                Permanent action
            </StampBadge>
        </div>
        <p className="mb-0" style={{ fontSize: '1rem', color: 'var(--lr-ink-body)' }}>
            {message || (
                <>
                    Are you sure you want to delete <strong>{itemName}</strong>? This action cannot be undone.
                </>
            )}
        </p>
    </PaperModal>
);

export default DeleteConfirmModal;
