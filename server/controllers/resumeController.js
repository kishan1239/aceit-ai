/**
 * ============================================================
 * AceIt.AI - Resume Controller
 * ============================================================
 * Handles resume upload + AI analysis, fetching history, fetching
 * a single result, and deleting resumes. Equivalent to
 * api/upload.php, resume/history.php, resume/result.php, and
 * api/delete.php in the PHP version.
 * ============================================================
 */

import fs from 'fs';
import path from 'path';
import Resume from '../models/Resume.js';
import { extractTextFromPdf, truncateResumeText } from '../utils/extractPdfText.js';
import { analyzeWithProvider, providerAvailability } from '../utils/aiResumeAnalysis.js';
import { reserveAiCredits, restoreAiCredits } from '../utils/aiCredits.js';
import { isOwnerOrAdmin } from '../middleware/authMiddleware.js';

// ------------------------------------------------------------
// @desc    Upload a resume, extract text, analyze with AI, save result
// @route   POST /api/resume/upload
// @access  Private
// ------------------------------------------------------------
export const uploadResume = async (req, res) => {
    let reservation = null;
    let saved = false;

    try {
        const jobDescription = (req.body.job_description || '').trim();
        if (!jobDescription || jobDescription.length < 20) {
            return res.status(422).json({
                success: false,
                message: 'Please paste a valid job description (at least 20 characters).',
            });
        }
        const trimmedJD = jobDescription.length > 6000 ? jobDescription.substring(0, 6000) : jobDescription;
        if (!req.file) {
            return res.status(422).json({
                success: false,
                message: 'Please select a resume PDF file.',
            });
        }
        const provider = req.body.ai_provider || 'groq';
        if (!['groq', 'gemini', 'both'].includes(provider)) {
            return res.status(422).json({ success: false, message: 'Choose a valid AI provider.' });
        }
        if (req.body.ai_consent !== 'true') {
            return res.status(422).json({ success: false, message: 'Please confirm the AI processing notice.' });
        }
        const available = providerAvailability();
        if ((provider !== 'gemini' && !available.groq) || (provider !== 'groq' && !available.gemini)) {
            return res.status(503).json({ success: false, message: 'The selected AI provider is not configured.' });
        }
        const extraction = await extractTextFromPdf(req.file.path);
        if (!extraction.success) {
            return res.status(422).json({ success: false, message: extraction.error });
        }
        const resumeTextForAi = truncateResumeText(extraction.text);
        reservation = await reserveAiCredits(req.user._id, provider);
        if (!reservation) {
            return res.status(403).json({ success: false, message: 'Not enough credits for this provider. Visit Premium Plans.' });
        }
        const providers = provider === 'both' ? ['groq', 'gemini'] : [provider];
        const providerResults = {};
        try {
            const results = await Promise.all(providers.map((name) => analyzeWithProvider(name, resumeTextForAi, trimmedJD)));
            providers.forEach((name, index) => { providerResults[name] = results[index]; });
        } catch (error) {
            return res.status(502).json({ success: false, message: error.message });
        }
        const result = providerResults[providers[0]];
        const newResume = await Resume.create({
            user: req.user._id,
            resumeName: req.file.originalname,
            resumePath: `/uploads/resumes/${req.file.filename}`,
            resumeText: extraction.text,
            jobDescription: trimmedJD,
            aiProvider: provider,
            providerResults,
            ...result,
        });
        saved = true;

        return res.status(201).json({
            success: true,
            message: 'Resume analyzed successfully!',
            data: {
                resumeId: newResume._id,
            },
        });

    } catch {
        return res.status(500).json({
            success: false,
            message: 'Something went wrong while processing your resume. Please try again.',
        });
    } finally {
        if (!saved && reservation) {
            await restoreAiCredits(req.user._id, reservation).catch(() => {});
        }
        if (!saved && req.file?.path) {
            await fs.promises.unlink(req.file.path).catch(() => {});
        }
    }
};

// ------------------------------------------------------------
// @desc    Get all resumes for the logged-in user (history)
// @route   GET /api/resume/history
// @access  Private
// ------------------------------------------------------------
export const getResumeHistory = async (req, res) => {
    try {
        const resumes = await Resume.find({ user: req.user._id })
            .select('resumeName atsScore jobDescription aiProvider created_at')
            .sort({ created_at: -1 });

        return res.status(200).json({ success: true, message: '', data: { resumes } });

    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch resume history.' });
    }
};

// ------------------------------------------------------------
// @desc    Get a single resume's full analysis result
// @route   GET /api/resume/:id
// @access  Private (owner or admin)
// ------------------------------------------------------------
export const getResumeById = async (req, res) => {
    try {
        const resume = await Resume.findById(req.params.id);

        if (!resume) {
            return res.status(404).json({ success: false, message: 'Resume analysis not found.' });
        }

        // ------------------------------------------------------------
        // IDOR Protection: Owner or Admin only
        // ------------------------------------------------------------
        if (!isOwnerOrAdmin(resume.user, req.user?._id, req.isAdmin)) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to access this resource.',
            });
        }

        return res.status(200).json({ success: true, message: '', data: { resume } });

    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch resume.' });
    }
};

// ------------------------------------------------------------
// @desc    Delete a resume (and its physical PDF file)
// @route   DELETE /api/resume/:id
// @access  Private (owner or admin)
// ------------------------------------------------------------
export const deleteResume = async (req, res) => {
    try {
        const resume = await Resume.findById(req.params.id);

        if (!resume) {
            return res.status(404).json({ success: false, message: 'Resume not found.' });
        }

        // ------------------------------------------------------------
        // IDOR Protection: Owner or Admin only
        // ------------------------------------------------------------
        if (!isOwnerOrAdmin(resume.user, req.user?._id, req.isAdmin)) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to delete this resume.',
            });
        }

        // ------------------------------------------------------------
        // Delete the Physical PDF File from Disk
        // ------------------------------------------------------------
        const filePath = path.join(process.cwd(), resume.resumePath);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // ------------------------------------------------------------
        // Delete the Database Record
        // ------------------------------------------------------------
        await resume.deleteOne();

        return res.status(200).json({ success: true, message: 'Resume deleted successfully.' });

    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to delete resume.' });
    }
};

// ------------------------------------------------------------
// @desc    Get dashboard stats for the logged-in user
// @route   GET /api/resume/stats
// @access  Private
// ------------------------------------------------------------
export const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user._id;

        const resumes = await Resume.find({ user: userId })
            .select('resumeName atsScore created_at')
            .sort({ created_at: -1 });

        const totalResumes = resumes.length;
        const avgScore = totalResumes > 0
            ? Math.round(resumes.reduce((sum, r) => sum + r.atsScore, 0) / totalResumes)
            : 0;
        const bestScore = totalResumes > 0
            ? Math.max(...resumes.map((r) => r.atsScore))
            : 0;

        const now = new Date();
        const monthTotal = resumes.filter((r) => {
            const created = new Date(r.created_at);
            return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
        }).length;

        return res.status(200).json({
            success: true,
            message: '',
            data: {
                totalResumes,
                avgScore,
                bestScore,
                monthTotal,
                recentResumes: resumes.slice(0, 5),
            },
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats.' });
    }
};
