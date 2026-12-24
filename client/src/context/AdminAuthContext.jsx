/**
 * ============================================================
 * AceIt.AI - Admin Auth Context
 * ============================================================
 * Provides global admin authentication state, separate from
 * the regular user AuthContext. Equivalent to how PHP kept
 * $_SESSION['admin_logged_in'] separate from $_SESSION['user_id'].
 * ============================================================
 */

import { createContext, useContext, useState } from 'react';
import { loginAdmin, logoutAdmin } from '../api/adminApi.js';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
    // Since there's no dedicated "GET /api/admin/me" endpoint, we
    // track admin login state in memory. If the page is refreshed,
    // AdminProtectedRoute will re-verify via a protected API call
    // (see AdminProtectedRoute.jsx) rather than trusting local state alone.
    const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
    const [adminEmail, setAdminEmail] = useState(null);
    const [loading, setLoading] = useState(false);

    // ------------------------------------------------------------
    // Admin Login Handler
    // ------------------------------------------------------------
    const adminLogin = async (credentials) => {
        setLoading(true);
        try {
            const res = await loginAdmin(credentials);
            if (res.success) {
                setIsAdminLoggedIn(true);
                setAdminEmail(credentials.email);
            }
            return res;
        } finally {
            setLoading(false);
        }
    };

    // ------------------------------------------------------------
    // Admin Logout Handler
    // ------------------------------------------------------------
    const adminLogout = async () => {
        await logoutAdmin();
        setIsAdminLoggedIn(false);
        setAdminEmail(null);
    };

    const value = {
        isAdminLoggedIn,
        adminEmail,
        loading,
        adminLogin,
        adminLogout,
        setIsAdminLoggedIn, // exposed for AdminProtectedRoute to sync state on refresh
    };

    return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
};

/**
 * Custom hook to consume the AdminAuthContext from any component.
 * Usage: const { isAdminLoggedIn, adminLogin, adminLogout } = useAdminAuth();
 */
export const useAdminAuth = () => {
    const context = useContext(AdminAuthContext);
    if (!context) {
        throw new Error('useAdminAuth must be used within an AdminAuthProvider');
    }
    return context;
};