/**
 * ============================================================
 * AceIt.AI - Admin Authentication Middleware
 * ============================================================
 * Verifies the admin JWT token (separate from regular user
 * tokens) sent via httpOnly cookie. Equivalent to
 * requireAdminLogin() in the PHP version.
 * ============================================================
 */

import jwt from 'jsonwebtoken';

/**
 * Protects routes that require an authenticated admin.
 * Reads the admin JWT from cookies, verifies it, and marks
 * the request as an admin request for downstream use.
 */
export const protectAdmin = (req, res, next) => {
    try {
        // ------------------------------------------------------------
        // Extract Admin Token from httpOnly Cookie
        // ------------------------------------------------------------
        const adminToken = req.cookies?.adminToken;

        if (!adminToken) {
            return res.status(401).json({
                success: false,
                message: 'Admin authorization required. Please login as admin.',
            });
        }

        // ------------------------------------------------------------
        // Verify Token
        // ------------------------------------------------------------
        const decoded = jwt.verify(adminToken, process.env.JWT_SECRET);

        if (!decoded.isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin privileges required.',
            });
        }

        // ------------------------------------------------------------
        // Attach Admin Flag & Email to Request
        // ------------------------------------------------------------
        req.isAdmin = true;
        req.adminEmail = decoded.email;
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Admin session expired or invalid. Please login again.',
        });
    }
};