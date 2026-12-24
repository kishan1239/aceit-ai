import mongoose from 'mongoose';
import LearningRoadmap from '../models/LearningRoadmap.js';
import { providerAvailability, requestAiText, parseAiJson } from '../utils/aiResumeAnalysis.js';
import { reserveAiCredits, restoreAiCredits } from '../utils/aiCredits.js';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const cleanText = (value, max = 400) => typeof value === 'string' ? value.trim().slice(0, max) : '';

const SYSTEM_PROMPT = `You are a structured technical mentor designing a realistic, actionable learning roadmap.
Return ONLY a valid JSON object matching this exact format:
{
  "title": "short roadmap title",
  "summary": "2 sentence overview",
  "weeks": [
    {
      "week": 1,
      "theme": "core topic for this week",
      "milestone": "concrete deliverable at end of week",
      "tasks": [
        {"title": "task title", "description": "what to learn or build", "resourceHint": "free resource/topic search term"}
      ]
    }
  ]
}
Include 3 to 4 tasks per week. Generate the exact number of requested weeks.`;

const computeProgress = (weeks = []) => {
    let total = 0;
    let done = 0;
    weeks.forEach((week) => {
        (week.tasks || []).forEach((task) => {
            total += 1;
            if (task.completed) done += 1;
        });
    });
    return { total, done, percent: total ? Math.round((done / total) * 100) : 0 };
};

export const generateRoadmap = async (req, res) => {
    let reservation = null;
    let saved = false;
    try {
        const targetRole = cleanText(req.body?.targetRole, 120);
        const level = LEVELS.includes(req.body?.level) ? req.body.level : 'Beginner';
        const weeksCount = clamp(Number.parseInt(req.body?.weeksCount, 10) || 4, 2, 12);
        const dailyHours = clamp(Number(req.body?.dailyHours) || 2, 1, 10);
        const focusAreas = cleanText(req.body?.focusAreas, 500);
        const provider = req.body?.provider === 'gemini' ? 'gemini' : 'groq';

        if (targetRole.length < 2) {
            return res.status(422).json({ success: false, message: 'Enter a target role (at least 2 characters).' });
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
            `Current Level: ${level}`,
            `Duration: ${weeksCount} weeks`,
            `Daily Study Time: ${dailyHours} hours/day`,
            focusAreas ? `Focus Areas / Weak Skills: ${focusAreas}` : '',
            `Generate a practical ${weeksCount}-week roadmap with 3-4 concrete tasks per week.`,
        ].filter(Boolean).join('\n');

        const raw = await requestAiText(provider, SYSTEM_PROMPT, userPrompt);
        const parsed = parseAiJson(raw);

        const weeks = (Array.isArray(parsed?.weeks) ? parsed.weeks : [])
            .slice(0, weeksCount)
            .map((w, wIndex) => ({
                week: wIndex + 1,
                theme: cleanText(w?.theme, 120) || `Week ${wIndex + 1}`,
                milestone: cleanText(w?.milestone, 240),
                tasks: (Array.isArray(w?.tasks) ? w.tasks : [])
                    .map((t) => ({
                        title: cleanText(t?.title, 120),
                        description: cleanText(t?.description, 320),
                        resourceHint: cleanText(t?.resourceHint, 160),
                        completed: false,
                    }))
                    .filter((t) => t.title)
                    .slice(0, 6),
            }))
            .filter((w) => w.tasks.length > 0);

        if (!weeks.length) {
            return res.status(502).json({ success: false, message: 'AI could not generate a valid roadmap. Please try again.' });
        }

        const roadmap = await LearningRoadmap.create({
            user: req.user._id,
            title: cleanText(parsed?.title, 140) || `${targetRole} Roadmap`,
            targetRole,
            level,
            weeksCount: weeks.length,
            dailyHours,
            focusAreas,
            provider,
            summary: cleanText(parsed?.summary, 800),
            weeks,
        });
        saved = true;

        return res.status(201).json({ success: true, data: { roadmap } });
    } catch (error) {
        return res.status(502).json({
            success: false,
            message: error?.message || 'Could not generate roadmap. Please try again.',
        });
    } finally {
        if (!saved && reservation) {
            await restoreAiCredits(req.user._id, reservation).catch(() => {});
        }
    }
};

export const listRoadmaps = async (req, res) => {
    try {
        const docs = await LearningRoadmap.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .limit(20);
        const roadmaps = docs.map((doc) => ({
            _id: doc._id,
            title: doc.title,
            targetRole: doc.targetRole,
            level: doc.level,
            weeksCount: doc.weeksCount,
            dailyHours: doc.dailyHours,
            progress: computeProgress(doc.weeks),
            createdAt: doc.createdAt,
        }));
        return res.json({ success: true, data: { roadmaps } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load roadmaps.' });
    }
};

export const getRoadmapById = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Roadmap not found.' });
    }
    try {
        const roadmap = await LearningRoadmap.findOne({ _id: req.params.id, user: req.user._id });
        if (!roadmap) return res.status(404).json({ success: false, message: 'Roadmap not found.' });
        return res.json({ success: true, data: { roadmap } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load roadmap.' });
    }
};

export const toggleRoadmapTask = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Roadmap not found.' });
    }
    const weekIndex = Number.parseInt(req.body?.weekIndex, 10);
    const taskIndex = Number.parseInt(req.body?.taskIndex, 10);
    const completed = Boolean(req.body?.completed);

    if (!Number.isInteger(weekIndex) || !Number.isInteger(taskIndex) || weekIndex < 0 || taskIndex < 0) {
        return res.status(400).json({ success: false, message: 'Invalid task index.' });
    }

    try {
        const roadmap = await LearningRoadmap.findOne({ _id: req.params.id, user: req.user._id });
        if (!roadmap) return res.status(404).json({ success: false, message: 'Roadmap not found.' });
        if (!roadmap.weeks[weekIndex]?.tasks?.[taskIndex]) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }
        roadmap.weeks[weekIndex].tasks[taskIndex].completed = completed;
        roadmap.markModified('weeks');
        await roadmap.save();
        return res.json({ success: true, data: { roadmap, progress: computeProgress(roadmap.weeks) } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not update task.' });
    }
};

export const deleteRoadmap = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Roadmap not found.' });
    }
    try {
        const deleted = await LearningRoadmap.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!deleted) return res.status(404).json({ success: false, message: 'Roadmap not found.' });
        return res.json({ success: true, message: 'Roadmap deleted.' });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not delete roadmap.' });
    }
};
