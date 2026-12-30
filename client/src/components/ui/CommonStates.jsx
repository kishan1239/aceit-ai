import PaperSheet from './PaperSheet.jsx';
import PaperButton from './PaperButton.jsx';

export const LoadingSheet = ({ label = 'Loading your sheet…', lines = 4 }) => (
    <PaperSheet padding="lg" className="lr-state-sheet" role="status" aria-live="polite">
        <div className="lr-state-icon" aria-hidden="true">
            <i className="fa-solid fa-pen-nib fa-fade"></i>
        </div>
        <h3 className="lr-state-title">{label}</h3>
        <div className="mt-3" aria-hidden="true">
            {Array.from({ length: lines }).map((_, idx) => (
                <div
                    key={idx}
                    className="lr-skeleton-line"
                    style={{ width: idx === lines - 1 ? '62%' : idx % 2 ? '84%' : '96%' }}
                ></div>
            ))}
        </div>
    </PaperSheet>
);

export const EmptyState = ({
    icon = 'fa-folder-open',
    title = 'Nothing filed here yet',
    message = 'Once you add something, it will show up cleanly on this sheet.',
    actionLabel,
    actionTo,
    onAction,
}) => (
    <PaperSheet padding="lg" className="lr-state-sheet">
        <div className="lr-state-icon" aria-hidden="true">
            <i className={`fa-solid ${icon}`}></i>
        </div>
        <h3 className="lr-state-title">{title}</h3>
        <p className="lr-state-text">{message}</p>
        {actionLabel && (actionTo ? (
            <PaperButton to={actionTo} variant="coral" iconRight="fa-arrow-right">
                {actionLabel}
            </PaperButton>
        ) : onAction ? (
            <PaperButton onClick={onAction} variant="coral">
                {actionLabel}
            </PaperButton>
        ) : null)}
    </PaperSheet>
);

export const ErrorState = ({
    title = 'Could not load this sheet',
    message = 'Something went wrong while fetching your data. Please try again.',
    onRetry,
    retryLabel = 'Try again',
}) => (
    <PaperSheet padding="lg" className="lr-state-sheet" role="alert">
        <div className="lr-state-icon is-err" aria-hidden="true">
            <i className="fa-solid fa-triangle-exclamation"></i>
        </div>
        <h3 className="lr-state-title">{title}</h3>
        <p className="lr-state-text">{message}</p>
        {onRetry && (
            <PaperButton onClick={onRetry} variant="ink" icon="fa-rotate-right">
                {retryLabel}
            </PaperButton>
        )}
    </PaperSheet>
);
