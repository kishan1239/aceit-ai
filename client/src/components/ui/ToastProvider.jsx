import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const ToastContext = createContext(null);

const ICONS = {
    success: 'fa-circle-check',
    error: 'fa-circle-exclamation',
    warning: 'fa-triangle-exclamation',
    info: 'fa-circle-info',
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);
    const nextIdRef = useRef(1);

    const dismiss = useCallback((id) => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
    }, []);

    const push = useCallback((type, message, options = {}) => {
        const id = nextIdRef.current++;
        const duration = options.duration ?? 4200;
        const item = {
            id,
            type,
            title: options.title || '',
            message,
        };
        setToasts((prev) => [...prev.slice(-3), item]);
        if (duration > 0) {
            window.setTimeout(() => dismiss(id), duration);
        }
        return id;
    }, [dismiss]);

    const api = useMemo(() => ({
        show: (message, type = 'info', options) => push(type, message, options),
        success: (message, options) => push('success', message, options),
        error: (message, options) => push('error', message, options),
        warning: (message, options) => push('warning', message, options),
        info: (message, options) => push('info', message, options),
        dismiss,
    }), [push, dismiss]);

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className="lr-toast-stack" role="region" aria-label="Notifications" aria-live="polite">
                <AnimatePresence initial={false}>
                    {toasts.map((item) => (
                        <motion.div
                            key={item.id}
                            layout
                            className={`lr-toast lr-toast-${item.type}`}
                            role={item.type === 'error' ? 'alert' : 'status'}
                            initial={{ opacity: 0, y: 18, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 24, scale: 0.95 }}
                            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <i className={`fa-solid ${ICONS[item.type] || ICONS.info} lr-toast-icon`} aria-hidden="true"></i>
                            <div className="lr-toast-body">
                                {item.title && <div className="lr-toast-title">{item.title}</div>}
                                <div className="lr-toast-msg">{item.message}</div>
                            </div>
                            <button
                                type="button"
                                className="lr-toast-close"
                                aria-label="Dismiss notification"
                                onClick={() => dismiss(item.id)}
                            >
                                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return ctx;
};
