/**
 * ============================================================
 * AceIt.AI - Authentication Controller
 * ============================================================
 * Handles user registration, login, and logout logic.
 * Equivalent to api/register.php, api/login.php, and
 * auth/logout.php in the PHP version.
 * ============================================================
 */

import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { generateToken, clearToken } from '../utils/generateToken.js';

// ------------------------------------------------------------
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
// ------------------------------------------------------------
export const registerUser = async (req, res) => {
    try {
        const { name, email, password, confirmPassword } = req.body;

        // ------------------------------------------------------------
        // Server-Side Validation
        // ------------------------------------------------------------
        const errors = [];

        if (!name || name.trim().length < 2) {
            errors.push('Please enter a valid full name.');
        }

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.push('Please enter a valid email address.');
        }

        if (!password || password.length < 6) {
            errors.push('Password must be at least 6 characters long.');
        }

        if (password !== confirmPassword) {
            errors.push('Passwords do not match.');
        }

        if (errors.length > 0) {
            return res.status(422).json({ success: false, message: errors.join(' ') });
        }

        // ------------------------------------------------------------
        // Check for Duplicate Email
        // ------------------------------------------------------------
        const existingUser = await User.findOne({ email: email.toLowerCase() });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists. Please login instead.',
            });
        }

        // ------------------------------------------------------------
        // Hash Password & Create User
        // ------------------------------------------------------------
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password: hashedPassword,
        });

        // ------------------------------------------------------------
        // Auto-login: Generate Token & Set Cookie
        // ------------------------------------------------------------
        generateToken(res, { id: newUser._id }, 'token');

        return res.status(201).json({
            success: true,
            message: 'Account created successfully! Redirecting to your dashboard...',
            data: {
                user: { id: newUser._id, name: newUser.name, email: newUser.email },
            },
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Something went wrong. Please try again later.',
        });
    }
};

// ------------------------------------------------------------
// @desc    Login an existing user
// @route   POST /api/auth/login
// @access  Public
// ------------------------------------------------------------
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // ------------------------------------------------------------
        // Basic Validation
        // ------------------------------------------------------------
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(422).json({ success: false, message: 'Please enter a valid email address.' });
        }

        if (!password) {
            return res.status(422).json({ success: false, message: 'Please enter your password.' });
        }

        // ------------------------------------------------------------
        // Verify Credentials
        // ------------------------------------------------------------
        // .select('+password') is required since password has `select: false` in the schema
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        // ------------------------------------------------------------
        // Successful Login: Generate Token & Set Cookie
        // ------------------------------------------------------------
        generateToken(res, { id: user._id }, 'token');

        return res.status(200).json({
            success: true,
            message: 'Login successful! Redirecting to your dashboard...',
            data: {
                user: { id: user._id, name: user.name, email: user.email },
            },
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Something went wrong. Please try again later.',
        });
    }
};

// ------------------------------------------------------------
// @desc    Logout the current user
// @route   POST /api/auth/logout
// @access  Private
// ------------------------------------------------------------
export const logoutUser = (req, res) => {
    clearToken(res, 'token');
    return res.status(200).json({ success: true, message: 'You have been logged out successfully.' });
};

// ------------------------------------------------------------
// @desc    Get current logged-in user's data
// @route   GET /api/auth/me
// @access  Private
// ------------------------------------------------------------
export const getCurrentUser = async (req, res) => {
    // req.user is attached by the `protect` middleware
    return res.status(200).json({
        success: true,
        message: '',
        data: {
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                createdAt: req.user.created_at,
            },
        },
    });
};