import { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { frameThrottle } from '@/Components/perf';
import { useSeen } from '@/Components/StudentKit';

/* Shared look for the admin pages: warm off-white, ink, copper / banana / mint, layered animated backdrop. */
export const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700&display=swap';
export const INK = '#14173A';
export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Blur-fade entrance. */
export function Fade({ children, delay = 0, className = '' }) {
    const [ref, seen] = useSeen(0.12);
    return <div ref={ref} className={`ax-fade${seen ? ' in' : ''} ${className}`} style={{ '--d': `${delay}ms` }}>{children}</div>;
}

/** Split-flap character: spins through random characters, then lands on the real one. */
export function Flap({ ch, order, pool }) {
    const [cur, setCur] = useState(reducedMotion() ? ch : pool[0]);
    const [ref, seen] = useSeen(0.3);
    useEffect(() => {
        if (!seen || reducedMotion()) { if (reducedMotion()) setCur(ch); return undefined; }
        let n = 0; const steps = 10 + order * 4;
        const t = setInterval(() => { n += 1; setCur(n >= steps ? ch : pool[Math.floor(Math.random() * pool.length)]); if (n >= steps) clearInterval(t); }, 70);
        return () => clearInterval(t);
    }, [seen, ch, order, pool]);
    return <span ref={ref} className="fl" aria-hidden="true"><span key={cur}>{cur}</span></span>;
}
export function Board({ text, label }) {
    const pool = /^\d+$/.test(text) ? '0123456789' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    return (
        <div className="board" role="img" aria-label={label || text}>
            {[...String(text).toUpperCase()].map((c, i) => (c === ' ' ? <i key={i} className="sp" /> : <Flap key={i} ch={c} order={i} pool={pool} />))}
        </div>
    );
}

/** Pointer tilt + spotlight, as on Aceternity 3D cards and Magic UI magic cards. */
export function useTilt(max = 9) {
    const ref = useRef(null);
    const onMove = frameThrottle((e) => {
        const el = ref.current; if (!el || reducedMotion()) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', `${(0.5 - py) * max}deg`); el.style.setProperty('--ry', `${(px - 0.5) * max * 1.2}deg`);
        el.style.setProperty('--mx', `${px * 100}%`); el.style.setProperty('--my', `${py * 100}%`);
    });
    const onLeave = () => { const el = ref.current; if (el) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); } };
    return { ref, onPointerMove: onMove, onPointerLeave: onLeave };
}

/** Layered background: animated grid cells, aurora, sparkles, meteors, retro floor, cursor spotlight and click ripples. */
const rnd = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const CELLS = Array.from({ length: 22 }, (_, i) => ({ c: Math.floor(rnd(i, 1) * 24), r: Math.floor(rnd(i, 2) * 14), d: rnd(i, 3) * 8, t: 3 + rnd(i, 4) * 4 }));
const SPARKS = Array.from({ length: 34 }, (_, i) => ({ x: rnd(i, 5) * 100, y: rnd(i, 6) * 100, d: rnd(i, 7) * 6, t: 2.5 + rnd(i, 8) * 4, z: 2 + Math.floor(rnd(i, 9) * 3) }));
const METEORS = Array.from({ length: 8 }, (_, i) => ({ x: 8 + rnd(i, 10) * 88, d: rnd(i, 11) * 14, t: 5 + rnd(i, 12) * 5, h: 60 + rnd(i, 13) * 80 }));

export function Backdrop() {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current; const host = el?.parentElement;
        if (!el || !host) return undefined;
        const rel = (e) => { const r = host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        const move = frameThrottle((e) => { const [x, y] = rel(e); el.style.setProperty('--mx', `${x}px`); el.style.setProperty('--my', `${y}px`); });
        const down = (e) => {
            if (reducedMotion()) return;
            const [x, y] = rel(e);
            [0, 140, 280].forEach((d) => {
                const i = document.createElement('i'); i.className = 'rp'; i.style.left = `${x}px`; i.style.top = `${y}px`; i.style.animationDelay = `${d}ms`;
                el.appendChild(i); i.addEventListener('animationend', () => i.remove());
            });
        };
        host.addEventListener('pointermove', move); host.addEventListener('pointerdown', down);
        return () => { host.removeEventListener('pointermove', move); host.removeEventListener('pointerdown', down); };
    }, []);
    return (
        <div ref={ref} className="bd" aria-hidden="true">
            <i className="aur a1" /><i className="aur a2" /><i className="aur a3" />
            <i className="dots" /><i className="grid" />
            {CELLS.map((c, i) => <i key={i} className="cell" style={{ left: `${c.c * 56}px`, top: `${c.r * 56}px`, animationDelay: `${c.d}s`, animationDuration: `${c.t}s` }} />)}
            <i className="lit" />
            {SPARKS.map((s, i) => <i key={i} className="sp" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.z, height: s.z, animationDelay: `${s.d}s`, animationDuration: `${s.t}s` }} />)}
            {METEORS.map((m, i) => <i key={i} className="mt" style={{ left: `${m.x}%`, height: m.h, animationDelay: `${m.d}s`, animationDuration: `${m.t}s` }} />)}
            <span className="word">Stepwise</span>
            <i className="floor" />
        </div>
    );
}

/** Ctrl/Cmd+K palette. */
export function Palette({ open, onClose, items }) {
    const [q, setQ] = useState('');
    const [i, setI] = useState(0);
    const input = useRef(null);
    const shown = items.filter((x) => `${x.group} ${x.label}`.toLowerCase().includes(q.trim().toLowerCase()));
    useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => input.current?.focus(), 30); } }, [open]);
    useEffect(() => { setI(0); }, [q]);
    if (!open) return null;
    const run = (x) => { onClose(); x.run(); };
    const key = (e) => {
        if (e.key === 'Escape') onClose();
        if (e.key === 'ArrowDown') { e.preventDefault(); setI((n) => Math.min(shown.length - 1, n + 1)); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setI((n) => Math.max(0, n - 1)); }
        if (e.key === 'Enter' && shown[i]) run(shown[i]);
    };
    return (
        <div className="ax-pal" onMouseDown={onClose}>
            <div className="box" role="dialog" aria-modal="true" aria-label="Jump to" onMouseDown={(e) => e.stopPropagation()} onKeyDown={key}>
                <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Jump to a page or open a course" aria-label="Search commands" />
                <ul>
                    {shown.length ? shown.map((x, n) => (
                        <li key={x.label}><button type="button" className={n === i ? 'on' : ''} onMouseEnter={() => setI(n)} onClick={() => run(x)}>
                            <small>{x.group}</small><span>{x.label}</span>{x.hint && <em>{x.hint}</em>}
                        </button></li>
                    )) : <li className="none">Nothing matches "{q}".</li>}
                </ul>
                <p><kbd>↑</kbd><kbd>↓</kbd> move <kbd>Enter</kbd> open <kbd>Esc</kbd> close</p>
            </div>
        </div>
    );
}

/** Magnifying dock (Magic UI). */
export function Dock({ items }) {
    const wrap = useRef(null);
    const move = (e) => {
        if (reducedMotion()) return;
        wrap.current?.querySelectorAll('.d').forEach((el) => {
            const r = el.getBoundingClientRect();
            const d = Math.abs(e.clientX - (r.left + r.width / 2));
            el.style.setProperty('--s', String(1 + 0.75 * Math.exp(-(d * d) / (2 * 55 * 55))));
        });
    };
    const leave = () => wrap.current?.querySelectorAll('.d').forEach((el) => el.style.setProperty('--s', '1'));
    return (
        <nav className="ax-dock" aria-label="Quick actions">
            <div ref={wrap} className="in" onPointerMove={move} onPointerLeave={leave}>
                {items.map((it) => {
                    const inner = (<><svg viewBox="0 0 24 24" aria-hidden="true"><path d={it.d} /></svg><span className="tip">{it.label}{it.badge ? <b>{it.badge}</b> : null}</span></>);
                    return it.href
                        ? <Link key={it.label} href={it.href} className={`d${it.hot ? ' hot' : ''}`} aria-label={it.label}>{inner}</Link>
                        : <button key={it.label} type="button" className="d" onClick={it.run} aria-label={it.label}>{inner}</button>;
                })}
            </div>
        </nav>
    );
}


export const AX_CSS = `.page-enter{animation:none!important;transform:none!important}
@property --ang{syntax:'<angle>';inherits:false;initial-value:0deg}
.ax-bg{position:absolute;inset:0;z-index:0;background:#FBF6EA;background-image:radial-gradient(rgba(20,23,58,.13) 1px,transparent 1.2px);background-size:22px 22px;-webkit-mask-image:linear-gradient(180deg,#000,rgba(0,0,0,.25));mask-image:linear-gradient(180deg,#000,rgba(0,0,0,.25))}
.ax{font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:${INK};padding-bottom:1.5rem}
.ax kbd{padding:.05rem .4rem;border-radius:.3rem;border:1px solid rgba(20,23,58,.3);border-bottom-width:2px;background:#fff;font:500 .72rem 'JetBrains Mono',ui-monospace,monospace}
.ax-fade{opacity:0;filter:blur(8px);transform:translateY(14px);transition:opacity .8s cubic-bezier(.2,.8,.2,1) var(--d),filter .8s cubic-bezier(.2,.8,.2,1) var(--d),transform .8s cubic-bezier(.2,.8,.2,1) var(--d)}
.ax-fade.in{opacity:1;filter:none;transform:none}
.ax-eye{display:flex;flex-wrap:wrap;align-items:center;gap:.8rem;margin:.6rem 0 1.1rem;font:500 .78rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:#5A5E80}
.ax-eye span:first-child{padding:.15rem .5rem;background:${INK};color:#FBF6EA}.ax-eye .hint{margin-left:auto;text-transform:none;letter-spacing:0}

.board{display:flex;flex-wrap:wrap;align-items:center;font-size:clamp(8rem,16vw,13rem);line-height:1;perspective:600px}
.ax-verdict.ok .board{font-size:clamp(2.6rem,5.6vw,4.6rem)}
.fl{position:relative;display:inline-grid;place-items:center;width:.64em;height:1.02em;margin:.02em .035em;border-radius:.09em;background:#1E2342;color:#8F8BFF;overflow:hidden;font:400 1.18em/1 'Instrument Serif',Georgia,serif;box-shadow:0 .06em .12em rgba(0,0,0,.4)}
.ax-verdict.ok .fl{background:${INK};color:#C9F0EA}
.fl::before{content:'';position:absolute;inset:0 0 50% 0;background:rgba(255,255,255,.07)}
.fl::after{content:'';position:absolute;left:0;right:0;top:50%;height:.025em;min-height:2px;background:rgba(0,0,0,.65)}
.fl>span{display:block;animation:ax-fl .16s ease-out}
@keyframes ax-fl{from{transform:rotateX(-85deg) scaleY(.8);opacity:.2}to{transform:none;opacity:1}}
.board .sp{display:inline-block;width:.32em}

.ax-btn{position:relative;display:inline-flex;align-items:center;gap:.6rem;padding:.8rem 1.2rem;border-radius:.8rem;background:${INK};color:#FBF6EA;font:600 .92rem Inter,ui-sans-serif,system-ui,sans-serif;text-decoration:none;border:0;cursor:pointer;transition:background .25s,transform .25s}
.ax-btn i{font-style:normal;transition:transform .25s}.ax-btn:hover i{transform:translateX(5px)}.ax-btn:hover{transform:translateY(-2px)}
.ax-btn.hot{background:#FFC857;color:${INK}}.ax-btn.hot:hover{background:#fff}
/* background layers */
.bd{--mx:70%;--my:20%;position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;background:#FBF6EA}
.bd i,.bd .word{position:absolute;display:block}
.bd .aur{border-radius:50%;filter:blur(90px);opacity:.55;animation:bd-drift 22s ease-in-out infinite}
.bd .a1{width:34rem;height:34rem;left:-8rem;top:-6rem;background:#C9F0EA}.bd .a2{width:30rem;height:30rem;right:-6rem;top:14rem;background:#FFC857;opacity:.4;animation-delay:-8s}.bd .a3{width:26rem;height:26rem;left:35%;top:38rem;background:#FFD3DC;opacity:.3;animation-delay:-14s}
@keyframes bd-drift{50%{transform:translate(40px,30px) scale(1.08)}}
.bd .dots{inset:0;background-image:radial-gradient(rgba(20,23,58,.16) 1px,transparent 1.3px);background-size:22px 22px;-webkit-mask-image:linear-gradient(180deg,#000,rgba(0,0,0,.2));mask-image:linear-gradient(180deg,#000,rgba(0,0,0,.2))}
.bd .grid{left:0;right:0;top:0;height:46rem;background-image:linear-gradient(rgba(20,23,58,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(20,23,58,.07) 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:linear-gradient(180deg,#000 30%,transparent);mask-image:linear-gradient(180deg,#000 30%,transparent)}
.bd .cell{width:56px;height:56px;background:rgba(75,69,232,.16);opacity:0;animation:bd-cell 5s ease-in-out infinite}
@keyframes bd-cell{0%,100%{opacity:0}50%{opacity:1}}
.bd .lit{left:0;right:0;top:0;height:46rem;background-image:linear-gradient(rgba(75,69,232,.65) 1px,transparent 1px),linear-gradient(90deg,rgba(75,69,232,.65) 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(200px circle at var(--mx) var(--my),#000,transparent);mask-image:radial-gradient(200px circle at var(--mx) var(--my),#000,transparent)}
.bd .sp{border-radius:50%;background:#4B45E8;opacity:0;animation:bd-tw 4s ease-in-out infinite}
@keyframes bd-tw{50%{opacity:.75;transform:scale(1.6)}}
.bd .mt{top:-10%;width:2px;background:linear-gradient(180deg,#4B45E8,transparent);transform:rotate(28deg);opacity:0;animation:bd-fall 7s linear infinite}
@keyframes bd-fall{0%{opacity:0;transform:translate(0,0) rotate(28deg)}8%{opacity:.7}60%{opacity:0}100%{opacity:0;transform:translate(-420px,820px) rotate(28deg)}}
.bd .word{left:0;right:0;bottom:-1.2rem;text-align:center;font:400 clamp(8.26rem,24.78vw,23.6rem)/.8 'Instrument Serif',Georgia,serif;letter-spacing:-.02em;color:transparent;-webkit-text-stroke:2px rgba(20,23,58,.07);text-transform:uppercase;user-select:none;transform:translateX(calc((var(--mx) - 50%) * .02))}
.bd .floor{left:-10%;right:-10%;bottom:0;height:20rem;transform-origin:bottom;transform:perspective(420px) rotateX(58deg);background-image:linear-gradient(rgba(20,23,58,.13) 2px,transparent 2px),linear-gradient(90deg,rgba(20,23,58,.13) 2px,transparent 2px);background-size:72px 72px;animation:bd-floor 3.2s linear infinite;-webkit-mask-image:linear-gradient(0deg,#000,transparent 85%);mask-image:linear-gradient(0deg,#000,transparent 85%)}
@keyframes bd-floor{to{background-position:0 72px}}
.bd .rp{width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;border:2px solid #4B45E8;opacity:.8;animation:bd-rp 1.3s ease-out forwards}
@keyframes bd-rp{to{width:520px;height:520px;margin:-260px 0 0 -260px;opacity:0}}
@media(prefers-reduced-motion:reduce){.bd .aur,.bd .cell,.bd .sp,.bd .mt,.bd .floor{animation:none!important}.bd .mt,.bd .cell{display:none}}

/* dock */
.ax-dock{position:sticky;bottom:1rem;z-index:40;display:flex;justify-content:center;margin-top:1rem;pointer-events:none}
.ax-dock .in{pointer-events:auto;display:flex;align-items:flex-end;gap:.55rem;padding:.55rem .7rem;border-radius:1.4rem;background:rgba(20,23,58,.92);box-shadow:0 20px 40px -18px rgba(20,23,58,.8);backdrop-filter:blur(8px)}
.ax-dock .d{--s:1;position:relative;display:grid;place-items:center;width:3rem;height:3rem;border:0;border-radius:.9rem;background:#FBF6EA;color:${INK};cursor:pointer;transform:scale(var(--s));transform-origin:bottom center;transition:transform .12s ease-out,background .2s}
.ax-dock .d:hover{background:#FFC857}.ax-dock .d.hot{background:#4B45E8;color:#fff}
.ax-dock svg{width:1.4rem;height:1.4rem;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.ax-dock .tip{position:absolute;bottom:calc(100% + .6rem);left:50%;transform:translateX(-50%) scale(calc(1 / var(--s)));white-space:nowrap;padding:.3rem .6rem;border-radius:.5rem;background:#FBF6EA;color:${INK};font:600 .74rem Inter,ui-sans-serif,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .15s}
.ax-dock .d:hover .tip,.ax-dock .d:focus-visible .tip{opacity:1}.ax-dock .tip b{margin-left:.4rem;padding:0 .4rem;border-radius:.3rem;background:#4B45E8;color:#fff}

.ax-pal{position:fixed;inset:0;z-index:100;display:grid;justify-items:center;align-items:start;padding-top:14vh;background:rgba(20,23,58,.55);animation:ax-fd .2s both}
@keyframes ax-fd{from{opacity:0}}
.ax-pal .box{width:min(34rem,92vw);overflow:hidden;border-radius:1.2rem;background:#FBF6EA;box-shadow:0 40px 80px -30px rgba(0,0,0,.7);animation:ax-pp .25s cubic-bezier(.2,.9,.3,1.2) both}
@keyframes ax-pp{from{opacity:0;transform:translateY(14px) scale(.97)}}
.ax-pal input{width:100%;border:0;border-bottom:1px solid rgba(20,23,58,.15);background:#fff;padding:1.1rem 1.3rem;font:500 1.05rem Inter,ui-sans-serif,system-ui,sans-serif;color:${INK};outline:none}
.ax-pal ul{list-style:none;margin:0;padding:.4rem;max-height:18rem;overflow:auto}
.ax-pal li button{display:grid;grid-template-columns:5rem 1fr auto;align-items:center;gap:.6rem;width:100%;padding:.65rem .8rem;border:0;border-radius:.7rem;background:transparent;text-align:left;font:500 .95rem Inter,ui-sans-serif,system-ui,sans-serif;color:${INK};cursor:pointer}
.ax-pal li button.on{background:${INK};color:#FBF6EA}
.ax-pal li small{font:500 .62rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;opacity:.6}.ax-pal li em{font-style:normal;font-size:.76rem;opacity:.7}
.ax-pal .none{padding:1rem;color:#5A5E80}.ax-pal p{margin:0;padding:.6rem 1.2rem;border-top:1px solid rgba(20,23,58,.12);font-size:.72rem;color:#5A5E80}

`;
