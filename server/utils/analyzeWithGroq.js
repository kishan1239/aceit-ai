/**
 * ============================================================
 * AceIt.AI - Groq AI Analysis Utility
 * ============================================================
 * Sends resume text + job description to the Groq API and
 * returns a structured, validated analysis result. Equivalent
 * to api/groq.php in the PHP version (uses axios instead of cURL).
 * ============================================================
 */

import axios from 'axios';
import { GROQ_CONFIG, isGroqConfigured } from '../config/groqConfig.js';

/**
 * Sends resume text + job description to Groq AI and returns
 * a structured analysis result.
 *
 * @param {string} resumeText
 * @param {string} jobDescription
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const analyzeResumeWithGroq = async (resumeText, jobDescription) => {

    console.log('DEBUG - GROQ_CONFIG.apiKey:', GROQ_CONFIG.apiKey);
    console.log('DEBUG - isGroqConfigured():', isGroqConfigured());
    // ------------------------------------------------------------
    // Validate API Key is Configured
    // ------------------------------------------------------------
    if (!isGroqConfigured()) {
        return {
            success: false,
            data: null,
            error: 'Groq API key is not configured. Please set GROQ_API_KEY in the .env file.',
        };
    }

    // ------------------------------------------------------------
    // Build the AI Prompt
    // ------------------------------------------------------------
    const systemPrompt = `You are an expert ATS (Applicant Tracking System) resume analyzer and career coach.
Analyze the given resume against the given job description and return ONLY a valid JSON object.
Do NOT include any text, explanation, or markdown formatting before or after the JSON.
Do NOT wrap the JSON in code blocks or backticks.

The JSON object must follow this EXACT structure:
{
  "ats_score": <integer between 0 and 100>,
  "strengths": [<array of 3-5 short strings describing resume strengths>],
  "weaknesses": [<array of 3-5 short strings describing resume weaknesses>],
  "missing_keywords": [<array of 5-10 important keywords from the job description missing in the resume>],
  "suggestions": [<array of 3-5 short, actionable improvement suggestions>],
  "overall_feedback": "<a 2-3 sentence overall summary of the resume's fit for this job>"
}

Base the ats_score on: keyword match with job description, relevant skills, work experience alignment,
resume structure/formatting signals, and overall relevance to the job description.
Be honest, specific, and constructive. Return ONLY the JSON object, nothing else.`;

    const userPrompt = `RESUME TEXT:\n${resumeText}\n\nJOB DESCRIPTION:\n${jobDescription}`;

    try {
        // ------------------------------------------------------------
        // Make Request to Groq API
        // ------------------------------------------------------------
        const response = await axios.post(
            GROQ_CONFIG.apiUrl,
            {
                model: 'openai/gpt-oss-120b',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
                temperature: GROQ_CONFIG.temperature,
                max_tokens: GROQ_CONFIG.maxTokens,
                response_format: { type: 'json_object' },
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${GROQ_CONFIG.apiKey}`,
                },
                timeout: 45000, // 45 seconds
            }
        );

        // ------------------------------------------------------------
        // Parse Groq API Response
        // ------------------------------------------------------------
        const aiContent = response.data?.choices?.[0]?.message?.content;

        if (!aiContent) {
            return {
                success: false,
                data: null,
                error: 'AI service returned an empty response. Please try again.',
            };
        }

        // Clean up in case AI wraps JSON in markdown code blocks despite instructions
        const cleanContent = aiContent.replace(/^```json\s*|\s*```$/gm, '').trim();

        let analysis;
        try {
            analysis = JSON.parse(cleanContent);
        } catch (parseError) {
            return {
                success: false,
                data: null,
                error: 'AI returned an invalid response format. Please try again.',
            };
        }

        // ------------------------------------------------------------
        // Validate & Normalize Expected Fields
        // ------------------------------------------------------------
        const normalized = {
            atsScore: Math.max(0, Math.min(100, parseInt(analysis.ats_score, 10) || 0)),
            strengths: Array.isArray(analysis.strengths) ? analysis.strengths : [],
            weaknesses: Array.isArray(analysis.weaknesses) ? analysis.weaknesses : [],
            missingKeywords: Array.isArray(analysis.missing_keywords) ? analysis.missing_keywords : [],
            suggestions: Array.isArray(analysis.suggestions) ? analysis.suggestions : [],
            overallFeedback: typeof analysis.overall_feedback === 'string' ? analysis.overall_feedback : '',
        };

        return {
            success: true,
            data: normalized,
            error: null,
        };

    } catch (error) {
        // ------------------------------------------------------------
        // Handle Network / API Errors
        // ------------------------------------------------------------
        if (error.response) {
            // Groq API returned an error response
            const apiErrorMessage = error.response.data?.error?.message || 'Unknown API error.';
            return {
                success: false,
                data: null,
                error: `AI service error (HTTP ${error.response.status}): ${apiErrorMessage}`,
            };
        }

        return {
            success: false,
            data: null,
            error: `Failed to connect to AI service: ${error.message}`,
        };
    }
};