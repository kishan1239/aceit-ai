import { useState } from 'react';

const AuthField = ({ label, name, icon, type = 'text', ...props }) => {
    const [visible, setVisible] = useState(false);
    const isPassword = type === 'password';
    return <div className="auth-field">
        <label htmlFor={name}>{label}</label>
        <div className="auth-input-wrap">
            <i className={`fa-solid ${icon} auth-input-icon`} aria-hidden="true"></i>
            <input id={name} name={name} type={isPassword && visible ? 'text' : type} {...props} />
            {isPassword && <button type="button" className="auth-visibility" onClick={() => setVisible(!visible)}
                aria-label={visible ? `Hide ${label}` : `Show ${label}`} aria-pressed={visible}>
                <i className={`fa-solid ${visible ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
            </button>}
        </div>
    </div>;
};

export const AuthNotice = ({ error, success }) => <>
    {error && <div className="auth-notice auth-notice-error" role="alert"><i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i> {error}</div>}
    {success && <div className="auth-notice auth-notice-success" role="status"><i className="fa-solid fa-circle-check" aria-hidden="true"></i> {success}</div>}
</>;

export default AuthField;
