import { useEffect, useRef, useState } from 'react';
import { frameThrottle } from '@/Components/perf';

export const DT_FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&display=swap';
export const TONES = { Tech: ['#E0E3FF', '#3B35C4', '#6A63F5'], Data: ['#C9F0EA', '#0F7A71', '#2EC4B6'], Design: ['#FFD3DC', '#C2415A', '#FF8FA3'], Business: ['#FFE29A', '#A8620A', '#FFC857'] };
export const toneOf = (c) => TONES[c] || TONES.Tech;
const still = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Fades and lifts its children in the first time they scroll into view. */
export function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }) {
    const ref = useRef(null);
    const [on, setOn] = useState(false);
    useEffect(() => {
        if (still() || typeof IntersectionObserver === 'undefined') { setOn(true); return undefined; }
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.08 });
        if (ref.current) io.observe(ref.current);
        return () => io.disconnect();
    }, []);
    return (
        <Tag ref={ref} className={className} style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(22px)', transition: `opacity .7s ${delay}ms cubic-bezier(.2,.8,.2,1), transform .7s ${delay}ms cubic-bezier(.2,.8,.2,1)` }}>
            {children}
        </Tag>
    );
}

/** Pointer tilt: sets --rx --ry --mx --my on the element. */
export function useTilt(max = 8) {
    const ref = useRef(null);
    const fine = typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches && !still();
    return {
        ref,
        onPointerMove: frameThrottle((e) => {
            if (!fine || !ref.current) return;
            const r = ref.current.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            ref.current.style.setProperty('--ry', `${(x - 0.5) * max * 2}deg`);
            ref.current.style.setProperty('--rx', `${(0.5 - y) * max * 2}deg`);
            ref.current.style.setProperty('--mx', `${x * 100}%`);
            ref.current.style.setProperty('--my', `${y * 100}%`);
        }),
        onPointerLeave: () => {
            if (!ref.current) return;
            ref.current.style.setProperty('--rx', '0deg');
            ref.current.style.setProperty('--ry', '0deg');
        },
    };
}

export const Icon = ({ d, className = 'dt-ic' }) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d.split('|').map((p, i) => <path key={i} d={p} />)}</svg>
);
export const IC = {
    video: 'M8 5v14l11-7z',
    reading: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z|M4 19a2 2 0 0 0 2 2h12',
    pdf: 'M7 3h7l5 5v13H7z|M14 3v5h5|M10 13h6M10 17h6',
    quiz: 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7|M12 17h.01|M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
    pin: 'M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z|M12 11.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M12 7v5l3 2',
    desk: 'M3 5h18v11H3z|M8 21h8M12 16v5',
    user: 'M16 19v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1|M10 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    cal: 'M4 6h16v14H4z|M4 10h16M8 3v4M16 3v4',
    building: 'M5 21V4h9v17|M14 9h5v12|M8 8h3M8 12h3M8 16h3',
    check: 'M5 12l5 5 9-10',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    back: 'M19 12H5M11 6l-6 6 6 6',
};
export const kindIcon = (k = '') => (/video/i.test(k) ? IC.video : /pdf/i.test(k) ? IC.pdf : /quiz/i.test(k) ? IC.quiz : IC.reading);


const S = { stroke: '#14173A', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' };

/** Flat illustration for the 3D cover card, picked by the course category. */
export function CourseArt({ category }) {
    if (category === 'Data') {
        return (
            <svg viewBox="0 0 200 200" className="dt-art" aria-hidden="true">
                <rect x="22" y="30" width="156" height="140" rx="16" fill="#fff" {...S} />
                {[[48, 70, '#FF8FA3'], [82, 50, '#FFC857'], [116, 88, '#6A63F5'], [150, 36, '#14958A']].map(([x, h, c], i) => (
                    <rect key={x} className="bar" style={{ '--d': `${i * 0.12}s` }} x={x - 11} y={150 - h} width="22" height={h} rx="5" fill={c} {...S} />
                ))}
                <path className="trace" d="M36 120 L70 96 L104 112 L160 58" fill="none" stroke="#14173A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="6 9" />
                <circle cx="160" cy="58" r="8" fill="#FFC857" {...S} />
            </svg>
        );
    }
    if (category === 'Design') {
        return (
            <svg viewBox="0 0 200 200" className="dt-art" aria-hidden="true">
                <circle cx="82" cy="104" r="62" fill="#fff" {...S} />
                <circle cx="58" cy="86" r="11" fill="#FF8FA3" {...S} /><circle cx="88" cy="64" r="11" fill="#FFC857" {...S} />
                <circle cx="118" cy="86" r="11" fill="#2EC4B6" {...S} /><circle cx="64" cy="124" r="11" fill="#6A63F5" {...S} />
                <circle cx="104" cy="128" r="9" fill="#FBF6EA" {...S} />
                <g className="pen"><path d="M126 150 L170 38 L188 46 L146 158 Z" fill="#FFC857" {...S} /><path d="M126 150 L146 158 L120 178 Z" fill="#FBF6EA" {...S} /><path d="M170 38 L178 18 L196 28 L188 46 Z" fill="#FF8FA3" {...S} /></g>
            </svg>
        );
    }
    if (category === 'Business') {
        return (
            <svg viewBox="0 0 200 200" className="dt-art" aria-hidden="true">
                <rect x="22" y="40" width="156" height="124" rx="16" fill="#fff" {...S} />
                <path className="trace" d="M40 140 L78 104 L108 122 L158 66" fill="none" stroke="#14173A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="300" />
                <path d="M138 62 L160 64 L158 86" fill="none" {...S} />
                <ellipse cx="52" cy="62" rx="20" ry="8" fill="#FFC857" {...S} /><path d="M32 62 v10 c0 5 9 8 20 8 s20-3 20-8 v-10" fill="#FFC857" {...S} />
                <circle className="pulse" cx="158" cy="66" r="7" fill="#FF8FA3" {...S} />
            </svg>
        );
    }
    return (
        <svg viewBox="0 0 200 200" className="dt-art" aria-hidden="true">
            <rect x="18" y="32" width="164" height="136" rx="16" fill="#fff" {...S} />
            <path d="M18 62 H182" {...S} />
            <circle cx="38" cy="47" r="5" fill="#FF8FA3" /><circle cx="56" cy="47" r="5" fill="#FFC857" /><circle cx="74" cy="47" r="5" fill="#2EC4B6" />
            <path className="code" d="M70 98 L48 118 L70 138" fill="none" stroke="#4B45E8" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path className="code" d="M130 98 L152 118 L130 138" fill="none" stroke="#4B45E8" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M112 90 L88 146" fill="none" stroke="#14173A" strokeWidth="7" strokeLinecap="round" />
            <rect className="caret" x="100" y="150" width="30" height="7" rx="3" fill="#FFC857" {...S} strokeWidth="3" />
        </svg>
    );
}

/** Briefcase illustration for internship offers. */
export function OfferArt() {
    return (
        <svg viewBox="0 0 200 200" className="dt-art" aria-hidden="true">
            <path d="M74 66 V50 a10 10 0 0 1 10-10 h32 a10 10 0 0 1 10 10 V66" fill="none" {...S} />
            <rect x="22" y="64" width="156" height="104" rx="16" fill="#6A63F5" {...S} />
            <path d="M22 108 H178" {...S} />
            <rect x="86" y="98" width="28" height="22" rx="6" fill="#FFC857" {...S} />
            <g className="badge"><circle cx="160" cy="62" r="26" fill="#2EC4B6" {...S} /><path d="M148 62 l9 9 l17 -19" fill="none" stroke="#14173A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></g>
            <path className="spark" d="M34 36 v16 M26 44 h16" stroke="#FFC857" strokeWidth="5" strokeLinecap="round" /><path className="spark s2" d="M56 22 v10 M51 27 h10" stroke="#FF8FA3" strokeWidth="4" strokeLinecap="round" />
        </svg>
    );
}

export const DT_CSS = `
.dt{--ink:#14173A;--indigo:#4B45E8;--amber:#FFC857;--teal:#2EC4B6;--pink:#FF8FA3;--cream:#FBF6EA;font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:var(--ink);background:var(--cream);overflow-x:clip}
.dt *{box-sizing:border-box}
.dt .serif{font-family:'Instrument Serif',Georgia,serif;font-weight:400;letter-spacing:-.02em}
.dt .mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.dt-wrap{width:min(1180px,100% - 2.5rem);margin-inline:auto}
.dt-ic{width:1.1rem;height:1.1rem;flex:none}
.dt-hero{position:relative;overflow:hidden;background:var(--ink);color:#FBF6EA;padding:8.2rem 0 6.5rem}
.dt-hero::before{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.13) 1px,transparent 1.2px);background-size:26px 26px;mask-image:radial-gradient(70% 80% at 30% 30%,#000,transparent);-webkit-mask-image:radial-gradient(70% 80% at 30% 30%,#000,transparent)}
.dt-hero .orb{position:absolute;border-radius:50%;filter:blur(70px);opacity:.5;pointer-events:none;animation:dt-drift 14s ease-in-out infinite alternate}
.dt-hero .o1{width:26rem;height:26rem;right:-6rem;top:-8rem;background:#4B45E8}
.dt-hero .o2{width:20rem;height:20rem;left:30%;bottom:-12rem;background:#2EC4B6;opacity:.3;animation-delay:-5s}
@keyframes dt-drift{to{transform:translate(-40px,30px) scale(1.12)}}
.dt-hero .dt-wrap{position:relative;z-index:2;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3rem;align-items:center}
.dt-crumb{display:inline-flex;align-items:center;gap:.4rem;margin-bottom:1.2rem;font:600 .78rem 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#C4C9E6;text-decoration:none;transition:color .2s}.dt-crumb:hover{color:#fff}
.dt-tag{display:inline-block;padding:.3rem .75rem;border-radius:.4rem;font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase}
.dt-hero h1{margin:1rem 0 0;max-width:46rem;font-family:'Instrument Serif',serif;font-weight:400;font-size:clamp(2.8rem,6.4vw,5.2rem);line-height:.98;letter-spacing:-.03em}
.dt-hero h1 em{color:var(--amber)}
.dt-meta{display:flex;flex-wrap:wrap;gap:.6rem 1.4rem;margin-top:1.5rem;color:#DDE0F2}
.dt-meta span{display:inline-flex;align-items:center;gap:.45rem;font-size:.95rem}.dt-meta .dt-ic{color:var(--amber)}
.dt-meta .stars{color:var(--amber);letter-spacing:.08em}
.dt-wave{position:absolute;left:0;bottom:-1px;width:100%;height:3.4rem;display:block;color:var(--cream)}
.dt-3d{--rx:0deg;--ry:0deg;position:relative;width:15rem;height:19rem;perspective:900px;transform-style:preserve-3d}
.dt-3d .s{position:absolute;inset:0;border-radius:1.4rem;border:2px solid rgba(255,255,255,.25);transform:translate3d(calc(var(--k) * 16px),calc(var(--k) * -14px),calc(var(--k) * -34px));background:var(--c);opacity:.9}
.dt-3d .face{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;border-radius:1.4rem;background:var(--c);border:3px solid #FBF6EA;box-shadow:12px 14px 0 rgba(75,69,232,.9);transform:rotateX(var(--rx)) rotateY(var(--ry));transition:transform .2s ease-out;animation:dt-float 6s ease-in-out infinite}
.dt-3d .face img{width:100%;height:100%;object-fit:cover}
.dt-3d .face .dt-art{width:82%;height:auto;overflow:visible}
.dt-art .bar{transform-box:fill-box;transform-origin:50% 100%;animation:dt-grow 3.6s var(--d) ease-in-out infinite}
@keyframes dt-grow{0%,100%{transform:scaleY(.55)}40%,70%{transform:scaleY(1)}}
.dt-art .trace{animation:dt-dash 3.6s linear infinite}@keyframes dt-dash{to{stroke-dashoffset:-60}}
.dt-art .pen{transform-box:fill-box;transform-origin:50% 100%;animation:dt-write 3s ease-in-out infinite}@keyframes dt-write{50%{transform:rotate(-8deg) translateY(-4px)}}
.dt-art .code{animation:dt-code 2.6s ease-in-out infinite}.dt-art .code:last-of-type{animation-delay:.3s}@keyframes dt-code{50%{transform:translateX(-5px)}}
.dt-art .caret{animation:dt-blink 1.1s steps(2) infinite}@keyframes dt-blink{50%{opacity:0}}
.dt-art .pulse{transform-box:fill-box;transform-origin:center;animation:dt-pulse 1.6s ease-in-out infinite}@keyframes dt-pulse{50%{transform:scale(1.5)}}
.dt-art .badge{transform-box:fill-box;transform-origin:center;animation:dt-badge 3.4s cubic-bezier(.2,1.4,.4,1) infinite}@keyframes dt-badge{0%,60%,100%{transform:scale(1) rotate(0)}70%{transform:scale(1.2) rotate(-10deg)}}
.dt-art .spark{transform-box:fill-box;transform-origin:center;animation:dt-spark 2.2s ease-in-out infinite}.dt-art .spark.s2{animation-delay:.8s}@keyframes dt-spark{50%{transform:scale(.4) rotate(45deg);opacity:.4}}
.dt-3d .face::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.45) 50%,transparent 60%);transform:translateX(-120%);animation:dt-shine 5s 1s ease-in-out infinite}
@keyframes dt-float{50%{translate:0 -10px}}
@keyframes dt-shine{40%,100%{transform:translateX(120%)}}
.dt-body{padding:3.2rem 0 5rem}
.dt-body .dt-wrap{display:grid;grid-template-columns:minmax(0,1fr) 22rem;gap:2.6rem;align-items:start}
.dt-body .dt-wrap.wide{grid-template-columns:minmax(0,1fr) 24rem}
.dt-h2{margin:0 0 1rem;font-family:'Instrument Serif',serif;font-weight:400;font-size:clamp(2rem,4vw,2.9rem);line-height:1;letter-spacing:-.02em}.dt-h2 em{color:var(--indigo)}
.dt-sec+.dt-sec{margin-top:3.2rem}
.dt-prose{max-width:40rem;font-size:1.06rem;line-height:1.7;color:#3C4068;white-space:pre-line}
.dt-side{position:sticky;top:6rem}
.dt-card{--rx:0deg;--ry:0deg;--mx:50%;--my:50%;position:relative;overflow:hidden;padding:1.5rem;border-radius:1.5rem;background:#fff;border:2px solid var(--ink);box-shadow:8px 8px 0 var(--ink);transform:perspective(1000px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .25s ease-out}
.dt-card::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(14rem circle at var(--mx) var(--my),rgba(255,200,87,.35),transparent 60%)}.dt-card:hover::before{opacity:1}
.dt-card>*{position:relative}
.dt-card h3{margin:0;font:400 2rem/1 'Instrument Serif',serif}
.dt-note{margin:.2rem 0 1rem;font-size:.9rem;line-height:1.5;color:#5A5E80}
.dt-btn{display:inline-flex;align-items:center;justify-content:center;gap:.55rem;width:100%;padding:.9rem 1.2rem;border:2px solid var(--ink);border-radius:.9rem;background:var(--ink);color:#fff;font:600 .95rem Inter,sans-serif;text-decoration:none;cursor:pointer;transition:transform .2s,box-shadow .2s,background .2s}
.dt-btn+.dt-btn{margin-top:.6rem}
.dt-btn:hover{transform:translate(-2px,-2px);box-shadow:4px 4px 0 var(--indigo)}
.dt-btn.amber{background:var(--amber);color:var(--ink)}.dt-btn.amber:hover{box-shadow:4px 4px 0 var(--ink)}
.dt-btn.ghost{background:transparent;color:var(--ink)}.dt-btn.ghost:hover{background:#fff}
.dt-btn.sm{width:auto;padding:.5rem .9rem;font-size:.82rem;border-radius:.65rem}
.dt-btn.no{background:transparent;color:#C2415A;border-color:#C2415A}.dt-btn.no:hover{background:#C2415A;color:#fff;box-shadow:4px 4px 0 var(--ink)}
.dt-btn:disabled{opacity:.5;cursor:not-allowed;transform:none;box-shadow:none}
.dt-btn:focus-visible,.dt-in:focus-visible{outline:3px solid #6A63F5;outline-offset:2px}
.dt-in{display:block;width:100%;border:2px solid rgba(20,23,58,.2);border-radius:.9rem;background:#FFFDF6;padding:.8rem 1rem;font:500 .95rem Inter,sans-serif;color:var(--ink);transition:.2s;resize:vertical}
.dt-in:focus{outline:none;border-color:var(--ink);box-shadow:0 0 0 4px rgba(255,200,87,.55)}
.dt-lab{display:block;margin:1rem 0 .4rem;font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#5A5E80}
.dt-err{margin:.3rem 0 0;font-size:.85rem;color:#C2415A}
.dt-chip{display:inline-flex;align-items:center;padding:.4rem .85rem;border-radius:999px;border:2px solid var(--ink);background:#fff;font:600 .82rem Inter,sans-serif;transition:transform .2s,background .2s}.dt-chip:hover{transform:translateY(-3px) rotate(-2deg);background:var(--amber)}
.dt-empty{padding:1.8rem;border-radius:1.2rem;border:2px dashed rgba(20,23,58,.3);background:rgba(255,255,255,.6)}.dt-empty b{display:block;font:400 1.6rem 'Instrument Serif',serif}.dt-empty p{margin:.2rem 0 0;color:#5A5E80}
@media(max-width:960px){.dt-hero .dt-wrap{grid-template-columns:1fr}.dt-3d{display:none}.dt-body .dt-wrap,.dt-body .dt-wrap.wide{grid-template-columns:1fr}.dt-side{position:static}.dt-hero{padding:7rem 0 5rem}}
@media(prefers-reduced-motion:reduce){.dt-art *{animation:none!important}.dt-hero .orb,.dt-3d .face,.dt-3d .face::after{animation:none}.dt-card,.dt-3d .face{transition:none}}
`;

export const Wave = () => (
    <svg className="dt-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 60V30C240 0 480 0 720 22s480 22 720 -4V60z" /></svg>
);
