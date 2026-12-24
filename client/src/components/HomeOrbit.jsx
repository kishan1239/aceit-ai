import { useEffect, useRef } from 'react';

const points = Array.from({ length: 900 }, (_, index) => {
    const y = 1 - (index / 899) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = index * Math.PI * (3 - Math.sqrt(5));
    return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
});

const HomeOrbit = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d');
        if (!context) return undefined;
        const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        let width = 0;
        let height = 0;
        let frame = 0;
        let visible = true;
        let pointerX = 0;
        let pointerY = 0;
        let tiltX = 0;
        let tiltY = 0;

        const draw = (time = 0) => {
            if (!width || !height) return;
            context.clearRect(0, 0, width, height);
            tiltX += (pointerX - tiltX) * .04;
            tiltY += (pointerY - tiltY) * .04;
            const rotation = .5 + time * .00012 + tiltX * .35;
            const pitch = -.22 + tiltY * .3;
            const cosY = Math.cos(rotation);
            const sinY = Math.sin(rotation);
            const cosX = Math.cos(pitch);
            const sinX = Math.sin(pitch);
            const radius = Math.min(width * .32, height * .32);
            const cx = width * .67;
            const cy = height * .32;
            const glow = context.createRadialGradient(cx, cy, radius * .1, cx, cy, radius * 1.7);
            glow.addColorStop(0, 'rgba(79, 226, 188, .18)');
            glow.addColorStop(.55, 'rgba(89, 112, 255, .12)');
            glow.addColorStop(1, 'rgba(39, 55, 125, 0)');
            context.fillStyle = glow;
            context.fillRect(cx - radius * 1.7, cy - radius * 1.7, radius * 3.4, radius * 3.4);

            const project = ([x, y, z]) => {
                const x1 = x * cosY - z * sinY;
                const z1 = x * sinY + z * cosY;
                const y1 = y * cosX - z1 * sinX;
                const z2 = y * sinX + z1 * cosX;
                const scale = 3.8 / (3.8 - z2 * .5);
                return [cx + x1 * radius * scale, cy + y1 * radius * scale, z2];
            };
            context.lineWidth = .65;
            context.strokeStyle = 'rgba(129, 204, 231, .13)';
            for (let latitude = -3; latitude <= 3; latitude += 1) {
                const y = latitude / 4;
                const r = Math.sqrt(1 - y * y);
                context.beginPath();
                for (let step = 0; step <= 72; step += 1) {
                    const angle = step / 72 * Math.PI * 2;
                    const [x, py] = project([r * Math.cos(angle), y, r * Math.sin(angle)]);
                    if (step === 0) context.moveTo(x, py); else context.lineTo(x, py);
                }
                context.stroke();
            }
            points.forEach((point, index) => {
                const [x, y, depth] = project(point);
                const alpha = Math.max(.12, (depth + 1.35) / 2.5) * (.75 + .25 * Math.sin(index * .7 + time * .001));
                context.fillStyle = index % 5 === 0 ? `rgba(157, 147, 255, ${alpha})` : `rgba(130, 241, 211, ${alpha})`;
                context.beginPath();
                context.arc(x, y, depth > .25 ? 1.3 : .8, 0, Math.PI * 2);
                context.fill();
            });
        };
        const tick = (time) => { draw(time); frame = requestAnimationFrame(tick); };
        const stop = () => { if (frame) cancelAnimationFrame(frame); frame = 0; };
        const start = () => {
            stop();
            if (visible && !document.hidden && !motion?.matches) frame = requestAnimationFrame(tick);
            else draw();
        };
        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            draw();
        };
        const move = (event) => {
            const rect = canvas.getBoundingClientRect();
            pointerX = (event.clientX - rect.left) / rect.width - .5;
            pointerY = (event.clientY - rect.top) / rect.height - .5;
        };
        const leave = () => { pointerX = 0; pointerY = 0; };
        const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
        const intersection = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            start();
        }) : null;
        resizeObserver?.observe(canvas);
        intersection?.observe(canvas);
        window.addEventListener('resize', resize);
        canvas.parentElement?.addEventListener('pointermove', move);
        canvas.parentElement?.addEventListener('pointerleave', leave);
        document.addEventListener('visibilitychange', start);
        motion?.addEventListener('change', start);
        resize();
        start();
        return () => {
            stop();
            resizeObserver?.disconnect();
            intersection?.disconnect();
            window.removeEventListener('resize', resize);
            canvas.parentElement?.removeEventListener('pointermove', move);
            canvas.parentElement?.removeEventListener('pointerleave', leave);
            document.removeEventListener('visibilitychange', start);
            motion?.removeEventListener('change', start);
        };
    }, []);

    return <canvas className="hero-orbit-canvas" ref={canvasRef} aria-hidden="true" />;
};

export default HomeOrbit;
