import { Link } from 'react-router-dom';
import { useId } from 'react';

const SceneArtwork = ({ item }) => {
    const surfaceId = `scene-surface-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
    const surface = `url(#${surfaceId})`;
    const category = item.category;
    return <svg className="scene-artwork" viewBox="0 0 340 200" aria-hidden="true">
        <defs><linearGradient id={surfaceId} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#263954" /><stop offset="1" stopColor="#101b30" /></linearGradient></defs>
        {category === 'Resume' ? <>
            <rect x="91" y="25" width="128" height="151" rx="9" fill="#17263b" stroke="currentColor" strokeOpacity=".25" transform="rotate(-9 155 100)" />
            <rect x="104" y="18" width="128" height="158" rx="9" fill={surface} stroke="currentColor" strokeOpacity=".7" />
            <rect x="119" y="35" width="36" height="5" rx="2.5" fill="currentColor" />
            <path d="M119 51H208 M119 65H195 M119 79H209 M119 94H179 M119 111H203 M119 124H192 M119 137H209" stroke="currentColor" strokeOpacity=".42" strokeWidth="3" strokeLinecap="round" />
            <g className="scene-pulse"><circle cx="229" cy="145" r="22" fill="#14283a" stroke="currentColor" strokeWidth="2" /><path d="M220 145l6 6 12-14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></g>
        </> : category === 'Interview' ? <>
            <circle cx="170" cy="99" r="64" fill="none" stroke="currentColor" strokeOpacity=".2" strokeDasharray="3 6" />
            <circle cx="170" cy="99" r="46" fill={surface} stroke="currentColor" strokeOpacity=".7" />
            <rect x="161" y="76" width="18" height="30" rx="9" fill="none" stroke="currentColor" strokeWidth="3" />
            <path d="M153 96v4a17 17 0 0 0 34 0v-4 M170 117v10 M159 127h22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            {[14, 28, 42, 24, 36, 16].map((height, i) => <g key={i} className="scene-wave" style={{ '--i': i }}>
                <rect x={35 + i * 12} y={99 - height / 2} width="4" height={height} rx="2" fill="currentColor" opacity={.35 + i * .08} />
                <rect x={237 + i * 12} y={99 - height / 2} width="4" height={height} rx="2" fill="currentColor" opacity={.8 - i * .08} />
            </g>)}
        </> : category === 'Career' ? <>
            <path d="M48 151C90 151 89 60 142 65S181 143 225 100 270 47 297 43" fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth="15" strokeLinecap="round" />
            <path className="scene-draw" d="M48 151C90 151 89 60 142 65S181 143 225 100 270 47 297 43" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            {[[48, 151], [142, 65], [225, 100], [297, 43]].map(([x, y], i) => <g key={i} className="scene-pulse" style={{ '--i': i }}><circle cx={x} cy={y} r="10" fill="#14283a" stroke="currentColor" strokeWidth="2" /><circle cx={x} cy={y} r="4" fill="currentColor" /></g>)}
        </> : category === 'Placement' ? <>
            {[0, 1, 2].map((i) => <g key={i} transform={`translate(${44 + i * 88} ${34 + (i === 1 ? 0 : 15)})`}>
                <rect width="76" height="118" rx="8" fill={surface} stroke="currentColor" strokeOpacity={i === 1 ? '.8' : '.3'} />
                <circle cx="18" cy="22" r="8" fill="currentColor" opacity=".65" /><path d="M12 41H59 M12 51H48 M12 75H59 M12 85H51" stroke="currentColor" strokeWidth="3" strokeOpacity=".36" strokeLinecap="round" />
            </g>)}
        </> : category === 'Practice' ? <>
            <rect x="87" y="20" width="166" height="160" rx="12" fill={surface} stroke="currentColor" strokeOpacity=".7" />
            <path d="M104 39H190 M104 49H220" stroke="currentColor" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
            {[0, 1, 2].map((i) => <g key={i}><rect x="103" y={65 + i * 31} width="134" height="24" rx="6" fill="currentColor" fillOpacity={i === 1 ? '.19' : '.04'} stroke="currentColor" strokeOpacity={i === 1 ? '.8' : '.22'} /><circle cx="116" cy={77 + i * 31} r="4" fill="currentColor" opacity={i === 1 ? '1' : '.3'} /><path d={`M128 ${77 + i * 31}h72`} stroke="currentColor" strokeOpacity=".4" strokeWidth="3" /></g>)}
        </> : category === 'Premium' ? <>
            <g transform="rotate(-9 166 98)"><rect x="65" y="36" width="207" height="125" rx="15" fill={surface} stroke="currentColor" strokeWidth="1.5" />
                <path d="M65 70Q145 130 272 67 M65 85Q145 145 272 82 M65 100Q145 160 272 97" stroke="currentColor" strokeOpacity=".35" fill="none" />
                <rect x="83" y="53" width="24" height="18" rx="4" fill="currentColor" fillOpacity=".7" /><path d="M84 135H144" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </g>
        </> : item.title === 'Student Feedback' ? <>
            <path d="M81 37H252a12 12 0 0 1 12 12v85a12 12 0 0 1-12 12h-91l-23 20v-20H81a12 12 0 0 1-12-12V49a12 12 0 0 1 12-12Z" fill={surface} stroke="currentColor" strokeOpacity=".7" />
            {[0, 1, 2, 3, 4].map((i) => <path key={i} transform={`translate(${91 + i * 31} 64)`} d="M11 0l3.4 7.2 7.6 1-5.5 5.4 1.3 7.4L11 17.5 4.2 21l1.3-7.4L0 8.2l7.6-1Z" fill="currentColor" opacity={.65 + i * .08} />)}
            <path d="M93 111H236 M93 123H197" stroke="currentColor" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
        </> : <>
            <path d="M53 159H291 M53 30V159" stroke="currentColor" strokeOpacity=".25" />
            {[43, 65, 54, 93, 108, 126].map((height, i) => <rect className="scene-bar" key={i} style={{ '--i': i }} x={68 + i * 37} y={159 - height} width="21" height={height} rx="4" fill="currentColor" opacity={.35 + i * .11} />)}
        </>}
    </svg>;
};

const ModuleScene = ({ item, isLoggedIn, position = 1, total = 15 }) => {
    const pct = total > 0 ? Math.min(100, Math.round((position / total) * 100)) : 0;
    return <div className={`module-scene scene-${item.category.toLowerCase()}`}>
    <div className="scene-grid" aria-hidden="true"></div>
    <div className="scene-content" key={item.number}>
        <div className="scene-top"><span><i className={`fa-solid ${item.icon}`} aria-hidden="true"></i> {item.category}</span><span>Module {item.number}</span></div>
        <SceneArtwork item={item} />
        <div className="scene-copy"><div className="scene-status"><span></span>{item.status === 'planned' ? 'Coming soon' : item.status === 'basic' ? 'Basic available' : 'Available now'}</div>
            <h3>{item.title}</h3><p>{item.description}</p>
            {item.path && <Link className="scene-link" to={isLoggedIn ? item.path : '/login'} state={isLoggedIn ? undefined : { from: item.path }}>
                {isLoggedIn ? 'Open module' : 'Sign in to use'} <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </Link>}
            <div className="scene-progress" aria-hidden="true"><span style={{ width: `${pct}%` }}></span></div>
            <div className="scene-progress-meta"><span>Feature {String(position).padStart(2, '0')} of {String(total).padStart(2, '0')}</span><span>{pct}%</span></div>
        </div>
    </div>
</div>;
};

export default ModuleScene;
