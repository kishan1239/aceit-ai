/**
 * ============================================================
 * AceIt.AI - Main Server Entry Point
 * ============================================================
 * Sets up the Express app, connects middleware, mounts all
 * routes, connects to MongoDB, and starts the server.
 * ============================================================
 */

// ------------------------------------------------------------
// Load Environment Variables (MUST be the very first import,
// so that process.env is populated before any other module
// that reads process.env at import-time gets evaluated)
// ------------------------------------------------------------
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';
import { isGroqConfigured } from './config/groqConfig.js';

import authRoutes from './routes/authRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import premiumRoutes from './routes/premiumRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import resumeBuilderRoutes from './routes/resumeBuilderRoutes.js';
import mockInterviewRoutes from './routes/mockInterviewRoutes.js';
import voiceInterviewRoutes from './routes/voiceInterviewRoutes.js';
import skillGapRoutes from './routes/skillGapRoutes.js';
import roadmapRoutes from './routes/roadmapRoutes.js';
import coverLetterRoutes from './routes/coverLetterRoutes.js';
import jobTrackerRoutes from './routes/jobTrackerRoutes.js';
import placementRoutes from './routes/placementRoutes.js';
import recruiterRoutes from './routes/recruiterRoutes.js';
import aptitudeRoutes from './routes/aptitudeRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

// Resolve __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ------------------------------------------------------------
// Connect to MongoDB
// ------------------------------------------------------------
connectDB();

// ------------------------------------------------------------
// Startup Check: Warn if Groq API Key is Missing
// ------------------------------------------------------------
if (!isGroqConfigured()) {
    console.warn('⚠️  WARNING: GROQ_API_KEY is not configured in .env — resume analysis will fail.');
}

// ------------------------------------------------------------
// Initialize Express App
// ------------------------------------------------------------
const app = express();
app.set('trust proxy', 1); // Required on Render/Railway HTTPS reverse proxies

// ------------------------------------------------------------
// Global Middleware
// ------------------------------------------------------------
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim().replace(/\/+$/, ''))
    .filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ''))) {
                return callback(null, true);
            }
            return callback(new Error('Not allowed by CORS'));
        },
        credentials: true,
    })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ------------------------------------------------------------
// Serve Uploaded Resume Files Statically
// ------------------------------------------------------------
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ------------------------------------------------------------
// API Routes
// ------------------------------------------------------------
app.use('/api/auth', authRoutes);
app.use('/api/resume/cover-letter', coverLetterRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/premium', premiumRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/resume-builder', resumeBuilderRoutes);
app.use('/api/interview/mock', mockInterviewRoutes);
app.use('/api/interview/voice', voiceInterviewRoutes);
app.use('/api/career/skill-gap', skillGapRoutes);
app.use('/api/career/roadmap', roadmapRoutes);
app.use('/api/placement/tracker', jobTrackerRoutes);
app.use('/api/placement/campus', placementRoutes);
app.use('/api/placement/recruiter', recruiterRoutes);
app.use('/api/practice/aptitude', aptitudeRoutes);
app.use('/api/analytics', analyticsRoutes);

// ------------------------------------------------------------
// Health Check Route
// ------------------------------------------------------------
app.get('/api/health', (req, res) => {
    res.status(200).json({ success: true, message: 'AceIt.AI server is running.' });
});

// ------------------------------------------------------------
// 404 Handler
// ------------------------------------------------------------
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found.' });
});

// ------------------------------------------------------------
// Global Error Handler
// ------------------------------------------------------------
app.use((error, req, res, next) => {
    console.error('Unhandled Error:', error.message);

    if (error.message === 'Only PDF files are allowed.') {
        return res.status(422).json({ success: false, message: error.message });
    }

    if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(422).json({ success: false, message: 'File size must not exceed 5 MB.' });
    }

    return res.status(500).json({ success: false, message: 'Something went wrong on the server.' });
});

// ------------------------------------------------------------
// Start the Server
// ------------------------------------------------------------
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 AceIt.AI server running on http://localhost:${PORT}`);
});
