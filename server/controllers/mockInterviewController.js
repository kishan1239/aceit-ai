import mongoose from 'mongoose';
import MockInterview from '../models/MockInterview.js';
import { providerAvailability, requestAiText, parseAiJson } from '../utils/aiResumeAnalysis.js';
import { reserveAiCredits, restoreAiCredits } from '../utils/aiCredits.js';

const LEVELS = ['Fresher', 'Intermediate', 'Experienced'];
const CATEGORIES = ['Technical', 'HR / Behavioral', 'Mixed'];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const cleanText = (value, max = 2000) => typeof value === 'string' ? value.trim().slice(0, max) : '';

const QUESTION_SYSTEM_PROMPT = `You are an experienced hiring interviewer.
Generate realistic, clear, role-specific interview questions.
Return ONLY a valid JSON object matching this exact format:
{"questions":[{"question":"...","expectedFocus":"short hint of what a strong answer covers"}]}
Generate the exact requested number of questions. Do not include markdown or extra commentary.`;

const EVAL_SYSTEM_PROMPT = `You are a fair, constructive interview coach.
Evaluate every candidate answer based on clarity, accuracy, relevance, and completeness.
Empty or very short answers should score low with encouraging advice.
Return ONLY a valid JSON object matching this exact format:
{
  "overallScore": 0,
  "overallSummary": "short 2-3 sentence summary of performance",
  "evaluations": [
    {"index": 0, "score": 0, "feedback": "specific feedback", "improvement": "one concrete improvement tip"}
  ]
}
Use overallScore from 0 to 100 and each question score from 0 to 10. Include one evaluation entry per question.`;

export const startMockInterview = async (req, res) => {
    let reservation = null;
    let saved = false;
    try {
        const role = cleanText(req.body?.role, 120);
        const level = LEVELS.includes(req.body?.level) ? req.body.level : 'Fresher';
        const category = CATEGORIES.includes(req.body?.category) ? req.body.category : 'Mixed';
        const count = clamp(Number.parseInt(req.body?.questionCount, 10) || 5, 3, 8);
        const provider = req.body?.provider === 'gemini' ? 'gemini' : 'groq';

        if (role.length < 2) {
            return res.status(422).json({ success: false, message: 'Enter a target job role (at least 2 characters).' });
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

        const userPrompt = `Role: ${role}\nExperience Level: ${level}\nInterview Type: ${category}\nNumber of Questions: ${count}\nGenerate ${count} distinct questions tailored to this role and level.`;
        const raw = await requestAiText(provider, QUESTION_SYSTEM_PROMPT, userPrompt);
        const parsed = parseAiJson(raw);

        const questions = (Array.isArray(parsed?.questions) ? parsed.questions : [])
            .map((item) => ({
                question: cleanText(item?.question, 600),
                expectedFocus: cleanText(item?.expectedFocus, 300),
                answer: '',
                score: null,
                feedback: '',
                improvement: '',
            }))
            .filter((item) => item.question.length > 5)
            .slice(0, count);

        if (!questions.length) {
            return res.status(502).json({ success: false, message: 'AI could not generate valid interview questions. Please try again.' });
        }

        const interview = await MockInterview.create({
            user: req.user._id,
            role,
            level,
            category,
            provider,
            status: 'in_progress',
            questions,
        });
        saved = true;

        return res.status(201).json({
            success: true,
            data: { interview },
        });
    } catch (error) {
        return res.status(502).json({
            success: false,
            message: error?.message || 'Could not start mock interview. Please try again.',
        });
    } finally {
        if (!saved && reservation) {
            await restoreAiCredits(req.user._id, reservation).catch(() => {});
        }
    }
};

export const submitMockInterview = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Mock interview not found.' });
    }
    try {
        const interview = await MockInterview.findOne({ _id: req.params.id, user: req.user._id });
        if (!interview) {
            return res.status(404).json({ success: false, message: 'Mock interview not found.' });
        }
        if (interview.status === 'completed') {
            return res.json({ success: true, data: { interview } });
        }

        const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
        const qaPayload = interview.questions.map((item, index) => ({
            index,
            question: item.question,
            expectedFocus: item.expectedFocus,
            answer: cleanText(answers[index], 3000),
        }));

        const available = providerAvailability();
        const provider = available[interview.provider]
            ? interview.provider
            : (available.groq ? 'groq' : '');
        if (!provider) {
            return res.status(503).json({ success: false, message: 'The AI provider for this session is not configured.' });
        }

        const evalInput = `Role: ${interview.role}\nLevel: ${interview.level}\nCategory: ${interview.category}\nAnswers:\n${JSON.stringify(qaPayload)}`;
        const raw = await requestAiText(provider, EVAL_SYSTEM_PROMPT, evalInput);
        const parsed = parseAiJson(raw);

        const evaluations = Array.isArray(parsed?.evaluations) ? parsed.evaluations : [];
        const updatedQuestions = interview.questions.map((item, index) => {
            const match = evaluations.find((ev) => Number(ev?.index) === index) || evaluations[index] || {};
            const rawScore = Number(match.score);
            const score = Number.isFinite(rawScore) ? clamp(Math.round(rawScore), 0, 10) : 0;
            return {
                question: item.question,
                expectedFocus: item.expectedFocus,
                answer: qaPayload[index].answer,
                score,
                feedback: cleanText(match.feedback, 800) || 'No detailed feedback returned.',
                improvement: cleanText(match.improvement, 500) || 'Try adding a concrete example next time.',
            };
        });

        const avgOutOf100 = updatedQuestions.length
            ? Math.round((updatedQuestions.reduce((sum, q) => sum + (q.score || 0), 0) / (updatedQuestions.length * 10)) * 100)
            : 0;
        const parsedOverall = Number(parsed?.overallScore);

        interview.questions = updatedQuestions;
        interview.overallScore = Number.isFinite(parsedOverall) ? clamp(Math.round(parsedOverall), 0, 100) : avgOutOf100;
        interview.overallSummary = cleanText(parsed?.overallSummary, 1000) || 'Interview completed. Review each question below to strengthen your answers.';
        interview.status = 'completed';
        interview.completedAt = new Date();
        await interview.save();

        return res.json({
            success: true,
            data: { interview },
        });
    } catch (error) {
        return res.status(502).json({
            success: false,
            message: error?.message || 'Could not evaluate your answers right now. Please try again.',
        });
    }
};

export const listMockInterviews = async (req, res) => {
    try {
        const interviews = await MockInterview.find({ user: req.user._id })
            .select('role level category provider status overallScore questions createdAt completedAt')
            .sort({ createdAt: -1 })
            .limit(20);
        const list = interviews.map((doc) => ({
            _id: doc._id,
            role: doc.role,
            level: doc.level,
            category: doc.category,
            provider: doc.provider,
            status: doc.status,
            overallScore: doc.overallScore,
            questionCount: doc.questions.length,
            createdAt: doc.createdAt,
            completedAt: doc.completedAt,
        }));
        return res.json({ success: true, data: { interviews: list } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load mock interview history.' });
    }
};

export const getMockInterviewById = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Mock interview not found.' });
    }
    try {
        const interview = await MockInterview.findOne({ _id: req.params.id, user: req.user._id });
        if (!interview) {
            return res.status(404).json({ success: false, message: 'Mock interview not found.' });
        }
        return res.json({ success: true, data: { interview } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load mock interview.' });
    }
};

export const deleteMockInterview = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Mock interview not found.' });
    }
    try {
        const deleted = await MockInterview.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Mock interview not found.' });
        }
        return res.json({ success: true, message: 'Mock interview deleted.' });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not delete mock interview.' });
    }
};
