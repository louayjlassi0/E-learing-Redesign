import { useEffect, useRef, useState } from 'react';

/* Small pieces shared by the student dashboard and the applications page. */
export const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600;700&display=swap';
export const cx = (...a) => a.filter(Boolean).join(' ');
export const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const Arrow = () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

export const Plane = (props) => (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}><path d="M44 24c0-2-2-3.5-5-3.5H29L18 4h-4l5 16.5h-9L6 15H3l3 9-3 9h3l4-5.500h9L14 44h4l11-16.500h10c3 0 5-1.500 5-3.500z" fill="currentColor" /></svg>
);

export function useSeen(threshold = 0.15) {
    const ref = useRef(null);
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === 'undefined') { setSeen(true); return undefined; }
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
        io.observe(el);
        return () => io.disconnect();
    }, [threshold]);
    return [ref, seen];
}

export function Rv({ children, delay = 0, className = '', as: Tag = 'div' }) {
    const [ref, seen] = useSeen(0.08);
    return <Tag ref={ref} className={cx('rk-rv', seen && 'in', className)} style={{ transitionDelay: `${delay}ms` }}>{children}</Tag>;
}

export function CountUp({ value, suffix = '' }) {
    const [ref, seen] = useSeen(0.3);
    const [n, setN] = useState(0);
    useEffect(() => {
        if (!seen) return undefined;
        if (reduced()) { setN(value); return undefined; }
        let raf = 0; const t0 = performance.now();
        const tick = (t) => {
            const p = Math.min(1, (t - t0) / 1100);
            setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [seen, value]);
    return <span ref={ref}>{n}{suffix}</span>;
}

export const RK_CSS = `
.rk-bg{position:absolute;inset:0;z-index:0;pointer-events:none;background:#FBF6EA;overflow:hidden}
.rk-bg::before{content:'';position:absolute;inset:0;background-image:linear-gradient(rgba(75,69,232,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(75,69,232,.07) 1px,transparent 1px);background-size:30px 30px}
.rk-doo{position:absolute;width:3.6rem;height:3.6rem;opacity:.34;rotate:var(--r);animation:rk-bob 9s ease-in-out infinite}
@keyframes rk-bob{50%{transform:translateY(-14px) rotate(8deg)}}
.rk-bg i{position:absolute;width:380px;height:380px;border-radius:50%;filter:blur(75px);opacity:.45;animation:rk-drift 22s ease-in-out infinite}
.rk-bg i:nth-child(1){left:-130px;top:-90px;background:#C9C5FF}.rk-bg i:nth-child(2){right:-110px;top:38%;background:#FFE0A3;animation-delay:-8s}.rk-bg i:nth-child(3){left:30%;bottom:-150px;background:#BDEFE9;animation-delay:-15s}
@keyframes rk-drift{50%{transform:translate(40px,30px) scale(1.12)}}
.page-enter{animation:none!important}
.rk{font-family:Inter,system-ui,sans-serif;color:#14173A}
.rk h1,.rk h2,.rk h3,.rk p,.rk figure,.rk blockquote{margin:0}
.rk h2,.rk h3{font-family:'Instrument Serif',Georgia,serif;font-weight:400}
.rk h2 em,.rk h1 em{color:#4B45E8}
.rk-rv{opacity:0;transform:translateY(28px);transition:opacity .7s ease,transform .8s cubic-bezier(.2,.9,.3,1.05)}
.rk-rv.in{opacity:1;transform:none}
.rk-head{display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:.8rem;margin:2.4rem 0 1rem}
.rk-head h2{font-size:2.3rem;line-height:1}
.rk-more{display:inline-flex;align-items:center;gap:.4rem;font-weight:700;font-size:.85rem;color:#4B45E8;text-decoration:none}.rk-more:hover{text-decoration:underline}
.rk-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;padding:.72rem 1.25rem;border:0;border-radius:999px;background:#14173A;color:#fff;font:700 .86rem Inter,system-ui,sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer;transition:transform .2s,background .2s}
.rk-btn:hover{transform:translateY(-3px);background:#4B45E8}
.rk-btn.gold{background:#FFC857;color:#14173A}.rk-btn.gold:hover{background:#FFD57E}
.rk-btn.line{background:transparent;color:#14173A;box-shadow:inset 0 0 0 1.5px rgba(20,23,58,.25)}.rk-btn.line:hover{background:rgba(20,23,58,.07)}
html[data-theme="dark"] .rk-btn.gold{background:#FFC857 !important;color:#14173A !important}
@media(prefers-reduced-motion:reduce){.rk-bg i,.rk-doo{animation:none}.rk-rv{opacity:1;transform:none;transition:none}}
`;

/* School doodles drawn behind the page. */
const DOODLES = {
    cap: <><path d="M4 18 24 9l20 9-20 9z" /><path d="M12 22v9c7 6 17 6 24 0v-9M44 18v12" /></>,
    pencil: <><path d="m8 40 3-11L33 7l8 8-22 22zM28 12l8 8M11 29l8 8" /></>,
    bulb: <><path d="M17 31c-4-3-6-7-6-12a13 13 0 0 1 26 0c0 5-2 9-6 12v5H17zM19 41h10M21 24l3 4 3-4" /></>,
    atom: <><ellipse cx="24" cy="24" rx="20" ry="8" /><ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(60 24 24)" /><ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(120 24 24)" /><circle cx="24" cy="24" r="2.5" /></>,
    book: <><path d="M24 12C18 7 10 8 5 10v28c5-2 13-3 19 2 6-5 14-4 19-2V10c-5-2-13-3-19 2zv28" /></>,
    ruler: <><path d="m6 34 28-28 8 8-28 28zM14 26l4 4M20 20l4 4M26 14l4 4" /></>,
    plane: <><path d="M4 22 44 6 32 42l-9-13zM23 29 44 6M4 34c6-2 9 1 7 4" /></>,
    star: <path d="m24 6 5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z" />,
};
const SPOTS = [
    ['cap', 3, 2, -12], ['atom', 88, 7, 8], ['pencil', 62, 1, 20], ['bulb', 1, 19, 6], ['plane', 93, 24, -8], ['star', 47, 30, 10],
    ['ruler', 2, 38, 0], ['book', 91, 43, -6], ['atom', 30, 49, 0], ['pencil', 94, 58, -25], ['cap', 2, 60, 14], ['bulb', 70, 66, -10],
    ['star', 4, 76, -5], ['plane', 40, 80, 6], ['book', 92, 83, 9], ['ruler', 62, 92, -14], ['atom', 3, 93, 12], ['star', 82, 97, 0],
];

export function Backdrop() {
    return (
        <div className="rk-bg" aria-hidden="true">
            <i /><i /><i />
            {SPOTS.map(([name, x, y, r], n) => (
                <svg key={n} className="rk-doo" viewBox="0 0 48 48" style={{ left: `${x}%`, top: `${y}%`, '--r': `${r}deg`, animationDelay: `${-n * 1.3}s`, color: ['#4B45E8', '#0F9C8E', '#D9506B', '#C07A12'][n % 4] }}
                    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{DOODLES[name]}</svg>
            ))}
        </div>
    );
}
