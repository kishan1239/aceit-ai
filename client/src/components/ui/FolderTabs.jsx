import { motion } from 'framer-motion';

/**
 * Accessible Folder Tabs with keyboard arrow navigation and Framer Motion indicator.
 */
const FolderTabs = ({
    tabs = [],
    activeId,
    onChange,
    orientation = 'horizontal',
    layoutGroup = 'lr-tabs',
    ariaLabel = 'Tabs',
    className = '',
}) => {
    const isVertical = orientation === 'vertical';

    const handleKeyDown = (event, idx) => {
        const nextKey = isVertical ? 'ArrowDown' : 'ArrowRight';
        const prevKey = isVertical ? 'ArrowUp' : 'ArrowLeft';
        if (event.key !== nextKey && event.key !== prevKey && event.key !== 'Home' && event.key !== 'End') {
            return;
        }
        event.preventDefault();
        let nextIndex = idx;
        if (event.key === nextKey) nextIndex = (idx + 1) % tabs.length;
        if (event.key === prevKey) nextIndex = (idx - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = tabs.length - 1;
        const target = tabs[nextIndex];
        if (target) onChange(target.id);
    };

    return (
        <div
            className={`lr-tabs ${isVertical ? 'lr-tabs-vertical' : ''} ${className}`.trim()}
            role="tablist"
            aria-label={ariaLabel}
            aria-orientation={orientation}
        >
            {tabs.map((tab, idx) => {
                const active = tab.id === activeId;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        tabIndex={active ? 0 : -1}
                        className={`lr-tab ${active ? 'is-active' : ''}`}
                        onClick={() => onChange(tab.id)}
                        onKeyDown={(e) => handleKeyDown(e, idx)}
                    >
                        {tab.icon && <i className={`fa-solid ${tab.icon}`} aria-hidden="true"></i>}
                        <span>{tab.label}</span>
                        {tab.count !== undefined && (
                            <span className="lr-tab-count">{tab.count}</span>
                        )}
                        {active && (
                            <motion.span
                                layoutId={layoutGroup}
                                className="lr-tab-ink-bar"
                                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                                aria-hidden="true"
                            />
                        )}
                    </button>
                );
            })}
        </div>
    );
};

export default FolderTabs;
