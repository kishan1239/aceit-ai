/**
 * ============================================================
 * AceIt.AI - User Auth Context
 * ============================================================
 * Provides global user authentication state (current user,
 * login status) to the entire app, without prop-drilling.
 * Equivalent to how PHP's $_SESSION was globally available
 * on every page without needing to pass it around manually.
 * ============================================================
 */

import { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentUser, loginUser, registerUser, logoutUser } from '../api/authApi.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // true while checking session on app load

    // ------------------------------------------------------------
    // On App Load: Check if a Valid Session (Cookie) Exists
    // ------------------------------------------------------------
    // This runs once when the app first mounts. It's the React
    // equivalent of PHP automatically knowing $_SESSION['user_id']
    // on every page load - here we must explicitly ask the backend.
    useEffect(() => {
        const checkSession = async () => {
            try {
                const res = await getCurrentUser();
                if (res.success) {
                    setUser(res.data.user);
                }
            } catch (error) {
                // No valid session - user stays null (logged out state)
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkSession();
    }, []);

    // Login Handler (hydrates /api/auth/me so createdAt is available immediately)
    const login = async (credentials) => {
        const res = await loginUser(credentials);
        if (res.success) {
            setUser(res.data.user);
            try {
                const me = await getCurrentUser();
                if (me.success && me.data?.user) setUser(me.data.user);
            } catch {
                // Keep login payload user if /me fails
            }
        }
        return res;
    };

    // Register Handler (hydrates /api/auth/me so createdAt is available immediately)
    const register = async (formData) => {
        const res = await registerUser(formData);
        if (res.success) {
            setUser(res.data.user);
            try {
                const me = await getCurrentUser();
                if (me.success && me.data?.user) setUser(me.data.user);
            } catch {
                // Keep register payload user if /me fails
            }
        }
        return res;
    };

    // ------------------------------------------------------------
    // Logout Handler
    // ------------------------------------------------------------
    const logout = async () => {
        await logoutUser();
        setUser(null);
    };

    const value = {
        user,
        isLoggedIn: Boolean(user),
        loading,
        login,
        register,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook to consume the AuthContext from any component.
 * Usage: const { user, isLoggedIn, login, logout } = useAuth();
 */
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};