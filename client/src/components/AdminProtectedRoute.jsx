/**
 * ============================================================
 * AceIt.AI - Admin Protected Route Guard
 * ============================================================
 * Wraps any admin page. Since there's no dedicated "check admin
 * session" endpoint, this verifies the admin's session by calling
 * a real protected admin API (dashboard stats) - if it succeeds,
 * the adminToken cookie is valid; if it fails (401), redirect to
 * admin login. This also handles the "page refresh" case where
 * AdminAuthContext's in-memory state would otherwise be lost.
 * ============================================================
 */

import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext.jsx';
import { getAdminDashboardStats } from '../api/adminApi.js';

const AdminProtectedRoute = ({ children }) => {
    const { isAdminLoggedIn, setIsAdminLoggedIn } = useAdminAuth();
    const [checking, setChecking] = useState(true);
    const [verified, setVerified] = useState(false);

    useEffect(() => {
        // If context already knows admin is logged in (just logged in
        // this session), skip the re-verification call entirely
        if (isAdminLoggedIn) {
            setVerified(true);
            setChecking(false);
            return;
        }

        // Otherwise (e.g., page was refreshed), verify against the
        // backend by calling a real protected admin endpoint
        const verifySession = async () => {
            try {
                const res = await getAdminDashboardStats();
                if (res.success) {
                    setIsAdminLoggedIn(true);
                    setVerified(true);
                }
            } catch (error) {
                setVerified(false);
            } finally {
                setChecking(false);
            }
        };

        verifySession();
    }, [isAdminLoggedIn, setIsAdminLoggedIn]);

    // ------------------------------------------------------------
    // Still verifying - show a loader
    // ------------------------------------------------------------
    if (checking) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    // ------------------------------------------------------------
    // Not verified as admin - redirect to admin login
    // ------------------------------------------------------------
    if (!verified) {
        return <Navigate to="/admin/login" replace />;
    }

    // ------------------------------------------------------------
    // Verified - render the protected admin page
    // ------------------------------------------------------------
    return children;
};

export default AdminProtectedRoute;