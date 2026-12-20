import { useEffect, useRef, useState } from 'react';
import { cx } from '@/Components/UI';

/** Shared building blocks for the redesigned teacher pages (Stepwise look). */
export const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&display=swap';
export const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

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

export function Rv({ children, delay = 0, className = '', style }) {
    const [ref, seen] = useSeen(0.1);
    return <div ref={ref} className={cx('tk-rv', seen && 'is-in', className)} style={{ '--d': `${delay}ms`, ...style }}>{children}</div>;
}

export function CountUp({ value }) {
    const [ref, seen] = useSeen(0.3);
    const [n, setN] = useState(0);
    useEffect(() => {
        if (!seen) return undefined;
        if (reduced()) { setN(value); return undefined; }
        let raf = 0; const t0 = performance.now();
        const tick = (t) => { const p = Math.min(1, (t - t0) / 1100); setN(Math.round(value * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [seen, value]);
    return <span ref={ref}>{n}</span>;
}

export const Icon = ({ d, className = 'h-5 w-5' }) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const ICONS = {
    arrow: 'M5 12h14M13 6l6 6-6 6', check: 'M5 12l5 5 9-10', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18',
    left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', image: 'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4',
    book: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 0 2 2h12', pin: 'M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', chat: 'M4 5h16v11H9l-5 4z', file: 'M7 3h7l5 5v13H7zM14 3v5h5', send: 'M4 12l16-8-6 16-3-7z',
};

/** "Tiny dots" field: a halftone grid whose dots swell in waves and around the cursor. */
export function DotField({ color = '20,149,138', cell = 16, className = '' }) {
    const ref = useRef(null);
    useEffect(() => {
        const cv = ref.current; if (!cv) return undefined;
        const ctx = cv.getContext('2d');
        let w = 0, h = 0, raf = 0, vis = true, last = 0;
        const m = { x: -999, y: -999 };
        const size = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = Math.max(1, w); cv.height = Math.max(1, h); };
        size();
        const ro = new ResizeObserver(() => { size(); draw(0); });
        ro.observe(cv);
        const mv = (e) => { const r = cv.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; };
        window.addEventListener('pointermove', mv, { passive: true });
        const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(cv);
        function draw(t) {
            ctx.clearRect(0, 0, w, h);
            for (let y = cell / 2; y < h; y += cell) for (let x = cell / 2; x < w; x += cell) {
                let v = (Math.sin(x * 0.018 + t * 0.0009) + Math.sin(y * 0.022 - t * 0.0007) + Math.sin((x + y) * 0.011 + t * 0.0005)) / 6 + 0.5;
                const d = Math.hypot(x - m.x, y - m.y);
                if (d < 150) v += (1 - d / 150) * 0.9;
                v = Math.max(0.05, Math.min(1, v * v * 1.5));
                ctx.fillStyle = `rgba(${color},${0.25 + v * 0.6})`;
                ctx.beginPath(); ctx.arc(x, y, (cell / 2 - 1) * v, 0, 6.283); ctx.fill();
            }
        }
        const loop = (t) => { raf = requestAnimationFrame(loop); if (!vis || document.hidden || t - last < 33) return; last = t; draw(t); };
        if (reduced()) draw(0); else raf = requestAnimationFrame(loop);
        return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', mv); };
    }, [color, cell]);
    return <canvas ref={ref} className={cx('tk-dots', className)} aria-hidden="true" />;
}

/** Notebook-paper backdrop shared by the teacher pages. */
export function Backdrop({ chalk = ['f(x) = ax² + bx + c', 'A+'] }) {
    return (
        <div className="tk-bg" aria-hidden="true">
            <span className="tk-lines" /><span className="tk-margin" /><span className="tk-graph" />
            <span className="tk-glow g1" /><span className="tk-glow g2" />
            <span className="tk-chalk c1">{chalk[0]}</span>
            <span className="tk-chalk c2">{chalk[1]}</span>
        </div>
    );
}

export function PageHero({ eyebrow, title, em, lead, children, aside, dot }) {
    return (
        <section className="tk-hero">
            <DotField color={dot} />
            <div className="tk-hero-in">
                <div>
                    <p className="tk-eyebrow"><i />{eyebrow}</p>
                    <h1 className="tk-h1">{title} <em>{em}</em></h1>
                    <p className="tk-lead">{lead}</p>
                    {children && <div className="tk-hero-act">{children}</div>}
                </div>
                {aside && <div className="tk-aside">{aside}</div>}
            </div>
        </section>
    );
}

export function StatusPill({ value }) {
    const map = { approved: 'ok', published: 'ok', accepted: 'ok', pending: 'wait', rejected: 'no', declined: 'no', draft: 'wait' };
    return <span className={cx('tk-pill', map[value] || 'wait')}>{value ? value.charAt(0).toUpperCase() + value.slice(1) : ''}</span>;
}

export const KIT_CSS = `
.page-enter{animation:none!important;transform:none!important}
.tk-bg{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.tk-lines{position:absolute;inset:0;background:repeating-linear-gradient(180deg,transparent 0 35px,rgba(75,69,232,.09) 35px 36px)}
.tk-margin{position:absolute;top:0;bottom:0;left:clamp(14px,3.4vw,58px);width:2px;background:rgba(255,143,163,.4)}
.tk-graph{position:absolute;left:0;right:0;top:0;height:520px;background-image:linear-gradient(rgba(20,149,138,.1) 1px,transparent 1px),linear-gradient(90deg,rgba(20,149,138,.1) 1px,transparent 1px);background-size:34px 34px;-webkit-mask-image:linear-gradient(180deg,#000,transparent);mask-image:linear-gradient(180deg,#000,transparent)}
.tk-glow{position:absolute;border-radius:50%;filter:blur(90px);opacity:.5;animation:tk-drift 24s ease-in-out infinite}
.tk-glow.g1{width:400px;height:400px;right:-120px;top:-80px;background:#BDEFE9}
.tk-glow.g2{width:360px;height:360px;left:25%;top:820px;background:#FFE0A3;animation-delay:-10s}
@keyframes tk-drift{0%,100%{transform:translate(0,0)}50%{transform:translate(34px,26px) scale(1.1)}}
.tk-chalk{position:absolute;font:italic 400 1.5rem 'Instrument Serif',Georgia,serif;color:rgba(20,23,58,.26);animation:tk-bob 11s ease-in-out infinite}
.tk-chalk.c1{right:6%;top:470px;transform:rotate(-4deg)}.tk-chalk.c2{left:46%;top:1000px;font-size:3rem;color:rgba(194,65,90,.3);transform:rotate(-10deg);animation-delay:-5s}
@keyframes tk-bob{0%,100%{translate:0 0}50%{translate:0 -10px}}
.tk-rv{opacity:0;transform:translateY(22px) scale(.985);transition:opacity .7s cubic-bezier(.2,.8,.2,1) var(--d,0ms),transform .7s cubic-bezier(.2,.8,.2,1) var(--d,0ms)}
.tk-rv.is-in{opacity:1;transform:none}
.tk-hero{position:relative;overflow:hidden;border-radius:2rem;margin-top:.4rem;background:rgba(255,255,255,.7);border:1px solid rgba(20,23,58,.08);backdrop-filter:blur(6px)}
.tk-dots{position:absolute;inset:0;width:100%;height:100%;-webkit-mask-image:linear-gradient(100deg,transparent 28%,#000 78%);mask-image:linear-gradient(100deg,transparent 28%,#000 78%)}
.tk-hero-in{position:relative;display:grid;grid-template-columns:1.1fr 1fr;gap:1.5rem;align-items:center;padding:2.2rem 2.4rem}
.tk-eyebrow{display:flex;align-items:center;gap:.7rem;margin:0;font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#5F6385}
.tk-eyebrow i{width:2rem;height:2px;background:#14958A}
.tk-h1{margin:.8rem 0 0;font:400 clamp(2.6rem,5vw,4.4rem)/.96 'Instrument Serif',Georgia,serif;letter-spacing:-.02em;color:#14173A}
.tk-h1 em{color:#14958A}
.tk-lead{max-width:32rem;margin:.9rem 0 0;color:#3C4068;line-height:1.55}
.tk-hero-act{display:flex;align-items:center;gap:1rem;margin-top:1.4rem;flex-wrap:wrap}
.tk-aside{display:flex;justify-content:flex-end;gap:.8rem;flex-wrap:wrap}
.tk-stat{min-width:7.2rem;padding:.9rem 1.1rem;border-radius:1.3rem;background:rgba(255,255,255,.92);border:1px solid rgba(20,23,58,.08);box-shadow:0 18px 30px -24px rgba(20,23,58,.6)}
.tk-stat b{display:block;font:400 2.8rem/1 'Instrument Serif',Georgia,serif;color:#14173A;font-variant-numeric:tabular-nums}
.tk-stat>span{font-size:.75rem;font-weight:600;color:#5F6385}
.tk-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;padding:.7rem 1.2rem;border-radius:999px;border:1px solid rgba(20,23,58,.15);background:#fff;font:600 .85rem Inter,sans-serif;color:#14173A;cursor:pointer;text-decoration:none;transition:.18s}
.tk-btn:hover{border-color:#14173A;transform:translateY(-1px)}
.tk-btn.p{background:#14173A;border-color:#14173A;color:#FBF6EA}.tk-btn.p:hover{background:#14958A;border-color:#14958A;box-shadow:0 14px 24px -14px rgba(20,149,138,.9)}
.tk-btn.sm{padding:.4rem .85rem;font-size:.76rem}
.tk-btn.d{color:#C2415A;border-color:rgba(194,65,90,.35)}.tk-btn.d:hover{background:#FFE9EE;border-color:#C2415A}
.tk-btn.y{background:#14958A;border-color:#14958A;color:#fff}.tk-btn.y:hover{background:#0F7A71;border-color:#0F7A71}
.tk-btn:disabled{opacity:.5;cursor:not-allowed;transform:none}
.tk-pill{display:inline-block;padding:.2rem .65rem;border-radius:999px;font:600 .72rem Inter,sans-serif}
.tk-pill.ok{background:#E1F4F1;color:#0F7A71}.tk-pill.wait{background:#FFF3D6;color:#9A6612}.tk-pill.no{background:#FFE9EE;color:#C2415A}
.tk-sec{display:flex;align-items:center;gap:.8rem;margin:2.2rem 0 .9rem;font:400 2rem 'Instrument Serif',Georgia,serif;color:#14173A}
.tk-sec span{font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.1em;color:#14958A;border:1px solid rgba(20,149,138,.4);border-radius:999px;padding:.15rem .55rem}
.tk-card{border-radius:1.8rem;background:rgba(255,255,255,.88);backdrop-filter:blur(8px);border:1px solid rgba(20,23,58,.08)}
.tk-empty{display:grid;place-items:center;text-align:center;padding:2.6rem 1.5rem;gap:.4rem}
.tk-empty h3{margin:.4rem 0 0;font:400 1.7rem 'Instrument Serif',Georgia,serif}.tk-empty p{margin:0 0 .6rem;color:#5F6385}
.tk-label{display:block;margin-bottom:.3rem;font-size:.76rem;font-weight:600;letter-spacing:.04em;color:#3C4068}
.tk-in{width:100%;border:1.5px solid rgba(20,23,58,.14);background:#fff;border-radius:1rem;padding:.65rem .9rem;font:500 .9rem Inter,sans-serif;color:#14173A;transition:.18s}
.tk-in:focus{outline:none;border-color:#14958A;box-shadow:0 0 0 4px rgba(20,149,138,.18)}
.tk-err{margin:.3rem 0 0;font-size:.8rem;color:#C2415A}
.tone-i{--c:#4B45E8;--s:#EEEDFF}.tone-t{--c:#14958A;--s:#E1F4F1}.tone-a{--c:#E9A12B;--s:#FFF3D6}.tone-r{--c:#E0566F;--s:#FFE9EE}
@media(max-width:900px){.tk-hero-in{grid-template-columns:1fr;padding:1.6rem 1.3rem}.tk-aside{justify-content:flex-start}.tk-dots{-webkit-mask-image:linear-gradient(180deg,transparent 40%,#000);mask-image:linear-gradient(180deg,transparent 40%,#000)}.tk-chalk{display:none}}
@media(prefers-reduced-motion:reduce){.tk-bg *{animation:none!important}.tk-rv{opacity:1;transform:none;transition:none}}
`;
