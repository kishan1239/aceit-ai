/**
 * ============================================================
 * AceIt.AI - User Model (Mongoose Schema)
 * ============================================================
 * Defines the structure for user documents in MongoDB.
 * Equivalent to the `users` table in the PHP/MySQL version.
 * ============================================================
 */

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        freeAiUsed: { type: Number, default: 0 },
        premiumCredits: { type: Number, default: 0 },
        creditedPaymentIds: { type: [String], default: [] },
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            minlength: [2, 'Name must be at least 2 characters'],
            maxlength: [100, 'Name cannot exceed 100 characters'],
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true, // Enforces uniqueness at the database level (like MySQL UNIQUE)
            trim: true,
            lowercase: true, // Always store emails in lowercase for consistent matching
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                'Please enter a valid email address',
            ],
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false, // Excludes password from query results by default (security)
        },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
        // Automatically manages created_at / updated_at fields,
        // named to match the PHP/MySQL column naming convention
    }
);

const User = mongoose.model('User', userSchema);

export default User;
