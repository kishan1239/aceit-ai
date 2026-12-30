const PaperSheet = ({
    as: Component = 'div',
    padding = 'md',
    fold = false,
    stacked = false,
    elevated = false,
    clip = false,
    className = '',
    children,
    ...rest
}) => (
    <div className={`lr-sheet-shell ${stacked ? 'is-stacked' : ''} ${elevated ? 'is-elevated' : ''}`}>
        {stacked && (
            <>
                <div className="lr-sheet-under lr-sheet-under-1" aria-hidden="true"></div>
                <div className="lr-sheet-under lr-sheet-under-2" aria-hidden="true"></div>
            </>
        )}
        <Component className={`lr-sheet lr-sheet-pad-${padding} ${className}`.trim()} {...rest}>
            <div className="lr-sheet-grain" aria-hidden="true"></div>
            {fold && <div className="lr-sheet-fold" aria-hidden="true"></div>}
            {clip && (
                <svg className="lr-sheet-clip" viewBox="0 0 36 84" fill="none" aria-hidden="true">
                    <path
                        d="M25 22V62C25 70 19 76 12 76C5 76 2 70 2 62V16C2 9 7 4 14 4C21 4 26 9 26 16V56C26 60 23 63 19 63C15 63 12 60 12 56V20"
                        stroke="#8E96A3"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                    />
                </svg>
            )}
            <div className="lr-sheet-content">{children}</div>
        </Component>
    </div>
);

export default PaperSheet;
