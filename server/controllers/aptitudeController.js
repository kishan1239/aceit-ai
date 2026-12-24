import mongoose from 'mongoose';
import AptitudeAttempt from '../models/AptitudeAttempt.js';
import { APTITUDE_QUESTIONS, APTITUDE_BY_ID } from '../data/aptitudeQuestions.js';

const CATEGORIES = ['Mixed', 'Quantitative', 'Logical', 'Verbal', 'Technical'];

const shuffle = (arr) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
};

/**
 * Returns randomized questions WITHOUT correct answers or explanations.
 */
export const startAptitudeTest = (req, res) => {
    const category = CATEGORIES.includes(req.body?.category) ? req.body.category : 'Mixed';
    const rawCount = Number.parseInt(req.body?.questionCount, 10) || 10;
    const pool = category === 'Mixed'
        ? APTITUDE_QUESTIONS
        : APTITUDE_QUESTIONS.filter((q) => q.category === category);

    const count = Math.max(3, Math.min(pool.length, rawCount));
    const selected = shuffle(pool).slice(0, count);
    const timeLimitSeconds = count * 60; // 1 minute per question

    return res.json({
        success: true,
        data: {
            category,
            timeLimitSeconds,
            questions: selected.map((q) => ({
                id: q.id,
                category: q.category,
                question: q.question,
                options: q.options,
            })),
        },
    });
};

/**
 * Grades answers server-side, stores attempt in MongoDB, and returns full explanations.
 */
export const submitAptitudeTest = async (req, res) => {
    try {
        const category = CATEGORIES.includes(req.body?.category) ? req.body.category : 'Mixed';
        const rawAnswers = Array.isArray(req.body?.answers) ? req.body.answers : [];
        const rawDuration = Number(req.body?.durationSeconds);
        const durationSeconds = Number.isFinite(rawDuration) ? Math.max(0, Math.min(7200, Math.round(rawDuration))) : 0;

        const graded = [];
        const seen = new Set();

        for (const item of rawAnswers) {
            const qId = typeof item?.questionId === 'string' ? item.questionId : '';
            if (!qId || seen.has(qId)) continue;
            const q = APTITUDE_BY_ID.get(qId);
            if (!q) continue;
            seen.add(qId);

            const selectedIndex = Number.isInteger(item.selectedIndex) ? item.selectedIndex : -1;
            const isCorrect = selectedIndex === q.correctIndex;
            graded.push({
                questionId: q.id,
                category: q.category,
                question: q.question,
                options: q.options,
                selectedIndex,
                correctIndex: q.correctIndex,
                isCorrect,
                explanation: q.explanation,
            });
        }

        if (!graded.length) {
            return res.status(422).json({ success: false, message: 'No valid questions submitted.' });
        }

        const correctCount = graded.filter((a) => a.isCorrect).length;
        const skippedCount = graded.filter((a) => a.selectedIndex < 0).length;
        const wrongCount = graded.length - correctCount - skippedCount;
        const scorePercent = Math.round((correctCount / graded.length) * 100);

        const attempt = await AptitudeAttempt.create({
            user: req.user._id,
            category,
            totalQuestions: graded.length,
            correctCount,
            wrongCount,
            skippedCount,
            scorePercent,
            durationSeconds,
            answers: graded,
        });

        return res.status(201).json({ success: true, data: { attempt } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not grade aptitude test.' });
    }
};

export const listAptitudeAttempts = async (req, res) => {
    try {
        const attempts = await AptitudeAttempt.find({ user: req.user._id })
            .select('category totalQuestions correctCount wrongCount skippedCount scorePercent durationSeconds createdAt')
            .sort({ createdAt: -1 })
            .limit(20);
        return res.json({ success: true, data: { attempts } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load aptitude history.' });
    }
};

export const getAptitudeAttemptById = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Attempt not found.' });
    }
    try {
        const attempt = await AptitudeAttempt.findOne({ _id: req.params.id, user: req.user._id });
        if (!attempt) return res.status(404).json({ success: false, message: 'Attempt not found.' });
        return res.json({ success: true, data: { attempt } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load attempt.' });
    }
};
