/**
 * ============================================================
 * AceIt.AI - Upload Dropzone Component
 * ============================================================
 * Drag & drop PDF file upload zone with client-side validation.
 * Equivalent to the .upload-dropzone drag/drop logic in the
 * PHP version's assets/js/script.js.
 * ============================================================
 */

import { useState, useRef } from 'react';

/**
 * @param {File|null} selectedFile - Currently selected file (controlled by parent)
 * @param {function} onFileSelect - Called with the File object when a valid file is chosen
 */
const UploadDropzone = ({ selectedFile, onFileSelect }) => {
    const [isDragOver, setIsDragOver] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

    // ------------------------------------------------------------
    // Validate & Pass the File Up to the Parent Component
    // ------------------------------------------------------------
    const validateAndSetFile = (file) => {
        setError('');

        if (file.type !== 'application/pdf') {
            setError('Only PDF files are allowed.');
            return;
        }

        if (file.size > MAX_SIZE) {
            setError('File size must be under 5 MB.');
            return;
        }

        onFileSelect(file);
    };

    const handleClick = () => fileInputRef.current?.click();

    const handleFileInputChange = (e) => {
        if (e.target.files.length > 0) {
            validateAndSetFile(e.target.files[0]);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files.length > 0) {
            validateAndSetFile(e.dataTransfer.files[0]);
        }
    };

    return (
        <div>
            <label className="form-label fw-semibold mb-2">
                <i className="fa-solid fa-file-pdf me-1"></i> Resume (PDF only, max 5 MB)
            </label>

            <div
                className={`upload-dropzone mb-2 ${isDragOver ? 'dragover' : ''}`}
                onClick={handleClick}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <i className="fa-solid fa-cloud-arrow-up"></i>
                <h6 className="mb-1">Drag & drop your resume here</h6>
                <p className="text-muted small mb-0">or click to browse files</p>
                <input
                    type="file"
                    ref={fileInputRef}
                    accept="application/pdf"
                    className="d-none"
                    onChange={handleFileInputChange}
                />
            </div>

            {selectedFile && (
                <div className="small fw-semibold mb-2">
                    <i className="fa-solid fa-file-pdf text-danger me-2"></i>
                    {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </div>
            )}

            {error && <div className="text-danger small mb-2">{error}</div>}
        </div>
    );
};

export default UploadDropzone;