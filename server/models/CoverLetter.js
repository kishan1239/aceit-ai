import mongoose from 'mongoose';

const coverLetterSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    tone: { type: String, enum: ['Professional', 'Enthusiastic', 'Concise', 'Formal'], default: 'Professional' },
    highlights: { type: String, default: '' },
    jobDescription: { type: String, default: '' },
    provider: { type: String, enum: ['groq', 'gemini'], default: 'groq' },
    subjectLine: { type: String, default: '' },
    content: { type: String, required: true },
}, { timestamps: true });

export default mongoose.model('CoverLetter', coverLetterSchema);
