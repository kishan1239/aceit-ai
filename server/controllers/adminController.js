import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Resume from '../models/Resume.js';
import ResumeDraft from '../models/ResumeDraft.js';
import StudentFeedback from '../models/StudentFeedback.js';
import PremiumPayment from '../models/PremiumPayment.js';
import MockInterview from '../models/MockInterview.js';
import VoiceInterview from '../models/VoiceInterview.js';
import SkillGapReport from '../models/SkillGapReport.js';
import LearningRoadmap from '../models/LearningRoadmap.js';
import CoverLetter from '../models/CoverLetter.js';
import JobApplication from '../models/JobApplication.js';
import PlacementDrive from '../models/PlacementDrive.js';
import RecruiterJob from '../models/RecruiterJob.js';
import AptitudeAttempt from '../models/AptitudeAttempt.js';
import { generateToken, clearToken } from '../utils/generateToken.js';

const average = (numbers = []) => {
    if (!numbers.length) return 0;
    return Math.round(numbers.reduce((sum, n) => sum + (Number(n) || 0), 0) / numbers.length);
};

// ------------------------------------------------------------
// @desc    Admin login
// @route   POST /api/admin/login
// @access  Public
// ------------------------------------------------------------
export const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(422).json({ success: false, message: 'Please enter both email and password.' });
        }

        const isEmailCorrect = email === process.env.ADMIN_EMAIL;
        const isPasswordCorrect = password === process.env.ADMIN_PASSWORD;
        if (!isEmailCorrect || !isPasswordCorrect) {
            return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
        }

        generateToken(res, { isAdmin: true, email }, 'adminToken');
        return res.status(200).json({ success: true, message: 'Admin login successful!' });
    } catch {
        return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
    }
};

// ------------------------------------------------------------
// @desc    Admin logout
// @route   POST /api/admin/logout
// @access  Private (admin)
// ------------------------------------------------------------
export const logoutAdmin = (req, res) => {
    clearToken(res, 'adminToken');
    return res.status(200).json({ success: true, message: 'Admin logged out successfully.' });
};

// ------------------------------------------------------------
// @desc    Platform-wide dashboard stats across ALL modules
// @route   GET /api/admin/dashboard
// @access  Private (admin)
// ------------------------------------------------------------
export const getAdminDashboardStats = async (req, res) => {
    try {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        const [
            totalUsers,
            newUsersToday,
            allResumes,
            recentActivity,
            draftCount,
            mockList,
            voiceList,
            skillGapList,
            roadmaps,
            coverLetterCount,
            jobApps,
            campusDrives,
            recruiterJobs,
            aptitudeAttempts,
            payments,
            feedbackAll,
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ created_at: { $gte: startOfToday } }),
            Resume.find().select('atsScore'),
            Resume.find().select('resumeName atsScore created_at').populate('user', 'name email').sort({ created_at: -1 }).limit(8),
            ResumeDraft.countDocuments(),
            MockInterview.find().select('role status overallScore createdAt').populate('user', 'name email').sort({ createdAt: -1 }),
            VoiceInterview.find().select('role status overallScore communicationScore createdAt').populate('user', 'name email').sort({ createdAt: -1 }),
            SkillGapReport.find().select('readinessScore'),
            LearningRoadmap.find().select('weeks'),
            CoverLetter.countDocuments(),
            JobApplication.find().select('status'),
            PlacementDrive.find().select('registrations'),
            RecruiterJob.find().select('applicants status'),
            AptitudeAttempt.find().select('category scorePercent createdAt').populate('user', 'name email').sort({ createdAt: -1 }),
            PremiumPayment.find().select('amount status planName createdAt').populate('user', 'name email').sort({ createdAt: -1 }),
            StudentFeedback.find().select('status'),
        ]);

        const totalResumes = allResumes.length;
        const platformAvgScore = average(allResumes.map((r) => r.atsScore));

        const mockDone = mockList.filter((m) => m.status === 'completed');
        const voiceDone = voiceList.filter((v) => v.status === 'completed');

        let roadmapTotalTasks = 0;
        let roadmapDoneTasks = 0;
        roadmaps.forEach((rm) => {
            (rm.weeks || []).forEach((w) => (w.tasks || []).forEach((t) => {
                roadmapTotalTasks += 1;
                if (t.completed) roadmapDoneTasks += 1;
            }));
        });

        const paidPayments = payments.filter((p) => p.status === 'paid');
        const pendingPayments = payments.filter((p) => p.status === 'pending_verification');

        const modules = {
            resumeDrafts: draftCount,
            mockInterviews: mockList.length,
            mockCompleted: mockDone.length,
            mockAvgScore: average(mockDone.map((m) => m.overallScore)),
            voiceInterviews: voiceList.length,
            voiceCompleted: voiceDone.length,
            voiceAvgScore: average(voiceDone.map((v) => v.overallScore)),
            voiceAvgComm: average(voiceDone.map((v) => v.communicationScore)),
            skillGapReports: skillGapList.length,
            skillGapAvgReadiness: average(skillGapList.map((s) => s.readinessScore)),
            roadmaps: roadmaps.length,
            roadmapPercent: roadmapTotalTasks ? Math.round((roadmapDoneTasks / roadmapTotalTasks) * 100) : 0,
            coverLetters: coverLetterCount,
            jobApplications: jobApps.length,
            jobOffers: jobApps.filter((a) => a.status === 'Offer').length,
            campusDrives: campusDrives.length,
            campusRegistrations: campusDrives.reduce((sum, d) => sum + (d.registrations?.length || 0), 0),
            recruiterJobs: recruiterJobs.length,
            recruiterApplicants: recruiterJobs.reduce((sum, j) => sum + (j.applicants?.length || 0), 0),
            aptitudeAttempts: aptitudeAttempts.length,
            aptitudeAvgScore: average(aptitudeAttempts.map((a) => a.scorePercent)),
            paidPayments: paidPayments.length,
            pendingPayments: pendingPayments.length,
            confirmedRevenuePaise: paidPayments.reduce((sum, p) => sum + (p.amount || 0), 0),
            feedbackCount: feedbackAll.length,
            newFeedbackCount: feedbackAll.filter((f) => f.status === 'New').length,
        };

        // Combined live platform activity feed
        const feed = [
            ...recentActivity.slice(0, 4).map((r) => ({
                type: 'Resume',
                userName: r.user?.name || 'Student',
                detail: `${r.resumeName} (${r.atsScore}/100)`,
                date: r.created_at,
                link: '/admin/resumes',
            })),
            ...mockList.slice(0, 3).map((m) => ({
                type: 'Mock Interview',
                userName: m.user?.name || 'Student',
                detail: `${m.role} · ${m.status === 'completed' ? `${m.overallScore}/100` : 'In progress'}`,
                date: m.createdAt,
                link: '/admin/activity',
            })),
            ...voiceList.slice(0, 3).map((v) => ({
                type: 'Voice Interview',
                userName: v.user?.name || 'Student',
                detail: `${v.role} · ${v.status === 'completed' ? `${v.overallScore}/100` : 'In progress'}`,
                date: v.createdAt,
                link: '/admin/activity',
            })),
            ...aptitudeAttempts.slice(0, 3).map((a) => ({
                type: 'Aptitude',
                userName: a.user?.name || 'Student',
                detail: `${a.category} · ${a.scorePercent}%`,
                date: a.createdAt,
                link: '/admin/activity',
            })),
            ...payments.slice(0, 3).map((p) => ({
                type: 'Payment',
                userName: p.user?.name || 'Student',
                detail: `${p.planName || 'Credits'} · ₹${(p.amount / 100).toFixed(0)} (${p.status})`,
                date: p.createdAt,
                link: '/admin/payments',
            })),
        ]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 12);

        return res.status(200).json({
            success: true,
            message: '',
            data: {
                totalUsers,
                totalResumes,
                platformAvgScore,
                newUsersToday,
                recentActivity,
                modules,
                recentFeed: feed,
            },
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats.' });
    }
};

// ------------------------------------------------------------
// @desc    Inspect records across all new platform modules
// @route   GET /api/admin/activity?type=mock|voice|...
// @access  Private (admin)
// ------------------------------------------------------------
export const getAdminModuleRecords = async (req, res) => {
    const type = String(req.query.type || 'mock');
    try {
        let records = [];
        if (type === 'mock') {
            records = await MockInterview.find().select('role level category provider status overallScore questions createdAt').populate('user', 'name email').sort({ createdAt: -1 }).limit(50);
        } else if (type === 'voice') {
            records = await VoiceInterview.find().select('role level language provider status overallScore communicationScore fillerWordCount questions createdAt').populate('user', 'name email').sort({ createdAt: -1 }).limit(50);
        } else if (type === 'skillgap') {
            records = await SkillGapReport.find().select('targetRole level readinessScore matchedSkills missingSkills provider createdAt').populate('user', 'name email').sort({ createdAt: -1 }).limit(50);
        } else if (type === 'roadmap') {
            const docs = await LearningRoadmap.find().select('title targetRole level weeksCount dailyHours weeks provider createdAt').populate('user', 'name email').sort({ createdAt: -1 }).limit(50);
            records = docs.map((d) => {
                let total = 0;
                let done = 0;
                (d.weeks || []).forEach((w) => (w.tasks || []).forEach((t) => { total += 1; if (t.completed) done += 1; }));
                return { _id: d._id, user: d.user, title: d.title, targetRole: d.targetRole, level: d.level, weeksCount: d.weeksCount, dailyHours: d.dailyHours, doneTasks: done, totalTasks: total, percent: total ? Math.round((done / total) * 100) : 0, provider: d.provider, createdAt: d.createdAt };
            });
        } else if (type === 'coverletter') {
            records = await CoverLetter.find().select('company role tone subjectLine provider createdAt').populate('user', 'name email').sort({ createdAt: -1 }).limit(50);
        } else if (type === 'tracker') {
            records = await JobApplication.find().select('company role location salary status appliedDate interviewDate createdAt').populate('user', 'name email').sort({ createdAt: -1 }).limit(80);
        } else if (type === 'recruiter') {
            records = await RecruiterJob.find().select('company role jobType location salary status applicants createdAt').populate('postedBy', 'name email').sort({ createdAt: -1 }).limit(50);
        } else if (type === 'aptitude') {
            records = await AptitudeAttempt.find().select('category totalQuestions correctCount wrongCount skippedCount scorePercent durationSeconds createdAt').populate('user', 'name email').sort({ createdAt: -1 }).limit(80);
        } else {
            return res.status(400).json({ success: false, message: 'Invalid module type.' });
        }
        return res.json({ success: true, data: { type, records } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load module records.' });
    }
};

// ------------------------------------------------------------
// @desc    Admin moderation: delete a recruiter job post
// @route   DELETE /api/admin/recruiter-jobs/:id
// @access  Private (admin)
// ------------------------------------------------------------
export const deleteAdminRecruiterJob = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Job post not found.' });
    }
    try {
        const deleted = await RecruiterJob.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Job post not found.' });
        return res.json({ success: true, message: 'Recruiter job post deleted.' });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not delete job post.' });
    }
};

// ------------------------------------------------------------
// @desc    Get all users with their resume count & credits
// @route   GET /api/admin/users
// @access  Private (admin)
// ------------------------------------------------------------
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.aggregate([
            {
                $lookup: {
                    from: 'resumes',
                    localField: '_id',
                    foreignField: 'user',
                    as: 'resumes',
                },
            },
            {
                $project: {
                    name: 1,
                    email: 1,
                    premiumCredits: 1,
                    created_at: 1,
                    resumeCount: { $size: '$resumes' },
                },
            },
            { $sort: { created_at: -1 } },
        ]);
        return res.status(200).json({ success: true, message: '', data: { users } });
    } catch {
        return res.status(500).json({ success: false, message: 'Failed to fetch users.' });
    }
};

// ------------------------------------------------------------
// @desc    Delete a user (and cascade-delete their records + files)
// @route   DELETE /api/admin/users/:id
// @access  Private (admin)
// ------------------------------------------------------------
export const deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

        const userResumes = await Resume.find({ user: userId });
        userResumes.forEach((resume) => {
            const filePath = path.join(process.cwd(), resume.resumePath);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        });

        await Promise.all([
            Resume.deleteMany({ user: userId }),
            ResumeDraft.deleteMany({ user: userId }),
            StudentFeedback.deleteMany({ user: userId }),
            MockInterview.deleteMany({ user: userId }),
            VoiceInterview.deleteMany({ user: userId }),
            SkillGapReport.deleteMany({ user: userId }),
            LearningRoadmap.deleteMany({ user: userId }),
            CoverLetter.deleteMany({ user: userId }),
            JobApplication.deleteMany({ user: userId }),
            AptitudeAttempt.deleteMany({ user: userId }),
        ]);

        await user.deleteOne();
        return res.status(200).json({ success: true, message: 'User and all associated data deleted successfully.' });
    } catch {
        return res.status(500).json({ success: false, message: 'Failed to delete user.' });
    }
};

// ------------------------------------------------------------
// @desc    Get all resumes (platform-wide) with optional search
// @route   GET /api/admin/resumes?search=xyz
// @access  Private (admin)
// ------------------------------------------------------------
export const getAllResumes = async (req, res) => {
    try {
        const searchQuery = (req.query.search || '').trim();
        let resumes = await Resume.find()
            .select('resumeName atsScore aiProvider created_at')
            .populate('user', 'name email')
            .sort({ created_at: -1 });

        if (searchQuery) {
            const term = searchQuery.toLowerCase();
            resumes = resumes.filter(
                (r) =>
                    r.resumeName.toLowerCase().includes(term) ||
                    r.user?.name?.toLowerCase().includes(term) ||
                    r.user?.email?.toLowerCase().includes(term)
            );
        }

        return res.status(200).json({ success: true, message: '', data: { resumes } });
    } catch {
        return res.status(500).json({ success: false, message: 'Failed to fetch resumes.' });
    }
};
