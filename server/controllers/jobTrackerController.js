import mongoose from 'mongoose';
import JobApplication from '../models/JobApplication.js';

const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];
const cleanText = (value, max = 200) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const safeUrl = (value) => {
    const raw = cleanText(value, 400);
    if (!raw) return '';
    return /^https?:\/\//i.test(raw) ? raw : '';
};
const parseDate = (value) => {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
};

export const listJobApplications = async (req, res) => {
    try {
        const applications = await JobApplication.find({ user: req.user._id })
            .sort({ updatedAt: -1 })
            .limit(200);
        return res.json({ success: true, data: { applications } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load job applications.' });
    }
};

export const createJobApplication = async (req, res) => {
    const company = cleanText(req.body?.company, 120);
    const role = cleanText(req.body?.role, 120);
    if (company.length < 1 || role.length < 1) {
        return res.status(422).json({ success: false, message: 'Company name and role are required.' });
    }
    try {
        const status = STATUSES.includes(req.body?.status) ? req.body.status : 'Applied';
        const application = await JobApplication.create({
            user: req.user._id,
            company,
            role,
            location: cleanText(req.body?.location, 100),
            salary: cleanText(req.body?.salary, 80),
            jobUrl: safeUrl(req.body?.jobUrl),
            status,
            appliedDate: parseDate(req.body?.appliedDate) || new Date(),
            interviewDate: parseDate(req.body?.interviewDate),
            notes: cleanText(req.body?.notes, 1500),
        });
        return res.status(201).json({ success: true, data: { application } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not save job application.' });
    }
};

export const updateJobApplication = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Application not found.' });
    }
    try {
        const updates = {};
        if (typeof req.body?.company === 'string') {
            const c = cleanText(req.body.company, 120);
            if (!c) return res.status(422).json({ success: false, message: 'Company name cannot be empty.' });
            updates.company = c;
        }
        if (typeof req.body?.role === 'string') {
            const r = cleanText(req.body.role, 120);
            if (!r) return res.status(422).json({ success: false, message: 'Role cannot be empty.' });
            updates.role = r;
        }
        if (typeof req.body?.location === 'string') updates.location = cleanText(req.body.location, 100);
        if (typeof req.body?.salary === 'string') updates.salary = cleanText(req.body.salary, 80);
        if (typeof req.body?.jobUrl === 'string') updates.jobUrl = safeUrl(req.body.jobUrl);
        if (STATUSES.includes(req.body?.status)) updates.status = req.body.status;
        if ('appliedDate' in (req.body || {})) updates.appliedDate = parseDate(req.body.appliedDate) || new Date();
        if ('interviewDate' in (req.body || {})) updates.interviewDate = parseDate(req.body.interviewDate);
        if (typeof req.body?.notes === 'string') updates.notes = cleanText(req.body.notes, 1500);

        const application = await JobApplication.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { $set: updates },
            { new: true }
        );
        if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });
        return res.json({ success: true, data: { application } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not update job application.' });
    }
};

export const deleteJobApplication = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Application not found.' });
    }
    try {
        const deleted = await JobApplication.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!deleted) return res.status(404).json({ success: false, message: 'Application not found.' });
        return res.json({ success: true, message: 'Application deleted.' });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not delete application.' });
    }
};
