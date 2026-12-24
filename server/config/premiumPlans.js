const positiveInteger = (value, fallback) => {
    const number = Number(value);
    return Number.isSafeInteger(number) && number > 0 ? number : fallback;
};

/**
 * Server-authoritative credit pack catalog.
 * Prices are stored in paise (INR * 100) and are never trusted from the client.
 */
export const getPremiumPlans = () => [
    {
        id: 'starter',
        name: 'Starter Pack',
        amount: positiveInteger(process.env.PREMIUM_STARTER_PRICE_PAISE, 4900),
        currency: 'INR',
        credits: positiveInteger(process.env.PREMIUM_STARTER_CREDITS, 20),
        badge: '',
        description: 'Best for quick resume checks before an interview.',
        features: [
            'Groq & Google Gemini analysis',
            'Resume Builder AI suggestions',
            'No expiry on unused credits',
        ],
    },
    {
        id: 'pro',
        name: 'Pro Pack',
        amount: positiveInteger(process.env.PREMIUM_PRO_PRICE_PAISE || process.env.PREMIUM_PRICE_PAISE, 9900),
        currency: 'INR',
        credits: positiveInteger(process.env.PREMIUM_PRO_CREDITS || process.env.PREMIUM_CREDITS, 50),
        badge: 'Most Popular',
        description: 'Balanced pack for active placement & job applications.',
        features: [
            'Groq, Gemini & side-by-side compare',
            'Resume Builder AI suggestions',
            'No expiry on unused credits',
        ],
    },
    {
        id: 'value',
        name: 'Value Pack',
        amount: positiveInteger(process.env.PREMIUM_VALUE_PRICE_PAISE, 19900),
        currency: 'INR',
        credits: positiveInteger(process.env.PREMIUM_VALUE_CREDITS, 120),
        badge: 'Best Value',
        description: 'Lowest cost per credit for intensive career prep.',
        features: [
            'Lowest price per AI credit',
            'Groq, Gemini & side-by-side compare',
            'No expiry on unused credits',
        ],
    },
];

export const getDefaultPlan = () => getPremiumPlans()[1];

export const getPremiumPlanById = (planId) => {
    if (typeof planId !== 'string') return null;
    return getPremiumPlans().find((item) => item.id === planId) || null;
};
