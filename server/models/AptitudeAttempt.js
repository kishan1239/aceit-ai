import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
    questionId: { type: String, required: true },
    category: { type: String, required: true },
    question: { type: String, required: true },
    options: { type: [String], required: true },
    selectedIndex: { type: Number, default: -1 },
    correctIndex: { type: Number, required: true },
    isCorrect: { type: Boolean, default: false },
    explanation: { type: String, default: '' },
}, { _id: false });

const aptitudeAttemptSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, enum: ['Mixed', 'Quantitative', 'Logical', 'Verbal', 'Technical'], default: 'Mixed' },
    totalQuestions: { type: Number, required: true },
    correctCount: { type: Number, default: 0 },
    wrongCount: { type: Number, default: 0 },
    skippedCount: { type: Number, default: 0 },
    scorePercent: { type: Number, default: 0 },
    durationSeconds: { type: Number, default: 0 },
    answers: { type: [answerSchema], default: [] },
}, { timestamps: true });

export default mongoose.model('AptitudeAttempt', aptitudeAttemptSchema);
