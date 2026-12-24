/**
 * ============================================================
 * AceIt.AI - Axios Base Instance
 * ============================================================
 * A pre-configured axios instance used by all API call files
 * (authApi.js, resumeApi.js, adminApi.js). Automatically sends
 * cookies with every request (needed for JWT auth) and points
 * to the backend base URL.
 * ============================================================
 */

import axios from 'axios';

const axiosInstance = axios.create({
    // In development, this is empty because vite.config.js proxies
    // /api requests to http://localhost:5000 automatically.
    // In production, set VITE_API_URL in client/.env
    baseURL: import.meta.env.VITE_API_URL || '',

    // CRITICAL: withCredentials must be true so that the httpOnly
    // JWT cookie is sent with every request. Without this, the
    // backend will never see the auth token and every protected
    // route will return 401 Unauthorized.
    withCredentials: true,

    headers: {
        'Content-Type': 'application/json',
    },
});

// ------------------------------------------------------------
// Response Interceptor: Handle Global Errors Consistently
// ------------------------------------------------------------
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        // If the backend is unreachable (network error), attach a
        // consistent error shape so components don't crash
        if (!error.response) {
            return Promise.reject({
                response: {
                    data: {
                        success: false,
                        message: 'Network error. Please check your connection and try again.',
                    },
                },
            });
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;