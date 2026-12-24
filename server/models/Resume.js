/**
 * ============================================================
 * AceIt.AI - Resume Model (Mongoose Schema)
 * ============================================================
 * Defines the structure for resume analysis documents in
 * MongoDB. Equivalent to the `resumes` table in the PHP/MySQL
 * version. Each resume document references its owning User.
 * ============================================================
 */

import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
    {
        // Reference to the User who owns this resume analysis
        // (equivalent to the `user_id` foreign key in MySQL)
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true, // Speeds up queries like "find all resumes for this user"
        },

        resumeName: {
            type: String,
            required: true,
            trim: true,
        },

        resumePath: {
            type: String,
            required: true, // Public URL/path to the stored PDF file
        },

        resumeText: {
            type: String,
            default: '', // Full extracted PDF text content
        },

        jobDescription: {
            type: String,
            required: true,
        },

        aiProvider: {
            type: String,
            enum: ['groq', 'gemini', 'both'],
            default: 'groq',
        },
        providerResults: {
            type: mongoose.Schema.Types.Mixed,
            default: undefined,
        },

        atsScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0,
        },

        // Stored as native arrays (MongoDB's native JSON-like structure) -
        // no need to JSON.stringify/parse like we did with MySQL LONGTEXT
        strengths: {
            type: [String],
            default: [],
        },

        weaknesses: {
            type: [String],
            default: [],
        },

        missingKeywords: {
            type: [String],
            default: [],
        },

        suggestions: {
            type: [String],
            default: [],
        },

        overallFeedback: {
            type: String,
            default: '',
        },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

const Resume = mongoose.model('Resume', resumeSchema);

export default Resume;
