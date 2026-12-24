import mongoose from 'mongoose';

const entry = (fields) => new mongoose.Schema(Object.fromEntries(fields.map((field) => [field, { type: String, default: '' }])), { _id: false });

const resumeDraftSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'Untitled resume', maxlength: 120 },
    template: { type: String, enum: ['professional', 'modern', 'fresher', 'minimal'], default: 'professional' },
    personal: {
        name: { type: String, default: '' }, headline: { type: String, default: '' },
        email: { type: String, default: '' }, phone: { type: String, default: '' },
        location: { type: String, default: '' }, links: { type: String, default: '' },
    },
    summary: { type: String, default: '' },
    skills: { type: [String], default: [] },
    education: { type: [entry(['institution', 'degree', 'year', 'details'])], default: [] },
    experience: { type: [entry(['company', 'role', 'period', 'description'])], default: [] },
    projects: { type: [entry(['name', 'technologies', 'description'])], default: [] },
    certifications: { type: [entry(['name', 'issuer', 'year'])], default: [] },
}, { timestamps: true });

export default mongoose.model('ResumeDraft', resumeDraftSchema);
