import mongoose from 'mongoose';

const applicantSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resumeLink: { type: String, default: '', trim: true, maxlength: 400 },
    note: { type: String, default: '', trim: true, maxlength: 1000 },
    status: {
        type: String,
        enum: ['Applied', 'Shortlisted', 'Interview', 'Hired', 'Rejected'],
        default: 'Applied',
    },
    interviewDate: { type: Date, default: null },
    remark: { type: String, default: '', trim: true, maxlength: 300 },
    appliedAt: { type: Date, default: Date.now },
}, { _id: true });

const recruiterJobSchema = new mongoose.Schema({
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    jobType: { type: String, enum: ['Full-Time', 'Internship', 'Part-Time', 'Contract'], default: 'Full-Time' },
    location: { type: String, default: 'Remote', trim: true, maxlength: 100 },
    salary: { type: String, default: '', trim: true, maxlength: 80 },
    skills: { type: [String], default: [] },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    status: { type: String, enum: ['Open', 'Paused', 'Closed'], default: 'Open', index: true },
    applicants: { type: [applicantSchema], default: [] },
}, { timestamps: true });

export default mongoose.model('RecruiterJob', recruiterJobSchema);
