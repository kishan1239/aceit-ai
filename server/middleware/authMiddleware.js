/**
 * ============================================================
 * AceIt.AI - Authentication Middleware
 * ============================================================
 * Verifies the JWT token sent by the client (via httpOnly cookie)
 * and attaches the authenticated user's data to the request object.
 * Equivalent to requireLogin() / isLoggedIn() in the PHP version.
 * ============================================================
 */

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Protects routes that require a logged-in user.
 * Reads the JWT from cookies, verifies it, and attaches
 * the user document to req.user for use in controllers.
 */
export const protect = async (req, res, next) => {
    try {
        // ------------------------------------------------------------
        // Extract Token from httpOnly Cookie
        // ------------------------------------------------------------
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized. Please login to continue.',
            });
        }

        // ------------------------------------------------------------
        // Verify Token
        // ------------------------------------------------------------
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // ------------------------------------------------------------
        // Fetch User & Attach to Request (excluding password)
        // ------------------------------------------------------------
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found. Please login again.',
            });
        }

        req.user = user; // Now available in all subsequent route handlers
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Session expired or invalid. Please login again.',
        });
    }
};

/**
 * IDOR Protection Helper: Ensures the resume being accessed
 * actually belongs to the currently logged-in user (or the
 * request comes from an authenticated admin).
 *
 * Usage inside a controller:
 *   if (!isOwnerOrAdmin(resume.user, req.user._id, req.isAdmin)) { ... }
 */
export const isOwnerOrAdmin = (resumeUserId, currentUserId, isAdmin = false) => {
    if (isAdmin) return true;
    return resumeUserId.toString() === currentUserId.toString();
};