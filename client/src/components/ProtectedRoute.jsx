/**
 * ============================================================
 * AceIt.AI - Protected Route Guard
 * ============================================================
 * Wraps any page that requires the user to be logged in.
 * Redirects to /login if not authenticated. Equivalent to
 * calling requireLogin() at the top of a PHP file.
 * ============================================================
 */

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ProtectedRoute = ({ children }) => {
    const { isLoggedIn, loading } = useAuth();

    // ------------------------------------------------------------
    // Still checking session on app load - show a simple loader
    // instead of flashing a redirect before we know the real state
    // ------------------------------------------------------------
    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    // ------------------------------------------------------------
    // Not logged in - redirect to login page
    // ------------------------------------------------------------
    if (!isLoggedIn) {
        return <Navigate to="/login" replace />;
    }

    // ------------------------------------------------------------
    // Logged in - render the protected page
    // ------------------------------------------------------------
    return children;
};

export default ProtectedRoute;