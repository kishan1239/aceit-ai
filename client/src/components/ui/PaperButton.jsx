import { Link } from 'react-router-dom';

const PaperButton = ({
    variant = 'coral',
    size = 'md',
    fullWidth = false,
    loading = false,
    icon,
    iconRight,
    to,
    href,
    type = 'button',
    disabled = false,
    className = '',
    children,
    ...rest
}) => {
    const classes = [
        'lr-pbtn',
        `lr-pbtn-${variant}`,
        `lr-pbtn-${size}`,
        fullWidth ? 'lr-pbtn-full' : '',
        className,
    ].filter(Boolean).join(' ');

    const content = (
        <>
            {loading ? (
                <i className="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
            ) : icon ? (
                <i className={`fa-solid ${icon}`} aria-hidden="true"></i>
            ) : null}
            <span>{children}</span>
            {iconRight && !loading && (
                <i className={`fa-solid ${iconRight}`} aria-hidden="true"></i>
            )}
        </>
    );

    if (to) {
        return (
            <Link to={to} className={classes} aria-disabled={disabled || loading || undefined} {...rest}>
                {content}
            </Link>
        );
    }

    if (href) {
        return (
            <a href={href} className={classes} aria-disabled={disabled || loading || undefined} {...rest}>
                {content}
            </a>
        );
    }

    return (
        <button type={type} className={classes} disabled={disabled || loading} {...rest}>
            {content}
        </button>
    );
};

export default PaperButton;
