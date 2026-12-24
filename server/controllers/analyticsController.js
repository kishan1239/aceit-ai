import Resume from '../models/Resume.js';
import ResumeDraft from '../models/ResumeDraft.js';
import MockInterview from '../models/MockInterview.js';
import VoiceInterview from '../models/VoiceInterview.js';
import SkillGapReport from '../models/SkillGapReport.js';
import LearningRoadmap from '../models/LearningRoadmap.js';
import CoverLetter from '../models/CoverLetter.js';
import JobApplication from '../models/JobApplication.js';
import PlacementDrive from '../models/PlacementDrive.js';
import RecruiterJob from '../models/RecruiterJob.js';
import AptitudeAttempt from '../models/AptitudeAttempt.js';

const average = (numbers = []) => {
    if (!numbers.length) return 0;
    return Math.round(numbers.reduce((sum, n) => sum + (Number(n) || 0), 0) / numbers.length);
};

export const getUserAnalytics = async (req, res) => {
    try {
        const userId = req.user._id;
        const userIdStr = userId.toString();

        const [
            resumes,
            draftCount,
            mockInterviews,
            voiceInterviews,
            skillGapReports,
            roadmaps,
            coverLetterCount,
            jobApps,
            campusDrives,
            recruiterJobs,
            aptitudeAttempts,
        ] = await Promise.all([
            Resume.find({ user: userId }).select('resumeName atsScore aiProvider created_at').sort({ created_at: 1 }),
            ResumeDraft.countDocuments({ user: userId }),
            MockInterview.find({ user: userId }).select('role status overallScore createdAt'),
            VoiceInterview.find({ user: userId }).select('role status overallScore communicationScore fillerWordCount createdAt'),
            SkillGapReport.find({ user: userId }).select('targetRole readinessScore createdAt'),
            LearningRoadmap.find({ user: userId }).select('title weeks'),
            CoverLetter.countDocuments({ user: userId }),
            JobApplication.find({ user: userId }).select('company role status interviewDate appliedDate'),
            PlacementDrive.find({ 'registrations.user': userId }).select('company role registrations'),
            RecruiterJob.find({ 'applicants.user': userId }).select('company role applicants'),
            AptitudeAttempt.find({ user: userId }).select('category scorePercent correctCount totalQuestions durationSeconds createdAt').sort({ createdAt: 1 }),
        ]);

        // 1. Resume analytics
        const resumeScores = resumes.map((r) => r.atsScore || 0);
        const resumeStats = {
            total: resumes.length,
            drafts: draftCount,
            avgScore: average(resumeScores),
            bestScore: resumeScores.length ? Math.max(...resumeScores) : 0,
            providers: {
                groq: resumes.filter((r) => !r.aiProvider || r.aiProvider === 'groq').length,
                gemini: resumes.filter((r) => r.aiProvider === 'gemini').length,
                both: resumes.filter((r) => r.aiProvider === 'both').length,
            },
            trend: resumes.slice(-8).map((r) => ({
                label: (r.resumeName || 'Resume').replace(/\.pdf$/i, '').slice(0, 14),
                score: r.atsScore || 0,
                date: r.created_at,
            })),
        };

        // 2. Interview analytics (Mock + Voice)
        const mockDone = mockInterviews.filter((m) => m.status === 'completed');
        const voiceDone = voiceInterviews.filter((v) => v.status === 'completed');
        const interviewStats = {
            mockTotal: mockInterviews.length,
            mockCompleted: mockDone.length,
            mockAvgScore: average(mockDone.map((m) => m.overallScore)),
            voiceTotal: voiceInterviews.length,
            voiceCompleted: voiceDone.length,
            voiceAvgScore: average(voiceDone.map((v) => v.overallScore)),
            avgCommunication: average(voiceDone.map((v) => v.communicationScore)),
            totalFillers: voiceDone.reduce((sum, v) => sum + (v.fillerWordCount || 0), 0),
        };

        // 3. Career prep analytics
        let totalTasks = 0;
        let doneTasks = 0;
        roadmaps.forEach((rm) => {
            (rm.weeks || []).forEach((w) => {
                (w.tasks || []).forEach((t) => {
                    totalTasks += 1;
                    if (t.completed) doneTasks += 1;
                });
            });
        });

        const careerStats = {
            skillGapCount: skillGapReports.length,
            avgReadiness: average(skillGapReports.map((s) => s.readinessScore)),
            roadmapCount: roadmaps.length,
            totalTasks,
            doneTasks,
            roadmapPercent: totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0,
            coverLetters: coverLetterCount,
        };

        // 4. Placement & applications analytics
        const statusCounts = { Saved: 0, Applied: 0, Interview: 0, Offer: 0, Rejected: 0 };
        jobApps.forEach((app) => {
            if (statusCounts[app.status] !== undefined) statusCounts[app.status] += 1;
        });

        const campusRegs = campusDrives.map((d) => {
            const reg = d.registrations.find((r) => r.user.toString() === userIdStr);
            return reg ? reg.status : null;
        }).filter(Boolean);

        const recruiterApps = recruiterJobs.map((j) => {
            const app = j.applicants.find((a) => a.user.toString() === userIdStr);
            return app ? app.status : null;
        }).filter(Boolean);

        const placementStats = {
            trackerTotal: jobApps.length,
            statusCounts,
            campusRegistered: campusRegs.length,
            campusSelected: campusRegs.filter((s) => s === 'Selected').length,
            recruiterApplied: recruiterApps.length,
            recruiterShortlisted: recruiterApps.filter((s) => ['Shortlisted', 'Interview', 'Hired'].includes(s)).length,
        };

        // 5. Aptitude analytics
        const categoryMap = {};
        aptitudeAttempts.forEach((a) => {
            if (!categoryMap[a.category]) categoryMap[a.category] = [];
            categoryMap[a.category].push(a.scorePercent || 0);
        });
        const categoryBreakdown = Object.entries(categoryMap).map(([category, scores]) => ({
            category,
            attempts: scores.length,
            avgScore: average(scores),
        }));

        const aptitudeStats = {
            totalAttempts: aptitudeAttempts.length,
            avgScore: average(aptitudeAttempts.map((a) => a.scorePercent)),
            bestScore: aptitudeAttempts.length ? Math.max(...aptitudeAttempts.map((a) => a.scorePercent || 0)) : 0,
            categoryBreakdown,
        };

        // Overall Career Readiness Index (average of active signals)
        const signals = [];
        if (resumeStats.total > 0) signals.push(resumeStats.avgScore);
        if (interviewStats.mockCompleted > 0) signals.push(interviewStats.mockAvgScore);
        if (interviewStats.voiceCompleted > 0) signals.push(interviewStats.voiceAvgScore);
        if (careerStats.skillGapCount > 0) signals.push(careerStats.avgReadiness);
        if (careerStats.totalTasks > 0) signals.push(careerStats.roadmapPercent);
        if (aptitudeStats.totalAttempts > 0) signals.push(aptitudeStats.avgScore);

        const overallReadiness = average(signals);

        return res.json({
            success: true,
            data: {
                overallReadiness,
                activeSignals: signals.length,
                resume: resumeStats,
                interviews: interviewStats,
                career: careerStats,
                placement: placementStats,
                aptitude: aptitudeStats,
            },
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load analytics report.' });
    }
};
