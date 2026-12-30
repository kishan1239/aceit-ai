import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Lightweight scroll progress rail for inner app pages (no aurora blur blobs).
 * Landing page manages its own Lenis + GSAP progress bar.
 */
const AppMotion = () => {
    const { pathname } = useLocation();
    const progressRef = useRef(null);
    const isHome = pathname === '/';
    const isAuth = pathname === '/login' || pathname === '/register' || pathname === '/admin/login';

    useEffect(() => {
        if (isHome || isAuth) return undefined;

        let frame = 0;
        const update = () => {
            frame = 0;
            const el = progressRef.current;
            if (!el) return;
            const scroll = window.scrollY;
            const total = document.documentElement.scrollHeight - window.innerHeight;
            el.style.transform = `scaleX(${total > 0 ? Math.min(1, Math.max(0, scroll / total)) : 0})`;
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };

        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        schedule();

        return () => {
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            if (frame) cancelAnimationFrame(frame);
        };
    }, [pathname, isHome, isAuth]);

    if (isHome || isAuth) return null;

    return (
        <div
            ref={progressRef}
            aria-hidden="true"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '3px',
                background: 'var(--lr-coral, #ff4d38)',
                transform: 'scaleX(0)',
                transformOrigin: 'left',
                zIndex: 1099,
                pointerEvents: 'none',
            }}
        ></div>
    );
};

export default AppMotion;
