import mongoose from 'mongoose';

export const feedbackFeatures = ['Website', 'Resume Analyzer', 'AI Interview', 'Premium AI', 'Placement', 'Aptitude', 'Other'];
export const feedbackTypes = ['Suggestion', 'Problem', 'Experience'];
export const feedbackStatuses = ['New', 'In Review', 'Resolved'];

const studentFeedbackSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    feature: { type: String, enum: feedbackFeatures, required: true },
    type: { type: String, enum: feedbackTypes, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    message: { type: String, trim: true, minlength: 10, maxlength: 2000, required: true },
    status: { type: String, enum: feedbackStatuses, default: 'New' },
}, { timestamps: true });

export default mongoose.model('StudentFeedback', studentFeedbackSchema);
