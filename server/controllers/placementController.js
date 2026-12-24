import mongoose from 'mongoose';
import PlacementDrive from '../models/PlacementDrive.js';

const DRIVE_STATUSES = ['Open', 'Upcoming', 'Closed'];
const RESULT_STATUSES = ['Registered', 'Shortlisted', 'Interview', 'Selected', 'Not Selected'];
const cleanText = (value, max = 200) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const parseDate = (value) => {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
};

// ---------------- Student Endpoints ----------------

export const listCampusDrives = async (req, res) => {
    try {
        const drives = await PlacementDrive.find().sort({ driveDate: 1 }).limit(100);
        const userId = req.user._id.toString();
        const result = drives.map((d) => {
            const myReg = d.registrations.find((r) => r.user.toString() === userId);
            return {
                _id: d._id,
                company: d.company,
                role: d.role,
                packageCtc: d.packageCtc,
                location: d.location,
                driveDate: d.driveDate,
                deadline: d.deadline,
                minCgpa: d.minCgpa,
                eligibleBranches: d.eligibleBranches,
                description: d.description,
                status: d.status,
                registrationCount: d.registrations.length,
                myRegistration: myReg ? {
                    _id: myReg._id,
                    branch: myReg.branch,
                    cgpa: myReg.cgpa,
                    graduationYear: myReg.graduationYear,
                    status: myReg.status,
                    remark: myReg.remark,
                    registeredAt: myReg.registeredAt,
                } : null,
            };
        });
        return res.json({ success: true, data: { drives: result } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load campus drives.' });
    }
};

export const registerForDrive = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Placement drive not found.' });
    }
    try {
        const drive = await PlacementDrive.findById(req.params.id);
        if (!drive) return res.status(404).json({ success: false, message: 'Placement drive not found.' });
        if (drive.status !== 'Open') {
            return res.status(409).json({ success: false, message: `Registrations are not open (status: ${drive.status}).` });
        }
        if (drive.deadline && new Date(drive.deadline).getTime() < Date.now()) {
            return res.status(409).json({ success: false, message: 'The registration deadline for this drive has passed.' });
        }
        if (drive.registrations.some((r) => r.user.toString() === req.user._id.toString())) {
            return res.status(409).json({ success: false, message: 'You are already registered for this drive.' });
        }

        const cgpa = Number(req.body?.cgpa);
        if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
            return res.status(422).json({ success: false, message: 'Enter a valid CGPA between 0 and 10.' });
        }
        if (drive.minCgpa > 0 && cgpa < drive.minCgpa) {
            return res.status(403).json({
                success: false,
                message: `Not eligible: minimum CGPA required is ${drive.minCgpa} (you entered ${cgpa}).`,
            });
        }

        const branch = cleanText(req.body?.branch, 80);
        const graduationYear = cleanText(req.body?.graduationYear, 10);
        const phone = cleanText(req.body?.phone, 20);
        if (!branch) {
            return res.status(422).json({ success: false, message: 'Enter your branch / course (e.g. BCA / B.Tech IT).' });
        }

        drive.registrations.push({
            user: req.user._id,
            branch,
            cgpa,
            graduationYear,
            phone,
            status: 'Registered',
        });
        await drive.save();

        const myReg = drive.registrations[drive.registrations.length - 1];
        return res.status(201).json({
            success: true,
            message: `Successfully registered for ${drive.company} (${drive.role})!`,
            data: { registration: myReg },
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not register for drive.' });
    }
};

// ---------------- Admin Endpoints ----------------

export const listAdminDrives = async (req, res) => {
    try {
        const drives = await PlacementDrive.find()
            .populate('registrations.user', 'name email')
            .sort({ createdAt: -1 })
            .limit(100);
        return res.json({ success: true, data: { drives } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load placement drives.' });
    }
};

export const createAdminDrive = async (req, res) => {
    const company = cleanText(req.body?.company, 120);
    const role = cleanText(req.body?.role, 120);
    const driveDate = parseDate(req.body?.driveDate);
    if (!company || !role || !driveDate) {
        return res.status(422).json({ success: false, message: 'Company, role, and drive date are required.' });
    }
    try {
        const minCgpaRaw = Number(req.body?.minCgpa);
        const minCgpa = Number.isFinite(minCgpaRaw) ? Math.max(0, Math.min(10, minCgpaRaw)) : 0;
        const drive = await PlacementDrive.create({
            company,
            role,
            packageCtc: cleanText(req.body?.packageCtc, 80),
            location: cleanText(req.body?.location, 100),
            driveDate,
            deadline: parseDate(req.body?.deadline),
            minCgpa,
            eligibleBranches: cleanText(req.body?.eligibleBranches, 200) || 'All Branches',
            description: cleanText(req.body?.description, 2000),
            status: DRIVE_STATUSES.includes(req.body?.status) ? req.body.status : 'Open',
        });
        return res.status(201).json({ success: true, data: { drive } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not create placement drive.' });
    }
};

export const updateAdminDriveStatus = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Placement drive not found.' });
    }
    const status = req.body?.status;
    if (!DRIVE_STATUSES.includes(status)) {
        return res.status(422).json({ success: false, message: 'Invalid drive status.' });
    }
    try {
        const drive = await PlacementDrive.findByIdAndUpdate(
            req.params.id,
            { $set: { status } },
            { new: true }
        ).populate('registrations.user', 'name email');
        if (!drive) return res.status(404).json({ success: false, message: 'Placement drive not found.' });
        return res.json({ success: true, data: { drive } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not update drive status.' });
    }
};

export const updateRegistrationResult = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(req.params.regId)) {
        return res.status(404).json({ success: false, message: 'Drive or registration not found.' });
    }
    const status = req.body?.status;
    if (!RESULT_STATUSES.includes(status)) {
        return res.status(422).json({ success: false, message: 'Invalid result status.' });
    }
    try {
        const drive = await PlacementDrive.findById(req.params.id);
        if (!drive) return res.status(404).json({ success: false, message: 'Placement drive not found.' });
        const reg = drive.registrations.id(req.params.regId);
        if (!reg) return res.status(404).json({ success: false, message: 'Registration not found.' });

        reg.status = status;
        if (typeof req.body?.remark === 'string') {
            reg.remark = cleanText(req.body.remark, 300);
        }
        await drive.save();
        await drive.populate('registrations.user', 'name email');

        return res.json({ success: true, data: { drive } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not update registration result.' });
    }
};

export const deleteAdminDrive = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Placement drive not found.' });
    }
    try {
        const deleted = await PlacementDrive.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Placement drive not found.' });
        return res.json({ success: true, message: 'Drive deleted.' });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not delete drive.' });
    }
};
