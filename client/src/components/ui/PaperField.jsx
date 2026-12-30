import { useId, useState } from 'react';

const PaperField = ({
    label,
    name,
    type = 'text',
    icon,
    hint,
    error,
    required = false,
    className = '',
    ...props
}) => {
    const autoId = useId();
    const id = props.id || name || autoId;
    const errorId = `${id}-err`;
    const hintId = `${id}-hint`;
    const isPassword = type === 'password';
    const [showPassword, setShowPassword] = useState(false);

    const describedBy = [
        error ? errorId : '',
        hint ? hintId : '',
    ].filter(Boolean).join(' ') || undefined;

    return (
        <div className={`lr-field ${className}`.trim()}>
            {label && (
                <label className="lr-field-label" htmlFor={id}>
                    {label}
                    {required && <span className="lr-field-req" aria-hidden="true">*</span>}
                </label>
            )}

            <div className="lr-field-control-wrap">
                {icon && <i className={`fa-solid ${icon} lr-field-icon`} aria-hidden="true"></i>}
                <input
                    id={id}
                    name={name}
                    type={isPassword && showPassword ? 'text' : type}
                    required={required}
                    aria-invalid={error ? 'true' : undefined}
                    aria-describedby={describedBy}
                    className={`lr-field-input ${icon ? 'has-icon' : ''} ${isPassword ? 'has-toggle' : ''}`.trim()}
                    {...props}
                />
                {isPassword && (
                    <button
                        type="button"
                        className="lr-field-toggle"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? `Hide ${label || 'password'}` : `Show ${label || 'password'}`}
                        aria-pressed={showPassword}
                    >
                        <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
                    </button>
                )}
            </div>

            {hint && !error && (
                <span id={hintId} className="lr-field-hint">{hint}</span>
            )}

            {error && (
                <span id={errorId} className="lr-field-error" role="alert">
                    <i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
                    <span>{error}</span>
                </span>
            )}
        </div>
    );
};

export default PaperField;
