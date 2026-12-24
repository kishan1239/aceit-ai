import mongoose from 'mongoose';

const missingSkillSchema = new mongoose.Schema({
    skill: { type: String, required: true },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    reason: { type: String, default: '' },
    estimatedWeeks: { type: Number, default: 1 },
}, { _id: false });

const skillGapReportSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetRole: { type: String, required: true, trim: true, maxlength: 120 },
    level: { type: String, enum: ['Fresher', 'Intermediate', 'Experienced'], default: 'Fresher' },
    currentSkills: { type: [String], default: [] },
    jobDescription: { type: String, default: '' },
    provider: { type: String, enum: ['groq', 'gemini'], default: 'groq' },
    readinessScore: { type: Number, default: 0 },
    summary: { type: String, default: '' },
    matchedSkills: { type: [String], default: [] },
    missingSkills: { type: [missingSkillSchema], default: [] },
    recommendedProjects: { type: [String], default: [] },
}, { timestamps: true });

export default mongoose.model('SkillGapReport', skillGapReportSchema);
