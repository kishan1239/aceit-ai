/**
 * ============================================================
 * AceIt.AI - File Upload Middleware (Multer Configuration)
 * ============================================================
 * Handles resume PDF uploads: validates file type, enforces
 * size limits, and saves files with safe, unique filenames.
 * Equivalent to the file validation logic in api/upload.php.
 * ============================================================
 */

import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Resolve __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ------------------------------------------------------------
// Ensure Upload Directory Exists
// ------------------------------------------------------------
const uploadDir = path.join(__dirname, '../uploads/resumes');

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// ------------------------------------------------------------
// Storage Configuration
// ------------------------------------------------------------
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Generate a safe, unique filename (prevents overwrites & directory traversal)
        const timestamp = Date.now();
        const randomSuffix = Math.round(Math.random() * 1e9);
        const safeOriginalName = path
            .parse(file.originalname)
            .name.replace(/[^a-zA-Z0-9_-]/g, '_')
            .substring(0, 50);

        cb(null, `${safeOriginalName}_${timestamp}_${randomSuffix}.pdf`);
    },
});

// ------------------------------------------------------------
// File Filter (MIME Type + Extension Validation)
// ------------------------------------------------------------
const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = ['application/pdf'];
    const allowedExtensions = ['.pdf'];
    const fileExtension = path.extname(file.originalname).toLowerCase();

    if (
        allowedMimeTypes.includes(file.mimetype) &&
        allowedExtensions.includes(fileExtension)
    ) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed.'), false);
    }
};

// ------------------------------------------------------------
// Multer Upload Instance
// ------------------------------------------------------------
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: Number(process.env.MAX_UPLOAD_SIZE) || 5 * 1024 * 1024, // 5 MB default
    },
});

export default upload;