import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { careerPaths, exampleSkills, makeWeeklyPlan } from '../data/careerPaths.js';
import useHomeReveal from '../hooks/useHomeReveal.js';
import '../styles/career-path-preview.css';

const positions = [[110, 82], [320, 42], [530, 82], [530, 298], [320, 338], [110, 298]];
const connection = ([x, y], index) => {
    const bend = index % 2 ? 18 : -18;
    return `M320 190 Q${(320 + x) / 2 + bend} ${(190 + y) / 2 + bend} ${x} ${y}`;
};

const CareerPathPreview = ({ isLoggedIn }) => {
    const root = useRef(null);
    const stage = useRef(null);
    const [roleId, setRoleId] = useState(careerPaths[0].id);
    const [knownByRole, setKnownByRole] = useState(exampleSkills);
    const [selected, setSelected] = useState(2);
    const [weeks, setWeeks] = useState(4);
    const [planOpen, setPlanOpen] = useState(false);
    const role = careerPaths.find((item) => item.id === roleId);
    const known = knownByRole[roleId];
    const plan = makeWeeklyPlan(role, known, weeks);
    useHomeReveal(root, null, '[data-path-reveal]');

    const changeRole = (id) => {
        setRoleId(id);
        const firstToPractice = careerPaths.find((item) => item.id === id).skills.findIndex((_, index) => !knownByRole[id].includes(index));
        setSelected(firstToPractice < 0 ? 0 : firstToPractice);
    };
    const toggleSkill = (index) => {
        setSelected(index);
        setKnownByRole((previous) => ({ ...previous, [roleId]: previous[roleId].includes(index)
            ? previous[roleId].filter((value) => value !== index) : [...previous[roleId], index] }));
    };
    const reset = () => {
        setKnownByRole((previous) => ({ ...previous, [roleId]: [0, 1] }));
        setSelected(2);
        setWeeks(4);
        setPlanOpen(false);
    };
    const moveLight = (event) => {
        if (event.pointerType !== 'mouse' || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
        const bounds = stage.current.getBoundingClientRect();
        stage.current.style.setProperty('--light-x', `${((event.clientX - bounds.left) / bounds.width - .5) * 18}px`);
        stage.current.style.setProperty('--light-y', `${((event.clientY - bounds.top) / bounds.height - .5) * 18}px`);
    };
    const resetLight = () => {
        stage.current?.style.setProperty('--light-x', '0px');
        stage.current?.style.setProperty('--light-y', '0px');
    };
    const download = () => {
        const content = [`${role.title} · ${weeks}-week practice plan`, '', ...plan.flatMap(({ week, tasks }) => [
            `Week ${week}`, ...tasks.map((task) => `- ${task.name}: ${task.exercise}`), '',
        ])].join('\n');
        const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `${role.id}-practice-plan.txt`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    return <section className="career-preview-section" id="career-preview" ref={root}>
        <div className="home-shell">
            <div className="path-heading" data-path-reveal>
                <div className="section-overline"><span></span> Interactive preview</div>
                <h2>Shape your career path<span>.</span></h2>
                <p>Choose a role and the skills you know. Explore the map and create a practice plan.</p>
            </div>
            <div className="path-workspace">
                <div className="path-controls" data-path-reveal>
                    <div className="path-control-heading"><span>01</span><div><h3>Set your goal</h3><p>Start with an example and make it yours.</p></div></div>
                    <label className="path-label" htmlFor="path-role">Target role</label>
                    <select id="path-role" className="path-select" value={roleId} onChange={(event) => changeRole(event.target.value)}>
                        {careerPaths.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                    </select>
                    <fieldset className="path-skills">
                        <legend>Skills you already know</legend>
                        <div className="path-skill-options">{role.skills.map(([name], index) => <label key={name} className={known.includes(index) ? 'checked' : ''}>
                            <input type="checkbox" checked={known.includes(index)} onChange={() => toggleSkill(index)} />
                            <i className={`fa-solid ${known.includes(index) ? 'fa-check' : 'fa-plus'}`} aria-hidden="true"></i>{name}
                        </label>)}</div>
                    </fieldset>
                    <fieldset className="path-pace"><legend>Practice pace</legend>
                        <div>{[2, 4, 8].map((value) => <button key={value} type="button" className={weeks === value ? 'selected' : ''}
                            aria-pressed={weeks === value} onClick={() => setWeeks(value)}>{value} weeks</button>)}</div>
                    </fieldset>
                    <button type="button" className="path-reset" onClick={reset}><i className="fa-solid fa-arrow-rotate-left" aria-hidden="true"></i> Reset example</button>
                </div>
                <div className="career-map-stage" ref={stage} onPointerMove={moveLight} onPointerLeave={resetLight} data-path-reveal>
                    <div className="path-map-glow" aria-hidden="true"></div>
                    <div className="path-map-header"><span><i className="fa-solid fa-diagram-project" aria-hidden="true"></i> Skill map</span>
                        <span className="path-map-count" aria-live="polite">{known.length} of {role.skills.length} marked</span></div>
                    <div className="path-map-container"><div className="path-map-graph" key={roleId}>
                        <svg className="path-map-lines" viewBox="0 0 640 380" preserveAspectRatio="none" aria-hidden="true">
                            <g className="path-map-orbits"><ellipse cx="320" cy="190" rx="215" ry="115" /><ellipse cx="320" cy="190" rx="140" ry="75" /></g>
                            {positions.map((position, index) => <g key={index}>
                                <path className={`path-connection ${known.includes(index) ? 'known' : ''}`} d={connection(position, index)} />
                                {known.includes(index) && <path className="path-signal" d={connection(position, index)} />}
                            </g>)}
                        </svg>
                        <div className="path-map-hub"><i className={`fa-solid ${role.icon}`} aria-hidden="true"></i><strong>{role.title}</strong></div>
                        {role.skills.map(([name], index) => <button key={name} type="button"
                            className={`path-map-node ${known.includes(index) ? 'known' : ''} ${selected === index ? 'active' : ''}`}
                            style={{ '--node-x': `${positions[index][0] / 640 * 100}%`, '--node-y': `${positions[index][1] / 380 * 100}%`, '--node-index': index }}
                            aria-pressed={selected === index} aria-label={`${name}, ${known.includes(index) ? 'marked as known' : 'to practice'}`}
                            onClick={() => setSelected(index)}>
                            <i className={`fa-solid ${known.includes(index) ? 'fa-check' : 'fa-circle-dot'}`} aria-hidden="true"></i>{name}
                        </button>)}
                    </div></div>
                    <div className="path-skill-detail" aria-live="polite">
                        <div><span>{known.includes(selected) ? 'Marked as known' : 'To practice'}</span><strong>{role.skills[selected][0]}</strong>
                            <p>{role.skills[selected][1]}</p></div>
                        <button type="button" onClick={() => toggleSkill(selected)}>{known.includes(selected) ? 'Mark to practice' : 'Mark as known'}</button>
                    </div>
                </div>
            </div>
            <div className="path-plan-bar" data-path-reveal>
                <div><span className="path-plan-icon"><i className="fa-solid fa-calendar-days" aria-hidden="true"></i></span>
                    <div><strong>Your {weeks}-week practice plan</strong><p>Based on the skills you marked and a final project.</p></div></div>
                <button type="button" aria-expanded={planOpen} aria-controls="path-weekly-plan" onClick={() => setPlanOpen((open) => !open)}>
                    {planOpen ? 'Hide plan' : 'View plan'} <i className={`fa-solid ${planOpen ? 'fa-chevron-up' : 'fa-arrow-down'}`} aria-hidden="true"></i>
                </button>
            </div>
            {planOpen && <div id="path-weekly-plan" className="path-plan">
                <div className="path-plan-weeks">{plan.map(({ week, tasks }) => <article key={week}>
                    <span>Week {week}</span>{tasks.map((task) => <div key={task.name}><h4>{task.name}</h4><p>{task.exercise}</p></div>)}
                </article>)}</div>
                <div className="path-plan-actions">
                    <button type="button" className="path-download" onClick={download}><i className="fa-solid fa-download" aria-hidden="true"></i> Download plan</button>
                    <Link to={isLoggedIn ? '/resume/builder' : '/register'}>{isLoggedIn ? 'Open resume builder' : 'Create an account'} <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></Link>
                </div>
            </div>}
            <p className="path-disclaimer">This example uses your selections in this page. It does not analyze a resume or save progress.</p>
        </div>
    </section>;
};

export default CareerPathPreview;
