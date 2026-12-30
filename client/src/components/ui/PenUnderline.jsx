import { motion } from 'framer-motion';

const PenUnderline = ({ delay = 0.25, duration = 0.85, className = '' }) => (
    <svg
        className={`lr-pen-underline-svg ${className}`.trim()}
        viewBox="0 0 280 16"
        preserveAspectRatio="none"
        aria-hidden="true"
    >
        <motion.path
            d="M3 10 Q75 4, 145 10 T277 8"
            initial={{ pathLength: 0, opacity: 0.4 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
        />
    </svg>
);

export default PenUnderline;
