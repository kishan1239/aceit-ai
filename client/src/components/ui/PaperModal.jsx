import { useEffect, useId } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Accessible Paper Modal with Framer Motion entrance, Escape key close, and backdrop click.
 */
const PaperModal = ({
    open,
    title,
    subtitle,
    onClose,
    footer,
    disableClose = false,
    children,
}) => {
    const titleId = useId();

    useEffect(() => {
        if (!open) return undefined;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKey = (event) => {
            if (event.key === 'Escape' && !disableClose) onClose?.();
        };
        window.addEventListener('keydown', handleKey);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleKey);
        };
    }, [open, disableClose, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="lr-modal-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => { if (!disableClose) onClose?.(); }}
                >
                    <motion.div
                        className="lr-modal-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={titleId}
                        initial={{ opacity: 0, y: 20, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 12, scale: 0.97 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="lr-modal-head">
                            <div>
                                <h2 className="lr-modal-title" id={titleId}>{title}</h2>
                                {subtitle && <p className="mb-0 mt-1" style={{ color: 'var(--lr-ink-muted)', fontSize: '0.94rem' }}>{subtitle}</p>}
                            </div>
                            <button
                                type="button"
                                className="lr-modal-close"
                                aria-label="Close modal"
                                disabled={disableClose}
                                onClick={() => onClose?.()}
                            >
                                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                            </button>
                        </div>

                        <div className="lr-modal-body">{children}</div>

                        {footer && <div className="lr-modal-foot">{footer}</div>}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default PaperModal;
