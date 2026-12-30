import PaperField from './ui/PaperField.jsx';

const AuthField = ({ label, name, icon, type = 'text', error, ...props }) => (
    <PaperField
        label={label}
        name={name}
        icon={icon}
        type={type}
        error={error}
        {...props}
    />
);

export const AuthNotice = ({ error, success }) => (
    <>
        {error && (
            <div className="lr-auth-notice lr-auth-notice-error" role="alert">
                <i className="fa-solid fa-circle-exclamation" aria-hidden="true" style={{ marginTop: '3px' }}></i>
                <span>{error}</span>
            </div>
        )}
        {success && (
            <div className="lr-auth-notice lr-auth-notice-success" role="status">
                <i className="fa-solid fa-circle-check" aria-hidden="true" style={{ marginTop: '3px' }}></i>
                <span>{success}</span>
            </div>
        )}
    </>
);

export default AuthField;
