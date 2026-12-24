import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const REVEAL_SELECTOR = [
    '.dashboard-wrapper .dashboard-panel',
    '.dashboard-wrapper .stat-card',
    '.dashboard-wrapper .resume-history-card',
    '.dashboard-wrapper .feedback-block',
    '.dashboard-wrapper .ace-module-tile',
    '.admin-workspace .dashboard-panel',
    '.admin-workspace .stat-card',
    '.admin-workspace .ace-module-tile',
].join(', ');

const SPOTLIGHT_SELECTOR = [
    '.stat-card',
    '.dashboard-panel',
    '.resume-history-card',
    '.home-premium-card',
    '.ace-module-tile',
].join(', ');

const TILT_SELECTOR = '.stat-card, .home-premium-card';

const animateNumber = (el) => {
    const raw = (el.textContent || '').trim();
    if (!raw || el.dataset.aceCounted === raw) return;

    // Match optional prefix (₹, +), integer number (with optional commas), optional suffix (/100, %, cr, etc.)
    const match = raw.match(/^([^\d-]*)(-?[\d,]+)(.*)$/);
    if (!match) return;

    const [, prefix, numStr, suffix] = match;
    const target = Number.parseInt(numStr.replace(/,/g, ''), 10);
    if (!Number.isFinite(target) || target === 0 || Math.abs(target) > 100000000) return;

    el.dataset.aceCounted = raw;
    const duration = 700;
    const start = performance.now();
    const hasCommas = numStr.includes(',');

    const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        // Smooth ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        const formatted = hasCommas ? current.toLocaleString('en-IN') : String(current);
        el.textContent = `${prefix}${formatted}${suffix}`;
        if (progress < 1) {
            requestAnimationFrame(tick);
        } else {
            el.textContent = raw;
        }
    };
    requestAnimationFrame(tick);
};

/**
 * Global Aurora Motion Engine:
 * - Glowing scroll progress bar
 * - Floating ambient aurora orbs (User + Admin)
 * - Cursor-tracking spotlight & subtle 3D tilt (60fps, zero React re-renders)
 * - Scroll-reveal & stagger delays
 * - Smooth animated count-up on KPI stat values
 */
const AppMotion = () => {
    const { pathname } = useLocation();
    const progressRef = useRef(null);
    const isHome = pathname === '/';
    const isAuth = pathname === '/login' || pathname === '/register' || pathname === '/admin/login';

    // 1. Cursor spotlight & subtle 3D tilt (works on Home, User, AND Admin!)
    useEffect(() => {
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return undefined;

        let activeTilt = null;
        let raf = 0;

        const handleMove = (event) => {
            if (event.pointerType !== 'mouse') return;
            const target = event.target?.closest?.(SPOTLIGHT_SELECTOR);
            if (!target) {
                if (activeTilt) {
                    activeTilt.style.transform = '';
                    activeTilt = null;
                }
                return;
            }
            if (raf) cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                const rect = target.getBoundingClientRect();
                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;
                target.style.setProperty('--mx', `${x}px`);
                target.style.setProperty('--my', `${y}px`);

                if (target.matches(TILT_SELECTOR) && window.innerWidth >= 900) {
                    const rotateY = ((x / rect.width) - 0.5) * 6;
                    const rotateX = (0.5 - (y / rect.height)) * 5;
                    target.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px)`;
                    if (activeTilt && activeTilt !== target) {
                        activeTilt.style.transform = '';
                    }
                    activeTilt = target;
                } else if (activeTilt && activeTilt !== target) {
                    activeTilt.style.transform = '';
                    activeTilt = null;
                }
            });
        };

        const handleLeave = () => {
            if (activeTilt) {
                activeTilt.style.transform = '';
                activeTilt = null;
            }
        };

        window.addEventListener('pointermove', handleMove, { passive: true });
        document.addEventListener('pointerleave', handleLeave);

        return () => {
            if (raf) cancelAnimationFrame(raf);
            window.removeEventListener('pointermove', handleMove);
            document.removeEventListener('pointerleave', handleLeave);
            if (activeTilt) activeTilt.style.transform = '';
        };
    }, [pathname]);

    // 2. Top scroll progress bar (User & Admin; Home has its own)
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
        const observer = 'ResizeObserver' in window ? new ResizeObserver(schedule) : null;
        observer?.observe(document.body);
        schedule();

        return () => {
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            observer?.disconnect();
            if (frame) cancelAnimationFrame(frame);
        };
    }, [pathname, isHome, isAuth]);

    // 3. Scroll reveal + stagger delays + animated stat count-up
    useEffect(() => {
        if (isHome || isAuth) return undefined;
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        if (reduced || !('IntersectionObserver' in window)) return undefined;

        const observed = new WeakSet();
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.remove('ace-reveal-pending');
                        io.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.06, rootMargin: '0px 0px -16px 0px' }
        );

        const scan = () => {
            let stagger = 0;
            document.querySelectorAll(REVEAL_SELECTOR).forEach((el) => {
                if (observed.has(el)) return;
                observed.add(el);

                if (el.getBoundingClientRect().top > window.innerHeight - 16) {
                    el.style.setProperty('--ace-delay', `${Math.min(stagger * 55, 240)}ms`);
                    stagger += 1;
                    el.classList.add('ace-reveal-pending');
                    io.observe(el);
                } else {
                    el.style.setProperty('--ace-delay', `${Math.min(stagger * 45, 220)}ms`);
                    stagger += 1;
                }
            });

            document.querySelectorAll('.admin-table tbody tr').forEach((row, index) => {
                if (observed.has(row)) return;
                observed.add(row);
                row.style.setProperty('--ace-delay', `${Math.min(index * 32, 320)}ms`);
            });

            document.querySelectorAll('.stat-value').forEach((stat) => {
                animateNumber(stat);
            });
        };

        const timer = window.setTimeout(scan, 60);
        const mo = 'MutationObserver' in window ? new MutationObserver(scan) : null;
        mo?.observe(document.body, { childList: true, subtree: true });

        return () => {
            window.clearTimeout(timer);
            mo?.disconnect();
            io.disconnect();
            document.querySelectorAll('.ace-reveal-pending').forEach((el) => {
                el.classList.remove('ace-reveal-pending');
            });
        };
    }, [pathname, isHome, isAuth]);

    if (isHome || isAuth) return null;

    return (
        <>
            <div className="app-scroll-progress" ref={progressRef} aria-hidden="true"></div>
            <div className="ace-aurora-orbs" aria-hidden="true">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </>
    );
};

export default AppMotion;
