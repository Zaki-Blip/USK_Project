import { useEffect } from 'react';

export function usePageTitle(title) {
    useEffect(() => {
        document.title = title ? `${title} — Sertifikasi Siswa` : 'Sertifikasi Siswa';
    }, [title]);
}

export function useClickOutside(ref, handler, active = true) {
    useEffect(() => {
        if (!active) return undefined;
        const onPointerDown = (event) => {
            if (!ref.current || ref.current.contains(event.target)) return;
            handler(event);
        };
        const onKeyDown = (event) => {
            if (event.key === 'Escape') handler(event);
        };
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [active, handler, ref]);
}

export function useReveal() {
    useEffect(() => {
        const elements = Array.from(document.querySelectorAll('.reveal'));
        if (!('IntersectionObserver' in window)) {
            elements.forEach((element) => element.classList.add('is-visible'));
            return undefined;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
        );
        elements.forEach((element) => observer.observe(element));
        return () => observer.disconnect();
    }, []);
}
