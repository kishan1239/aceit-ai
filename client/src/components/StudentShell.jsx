import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const NAV_GROUPS = [
    {
        title: 'Workspace',
        items: [
            { to: '/dashboard', label: 'Dashboard', icon: 'fa-gauge' },
            { to: '/profile', label: 'Profile', icon: 'fa-id-card' },
            { to: '/analytics', label: 'Analytics & Reports', icon: 'fa-chart-line' },
        ],
    },
    {
        title: 'Resume',
        items: [
            { to: '/resume/upload', label: 'AI Resume Analyzer', icon: 'fa-file-arrow-up' },
            { to: '/resume/builder', label: 'Resume Builder', icon: 'fa-file-pen' },
            { to: '/resume/cover-letter', label: 'Cover Letters', icon: 'fa-envelope-open-text' },
            { to: '/resume/history', label: 'Resume History', icon: 'fa-clock-rotate-left' },
        ],
    },
    {
        title: 'Interview',
        items: [
            { to: '/interview/mock', label: 'Mock Interview', icon: 'fa-comments' },
            { to: '/interview/voice', label: 'Voice Interview', icon: 'fa-microphone-lines' },
        ],
    },
    {
        title: 'Career',
        items: [
            { to: '/career/skill-gap', label: 'Skill Gap Analyzer', icon: 'fa-list-check' },
            { to: '/career/roadmap', label: 'Learning Roadmap', icon: 'fa-route' },
            { to: '/practice/aptitude', label: 'Aptitude Test', icon: 'fa-clipboard-question' },
        ],
    },
    {
        title: 'Placement',
        items: [
            { to: '/placement/tracker', label: 'Job Tracker', icon: 'fa-briefcase' },
            { to: '/placement/campus', label: 'Campus Placements', icon: 'fa-building-columns' },
            { to: '/placement/recruiter', label: 'Recruiter Portal', icon: 'fa-users' },
        ],
    },
    {
        title: 'Account',
        items: [
            { to: '/premium', label: 'Credits & UPI', icon: 'fa-ticket' },
            { to: '/feedback', label: 'Feedback', icon: 'fa-comment-dots' },
        ],
    },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

/**
 * Student Workspace Shell — Folder-tab sidebar on desktop, slide drawer on mobile.
 * Wraps all student routes cleanly without changing any page's API/business logic.
 */
const StudentShell = ({ children }) => {
    const { pathname } = useLocation();
    const [open, setOpen] = useState(false);

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    const currentLabel = ALL_ITEMS.find((item) => (
        pathname === item.to || pathname.startsWith(`${item.to}/`)
    ))?.label || (pathname.startsWith('/resume/result') ? 'Resume Result' : 'Workspace');

    return (
        <div className="lr-app-shell">
            <button
                type="button"
                className={`lr-side-backdrop ${open ? 'is-open' : ''}`}
                aria-label="Close sidebar"
                onClick={() => setOpen(false)}
            ></button>

            <aside className={`lr-sidebar ${open ? 'is-open' : ''}`} aria-label="Student module tabs">
                <div className="lr-sidebar-head">
                    <span className="lr-sidebar-label">Student folder</span>
                    <button
                        type="button"
                        className="lr-sidebar-close"
                        aria-label="Close sidebar"
                        onClick={() => setOpen(false)}
                    >
                        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                    </button>
                </div>

                <nav aria-label="Modules">
                    {NAV_GROUPS.map((group) => (
                        <div className="lr-side-group" key={group.title}>
                            <div className="lr-side-group-title">{group.title}</div>
                            {group.items.map((item) => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    className={({ isActive }) => `lr-side-tab ${isActive ? 'is-active' : ''}`}
                                >
                                    <i className={`fa-solid ${item.icon}`} aria-hidden="true"></i>
                                    <span>{item.label}</span>
                                </NavLink>
                            ))}
                        </div>
                    ))}
                </nav>
            </aside>

            <div className="lr-app-main">
                <div className="lr-mobile-side-bar">
                    <button
                        type="button"
                        className="lr-mobile-side-btn"
                        onClick={() => setOpen(true)}
                        aria-expanded={open}
                    >
                        <i className="fa-solid fa-folder-open" aria-hidden="true"></i>
                        <span>Tabs</span>
                    </button>
                    <span className="lr-mobile-side-current">{currentLabel}</span>
                </div>

                {children}
            </div>
        </div>
    );
};

export default StudentShell;
