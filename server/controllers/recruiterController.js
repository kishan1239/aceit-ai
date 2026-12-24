import mongoose from 'mongoose';
import RecruiterJob from '../models/RecruiterJob.js';

const JOB_TYPES = ['Full-Time', 'Internship', 'Part-Time', 'Contract'];
const JOB_STATUSES = ['Open', 'Paused', 'Closed'];
const APPLICANT_STATUSES = ['Applied', 'Shortlisted', 'Interview', 'Hired', 'Rejected'];

const cleanText = (value, max = 300) => typeof value === 'string' ? value.trim().slice(0, max) : '';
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

export const listOpenJobs = async (req, res) => {
    try {
        const jobs = await RecruiterJob.find({ status: 'Open' })
            .populate('postedBy', 'name')
            .sort({ createdAt: -1 })
            .limit(100);
        const userId = req.user._id.toString();
        return res.json({
            success: true,
            data: {
                jobs: jobs.map((job) => {
                    const myApp = job.applicants.find((a) => a.user.toString() === userId);
                    return {
                        _id: job._id,
                        company: job.company,
                        role: job.role,
                        jobType: job.jobType,
                        location: job.location,
                        salary: job.salary,
                        skills: job.skills,
                        description: job.description,
                        status: job.status,
                        postedByName: job.postedBy?.name || 'Recruiter',
                        isOwner: job.postedBy?._id?.toString() === userId,
                        applicantCount: job.applicants.length,
                        myApplication: myApp ? {
                            status: myApp.status,
                            interviewDate: myApp.interviewDate,
                            remark: myApp.remark,
                            appliedAt: myApp.appliedAt,
                        } : null,
                        createdAt: job.createdAt,
                    };
                }),
            },
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load open roles.' });
    }
};

export const listMyPostedJobs = async (req, res) => {
    try {
        const jobs = await RecruiterJob.find({ postedBy: req.user._id })
            .populate('applicants.user', 'name email')
            .sort({ createdAt: -1 })
            .limit(50);
        return res.json({ success: true, data: { jobs } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load your posted roles.' });
    }
};

export const createRecruiterJob = async (req, res) => {
    const company = cleanText(req.body?.company, 120);
    const role = cleanText(req.body?.role, 120);
    const description = cleanText(req.body?.description, 3000);
    if (!company || !role || description.length < 10) {
        return res.status(422).json({ success: false, message: 'Company, role, and a short description (10+ chars) are required.' });
    }
    try {
        const rawSkills = Array.isArray(req.body?.skills)
            ? req.body.skills
            : (typeof req.body?.skills === 'string' ? req.body.skills.split(',') : []);
        const skills = rawSkills.map((s) => cleanText(s, 40)).filter(Boolean).slice(0, 15);
        const job = await RecruiterJob.create({
            postedBy: req.user._id,
            company,
            role,
            jobType: JOB_TYPES.includes(req.body?.jobType) ? req.body.jobType : 'Full-Time',
            location: cleanText(req.body?.location, 100) || 'Remote',
            salary: cleanText(req.body?.salary, 80),
            skills,
            description,
            status: 'Open',
        });
        return res.status(201).json({ success: true, data: { job } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not post role.' });
    }
};

export const updateRecruiterJobStatus = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Role not found.' });
    }
    const status = req.body?.status;
    if (!JOB_STATUSES.includes(status)) {
        return res.status(422).json({ success: false, message: 'Invalid status.' });
    }
    try {
        const job = await RecruiterJob.findOneAndUpdate(
            { _id: req.params.id, postedBy: req.user._id },
            { $set: { status } },
            { new: true }
        ).populate('applicants.user', 'name email');
        if (!job) return res.status(404).json({ success: false, message: 'Role not found or unauthorized.' });
        return res.json({ success: true, data: { job } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not update role status.' });
    }
};

export const deleteRecruiterJob = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Role not found.' });
    }
    try {
        const deleted = await RecruiterJob.findOneAndDelete({ _id: req.params.id, postedBy: req.user._id });
        if (!deleted) return res.status(404).json({ success: false, message: 'Role not found or unauthorized.' });
        return res.json({ success: true, message: 'Role deleted.' });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not delete role.' });
    }
};

export const applyToRecruiterJob = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Role not found.' });
    }
    try {
        const job = await RecruiterJob.findById(req.params.id);
        if (!job) return res.status(404).json({ success: false, message: 'Role not found.' });
        if (job.status !== 'Open') {
            return res.status(409).json({ success: false, message: 'This role is no longer accepting applications.' });
        }
        if (job.postedBy.toString() === req.user._id.toString()) {
            return res.status(400).json({ success: false, message: 'You cannot apply to your own posted role.' });
        }
        if (job.applicants.some((a) => a.user.toString() === req.user._id.toString())) {
            return res.status(409).json({ success: false, message: 'You have already applied to this role.' });
        }
        job.applicants.push({
            user: req.user._id,
            resumeLink: safeUrl(req.body?.resumeLink),
            note: cleanText(req.body?.note, 1000),
            status: 'Applied',
        });
        await job.save();
        return res.status(201).json({ success: true, message: `Application submitted for ${job.company} (${job.role})!` });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not submit application.' });
    }
};

export const updateApplicantStatus = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(req.params.appId)) {
        return res.status(404).json({ success: false, message: 'Role or applicant not found.' });
    }
    const status = req.body?.status;
    if (!APPLICANT_STATUSES.includes(status)) {
        return res.status(422).json({ success: false, message: 'Invalid applicant status.' });
    }
    try {
        const job = await RecruiterJob.findOne({ _id: req.params.id, postedBy: req.user._id });
        if (!job) return res.status(404).json({ success: false, message: 'Role not found or unauthorized.' });
        const applicant = job.applicants.id(req.params.appId);
        if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found.' });

        applicant.status = status;
        if ('interviewDate' in (req.body || {})) applicant.interviewDate = parseDate(req.body.interviewDate);
        if (typeof req.body?.remark === 'string') applicant.remark = cleanText(req.body.remark, 300);
        await job.save();
        await job.populate('applicants.user', 'name email');

        return res.json({ success: true, data: { job } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not update applicant.' });
    }
};
