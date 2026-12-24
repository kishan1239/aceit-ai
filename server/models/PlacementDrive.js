import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    branch: { type: String, default: '', trim: true, maxlength: 80 },
    cgpa: { type: Number, default: 0 },
    graduationYear: { type: String, default: '', trim: true, maxlength: 10 },
    phone: { type: String, default: '', trim: true, maxlength: 20 },
    status: {
        type: String,
        enum: ['Registered', 'Shortlisted', 'Interview', 'Selected', 'Not Selected'],
        default: 'Registered',
    },
    remark: { type: String, default: '', trim: true, maxlength: 300 },
    registeredAt: { type: Date, default: Date.now },
}, { _id: true });

const placementDriveSchema = new mongoose.Schema({
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    packageCtc: { type: String, default: '', trim: true, maxlength: 80 },
    location: { type: String, default: '', trim: true, maxlength: 100 },
    driveDate: { type: Date, required: true },
    deadline: { type: Date, default: null },
    minCgpa: { type: Number, default: 0, min: 0, max: 10 },
    eligibleBranches: { type: String, default: 'All Branches', trim: true, maxlength: 200 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    status: { type: String, enum: ['Open', 'Upcoming', 'Closed'], default: 'Open' },
    registrations: { type: [registrationSchema], default: [] },
}, { timestamps: true });

export default mongoose.model('PlacementDrive', placementDriveSchema);
