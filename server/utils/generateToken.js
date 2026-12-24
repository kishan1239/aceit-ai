import jwt from 'jsonwebtoken';

const cookieOptions = () => {
    const isProd = process.env.NODE_ENV === 'production';
    const sameSite = process.env.COOKIE_SAMESITE || (isProd ? 'none' : 'lax');
    return {
        httpOnly: true,
        secure: isProd || sameSite === 'none',
        sameSite,
    };
};

/**
 * Generates a JWT token and sets it as an httpOnly cookie on the response.
 */
export const generateToken = (res, payload, cookieName = 'token') => {
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

    res.cookie(cookieName, token, {
        ...cookieOptions(),
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return token;
};

/**
 * Clears an authentication cookie (must match sameSite/secure options).
 */
export const clearToken = (res, cookieName = 'token') => {
    res.cookie(cookieName, '', {
        ...cookieOptions(),
        expires: new Date(0),
    });
};
