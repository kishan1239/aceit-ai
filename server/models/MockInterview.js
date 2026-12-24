import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
    question: { type: String, required: true },
    expectedFocus: { type: String, default: '' },
    answer: { type: String, default: '' },
    score: { type: Number, default: null },
    feedback: { type: String, default: '' },
    improvement: { type: String, default: '' },
}, { _id: false });

const mockInterviewSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    level: { type: String, enum: ['Fresher', 'Intermediate', 'Experienced'], default: 'Fresher' },
    category: { type: String, enum: ['Technical', 'HR / Behavioral', 'Mixed'], default: 'Mixed' },
    provider: { type: String, enum: ['groq', 'gemini'], default: 'groq' },
    status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress' },
    questions: { type: [questionSchema], default: [] },
    overallScore: { type: Number, default: 0 },
    overallSummary: { type: String, default: '' },
    completedAt: { type: Date },
}, { timestamps: true });

export default mongoose.model('MockInterview', mockInterviewSchema);
