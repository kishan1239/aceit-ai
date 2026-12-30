import PaperButton from './ui/PaperButton.jsx';
import StampBadge from './ui/StampBadge.jsx';

/**
 * Crisp black-ink & hot-coral editorial mini demos drawn on warm paper.
 */
const EditorialDemo = ({ item }) => {
    const category = item.category;

    return (
        <svg className="lr-binder-svg" viewBox="0 0 420 190" fill="none" aria-hidden="true">
            {category === 'Resume' && (
                <>
                    <rect x="92" y="18" width="170" height="154" rx="4" fill="#FCFAF4" stroke="#12151C" strokeWidth="2" transform="rotate(-4 177 95)" />
                    <rect x="116" y="18" width="184" height="154" rx="4" fill="#FCFAF4" stroke="#12151C" strokeWidth="2" />
                    <rect x="136" y="38" width="66" height="8" rx="2" fill="#12151C" />
                    <path d="M136 62H272 M136 78H254 M136 96H272 M136 112H238 M136 130H264" stroke="#8E96A3" strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M134 78 L256 75" stroke="#FF4D38" strokeWidth="3.5" strokeLinecap="round" />
                    <circle cx="294" cy="140" r="24" fill="#FCFAF4" stroke="#FF4D38" strokeWidth="2.5" />
                    <path d="M284 140l7 7 13-15" stroke="#FF4D38" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </>
            )}

            {category === 'Interview' && (
                <>
                    <circle cx="210" cy="95" r="52" fill="#FCFAF4" stroke="#12151C" strokeWidth="2" />
                    <rect x="199" y="68" width="22" height="36" rx="11" stroke="#FF4D38" strokeWidth="3" />
                    <path d="M189 92v5a21 21 0 0 0 42 0v-5 M210 118v12 M196 130h28" stroke="#12151C" strokeWidth="2.8" strokeLinecap="round" />
                    {[20, 42, 64, 38, 56, 26].map((h, i) => (
                        <g key={i}>
                            <rect x={54 + i * 15} y={95 - h / 2} width="6" height={h} rx="3" fill={i % 2 ? '#FF4D38' : '#12151C'} />
                            <rect x={282 + i * 15} y={95 - h / 2} width="6" height={h} rx="3" fill={i % 2 ? '#12151C' : '#FF4D38'} />
                        </g>
                    ))}
                </>
            )}

            {category === 'Career' && (
                <>
                    <path d="M44 146 C96 146, 108 58, 174 62 S232 138, 290 94 S342 46, 376 42" stroke="#D9D1C0" strokeWidth="14" strokeLinecap="round" />
                    <path d="M44 146 C96 146, 108 58, 174 62 S232 138, 290 94 S342 46, 376 42" stroke="#FF4D38" strokeWidth="3.5" strokeLinecap="round" />
                    {[[44, 146], [174, 62], [290, 94], [376, 42]].map(([x, y], i) => (
                        <g key={i}>
                            <circle cx={x} cy={y} r="11" fill="#FCFAF4" stroke="#12151C" strokeWidth="2.5" />
                            <circle cx={x} cy={y} r="4.5" fill={i === 3 ? '#0F7A4D' : '#FF4D38'} />
                        </g>
                    ))}
                </>
            )}

            {category === 'Placement' && (
                <>
                    {['Applied', 'Interview', 'Offer'].map((label, i) => (
                        <g key={label} transform={`translate(${44 + i * 116} ${26 + (i === 1 ? 0 : 12)})`}>
                            <rect width="98" height="128" rx="5" fill="#FCFAF4" stroke="#12151C" strokeWidth="2" />
                            <rect width="98" height="24" rx="4" fill={i === 2 ? '#FF4D38' : '#0F2B6B'} />
                            <text x="49" y="16" textAnchor="middle" fill="#FCFAF4" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">{label}</text>
                            <path d="M14 44H84 M14 60H70 M14 84H84 M14 100H62" stroke="#8E96A3" strokeWidth="3" strokeLinecap="round" />
                        </g>
                    ))}
                </>
            )}

            {category === 'Practice' && (
                <>
                    <rect x="86" y="18" width="248" height="154" rx="5" fill="#FCFAF4" stroke="#12151C" strokeWidth="2" />
                    <path d="M110 40H260 M110 54H296" stroke="#12151C" strokeWidth="3" strokeLinecap="round" />
                    {[0, 1, 2].map((i) => (
                        <g key={i}>
                            <rect x="110" y={74 + i * 28} width="200" height="20" rx="3" fill={i === 1 ? '#FFE7E4' : '#F4F0E6'} stroke={i === 1 ? '#FF4D38' : '#BDB4A0'} strokeWidth="1.6" />
                            <circle cx="124" cy={84 + i * 28} r="4.5" fill={i === 1 ? '#FF4D38' : '#BDB4A0'} />
                            <path d={`M138 ${84 + i * 28}h124`} stroke="#12151C" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.6" />
                        </g>
                    ))}
                </>
            )}

            {category === 'Premium' && (
                <>
                    <rect x="76" y="34" width="268" height="122" rx="6" fill="#FCFAF4" stroke="#12151C" strokeWidth="2" />
                    <line x1="256" y1="34" x2="256" y2="156" stroke="#BDB4A0" strokeWidth="2" strokeDasharray="6 6" />
                    <circle cx="256" cy="34" r="10" fill="#F4F0E6" stroke="#12151C" strokeWidth="2" />
                    <circle cx="256" cy="156" r="10" fill="#F4F0E6" stroke="#12151C" strokeWidth="2" />
                    <text x="102" y="88" fill="#12151C" fontSize="28" fontFamily="Newsreader, Georgia, serif" fontWeight="700">₹99 Pack</text>
                    <text x="102" y="114" fill="#FF4D38" fontSize="12" fontFamily="JetBrains Mono, monospace" fontWeight="700">50 AI CREDITS · UPI</text>
                    <text x="300" y="99" textAnchor="middle" fill="#0F2B6B" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">STUB</text>
                </>
            )}

            {(category === 'Workspace' || category === 'Insights') && (
                <>
                    <path d="M52 154H368 M52 28V154" stroke="#12151C" strokeWidth="2" />
                    {[42, 68, 56, 94, 112, 128].map((h, i) => (
                        <rect
                            key={i}
                            x={78 + i * 44}
                            y={154 - h}
                            width="26"
                            height={h}
                            rx="2"
                            fill={i === 5 ? '#FF4D38' : i % 2 === 0 ? '#0F2B6B' : '#12151C'}
                        />
                    ))}
                </>
            )}
        </svg>
    );
};

const ModuleScene = ({ item, isLoggedIn, position = 1, total = 15 }) => (
    <article className="lr-binder-sheet">
        <div className="lr-sheet-grain" aria-hidden="true"></div>
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div className="lr-binder-top">
                <span className="lr-binder-cat">
                    <i className={`fa-solid ${item.icon}`} aria-hidden="true"></i>
                    <span>{item.category} · Tab {item.number}</span>
                </span>
                <StampBadge tone="ok" flat>
                    {item.status === 'planned' ? 'Planned' : 'Available'}
                </StampBadge>
            </div>

            <div className="lr-binder-demo-box">
                <EditorialDemo item={item} />
            </div>

            <h3 className="lr-binder-title">{item.title}</h3>
            <p className="lr-binder-desc">{item.description}</p>

            <div className="lr-binder-foot">
                <span className="lr-binder-count">
                    Sheet {String(position).padStart(2, '0')} of {String(total).padStart(2, '0')}
                </span>
                {item.path && (
                    <PaperButton
                        to={isLoggedIn ? item.path : '/login'}
                        state={isLoggedIn ? undefined : { from: item.path }}
                        variant="coral"
                        iconRight="fa-arrow-right"
                    >
                        {isLoggedIn ? 'Open module' : 'Sign in to use'}
                    </PaperButton>
                )}
            </div>
        </div>
    </article>
);

export default ModuleScene;
