import mongoose from 'mongoose';
import SkillGapReport from '../models/SkillGapReport.js';
import { providerAvailability, requestAiText, parseAiJson } from '../utils/aiResumeAnalysis.js';
import { reserveAiCredits, restoreAiCredits } from '../utils/aiCredits.js';

const LEVELS = ['Fresher', 'Intermediate', 'Experienced'];
const PRIORITIES = ['High', 'Medium', 'Low'];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const cleanText = (value, max = 500) => typeof value === 'string' ? value.trim().slice(0, max) : '';

const SYSTEM_PROMPT = `You are a practical career mentor and hiring manager.
Compare a candidate's current skills against the target role (and optional job description).
Return ONLY a valid JSON object matching this exact format:
{
  "readinessScore": 0,
  "summary": "2-3 sentence honest readiness summary",
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": [
    {"skill": "skill name", "priority": "High", "reason": "why it matters for this role", "estimatedWeeks": 2}
  ],
  "recommendedProjects": ["practical portfolio project idea 1", "project idea 2"]
}
Use readinessScore from 0 to 100. Use priority strictly as "High", "Medium", or "Low".
Keep missingSkills up to 10 most impactful items and recommendedProjects to 3-4 items. Do not invent fake skills the user did not list as matched.`;

export const analyzeSkillGap = async (req, res) => {
    let reservation = null;
    let saved = false;
    try {
        const targetRole = cleanText(req.body?.targetRole, 120);
        const level = LEVELS.includes(req.body?.level) ? req.body.level : 'Fresher';
        const jobDescription = cleanText(req.body?.jobDescription, 4000);
        const rawSkills = Array.isArray(req.body?.currentSkills)
            ? req.body.currentSkills
            : (typeof req.body?.currentSkills === 'string' ? req.body.currentSkills.split(',') : []);
        const currentSkills = rawSkills
            .map((s) => cleanText(s, 60))
            .filter(Boolean)
            .slice(0, 40);
        const provider = req.body?.provider === 'gemini' ? 'gemini' : 'groq';

        if (targetRole.length < 2) {
            return res.status(422).json({ success: false, message: 'Enter a target role (at least 2 characters).' });
        }
        if (!currentSkills.length) {
            return res.status(422).json({ success: false, message: 'Add at least one skill you already know.' });
        }

        const available = providerAvailability();
        if (!available[provider]) {
            return res.status(503).json({
                success: false,
                message: `${provider === 'gemini' ? 'Google Gemini' : 'Groq'} is not configured in server/.env.`,
            });
        }

        if (provider === 'gemini') {
            reservation = await reserveAiCredits(req.user._id, 'gemini', true);
            if (!reservation) {
                return res.status(403).json({
                    success: false,
                    message: 'Google Gemini is for Premium users only. Buy credits in Premium Plans to use Gemini.',
                });
            }
        }

        const userPrompt = [
            `Target Role: ${targetRole}`,
            `Experience Level: ${level}`,
            `Candidate Current Skills: ${currentSkills.join(', ')}`,
            jobDescription ? `Target Job Description:\n${jobDescription}` : '',
        ].filter(Boolean).join('\n\n');

        const raw = await requestAiText(provider, SYSTEM_PROMPT, userPrompt);
        const parsed = parseAiJson(raw);

        const rawScore = Number(parsed?.readinessScore);
        const readinessScore = Number.isFinite(rawScore) ? clamp(Math.round(rawScore), 0, 100) : 0;
        const matchedSkills = (Array.isArray(parsed?.matchedSkills) ? parsed.matchedSkills : [])
            .map((s) => cleanText(s, 60)).filter(Boolean).slice(0, 20);
        const missingSkills = (Array.isArray(parsed?.missingSkills) ? parsed.missingSkills : [])
            .map((item) => ({
                skill: cleanText(item?.skill, 80),
                priority: PRIORITIES.includes(item?.priority) ? item.priority : 'Medium',
                reason: cleanText(item?.reason, 300),
                estimatedWeeks: clamp(Number.parseInt(item?.estimatedWeeks, 10) || 1, 1, 12),
            }))
            .filter((item) => item.skill)
            .slice(0, 10);
        const recommendedProjects = (Array.isArray(parsed?.recommendedProjects) ? parsed.recommendedProjects : [])
            .map((p) => cleanText(p, 350)).filter(Boolean).slice(0, 5);

        const report = await SkillGapReport.create({
            user: req.user._id,
            targetRole,
            level,
            currentSkills,
            jobDescription,
            provider,
            readinessScore,
            summary: cleanText(parsed?.summary, 1000) || 'Skill gap report generated. Focus on High priority items first.',
            matchedSkills,
            missingSkills,
            recommendedProjects,
        });
        saved = true;

        return res.status(201).json({ success: true, data: { report } });
    } catch (error) {
        return res.status(502).json({
            success: false,
            message: error?.message || 'Could not analyze skill gap. Please try again.',
        });
    } finally {
        if (!saved && reservation) {
            await restoreAiCredits(req.user._id, reservation).catch(() => {});
        }
    }
};

export const listSkillGapReports = async (req, res) => {
    try {
        const reports = await SkillGapReport.find({ user: req.user._id })
            .select('targetRole level readinessScore matchedSkills missingSkills createdAt')
            .sort({ createdAt: -1 })
            .limit(20);
        return res.json({
            success: true,
            data: {
                reports: reports.map((doc) => ({
                    _id: doc._id,
                    targetRole: doc.targetRole,
                    level: doc.level,
                    readinessScore: doc.readinessScore,
                    matchedCount: doc.matchedSkills.length,
                    missingCount: doc.missingSkills.length,
                    createdAt: doc.createdAt,
                })),
            },
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load skill gap reports.' });
    }
};

export const getSkillGapReportById = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Report not found.' });
    }
    try {
        const report = await SkillGapReport.findOne({ _id: req.params.id, user: req.user._id });
        if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
        return res.json({ success: true, data: { report } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load report.' });
    }
};

export const deleteSkillGapReport = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Report not found.' });
    }
    try {
        const deleted = await SkillGapReport.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!deleted) return res.status(404).json({ success: false, message: 'Report not found.' });
        return res.json({ success: true, message: 'Report deleted.' });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not delete report.' });
    }
};
