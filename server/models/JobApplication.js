import mongoose from 'mongoose';

const jobApplicationSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, default: '', trim: true, maxlength: 100 },
    salary: { type: String, default: '', trim: true, maxlength: 80 },
    jobUrl: { type: String, default: '', trim: true, maxlength: 400 },
    status: {
        type: String,
        enum: ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'],
        default: 'Applied',
        index: true,
    },
    appliedDate: { type: Date, default: Date.now },
    interviewDate: { type: Date, default: null },
    notes: { type: String, default: '', trim: true, maxlength: 1500 },
}, { timestamps: true });

export default mongoose.model('JobApplication', jobApplicationSchema);
