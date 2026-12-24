import mongoose from 'mongoose';

const voiceQuestionSchema = new mongoose.Schema({
    question: { type: String, required: true },
    expectedFocus: { type: String, default: '' },
    transcript: { type: String, default: '' },
    durationSeconds: { type: Number, default: 0 },
    wordCount: { type: Number, default: 0 },
    score: { type: Number, default: null },
    feedback: { type: String, default: '' },
    communicationTip: { type: String, default: '' },
}, { _id: false });

const voiceInterviewSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    level: { type: String, enum: ['Fresher', 'Intermediate', 'Experienced'], default: 'Fresher' },
    language: { type: String, enum: ['en-IN', 'en-US', 'hi-IN', 'gu-IN'], default: 'en-IN' },
    provider: { type: String, enum: ['groq', 'gemini'], default: 'groq' },
    status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress' },
    questions: { type: [voiceQuestionSchema], default: [] },
    overallScore: { type: Number, default: 0 },
    communicationScore: { type: Number, default: 0 },
    fillerWordCount: { type: Number, default: 0 },
    overallSummary: { type: String, default: '' },
    completedAt: { type: Date },
}, { timestamps: true });

export default mongoose.model('VoiceInterview', voiceInterviewSchema);
