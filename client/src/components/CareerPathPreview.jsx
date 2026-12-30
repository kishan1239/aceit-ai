import { useState } from 'react';
import { motion } from 'framer-motion';
import { careerPaths, exampleSkills, makeWeeklyPlan } from '../data/careerPaths.js';
import PaperSheet from './ui/PaperSheet.jsx';
import PaperButton from './ui/PaperButton.jsx';
import StampBadge from './ui/StampBadge.jsx';

const ROTATIONS = ['-2deg', '1.6deg', '-1deg', '2.2deg', '-1.8deg', '1.2deg'];

/**
 * Section 2 — Career Preview:
 * Skills are tactile paper stickers the user drags onto the resume sheet
 * (also click/tap/keyboard toggle for phones & accessibility).
 * The sheet reflows live and generates the practice plan.
 */
const CareerPathPreview = ({ isLoggedIn }) => {
    const [roleId, setRoleId] = useState(careerPaths[0].id);
    const [knownByRole, setKnownByRole] = useState(exampleSkills);
    const [weeks, setWeeks] = useState(4);
    const [planOpen, setPlanOpen] = useState(true);
    const [dragOver, setDragOver] = useState(false);

    const role = careerPaths.find((item) => item.id === roleId) || careerPaths[0];
    const known = knownByRole[roleId] || [];
    const plan = makeWeeklyPlan(role, known, weeks);

    const toggleSkill = (index) => {
        setKnownByRole((prev) => {
            const list = prev[roleId] || [];
            const next = list.includes(index)
                ? list.filter((v) => v !== index)
                : [...list, index];
            return { ...prev, [roleId]: next };
        });
    };

    const addSkill = (index) => {
        setKnownByRole((prev) => {
            const list = prev[roleId] || [];
            if (list.includes(index)) return prev;
            return { ...prev, [roleId]: [...list, index] };
        });
    };

    const handleDragStart = (event, index) => {
        event.dataTransfer.setData('text/plain', String(index));
        event.dataTransfer.effectAllowed = 'move';
    };

    const handleDrop = (event) => {
        event.preventDefault();
        setDragOver(false);
        const raw = event.dataTransfer.getData('text/plain');
        const idx = Number.parseInt(raw, 10);
        if (Number.isInteger(idx) && idx >= 0 && idx < role.skills.length) {
            addSkill(idx);
        }
    };

    const reset = () => {
        setKnownByRole((prev) => ({ ...prev, [roleId]: [0, 1] }));
        setWeeks(4);
        setPlanOpen(true);
    };

    const downloadPlan = () => {
        const content = [
            `${role.title} · ${weeks}-week practice plan (Sample preview)`,
            '',
            ...plan.flatMap(({ week, tasks }) => [
                `Week ${week}`,
                ...tasks.map((task) => `- ${task.name}: ${task.exercise}`),
                '',
            ]),
        ].join('\n');
        const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `${role.id}-practice-plan.txt`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    return (
        <section className="lr-section lr-career-section" id="career-preview">
            <div className="lr-shell">
                <div className="lr-section-head">
                    <div className="lr-eyebrow">
                        <span className="lr-eyebrow-line" aria-hidden="true"></span>
                        <span>Section 02 · Interactive skill stickers</span>
                    </div>
                    <h2 className="lr-section-title">
                        Drag skill stickers onto the <em>resume.</em>
                    </h2>
                    <p className="lr-section-sub">
                        Pick a target role, drag or tap the skills you already know onto the sheet, and watch your weekly practice plan reflow automatically.
                    </p>
                </div>

                <div className="lr-career-grid">
                    {/* Left: Sticker Tray */}
                    <div className="lr-sticker-tray">
                        <label htmlFor="lr-role-select" className="lr-tray-label">
                            Target role
                        </label>
                        <select
                            id="lr-role-select"
                            className="lr-role-select"
                            value={roleId}
                            onChange={(e) => setRoleId(e.target.value)}
                        >
                            {careerPaths.map((item) => (
                                <option key={item.id} value={item.id}>{item.title}</option>
                            ))}
                        </select>

                        <span className="lr-tray-label">
                            Skill stickers — drag to sheet or tap
                        </span>
                        <div className="lr-sticker-pool" role="group" aria-label="Skill stickers">
                            {role.skills.map(([name], index) => {
                                const placed = known.includes(index);
                                return (
                                    <button
                                        key={name}
                                        type="button"
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, index)}
                                        onClick={() => toggleSkill(index)}
                                        className={`lr-sticker ${placed ? 'is-placed' : ''}`}
                                        style={{ '--st-rot': ROTATIONS[index % ROTATIONS.length] }}
                                        aria-pressed={placed}
                                    >
                                        <i className={`fa-solid ${placed ? 'fa-check' : 'fa-grip-vertical'}`} aria-hidden="true"></i>
                                        <span>{name}</span>
                                    </button>
                                );
                            })}
                        </div>

                        <span className="lr-tray-label">Practice pace</span>
                        <div className="lr-pace-row" role="group" aria-label="Practice pace">
                            {[2, 4, 8].map((val) => (
                                <button
                                    key={val}
                                    type="button"
                                    className={`lr-pace-btn ${weeks === val ? 'is-active' : ''}`}
                                    aria-pressed={weeks === val}
                                    onClick={() => setWeeks(val)}
                                >
                                    {val} weeks
                                </button>
                            ))}
                        </div>

                        <button type="button" className="lr-reset-link" onClick={reset}>
                            <i className="fa-solid fa-rotate-left" aria-hidden="true"></i>
                            <span>Reset sample stickers</span>
                        </button>
                    </div>

                    {/* Right: Paper Sheet Drop Zone & Reflowing Practice Plan */}
                    <div
                        className={`lr-drop-resume ${dragOver ? 'is-drag-over' : ''}`}
                        onDragOver={(e) => {
                            e.preventDefault();
                            setDragOver(true);
                        }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                    >
                        <PaperSheet padding="lg" stacked elevated>
                            <div className="lr-drop-head">
                                <div>
                                    <span className="lr-doc-section-title">Resume skills section</span>
                                    <h3 className="lr-drop-role">{role.title}</h3>
                                </div>
                                <StampBadge tone="coral" flat>
                                    Sample · {known.length}/{role.skills.length}
                                </StampBadge>
                            </div>

                            <div className="lr-drop-zone" aria-live="polite">
                                {known.length === 0 ? (
                                    <p className="lr-drop-empty">
                                        Drop a skill sticker here (or tap one on the left)
                                    </p>
                                ) : (
                                    known.map((skillIdx) => (
                                        <motion.button
                                            key={role.skills[skillIdx][0]}
                                            layout
                                            type="button"
                                            className="lr-stuck-sticker"
                                            initial={{ scale: 0.78, opacity: 0, rotate: -6 }}
                                            animate={{ scale: 1, opacity: 1, rotate: 0 }}
                                            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                                            onClick={() => toggleSkill(skillIdx)}
                                            title="Click to remove sticker"
                                        >
                                            <span>{role.skills[skillIdx][0]}</span>
                                            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                                        </motion.button>
                                    ))
                                )}
                            </div>

                            <div className="lr-next-skill-note">
                                <p>
                                    <strong>{weeks}-week practice plan</strong> updates live from the skills still missing above.
                                </p>
                                <PaperButton
                                    variant="outline"
                                    size="sm"
                                    icon={planOpen ? 'fa-chevron-up' : 'fa-chevron-down'}
                                    onClick={() => setPlanOpen((open) => !open)}
                                    aria-expanded={planOpen}
                                >
                                    {planOpen ? 'Hide plan' : 'Show plan'}
                                </PaperButton>
                            </div>

                            {planOpen && (
                                <motion.div
                                    layout
                                    className="lr-plan-grid"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.25 }}
                                >
                                    {plan.map(({ week, tasks }) => (
                                        <div key={week} className="lr-plan-week">
                                            <div className="lr-plan-week-label">Week {week}</div>
                                            {tasks.map((task) => (
                                                <div key={task.name} className="lr-plan-task">
                                                    <strong>{task.name}</strong>
                                                    <p>{task.exercise}</p>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </motion.div>
                            )}

                            <div className="d-flex flex-wrap gap-2 mt-4 pt-3" style={{ borderTop: '1px dashed var(--lr-rule-strong)' }}>
                                <PaperButton variant="ink" size="sm" icon="fa-download" onClick={downloadPlan}>
                                    Download plan (.txt)
                                </PaperButton>
                                <PaperButton
                                    to={isLoggedIn ? '/career/skill-gap' : '/register'}
                                    variant="coral"
                                    size="sm"
                                    iconRight="fa-arrow-right"
                                >
                                    {isLoggedIn ? 'Open Skill Gap Analyzer' : 'Save your own plan'}
                                </PaperButton>
                            </div>
                        </PaperSheet>
                    </div>
                </div>

                <p className="lr-sample-note">
                    Sample preview runs locally in your browser. Create an account to run AI skill-gap checks on your real resume.
                </p>
            </div>
        </section>
    );
};

export default CareerPathPreview;
