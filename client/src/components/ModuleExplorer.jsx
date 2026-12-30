import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { homeModules } from '../data/homeModules.js';
import ModuleScene from './ModuleScene.jsx';

/**
 * Section 3 — All 15 live modules arranged as folder tabs on the side of the sheet.
 * Clicking a tab flips the sheet in 3D on desktop (simple smooth flip on mobile).
 */
const ModuleExplorer = ({ isLoggedIn }) => {
    const [activeNum, setActiveNum] = useState(homeModules[0].number);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const check = () => setIsMobile(window.innerWidth <= 1024);
        check();
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);

    const activeIndex = Math.max(0, homeModules.findIndex((m) => m.number === activeNum));
    const selected = homeModules[activeIndex] || homeModules[0];

    const handleKey = (event, idx) => {
        const nextKey = isMobile ? 'ArrowRight' : 'ArrowDown';
        const prevKey = isMobile ? 'ArrowLeft' : 'ArrowUp';
        if (event.key !== nextKey && event.key !== prevKey) return;
        event.preventDefault();
        const targetIdx = event.key === nextKey
            ? (idx + 1) % homeModules.length
            : (idx - 1 + homeModules.length) % homeModules.length;
        setActiveNum(homeModules[targetIdx].number);
    };

    return (
        <section className="lr-section lr-modules-section" id="features">
            <div className="lr-shell">
                <div className="lr-section-head">
                    <div className="lr-eyebrow">
                        <span className="lr-eyebrow-line" aria-hidden="true"></span>
                        <span>Section 03 · 15 folder tabs</span>
                    </div>
                    <h2 className="lr-section-title">
                        Every tool filed like a <em>folder tab.</em>
                    </h2>
                    <p className="lr-section-sub">
                        Click any of the {homeModules.length} tabs on the side to flip the sheet to that module&apos;s preview demo.
                    </p>
                </div>

                <div className="lr-binder-layout">
                    <div
                        className="lr-binder-tabs"
                        role="tablist"
                        aria-label="15 AceIt.AI modules"
                        aria-orientation={isMobile ? 'horizontal' : 'vertical'}
                    >
                        {homeModules.map((item, idx) => {
                            const active = item.number === activeNum;
                            return (
                                <button
                                    key={item.number}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    tabIndex={active ? 0 : -1}
                                    className={`lr-folder-tab ${active ? 'is-active' : ''}`}
                                    onClick={() => setActiveNum(item.number)}
                                    onKeyDown={(e) => handleKey(e, idx)}
                                >
                                    <span className="lr-ftab-num">{item.number}</span>
                                    <span className="lr-ftab-name">{item.title}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="lr-binder-stage">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={selected.number}
                                initial={isMobile
                                    ? { opacity: 0, y: 12 }
                                    : { opacity: 0, rotateY: -22, x: 12 }}
                                animate={{ opacity: 1, rotateY: 0, x: 0, y: 0 }}
                                exit={isMobile
                                    ? { opacity: 0, y: -10 }
                                    : { opacity: 0, rotateY: 18, x: -12 }}
                                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                            >
                                <ModuleScene
                                    item={selected}
                                    isLoggedIn={isLoggedIn}
                                    position={activeIndex + 1}
                                    total={homeModules.length}
                                />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ModuleExplorer;
