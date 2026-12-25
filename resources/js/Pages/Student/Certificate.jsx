import { useId, useRef, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import Logo from '@/Components/Logo';
import { FONTS } from '@/Components/StudentKit';

/* An engraved "bond paper" certificate: guilloche line work, a punched ticket stub and a foil seal. */

const COLORS = ['#FFB938', '#6A63F5', '#2EC4B6', '#FF8FA3', '#FFC857'];
const BURST = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    const d = 70 + ((i * 47) % 140);
    return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.65 - 20, r: (i * 83) % 360, c: COLORS[i % 5], w: 5 + (i % 3) * 2, t: (i % 4) * 0.03 };
});

/* The interwoven rings printed on banknotes: the same wavy circle, turned a little each time. */
function ring(R, amp, waves, phase, c = 200) {
    const pts = [];
    for (let i = 0; i <= 360; i += 1) {
        const t = (i / 360) * Math.PI * 2;
        const r = R + amp * Math.cos(waves * t + phase);
        pts.push(`${(c + r * Math.cos(t)).toFixed(1)} ${(c + r * Math.sin(t)).toFixed(1)}`);
    }
    return `M${pts.join('L')}Z`;
}
const ROSETTE = [
    ...Array.from({ length: 6 }, (_, k) => ring(172, 22, 18, (k / 6) * Math.PI * 2)),
    ...Array.from({ length: 5 }, (_, k) => ring(118, 20, 12, (k / 5) * Math.PI * 2)),
    ...Array.from({ length: 4 }, (_, k) => ring(66, 16, 8, (k / 4) * Math.PI * 2)),
];

function Rosette({ className }) {
    return (
        <svg viewBox="0 0 400 400" className={className} aria-hidden="true">
            {ROSETTE.map((d, i) => <path key={i} d={d} pathLength="1" fill="none" stroke="currentColor" strokeWidth=".7" style={{ '--i': i }} />)}
        </svg>
    );
}

/* Braided frame: a repeating tile of crossing waves along each side. */
function Braid() {
    const id = `br${useId().replace(/:/g, '')}`;
    const wave = (p, a) => {
        let d = '';
        for (let x = 0; x <= 40; x += 2) d += `${x ? 'L' : 'M'}${x} ${(9 + a * Math.sin((x / 40) * Math.PI * 2 + p)).toFixed(2)}`;
        return d;
    };
    const lines = [0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={wave((k / 6) * Math.PI * 2, 6.5)} fill="none" stroke="#3B35C4" strokeWidth=".75" />);
    return (
        <svg className="gx-braid" width="100%" height="100%" aria-hidden="true">
            <defs>
                <pattern id={`${id}h`} width="40" height="18" patternUnits="userSpaceOnUse">{lines}</pattern>
                <pattern id={`${id}v`} width="40" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">{lines}</pattern>
            </defs>
            <rect x="0" y="0" width="100%" height="18" fill={`url(#${id}h)`} />
            <svg x="0" y="100%" overflow="visible"><rect x="0" y="-18" width="100%" height="18" fill={`url(#${id}h)`} /></svg>
            <rect x="0" y="0" width="18" height="100%" fill={`url(#${id}v)`} />
            <svg x="100%" y="0" overflow="visible"><rect x="-18" y="0" width="18" height="100%" fill={`url(#${id}v)`} /></svg>
        </svg>
    );
}

/* Graduation cap, same drawing style as the one on the home page */
function Cap() {
    return (
        <svg viewBox="60 -54 276 160" aria-hidden="true">
            <defs>
                <linearGradient id="ct-board" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4A52A8" /><stop offset=".45" stopColor="#252B6B" /><stop offset="1" stopColor="#121540" /></linearGradient>
                <linearGradient id="ct-skull" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0E1138" /><stop offset=".4" stopColor="#343B8A" /><stop offset="1" stopColor="#0B0D2C" /></linearGradient>
                <radialGradient id="ct-gold" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FFF3C4" /><stop offset=".5" stopColor="#FFC247" /><stop offset="1" stopColor="#B97400" /></radialGradient>
            </defs>
            <path d="M134 8 C132 38 138 52 142 56 Q200 86 258 56 C262 52 268 38 266 8 Z" fill="url(#ct-skull)" />
            <path d="M142 47 Q200 76 258 47" fill="none" stroke="#4C54A6" strokeWidth="3" opacity=".8" />
            <path d="M68 0 L200 46 L332 0 L332 9 L200 56 L68 9 Z" fill="#0B0E2E" />
            <path d="M200 -46 L332 0 L200 46 L68 0 Z" fill="url(#ct-board)" stroke="#6B73C9" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M80 0 L200 -42 L320 0" fill="none" stroke="#fff" strokeWidth="1.5" opacity=".25" />
            <path d="M200 0 C244 -6 292 0 312 8 C320 14 319 30 319 50" fill="none" stroke="#FFC247" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="200" cy="0" rx="12" ry="7" fill="url(#ct-gold)" />
            <g className="ct-tassel">
                {[-9, -6.5, -4, -1.5, 1.5, 4, 6.5, 9].map((o, i) => (
                    <path key={o} d={`M${319 + o * 0.35} 60 Q${319 + o * 0.9} 76 ${319 + o * 1.35} ${94 + (i % 3) * 2}`} fill="none" stroke={i % 2 ? '#FFC247' : '#E59A10'} strokeWidth="2.4" strokeLinecap="round" />
                ))}
                <rect x="312" y="50" width="14" height="13" rx="5" fill="url(#ct-gold)" />
            </g>
        </svg>
    );
}

export default function Certificate({ student, course, teacher, lessons, date, code }) {
    const [run, setRun] = useState(0);
    const cert = useRef(null);
    const name = student.name ?? student;
    const by = teacher.name ?? teacher;

    // The sheet leans toward the pointer and the foil changes colour with it
    const move = (e) => {
        const el = cert.current;
        if (!el || e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const r = el.getBoundingClientRect();
        const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        el.style.setProperty('--x', x.toFixed(3));
        el.style.setProperty('--y', y.toFixed(3));
    };
    const leave = () => { cert.current?.style.removeProperty('--x'); cert.current?.style.removeProperty('--y'); };

    return (
        <div className="gx-page" onPointerMove={move} onPointerLeave={leave}>
            <Head title={`Certificate - ${course.title}`}><link rel="stylesheet" href={FONTS} /></Head>
            <style>{CSS}</style>

            <div className="gx-bar">
                <Link href={route('student.courses')} className="gx-link">← Back to my courses</Link>
                <span className="gx-acts">
                    <button type="button" className="gx-btn ghost" onClick={() => setRun((n) => n + 1)}>↻ Replay</button>
                    <button type="button" className="gx-btn" onClick={() => window.print()}>Print or save as PDF</button>
                </span>
            </div>
            <p className="gx-cheer">You finished it, <em>{String(name).split(' ')[0]}.</em></p>

            <div className="gx-stage" key={run}>
                <div className="gx-hold">
                    <section ref={cert} className="gx-cert" aria-label="Certificate of completion">
                        <aside className="gx-stub">
                            <Rosette className="gx-stubrose" />
                            <div className="gx-logo"><Logo tone="light" iconOnly /></div>
                            <p className="gx-vert">Stepwise</p>
                            <p className="gx-count"><b>{lessons}</b><span>{lessons === 1 ? 'lesson' : 'lessons'}<br />completed</span></p>
                        </aside>

                        <div className="gx-paper">
                            <Braid />
                            <Rosette className="gx-rose" />
                            <p className="gx-micro" aria-hidden="true">{`${String(code)} · STEPWISE · `.repeat(14)}</p>

                            <div className="gx-body">
                                <p className="gx-kind">Certificate of completion</p>
                                <p className="gx-small">awarded to</p>
                                <h1 className="gx-name">{name}</h1>
                                <svg className="gx-flourish" viewBox="0 0 300 24" aria-hidden="true">
                                    <path pathLength="1" d="M4 14 C60 2 92 24 138 12 C152 8 160 2 150 2 C138 2 140 22 162 14 C208 0 240 22 296 8" fill="none" stroke="#E0A21B" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                                <p className="gx-small">for completing every lesson of</p>
                                <h2 className="gx-course">{course.title}</h2>
                            </div>

                            <div className="gx-foot">
                                <div className="gx-sign"><b>{by}</b><span>Teacher</span></div>
                                <div className="gx-facts">
                                    <p><span>Date</span><b>{date}</b></p>
                                    <p><span>Certificate ID</span><b className="mono">{code}</b></p>
                                </div>
                                <div className="gx-seal" aria-hidden="true">
                                    <span className="tail l" /><span className="tail r" />
                                    <span className="foil"><Rosette className="gx-sealrose" /><em>✓</em></span>
                                </div>
                            </div>
                        </div>
                        <span className="gx-sheen" aria-hidden="true" />
                    </section>

                    <span className="gx-drop" aria-hidden="true">
                        <span className="pop">{BURST.map((b, i) => <i key={i} style={{ '--x': `${b.x}px`, '--y': `${b.y}px`, '--r': `${b.r}deg`, background: b.c, width: b.w, height: b.w * 1.6, animationDelay: `${1.45 + b.t}s` }} />)}</span>
                        <span className="cap"><Cap /></span>
                    </span>
                </div>
            </div>
        </div>
    );
}

const CSS = `
.gx-page{min-height:100vh;overflow:hidden;padding:1.2rem 1.2rem 3.5rem;font-family:Inter,system-ui,sans-serif;color:#F6F1DF;
  background:radial-gradient(60rem 40rem at 50% 45%,#2A2F6E 0%,#141843 45%,#0A0C24 100%)}
.gx-page *{box-sizing:border-box}
.gx-bar{display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;max-width:66rem;margin:0 auto}
.gx-link{color:#FFD77A;font-weight:700;font-size:.85rem;text-decoration:none}.gx-link:hover{text-decoration:underline}
.gx-acts{display:flex;gap:.5rem}
.gx-btn{border:0;border-radius:999px;padding:.75rem 1.3rem;background:#FFC857;color:#14173A;font:700 .86rem Inter,sans-serif;cursor:pointer;transition:transform .25s,background .25s}
.gx-btn:hover{transform:translateY(-2px);background:#FFD77A}
.gx-btn.ghost{background:transparent;color:#F6F1DF;box-shadow:inset 0 0 0 1.5px rgba(246,241,223,.35)}.gx-btn.ghost:hover{background:rgba(246,241,223,.12)}
.gx-cheer{margin:1.6rem 0 2rem;text-align:center;font:400 clamp(1.8rem,4vw,2.8rem)/1.1 'Instrument Serif',Georgia,serif}
.gx-cheer em{color:#FFC857}
.gx-stage{perspective:1800px}
.gx-hold{position:relative;max-width:66rem;margin:0 auto;animation:gx-in 1.1s cubic-bezier(.2,.8,.2,1) both}
@keyframes gx-in{from{opacity:0;transform:translateY(60px) rotateX(24deg) scale(.94)}}
.gx-cert{--x:.5;--y:.5;container-type:inline-size;position:relative;display:flex;aspect-ratio:297/200;width:100%;border-radius:14px;overflow:hidden;color:#14173A;background:#FBF6E6;
  box-shadow:0 60px 90px -45px rgba(0,0,0,.85),0 0 0 1px rgba(255,215,122,.35);
  transform:rotateX(calc((var(--y) - .5) * -5deg)) rotateY(calc((var(--x) - .5) * 7deg));transition:transform .25s ease-out;-webkit-print-color-adjust:exact;print-color-adjust:exact}

/* stub */
.gx-stub{position:relative;flex:0 0 17%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:3.2cqw 1cqw;overflow:hidden;color:#FBF6E6;
  background:linear-gradient(165deg,#3B35C4,#14173A 75%);border-right:.35cqw dashed #FBF6E6}
.gx-stubrose{position:absolute;width:190%;left:-45%;top:28%;color:#8A84FF;opacity:.35}
.gx-logo,.gx-vert,.gx-count{position:relative}
.gx-logo>*{transform:scale(1.25)}
.gx-vert{margin:0;writing-mode:vertical-rl;transform:rotate(180deg);font:italic 400 6.4cqw/1 'Instrument Serif',Georgia,serif;color:#FFC857;letter-spacing:.02em}
.gx-count{margin:0;text-align:center}
.gx-count b{display:block;font:400 5.2cqw/1 'Instrument Serif',Georgia,serif}
.gx-count span{display:block;margin-top:.5cqw;font:600 1cqw/1.5 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;opacity:.8}

/* paper */
.gx-paper{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;padding:5cqw 5cqw 3.6cqw}
.gx-braid{position:absolute;inset:1.2cqw;width:calc(100% - 2.4cqw);height:calc(100% - 2.4cqw);overflow:hidden}
.gx-rose{position:absolute;left:50%;top:44%;width:54cqw;height:54cqw;margin:-27cqw 0 0 -27cqw;color:#C9971F;opacity:.2}
.gx-rose path{stroke-dasharray:1;animation:gx-draw 2.4s cubic-bezier(.4,0,.2,1) calc(.4s + var(--i) * .07s) both}
@keyframes gx-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.gx-micro{position:absolute;left:4cqw;right:4cqw;top:3.4cqw;margin:0;overflow:hidden;white-space:nowrap;font:600 .62cqw 'JetBrains Mono',monospace;letter-spacing:.2em;color:#3B35C4;opacity:.6}
.gx-body{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.gx-kind{margin:0 0 1.6cqw;font:600 1.35cqw 'JetBrains Mono',monospace;letter-spacing:.42em;text-transform:uppercase;color:#3B35C4}
.gx-small{margin:0;font:italic 400 1.9cqw 'Instrument Serif',Georgia,serif;color:#5A5E80}
.gx-name{margin:.4cqw 0 0;max-width:100%;overflow-wrap:anywhere;font:italic 400 8cqw/1 'Instrument Serif',Georgia,serif;animation:gx-up .9s .9s both}
.gx-flourish{width:36cqw;margin:.2cqw 0 1cqw}
.gx-flourish path{stroke-dasharray:1;animation:gx-draw 1.3s 1.5s cubic-bezier(.4,0,.2,1) both}
.gx-course{margin:.7cqw 0 0;max-width:100%;overflow-wrap:anywhere;font:400 3.8cqw/1.08 'Instrument Serif',Georgia,serif;animation:gx-up .9s 1.2s both}
@keyframes gx-up{from{opacity:0;transform:translateY(14px)}}
.gx-foot{position:relative;display:grid;grid-template-columns:1fr auto auto;align-items:end;gap:3cqw}
.gx-sign b{display:block;padding:0 1cqw .5cqw;width:fit-content;min-width:18cqw;border-bottom:1px solid #14173A;font:italic 400 2.9cqw/1.1 'Instrument Serif',Georgia,serif}
.gx-sign span,.gx-facts span{display:block;margin-top:.5cqw;font:600 .9cqw 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#5A5E80}
.gx-facts{display:grid;gap:.8cqw;text-align:right}.gx-facts p{margin:0}.gx-facts span{margin:0 0 .2cqw}
.gx-facts b{font-size:1.35cqw}.gx-facts .mono{font:600 1.25cqw 'JetBrains Mono',monospace}

/* foil seal */
.gx-seal{position:relative;width:12cqw;height:12cqw;animation:gx-stamp .6s cubic-bezier(.5,0,.8,.4) 2.1s both}
@keyframes gx-stamp{0%{opacity:0;transform:scale(2.8) rotate(-30deg)}70%{opacity:1;transform:scale(.9) rotate(4deg)}100%{opacity:1;transform:none}}
.gx-seal .foil{position:absolute;inset:0;display:grid;place-items:center;border-radius:50%;overflow:hidden;
  background:conic-gradient(from calc(var(--x) * 300deg + var(--y) * 120deg),#FFE7A8,#FF9FB4,#B9A8FF,#8FE9DD,#FFE7A8,#E9A91F,#FFF3C4,#FF9FB4,#FFE7A8);
  box-shadow:inset 0 0 0 .5cqw rgba(255,255,255,.55),0 1cqw 1.6cqw -.8cqw rgba(60,40,0,.6)}
.gx-sealrose{position:absolute;inset:4%;width:92%;height:92%;color:#14173A;opacity:.42}
.gx-seal em{position:relative;display:grid;place-items:center;width:4.6cqw;height:4.6cqw;border-radius:50%;background:#14173A;color:#FFD77A;font:700 2.4cqw Inter,sans-serif;font-style:normal}
.gx-seal .tail{position:absolute;bottom:-2.6cqw;width:3cqw;height:6cqw;background:#3B35C4;clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%)}
.gx-seal .tail.l{left:2.6cqw;transform:rotate(16deg)}.gx-seal .tail.r{right:2.6cqw;transform:rotate(-16deg);background:#6A63F5}
.gx-sheen{position:absolute;inset:0;pointer-events:none;background:radial-gradient(40cqw circle at calc(var(--x) * 100%) calc(var(--y) * 100%),rgba(255,255,255,.28),transparent 70%)}

/* cap and confetti */
.gx-drop{position:absolute;z-index:5;left:-3.4rem;top:-3.8rem;width:12rem;pointer-events:none}
.gx-drop .cap{display:block;transform:rotate(-14deg);filter:drop-shadow(0 16px 12px rgba(0,0,0,.45));animation:gx-cap 1s cubic-bezier(.45,0,.7,1) .7s both}
.gx-drop svg{display:block;width:100%;height:auto;overflow:visible}
@keyframes gx-cap{0%{opacity:0;transform:translateY(-70vh) rotate(200deg)}12%{opacity:1}72%{transform:translateY(0) rotate(-20deg) scale(1.04,.94)}84%{transform:translateY(-22px) rotate(-8deg)}100%{opacity:1;transform:translateY(0) rotate(-14deg)}}
.ct-tassel{transform-box:fill-box;transform-origin:50% 0;animation:gx-swing 1.6s ease-in-out 1.4s 3}
@keyframes gx-swing{25%{transform:rotate(14deg)}75%{transform:rotate(-9deg)}}
.gx-drop .pop{position:absolute;left:50%;top:55%}
.gx-drop .pop i{position:absolute;border-radius:2px;opacity:0;animation:gx-bit 1.6s cubic-bezier(.1,.7,.3,1) forwards}
@keyframes gx-bit{0%{opacity:1;transform:none}60%{opacity:1}100%{opacity:0;transform:translate(var(--x),calc(var(--y) + 170px)) rotate(calc(var(--r) * 3))}}

/* phones: the sheet stands upright and the stub becomes a band on top */
@media screen and (max-width:700px){
  .gx-cert{flex-direction:column;aspect-ratio:auto;transform:none}
  .gx-stub{flex:none;flex-direction:row;padding:4cqw 6cqw;border-right:0;border-bottom:2px dashed #FBF6E6}
  .gx-vert{writing-mode:horizontal-tb;transform:none;font-size:10cqw}
  .gx-count b{font-size:8cqw}.gx-count span{font-size:2.3cqw}
  .gx-stubrose{width:60%;left:20%;top:-60%}
  .gx-paper{padding:12cqw 8cqw 10cqw}
  .gx-micro{top:8cqw;left:8cqw;right:8cqw;font-size:1.6cqw}
  .gx-rose{width:100cqw;height:100cqw;margin:-50cqw 0 0 -50cqw}
  .gx-kind{font-size:3cqw;letter-spacing:.24em;margin-bottom:5cqw}
  .gx-small{font-size:4.6cqw}.gx-name{font-size:14cqw}.gx-flourish{width:66cqw;margin-bottom:3cqw}.gx-course{font-size:8cqw;margin-top:2cqw}
  .gx-foot{grid-template-columns:1fr;justify-items:center;gap:6cqw;margin-top:9cqw;text-align:center}
  .gx-sign b{margin:0 auto;font-size:6.4cqw;min-width:44cqw}
  .gx-sign span,.gx-facts span{font-size:2.4cqw}
  .gx-facts{text-align:center;gap:3cqw}.gx-facts b{font-size:3.8cqw}.gx-facts .mono{font-size:3.4cqw}
  .gx-seal{order:-1;width:28cqw;height:28cqw;margin-bottom:4cqw}
  .gx-seal em{width:11cqw;height:11cqw;font-size:6cqw}
  .gx-seal .tail{width:7cqw;height:14cqw;bottom:-6cqw}.gx-seal .tail.l{left:6cqw}.gx-seal .tail.r{right:6cqw}
  .gx-drop{width:7.5rem;left:-1.2rem;top:-2.6rem}
}
@media(prefers-reduced-motion:reduce){.gx-hold,.gx-rose path,.gx-name,.gx-course,.gx-flourish path,.gx-seal,.gx-drop .cap,.ct-tassel{animation:none!important}.gx-drop .pop{display:none}}
@media print{
  @page{size:A4 landscape;margin:8mm}
  html,body{background:#fff!important}
  .gx-bar,.gx-cheer,.gx-drop,.gx-sheen{display:none!important}
  .gx-page{min-height:0;padding:0;background:#fff;overflow:visible}
  .gx-hold{max-width:none;width:270mm;animation:none}
  .gx-cert{transform:none!important;box-shadow:none;border:1px solid #C9971F;break-inside:avoid}
  .gx-rose path,.gx-name,.gx-course,.gx-flourish path,.gx-seal{animation:none!important}
}
`;
