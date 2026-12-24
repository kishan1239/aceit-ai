/**
 * ============================================================
 * AceIt.AI - Groq API Configuration
 * ============================================================
 * Centralizes all Groq API-related constants so they can be
 * imported wherever needed (e.g., in the resume analysis utility).
 * ============================================================
 */

export const GROQ_CONFIG = {
    apiKey: process.env.GROQ_API_KEY,
    apiUrl: process.env.GROQ_API_URL || 'https://api.groq.com/openai/v1/chat/completions',
    model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
    temperature: 0.4,
    maxTokens: 1500,
};

/**
 * Validates that the Groq API key has been properly configured.
 * Call this at server startup to fail fast if misconfigured.
 * @returns {boolean}
 */
export const isGroqConfigured = () => {
    return Boolean(
        GROQ_CONFIG.apiKey &&
        GROQ_CONFIG.apiKey !== 'your_groq_api_key_here'
    );
};