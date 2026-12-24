import User from '../models/User.js';

export const FREE_AI_ALLOWANCE = 3;

export const reserveAiCredits = async (userId, provider, premiumOnly = false) => {
    const cost = provider === 'both' ? 2 : 1;
    if (provider === 'groq' && !premiumOnly) {
        const free = await User.findOneAndUpdate({
            _id: userId,
            $expr: { $lt: [{ $ifNull: ['$freeAiUsed', 0] }, FREE_AI_ALLOWANCE] },
        }, { $inc: { freeAiUsed: 1 } });
        if (free) return { field: 'freeAiUsed', amount: 1 };
    }
    const paid = await User.findOneAndUpdate({ _id: userId, premiumCredits: { $gte: cost } }, {
        $inc: { premiumCredits: -cost },
    });
    return paid ? { field: 'premiumCredits', amount: cost } : null;
};

export const restoreAiCredits = (userId, reservation) => User.updateOne({ _id: userId }, {
    $inc: { [reservation.field]: reservation.field === 'freeAiUsed' ? -reservation.amount : reservation.amount },
});
