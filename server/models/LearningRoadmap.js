import mongoose from 'mongoose';

const roadmapTaskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, default: '' },
    resourceHint: { type: String, default: '' },
    completed: { type: Boolean, default: false },
}, { _id: false });

const roadmapWeekSchema = new mongoose.Schema({
    week: { type: Number, required: true },
    theme: { type: String, required: true },
    milestone: { type: String, default: '' },
    tasks: { type: [roadmapTaskSchema], default: [] },
}, { _id: false });

const learningRoadmapSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    targetRole: { type: String, required: true, trim: true, maxlength: 120 },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    weeksCount: { type: Number, default: 4 },
    dailyHours: { type: Number, default: 2 },
    focusAreas: { type: String, default: '' },
    provider: { type: String, enum: ['groq', 'gemini'], default: 'groq' },
    summary: { type: String, default: '' },
    weeks: { type: [roadmapWeekSchema], default: [] },
}, { timestamps: true });

export default mongoose.model('LearningRoadmap', learningRoadmapSchema);
