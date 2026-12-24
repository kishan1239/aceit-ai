import StudentFeedback, { feedbackFeatures, feedbackTypes, feedbackStatuses } from '../models/StudentFeedback.js';

export const submitFeedback = async (req, res) => {
    const { feature, type, rating, message } = req.body;
    const score = Number(rating);
    if (!feedbackFeatures.includes(feature) || !feedbackTypes.includes(type) || !Number.isInteger(score) || score < 1 || score > 5 ||
        typeof message !== 'string' || message.trim().length < 10 || message.trim().length > 2000) {
        return res.status(422).json({ success: false, message: 'Choose a feature, type, rating and a message of 10 to 2000 characters.' });
    }
    try {
        const feedback = await StudentFeedback.create({ user: req.user._id, feature, type, rating: score, message });
        return res.status(201).json({ success: true, data: { feedback } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not submit feedback.' });
    }
};

export const getMyFeedback = async (req, res) => {
    try {
        const feedback = await StudentFeedback.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
        return res.json({ success: true, data: { feedback } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load feedback.' });
    }
};

export const getAdminFeedback = async (req, res) => {
    try {
        const page = Math.max(1, Math.min(100000, Number.parseInt(req.query.page, 10) || 1));
        const filter = feedbackStatuses.includes(req.query.status) ? { status: req.query.status } : {};
        const [feedback, total, summary] = await Promise.all([
            StudentFeedback.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip((page - 1) * 50).limit(50),
            StudentFeedback.countDocuments(filter),
            StudentFeedback.aggregate([{ $group: { _id: '$feature', count: { $sum: 1 }, average: { $avg: '$rating' } } }]),
        ]);
        return res.json({ success: true, data: { feedback, total, page, summary } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not load student feedback.' });
    }
};

export const updateFeedbackStatus = async (req, res) => {
    if (!feedbackStatuses.includes(req.body.status)) {
        return res.status(422).json({ success: false, message: 'Choose a valid feedback status.' });
    }
    try {
        const feedback = await StudentFeedback.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
        if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found.' });
        return res.json({ success: true, data: { feedback } });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not update feedback.' });
    }
};
