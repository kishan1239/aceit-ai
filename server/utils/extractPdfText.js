/**
 * ============================================================
 * AceIt.AI - PDF Text Extraction Utility
 * ============================================================
 * Extracts plain text content from an uploaded resume PDF
 * using the pdf-parse package (v2+ class-based API).
 * ============================================================
 */

import fs from 'fs';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');

/**
 * Extracts and cleans text content from a PDF file on disk.
 *
 * @param {string} filePath - Absolute path to the PDF file
 * @returns {Promise<{success: boolean, text: string, error: string|null}>}
 */
export const extractTextFromPdf = async (filePath) => {
    if (!fs.existsSync(filePath)) {
        return {
            success: false,
            text: '',
            error: 'Resume file not found on server.',
        };
    }

    let parser = null;

    try {
        const dataBuffer = fs.readFileSync(filePath);

        // New v2+ API: instantiate PDFParse with the buffer, then call getText()
        parser = new PDFParse({ data: dataBuffer });
        const result = await parser.getText();

        let text = result.text || '';

        text = text.replace(/[ \t]+/g, ' ');
        text = text.replace(/\n{3,}/g, '\n\n');
        text = text.trim();

        if (!text || text.length < 30) {
            return {
                success: false,
                text: '',
                error: 'Could not extract readable text from this PDF. It may be a scanned image or corrupted file. Please upload a text-based PDF resume.',
            };
        }

        return {
            success: true,
            text,
            error: null,
        };

    } catch (error) {
        return {
            success: false,
            text: '',
            error: `Failed to process the PDF file: ${error.message}`,
        };
    } finally {
        // Clean up parser resources if the method exists
        if (parser && typeof parser.destroy === 'function') {
            await parser.destroy();
        }
    }
};

/**
 * Truncates extracted resume text to a safe length before
 * sending to the Groq API (prevents exceeding token limits).
 *
 * @param {string} text
 * @param {number} maxChars
 * @returns {string}
 */
export const truncateResumeText = (text, maxChars = 8000) => {
    if (text.length <= maxChars) {
        return text;
    }
    return text.substring(0, maxChars) + '... [truncated]';
};