import { useEffect, useRef, useState } from 'react';
import { cx } from '@/Components/UI';

/** Shared pieces of the student design (background, 3D layers, reveal, count-up, ring, quotes). */
export const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&display=swap';
export const TINT = {
    Tech: ['#EEF0FF', '#3B35C4', '#6A63F5'],
    Data: ['#E1F6F3', '#12857A', '#2EC4B6'],
    Design: ['#FFE8EE', '#C23F5B', '#FF8FA3'],
    Business: ['#FFF1D0', '#A8620A', '#FFC857'],
};
export const tint = (c) => TINT[c] || TINT.Tech;
export const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export const Arrow = () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

export function useSeen(threshold = 0.1) {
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

export function Rv({ children, delay = 0, className = '' }) {
    const [ref, seen] = useSeen();
    return <div ref={ref} className={cx('mc-rv', seen && 'is-in', className)} style={{ '--d': `${delay}ms` }}>{children}</div>;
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

export function Ring({ p, size = '3.6rem', color = '#4B45E8', light }) {
    return (
        <span className={cx('mc-ring', light && 'light')} style={{ '--p': p, '--rc': color, width: size, height: size }}>
            <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" /><circle className="v" cx="22" cy="22" r="18" /></svg>
            <b>{p}%</b>
        </span>
    );
}

/** Calm background: soft blobs, a dot grid and a few shapes kept to the edges. */
export function Backdrop() {
    return (
        <div className="mc-bg" aria-hidden="true">
            <span className="mc-blob b1" /><span className="mc-blob b2" /><span className="mc-blob b3" />
            <span className="mc-grid" />
            <span className="mc-shape ring" style={{ '--x': '95%', '--y': '5%', '--s': '54px', '--t': '11s' }} />
            <span className="mc-shape dot" style={{ '--x': '97%', '--y': '38%', '--s': '14px', '--t': '8s', '--c': '#2EC4B6' }} />
            <span className="mc-shape dot" style={{ '--x': '1.5%', '--y': '55%', '--s': '16px', '--t': '10s', '--c': '#FF8FA3' }} />
            <span className="mc-shape cube" style={{ '--x': '96%', '--y': '70%', '--s': '36px', '--t': '16s' }}><i /><i /><i /><i /><i /><i /></span>
            <span className="mc-shape cube" style={{ '--x': '1%', '--y': '88%', '--s': '26px', '--t': '13s', '--c': '#6A63F5' }}><i /><i /><i /><i /><i /><i /></span>
        </div>
    );
}

export function Slab({ i, top, side, dark }) {
    return (
        <div className="mc-slab" data-sw-keep="" style={{ '--i': i, '--top': top, '--side': side, '--dark': dark }}>
            <i className="t" /><i className="f" /><i className="b" /><i className="l" /><i className="r" />
        </div>
    );
}

/** Four layers that turn and breathe apart, tilting a little toward the cursor. */
export function Stack3D() {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || !fine() || reduced()) return undefined;
        let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
        const loop = () => {
            x += (tx - x) * 0.07; y += (ty - y) * 0.07;
            el.style.setProperty('--px', x.toFixed(3)); el.style.setProperty('--py', y.toFixed(3));
            raf = (Math.abs(tx - x) + Math.abs(ty - y) > 0.002) ? requestAnimationFrame(loop) : 0;
        };
        const move = (e) => {
            tx = (e.clientX / window.innerWidth - 0.5) * 2; ty = (e.clientY / window.innerHeight - 0.5) * 2;
            if (!raf) raf = requestAnimationFrame(loop);
        };
        window.addEventListener('pointermove', move, { passive: true });
        return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); };
    }, []);
    return (
        <div ref={ref} className="mc-scene" aria-hidden="true">
            <div className="mc-tilt"><div className="mc-float"><div className="mc-stack">
                <Slab i={0} top="#6A63F5" side="#4B45E8" dark="#3B35C4" />
                <Slab i={1} top="#2EC4B6" side="#1FA396" dark="#12857A" />
                <Slab i={2} top="#FFC857" side="#F2AE2E" dark="#D9930F" />
                <Slab i={3} top="#FF8FA3" side="#E9647F" dark="#C23F5B" />
            </div></div></div>
            <span className="mc-shadow" />
        </div>
    );
}


const QUOTES = [
    ['A journey of a thousand miles begins with a single step.', 'Lao Tzu'],
    ['The expert in anything was once a beginner.', 'Helen Hayes'],
    ['It does not matter how slowly you go as long as you do not stop.', 'Confucius'],
    ['The beautiful thing about learning is that no one can take it away from you.', 'B. B. King'],
];

export function Quote() {
    const [i, setI] = useState(Math.floor(Date.now() / 86400000) % QUOTES.length);
    useEffect(() => {
        const t = setInterval(() => setI((n) => (n + 1) % QUOTES.length), 9000);
        return () => clearInterval(t);
    }, []);
    return (
        <div className="mc-quote">
            <span className="mark" aria-hidden="true">“</span>
            <blockquote key={i}><p>{QUOTES[i][0]}</p><cite>{QUOTES[i][1]}</cite></blockquote>
        </div>
    );
}


export const SK_CSS = `.mc-bg{position:absolute;inset:0;z-index:0;pointer-events:none;background:#FBF6EA;overflow:hidden}
.mc-blob{position:absolute;border-radius:50%;filter:blur(70px);opacity:.5;animation:mc-drift 22s ease-in-out infinite}
.mc-blob.b1{width:420px;height:420px;left:-120px;top:-100px;background:#C9C5FF}
.mc-blob.b2{width:380px;height:380px;right:-100px;top:420px;background:#FFE0A3;animation-delay:-8s}
.mc-blob.b3{width:360px;height:360px;left:30%;bottom:-140px;background:#BDEFE9;animation-delay:-14s}
@keyframes mc-drift{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(40px,30px) scale(1.12)}}
.mc-grid{position:absolute;inset:0;background-image:radial-gradient(rgba(20,23,58,.15) 1.1px,transparent 1.2px);background-size:26px 26px;mask-image:linear-gradient(180deg,#000 0,transparent 70%);-webkit-mask-image:linear-gradient(180deg,#000 0,transparent 70%)}
.mc-shape{position:absolute;left:var(--x);top:var(--y);width:var(--s);height:var(--s);opacity:.8;animation:mc-bob var(--t) ease-in-out infinite}
.mc-shape.ring{border:3px solid var(--c,#6A63F5);border-radius:50%}
.mc-shape.dot{background:var(--c);border-radius:50%}
@keyframes mc-bob{0%,100%{translate:0 0}50%{translate:0 -16px}}
.mc-shape.cube{transform-style:preserve-3d;animation:mc-bob var(--t) ease-in-out infinite,mc-cube 20s linear infinite}
@keyframes mc-cube{from{transform:rotateX(-25deg) rotateY(0)}to{transform:rotateX(-25deg) rotateY(360deg)}}
.mc-shape.cube i{position:absolute;inset:0;border:2px solid var(--c,#14173A);background:rgba(255,255,255,.25)}
.mc-shape.cube i:nth-child(1){transform:translateZ(calc(var(--s)/2))}
.mc-shape.cube i:nth-child(2){transform:rotateY(180deg) translateZ(calc(var(--s)/2))}
.mc-shape.cube i:nth-child(3){transform:rotateY(90deg) translateZ(calc(var(--s)/2))}
.mc-shape.cube i:nth-child(4){transform:rotateY(-90deg) translateZ(calc(var(--s)/2))}
.mc-shape.cube i:nth-child(5){transform:rotateX(90deg) translateZ(calc(var(--s)/2))}
.mc-shape.cube i:nth-child(6){transform:rotateX(-90deg) translateZ(calc(var(--s)/2))}

.page-enter{animation:none!important}
.mc-in{opacity:0;transform:translateY(24px);animation:mc-up .9s cubic-bezier(.2,.8,.2,1) var(--d,0ms) forwards}
@keyframes mc-up{to{opacity:1;transform:none}}
.mc-rv{opacity:0;transform:translateY(34px) scale(.975);transition:opacity .8s cubic-bezier(.2,.8,.2,1) var(--d,0ms),transform .9s cubic-bezier(.2,.95,.3,1.06) var(--d,0ms)}
.mc-rv.is-in{opacity:1;transform:none}


/* header */
.mc-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:1.2rem;padding:.8rem 0 1.4rem}
.mc-eyebrow{display:flex;align-items:center;gap:.7rem;margin:0;font:600 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#5A5E80}
.mc-eyebrow i{width:2rem;height:2px;background:#4B45E8}
.mc-h1{margin:.7rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(3rem,6vw,5.4rem);line-height:.92;letter-spacing:-.02em;color:#14173A}
.mc-h1 em{color:#4B45E8}
.mc-lead{max-width:32rem;margin:.9rem 0 0;font-size:1rem;color:#3C4068}
.mc-btn{display:inline-flex;align-items:center;gap:.5rem;padding:.7rem 1.2rem;border:0;border-radius:999px;background:#14173A;color:#fff;font:600 .88rem Inter,system-ui,sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer;transition:background .25s,transform .25s,box-shadow .25s}
.mc-btn:hover{background:#4B45E8;transform:translateY(-2px);box-shadow:0 12px 22px -12px rgba(75,69,232,.8)}
.mc-btn svg{transition:transform .25s}.mc-btn:hover svg{transform:translateX(3px)}
.mc-btn.is-amber{background:#FFB938;color:#14173A}.mc-btn.is-amber:hover{background:#FFC857;box-shadow:0 12px 22px -12px rgba(255,184,56,.9)}
.mc-btn.is-cream{background:#FBF6EA;color:#14173A}.mc-btn.is-cream:hover{background:#FFC857;box-shadow:none}
.mc-btn.is-ghost{background:transparent;color:#FBF6EA;box-shadow:inset 0 0 0 1.5px rgba(251,246,234,.45)}.mc-btn.is-ghost:hover{background:rgba(251,246,234,.12);box-shadow:inset 0 0 0 1.5px #FBF6EA}
.mc-link{font-size:.82rem;font-weight:700;color:#4B45E8;text-decoration:none}.mc-link:hover{text-decoration:underline}

.mc-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:.9rem;margin-bottom:1.4rem}
.mc-tile{position:relative;overflow:hidden;height:100%;padding:1.1rem 1.3rem 1.3rem;border-radius:1.6rem;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.mc-tile:hover{transform:translateY(-4px)}
.mc-tile>span{display:block;font:600 .66rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;opacity:.85}
.mc-tile b{display:block;margin-top:.7rem;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:3.2rem;line-height:.95}
.mc-tile i{position:absolute;right:-24px;bottom:-24px;width:80px;height:80px;border-radius:50%;background:currentColor;opacity:.14}


/* 3D layers */
.mc-scene{position:relative;height:17rem;perspective:1100px;display:grid;place-items:center;margin-top:2.6rem}
.mc-tilt{transform-style:preserve-3d;transform:rotateX(calc(var(--py,0) * -7deg)) rotateY(calc(var(--px,0) * 9deg))}
.mc-float{transform-style:preserve-3d;animation:mc-hover 6s ease-in-out infinite}
@keyframes mc-hover{0%,100%{transform:translateY(-6px)}50%{transform:translateY(12px)}}
.mc-stack{position:relative;width:130px;height:130px;transform-style:preserve-3d;transform:rotateX(60deg) rotateZ(0deg);animation:mc-spin 36s linear infinite}
@keyframes mc-spin{from{transform:rotateX(60deg) rotateZ(0)}to{transform:rotateX(60deg) rotateZ(360deg)}}
.mc-slab{position:absolute;inset:0;transform-style:preserve-3d;animation:mc-breathe 6s ease-in-out infinite;animation-delay:calc(var(--i) * -.25s)}
@keyframes mc-breathe{0%,100%{transform:translateZ(calc(var(--i) * 24px - 30px))}50%{transform:translateZ(calc(var(--i) * 38px - 46px))}}
.mc-slab i{position:absolute;left:0;top:0;width:130px;height:14px;transform-origin:0 0}
.mc-slab i.t{height:130px;background:var(--top);border-radius:8px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}
.mc-slab i.f{background:var(--dark);transform:translateY(130px) rotateX(-90deg)}
.mc-slab i.b{background:var(--dark);transform:rotateX(-90deg)}
.mc-slab i.l{background:var(--side);transform:rotateZ(90deg) rotateX(-90deg)}
.mc-slab i.r{background:var(--side);transform:translateX(130px) rotateZ(90deg) rotateX(-90deg)}
.mc-shadow{position:absolute;left:50%;bottom:.4rem;width:160px;height:20px;margin-left:-80px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.4),transparent);animation:mc-sh 6s ease-in-out infinite}
@keyframes mc-sh{0%,100%{transform:scale(1)}50%{transform:scale(.8);opacity:.6}}


.mc-ring{position:relative;display:inline-block;flex:none}
.mc-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
.mc-ring circle{fill:none;stroke:rgba(20,23,58,.12);stroke-width:4}
.mc-ring circle.v{stroke:var(--rc);stroke-linecap:round;stroke-dasharray:113.1;stroke-dashoffset:calc(113.1 - 113.1 * var(--p) / 100);transition:stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)}
.mc-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:.9rem;color:#14173A}
.mc-quote{position:relative;padding:.4rem 0 0 2.4rem}
.mc-quote .mark{position:absolute;left:0;top:-1rem;font-family:'Instrument Serif',Georgia,serif;font-size:5rem;line-height:1;color:#FFB938}
.mc-quote blockquote{margin:0;animation:mc-up .8s both}
.mc-quote p{margin:0;font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-size:1.45rem;line-height:1.15}
.mc-quote cite{display:block;margin-top:.7rem;font:600 .64rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;font-style:normal;color:#FFC857}
.mc-cta{position:relative;overflow:hidden;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1.4rem;padding:2.4rem;margin-bottom:2rem;border-radius:2.2rem;background:#14173A;color:#FBF6EA}
.mc-cta::before{content:'';position:absolute;right:-80px;top:-80px;width:300px;height:300px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,184,56,.5),transparent)}
.mc-cta>*{position:relative}
.mc-cta p{margin:0;font:600 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#FFC857}
.mc-cta h2{margin:.5rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2rem,4vw,3.1rem);line-height:1}.mc-cta h2 em{color:#FFC857}
.mc-cta .b{display:flex;flex-wrap:wrap;gap:.6rem}


.mc-empty{display:grid;justify-items:center;gap:.6rem;padding:3.5rem 1.5rem;margin:1rem 0 2rem;text-align:center;border-radius:2.2rem;background:rgba(255,255,255,.7);border:1.5px dashed rgba(20,23,58,.25)}
.mc-empty h2{margin:.4rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:2.6rem}.mc-empty h2 em{color:#4B45E8}
.mc-empty p{margin:0 0 1rem;max-width:26rem;color:#5A5E80}
.mc-empty.small{padding:2.4rem 1.5rem;margin:0}
.stackicon{position:relative;display:block;width:90px;height:90px;transform-style:preserve-3d;transform:rotateX(60deg) rotateZ(35deg);animation:mc-spin2 12s linear infinite}
.stackicon i{position:absolute;inset:0;border-radius:10px;box-shadow:0 8px 0 rgba(0,0,0,.18)}
.stackicon i:nth-child(1){background:#6A63F5}.stackicon i:nth-child(2){background:#2EC4B6;transform:translateZ(22px)}.stackicon i:nth-child(3){background:#FFC857;transform:translateZ(44px)}
@keyframes mc-spin2{to{transform:rotateX(60deg) rotateZ(395deg)}}

`;
