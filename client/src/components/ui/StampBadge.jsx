import { motion } from 'framer-motion';

const StampBadge = ({
    tone = 'coral',
    flat = false,
    animated = false,
    icon,
    className = '',
    children,
}) => {
    const classes = [
        'lr-stamp',
        `lr-stamp-${tone}`,
        flat ? 'lr-stamp-flat' : '',
        className,
    ].filter(Boolean).join(' ');

    if (animated) {
        return (
            <motion.span
                className={classes}
                initial={{ opacity: 0, scale: 1.55, rotate: -10 }}
                animate={{ opacity: 1, scale: 1, rotate: flat ? 0 : -1.5 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            >
                {icon && <i className={`fa-solid ${icon}`} aria-hidden="true"></i>}
                {children}
            </motion.span>
        );
    }

    return (
        <span className={classes}>
            {icon && <i className={`fa-solid ${icon}`} aria-hidden="true"></i>}
            {children}
        </span>
    );
};

export default StampBadge;
