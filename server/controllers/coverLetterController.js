import mongoose from 'mongoose';
import CoverLetter from '../models/CoverLetter.js';
import { providerAvailability, requestAiText, parseAiJson } from '../utils/aiResumeAnalysis.js';
import { reserveAiCredits, restoreAiCredits } from '../utils/aiCredits.js';

const TONES = ['Professional', 'Enthusiastic', 'Concise', 'Formal'];
const cleanText = (value, max = 4000) => typeof value === 'string' ? value.trim().slice(0, max) : '';

const SYSTEM_PROMPT = `You are a career writing expert helping a candidate write a genuine, tailored job application cover letter.
Never invent fake degrees, companies, years of experience, or achievements not mentioned by the candidate.
Return ONLY a valid JSON object matching this exact format:
{
  "subjectLine": "Application for <Role> - <Candidate Name>",
  "content": "full cover letter text with clean paragraphs separated by \\n\\n"
}
Keep the tone natural, confident, and free of clichés.`;

export const generateCoverLetter = async (req, res) => {
    let reservation = null;
    let saved = false;
    try {
        const company = cleanText(req.body?.company, 120);
        const role = cleanText(req.body?.role, 120);
        const tone = TONES.includes(req.body?.tone) ? req.body.tone : 'Professional';
        const highlights = cleanText(req.body?.highlights, 2000);
        const jobDescription = cleanText(req.body?.jobDescription, 4000);
        const provider = req.body?.provider === 'gemini' ? 'gemini' : 'groq';

        if (company.length < 2 || role.length < 2) {
            return res.status(422).json({ success: false, message: 'Enter both company name and target role.' });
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
            `Candidate Name: ${req.user.name || 'Candidate'}`,
            `Candidate Email: ${req.user.email || ''}`,
            `Company: ${company}`,
            `Target Role: ${role}`,
            `Requested Tone: ${tone}`,
            highlights ? `Candidate Skills & Highlights:\n${highlights}` : '',
            jobDescription ? `Job Description:\n${jobDescription}` : '',
            'Write a tailored, ready-to-send cover letter.',
        ].filter(Boolean).join('\n\n');

        const raw = await requestAiText(provider, SYSTEM_PROMPT, userPrompt);
        const parsed = parseAiJson(raw);
        const content = cleanText(parsed?.content, 6000);
        const subjectLine = cleanText(parsed?.subjectLine, 180) || `Application for ${role} - ${req.user.name || 'Candidate'}`;

        if (!content) {
            return res.status(502).json({ success: false, message: 'AI could not generate a cover letter. Please try again.' });
        }

        const letter = await CoverLetter.create({
            user: req.user._id,
            company,
            role,
            tone,
            highlights,
            jobDescription,
            provider,
            subjectLine,
            content,
        });
        saved = true;

        return res.status(201).json({ success: true, data: { letter } });
    } catch (error) {
        return res.status(502).json({
            success: false,
            message: error?.message || 'Could not generate cover letter. Please try again.',
        });
    } finally {
        if (!saved && reservation) {
            await restoreAiCredits(req.user._id, reservation).catch(() => {});
        }
    }
};

export const listCoverLetters = async (req, res) => {
    try {
        const letters = await CoverLetter.find({ user: req.user._id })
            .select('company role tone subjectLine provider createdAt updatedAt')
            .sort({ updatedAt: -1 })
            .limit(30);
        return res.json({ success: true, data: { letters } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load cover letters.' });
    }
};

export const getCoverLetterById = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Cover letter not found.' });
    }
    try {
        const letter = await CoverLetter.findOne({ _id: req.params.id, user: req.user._id });
        if (!letter) return res.status(404).json({ success: false, message: 'Cover letter not found.' });
        return res.json({ success: true, data: { letter } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load cover letter.' });
    }
};

export const updateCoverLetter = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Cover letter not found.' });
    }
    const content = cleanText(req.body?.content, 6000);
    const subjectLine = cleanText(req.body?.subjectLine, 180);
    if (!content) {
        return res.status(422).json({ success: false, message: 'Cover letter content cannot be empty.' });
    }
    try {
        const letter = await CoverLetter.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { $set: { content, subjectLine } },
            { new: true }
        );
        if (!letter) return res.status(404).json({ success: false, message: 'Cover letter not found.' });
        return res.json({ success: true, message: 'Cover letter saved.', data: { letter } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not save cover letter.' });
    }
};

export const deleteCoverLetter = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Cover letter not found.' });
    }
    try {
        const deleted = await CoverLetter.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!deleted) return res.status(404).json({ success: false, message: 'Cover letter not found.' });
        return res.json({ success: true, message: 'Cover letter deleted.' });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not delete cover letter.' });
    }
};
