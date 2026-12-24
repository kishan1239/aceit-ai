import { useEffect, useRef, useState } from 'react';
import { homeModules } from '../data/homeModules.js';
import useHomeReveal from '../hooks/useHomeReveal.js';
import ModuleScene from './ModuleScene.jsx';

const filters = [
    ['all', 'All modules'], ['available', 'Available'], ['basic', 'Basic'], ['planned', 'Coming soon'],
];
const statusLabel = { available: 'Available', basic: 'Basic', planned: 'Coming soon' };

const ModuleExplorer = ({ isLoggedIn }) => {
    const [filter, setFilter] = useState('all');
    const [active, setActive] = useState('01');
    const root = useRef(null);
    const list = useRef(null);
    const visible = homeModules.filter((item) => filter === 'all' || item.status === filter);
    const selectedIndex = Math.max(0, visible.findIndex((item) => item.number === active));
    const selected = visible[selectedIndex] || visible[0];
    useHomeReveal(root, filter, '[data-module-reveal]');

    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const listEl = list.current;
            if (!listEl || window.innerWidth < 900) return;
            const bounds = listEl.getBoundingClientRect();
            const anchor = window.innerHeight * 0.42;

            // Keep first feature locked before entering the list, last feature locked after passing it
            if (bounds.top > anchor) {
                if (visible[0]) setActive((prev) => (prev === visible[0].number ? prev : visible[0].number));
                return;
            }
            if (bounds.bottom < anchor) {
                const last = visible[visible.length - 1];
                if (last) setActive((prev) => (prev === last.number ? prev : last.number));
                return;
            }

            let closest = null;
            let distance = Infinity;
            listEl.querySelectorAll('[data-module-number]').forEach((row) => {
                const rect = row.getBoundingClientRect();
                const delta = Math.abs(rect.top + rect.height / 2 - anchor);
                if (delta < distance) { distance = delta; closest = row.dataset.moduleNumber; }
            });
            if (closest) setActive((previous) => previous === closest ? previous : closest);
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        schedule();
        return () => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); if (frame) cancelAnimationFrame(frame); };
    }, [filter]);

    const changeFilter = (value) => {
        setFilter(value);
        setActive(homeModules.find((item) => value === 'all' || item.status === value)?.number || '01');
    };

    return <section className="platform-section" id="features" ref={root}>
        <div className="home-shell">
            <div className="platform-heading" data-module-reveal>
                <div className="section-overline"><span></span> Platform modules</div>
                <h2>Explore the platform<span>.</span></h2>
                <p>Browse all 15 modules and see what is available today.</p>
            </div>
            <div className="platform-filters" aria-label="Filter modules" data-module-reveal>
                {filters.map(([value, label]) => <button key={value} type="button" className={filter === value ? 'selected' : ''} aria-pressed={filter === value}
                    onClick={() => changeFilter(value)}>{label} <span>{value === 'all' ? homeModules.length : homeModules.filter((item) => item.status === value).length}</span></button>)}
            </div>
            <div className="platform-layout">
                <div className="platform-preview-track">
                    <div className="platform-preview">
                        <ModuleScene item={selected} isLoggedIn={isLoggedIn} position={selectedIndex + 1} total={visible.length} />
                    </div>
                </div>
                <div className="module-list" ref={list}>
                    {visible.map((item) => <div className={`module-list-wrap ${active === item.number ? 'is-selected' : ''}`} key={item.number}
                        data-module-number={item.number} data-module-reveal>
                        <button type="button" className="module-row" aria-pressed={active === item.number} onClick={() => setActive(item.number)}>
                            <span className="module-number">{item.number}</span>
                            <span className="module-row-icon"><i className={`fa-solid ${item.icon}`} aria-hidden="true"></i></span>
                            <span className="module-row-copy"><strong>{item.title}</strong><span>{item.description}</span></span>
                            <span className={`module-state state-${item.status}`}><i></i>{statusLabel[item.status]}</span>
                        </button>
                        {active === item.number && <div className="module-mobile-scene"><ModuleScene item={item} isLoggedIn={isLoggedIn} position={selectedIndex + 1} total={visible.length} /></div>}
                    </div>)}
                </div>
            </div>
        </div>
    </section>;
};

export default ModuleExplorer;
