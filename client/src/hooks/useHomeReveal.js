import { useEffect } from 'react';

const useHomeReveal = (root, dependency, selector = '[data-reveal]') => {
    useEffect(() => {
        const elements = [...(root.current?.querySelectorAll(selector) || [])];
        if (!('IntersectionObserver' in window) || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return undefined;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.remove('reveal-pending');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: .07, rootMargin: '0px 0px -18px 0px' });
        elements.forEach((element) => {
            if (element.getBoundingClientRect().top > window.innerHeight - 18) {
                element.classList.add('reveal-pending');
                observer.observe(element);
            }
        });
        return () => {
            observer.disconnect();
            elements.forEach((element) => element.classList.remove('reveal-pending'));
        };
    }, [root, dependency, selector]);
};

export default useHomeReveal;
