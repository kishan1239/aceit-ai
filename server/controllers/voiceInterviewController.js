import mongoose from 'mongoose';
import VoiceInterview from '../models/VoiceInterview.js';
import { providerAvailability, requestAiText, parseAiJson } from '../utils/aiResumeAnalysis.js';
import { reserveAiCredits, restoreAiCredits } from '../utils/aiCredits.js';

const LEVELS = ['Fresher', 'Intermediate', 'Experienced'];
const LANGUAGES = ['en-IN', 'en-US', 'hi-IN', 'gu-IN'];
const FILLER_PATTERN = /\b(um+|uh+|er+|ah+|hmm+|like|basically|actually|literally|you know|sort of|kind of|i mean)\b/gi;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const cleanText = (value, max = 3000) => typeof value === 'string' ? value.trim().slice(0, max) : '';

const countWords = (text) => {
    const cleaned = text.trim();
    return cleaned ? cleaned.split(/\s+/).length : 0;
};

const countFillers = (text) => {
    const matches = text.match(FILLER_PATTERN);
    return matches ? matches.length : 0;
};

const QUESTION_SYSTEM_PROMPT = `You are a friendly spoken-interview host.
Generate concise, natural, conversational interview questions that work well when read aloud.
Return ONLY a valid JSON object matching this exact format:
{"questions":[{"question":"...","expectedFocus":"short hint of what a strong spoken answer covers"}]}
Generate the exact requested number of questions. Keep each question under 2 sentences.`;

const EVAL_SYSTEM_PROMPT = `You are an expert interview and communication coach evaluating spoken interview transcripts.
Assess both technical/role relevance AND spoken communication clarity (structure, confidence, conciseness, filler words).
Note: minor speech-to-text punctuation issues are normal; focus on meaning and clarity.
Return ONLY a valid JSON object matching this exact format:
{
  "overallScore": 0,
  "communicationScore": 0,
  "overallSummary": "short 2-3 sentence summary covering answer quality and spoken delivery",
  "evaluations": [
    {"index": 0, "score": 0, "feedback": "specific content feedback", "communicationTip": "one practical speaking/delivery tip"}
  ]
}
Use overallScore and communicationScore from 0 to 100, and each question score from 0 to 10. Include one evaluation per question.`;

export const startVoiceInterview = async (req, res) => {
    let reservation = null;
    let saved = false;
    try {
        const role = cleanText(req.body?.role, 120);
        const level = LEVELS.includes(req.body?.level) ? req.body.level : 'Fresher';
        const language = LANGUAGES.includes(req.body?.language) ? req.body.language : 'en-IN';
        const count = clamp(Number.parseInt(req.body?.questionCount, 10) || 4, 3, 6);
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

        const userPrompt = `Role: ${role}\nExperience Level: ${level}\nNumber of Spoken Questions: ${count}\nGenerate ${count} clear, conversational questions suited to this role.`;
        const raw = await requestAiText(provider, QUESTION_SYSTEM_PROMPT, userPrompt);
        const parsed = parseAiJson(raw);

        const questions = (Array.isArray(parsed?.questions) ? parsed.questions : [])
            .map((item) => ({
                question: cleanText(item?.question, 500),
                expectedFocus: cleanText(item?.expectedFocus, 300),
                transcript: '',
                durationSeconds: 0,
                wordCount: 0,
                score: null,
                feedback: '',
                communicationTip: '',
            }))
            .filter((item) => item.question.length > 5)
            .slice(0, count);

        if (!questions.length) {
            return res.status(502).json({ success: false, message: 'AI could not generate voice interview questions. Please try again.' });
        }

        const interview = await VoiceInterview.create({
            user: req.user._id,
            role,
            level,
            language,
            provider,
            status: 'in_progress',
            questions,
        });
        saved = true;

        return res.status(201).json({ success: true, data: { interview } });
    } catch (error) {
        return res.status(502).json({
            success: false,
            message: error?.message || 'Could not start voice interview. Please try again.',
        });
    } finally {
        if (!saved && reservation) {
            await restoreAiCredits(req.user._id, reservation).catch(() => {});
        }
    }
};

export const submitVoiceInterview = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Voice interview not found.' });
    }
    try {
        const interview = await VoiceInterview.findOne({ _id: req.params.id, user: req.user._id });
        if (!interview) {
            return res.status(404).json({ success: false, message: 'Voice interview not found.' });
        }
        if (interview.status === 'completed') {
            return res.json({ success: true, data: { interview } });
        }

        const responses = Array.isArray(req.body?.responses) ? req.body.responses : [];
        let totalFillers = 0;

        const qaPayload = interview.questions.map((item, index) => {
            const entry = responses[index] || {};
            const transcript = cleanText(entry.transcript, 3000);
            const rawDuration = Number(entry.durationSeconds);
            const durationSeconds = Number.isFinite(rawDuration) ? clamp(Math.round(rawDuration), 0, 600) : 0;
            const wordCount = countWords(transcript);
            const fillers = countFillers(transcript);
            totalFillers += fillers;
            return {
                index,
                question: item.question,
                expectedFocus: item.expectedFocus,
                transcript,
                durationSeconds,
                wordCount,
                fillerWords: fillers,
            };
        });

        const available = providerAvailability();
        const provider = available[interview.provider]
            ? interview.provider
            : (available.groq ? 'groq' : '');
        if (!provider) {
            return res.status(503).json({ success: false, message: 'The AI provider for this session is not configured.' });
        }

        const evalInput = `Role: ${interview.role}\nLevel: ${interview.level}\nTotal Filler Words Detected: ${totalFillers}\nResponses:\n${JSON.stringify(qaPayload)}`;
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
                transcript: qaPayload[index].transcript,
                durationSeconds: qaPayload[index].durationSeconds,
                wordCount: qaPayload[index].wordCount,
                score,
                feedback: cleanText(match.feedback, 800) || 'No detailed feedback returned.',
                communicationTip: cleanText(match.communicationTip, 500) || 'Pause briefly before answering to organize your key points.',
            };
        });

        const avgOutOf100 = updatedQuestions.length
            ? Math.round((updatedQuestions.reduce((sum, q) => sum + (q.score || 0), 0) / (updatedQuestions.length * 10)) * 100)
            : 0;
        const parsedOverall = Number(parsed?.overallScore);
        const parsedComm = Number(parsed?.communicationScore);

        interview.questions = updatedQuestions;
        interview.overallScore = Number.isFinite(parsedOverall) ? clamp(Math.round(parsedOverall), 0, 100) : avgOutOf100;
        interview.communicationScore = Number.isFinite(parsedComm) ? clamp(Math.round(parsedComm), 0, 100) : avgOutOf100;
        interview.fillerWordCount = totalFillers;
        interview.overallSummary = cleanText(parsed?.overallSummary, 1000) || 'Voice interview completed. Review each transcript and tip below.';
        interview.status = 'completed';
        interview.completedAt = new Date();
        await interview.save();

        return res.json({ success: true, data: { interview } });
    } catch (error) {
        return res.status(502).json({
            success: false,
            message: error?.message || 'Could not evaluate voice interview. Please try again.',
        });
    }
};

export const listVoiceInterviews = async (req, res) => {
    try {
        const docs = await VoiceInterview.find({ user: req.user._id })
            .select('role level language provider status overallScore communicationScore questions createdAt completedAt')
            .sort({ createdAt: -1 })
            .limit(20);
        const interviews = docs.map((doc) => ({
            _id: doc._id,
            role: doc.role,
            level: doc.level,
            language: doc.language,
            provider: doc.provider,
            status: doc.status,
            overallScore: doc.overallScore,
            communicationScore: doc.communicationScore,
            questionCount: doc.questions.length,
            createdAt: doc.createdAt,
            completedAt: doc.completedAt,
        }));
        return res.json({ success: true, data: { interviews } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load voice interview history.' });
    }
};

export const getVoiceInterviewById = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Voice interview not found.' });
    }
    try {
        const interview = await VoiceInterview.findOne({ _id: req.params.id, user: req.user._id });
        if (!interview) {
            return res.status(404).json({ success: false, message: 'Voice interview not found.' });
        }
        return res.json({ success: true, data: { interview } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load voice interview.' });
    }
};

export const deleteVoiceInterview = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Voice interview not found.' });
    }
    try {
        const deleted = await VoiceInterview.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Voice interview not found.' });
        }
        return res.json({ success: true, message: 'Voice interview deleted.' });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not delete voice interview.' });
    }
};
