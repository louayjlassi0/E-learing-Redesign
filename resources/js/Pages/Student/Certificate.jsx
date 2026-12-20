import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import Logo from '@/Components/Logo';
import { FONTS } from '@/Components/StudentKit';

const COLORS = ['#FFB938', '#6A63F5', '#2EC4B6', '#FF8FA3', '#FFC857'];
const BITS = Array.from({ length: 44 }, (_, i) => {
    const a = (i / 44) * Math.PI * 2 + (i % 3) * 0.4;
    const d = 140 + ((i * 53) % 220);
    return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.7 - 90, r: (i * 97) % 360, c: COLORS[i % 5], w: 6 + (i % 4) * 2, t: (i % 5) * 0.04 };
});

export default function Certificate({ student, course, teacher, lessons, date, code }) {
    const [run, setRun] = useState(0);
    return (
        <div className="ct-page">
            <Head title={`Certificate - ${course.title}`}><link rel="stylesheet" href={FONTS} /></Head>
            <style>{CSS}</style>

            <div className="ct-bg" aria-hidden="true"><i className="a" /><i className="b" /><i className="c" /><i className="d" /></div>

            <div className="ct-bar">
                <Link href={route('student.courses')} className="ct-link">← Back to my courses</Link>
                <span className="ct-acts">
                    <button type="button" className="ct-btn ghost" onClick={() => setRun((n) => n + 1)}>↻ Replay</button>
                    <button type="button" className="ct-btn" onClick={() => window.print()}>Print or save as PDF</button>
                </span>
            </div>

            <div className="ct-stage" key={run}>
                <section className="ct-cert" aria-label="Certificate of completion">
                    <span className="ct-shine" aria-hidden="true" />
                    <span className="co tl" /><span className="co tr" /><span className="co bl" /><span className="co br" />
                    <div className="ct-in">
                        <div className="rv" style={{ '--d': '.5s' }}><Logo /></div>
                        <p className="ct-k rv" style={{ '--d': '.65s' }}>Certificate of completion</p>
                        <p className="ct-s rv" style={{ '--d': '.8s' }}>This certifies that</p>
                        <h1 className="ct-name rv" style={{ '--d': '.95s' }}>{student.name ?? student}</h1>
                        <p className="ct-s rv" style={{ '--d': '1.15s' }}>has successfully completed all <b>{lessons}</b> lessons of the course</p>
                        <h2 className="ct-course rv" style={{ '--d': '1.3s' }}>{course.title}</h2>
                        <p className="ct-s rv" style={{ '--d': '1.45s' }}>taught by <b>{teacher.name ?? teacher}</b></p>
                        <div className="ct-meta">
                            <div className="rv" style={{ '--d': '1.6s' }}><small>Date</small><b>{date}</b></div>
                            <div className="ct-seal" aria-hidden="true">
                                <span className="wave" /><span className="wave w2" />
                                <span className="bits">{BITS.map((b, i) => <i key={i} style={{ '--x': `${b.x}px`, '--y': `${b.y}px`, '--r': `${b.r}deg`, background: b.c, width: b.w, height: b.w * 1.6, animationDelay: `${2.55 + b.t}s` }} />)}</span>
                                <span className="disc"><span className="rib l" /><span className="rib r" /><em>✓</em></span>
                            </div>
                            <div className="rv" style={{ '--d': '1.7s' }}><small>Certificate ID</small><b className="mono">{code}</b></div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

const CSS = `
.ct-page{position:relative;min-height:100vh;overflow:hidden;background:#FBF6EA;padding:1.2rem 1.2rem 3rem;font-family:Inter,system-ui,sans-serif;color:#14173A}
.ct-bg i{position:absolute;border-radius:50%;filter:blur(70px);opacity:.5;animation:ct-f 14s ease-in-out infinite}
.ct-bg .a{width:30rem;height:30rem;left:-8rem;top:-6rem;background:#C9C6FF}.ct-bg .b{width:26rem;height:26rem;right:-6rem;top:20%;background:#FFD98A;animation-delay:-5s}
.ct-bg .c{width:24rem;height:24rem;left:20%;bottom:-8rem;background:#BDEFE9;animation-delay:-9s}.ct-bg .d{width:14rem;height:14rem;right:25%;bottom:10%;background:#FFC1CC;animation-delay:-3s}
@keyframes ct-f{50%{transform:translate(30px,-24px) scale(1.08)}}
.ct-bar{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;max-width:62rem;margin:0 auto 1.4rem}
.ct-link{font-weight:700;font-size:.85rem;color:#4B45E8;text-decoration:none}.ct-link:hover{text-decoration:underline}
.ct-btn{border:0;border-radius:999px;padding:.75rem 1.3rem;background:#14173A;color:#fff;font:600 .88rem Inter,sans-serif;cursor:pointer;transition:.25s}.ct-btn:hover{background:#4B45E8;transform:translateY(-2px)}
.ct-stage{position:relative;z-index:1;perspective:1600px}
.ct-cert{position:relative;max-width:62rem;margin:0 auto;padding:.9rem;border-radius:1.6rem;background:linear-gradient(135deg,#FFE7A8,#E8A91F 50%,#FFD36B);box-shadow:0 50px 80px -40px rgba(20,23,58,.6);transform:rotateX(2deg);animation:ct-in 1s cubic-bezier(.2,.8,.2,1) both}
@keyframes ct-in{from{opacity:0;transform:translateY(30px) rotateX(10deg)}}
.ct-in{position:relative;display:grid;justify-items:center;gap:.5rem;padding:3rem clamp(1.2rem,6vw,4.5rem) 2.4rem;border-radius:1.1rem;background:#FFFCF3;border:2px solid #14173A;text-align:center;overflow:hidden}
.ct-in::before{content:'';position:absolute;inset:.6rem;border:1px solid rgba(20,23,58,.25);border-radius:.8rem;pointer-events:none}
.co{position:absolute;width:2.2rem;height:2.2rem;border:3px solid #E8A91F;z-index:2}
.co.tl{left:1.5rem;top:1.5rem;border-right:0;border-bottom:0;border-top-left-radius:.8rem}.co.tr{right:1.5rem;top:1.5rem;border-left:0;border-bottom:0;border-top-right-radius:.8rem}
.co.bl{left:1.5rem;bottom:1.5rem;border-right:0;border-top:0;border-bottom-left-radius:.8rem}.co.br{right:1.5rem;bottom:1.5rem;border-left:0;border-top:0;border-bottom-right-radius:.8rem}
.ct-k{margin:1.2rem 0 .4rem;font:600 .75rem 'JetBrains Mono',monospace;letter-spacing:.3em;text-transform:uppercase;color:#4B45E8}
.ct-s{margin:0;font-size:1rem;color:#3C4068}.ct-s b{color:#14173A}
.ct-name{margin:.2rem 0 .5rem;font:italic 400 clamp(3rem,9vw,6rem)/1 'Instrument Serif',Georgia,serif;color:#14173A;overflow-wrap:anywhere;background:linear-gradient(100deg,#14173A 30%,#4B45E8 50%,#14173A 70%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:ct-sh 6s linear infinite}
@keyframes ct-sh{to{background-position:-250% 0}}
.ct-course{margin:.3rem 0 .6rem;font:400 clamp(1.8rem,4.2vw,3rem)/1.05 'Instrument Serif',Georgia,serif}
.ct-meta{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:1rem;width:100%;margin-top:1.6rem;padding-top:1.4rem;border-top:1px dashed rgba(20,23,58,.3)}
.ct-meta small{display:block;font:600 .62rem 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#5A5E80}.ct-meta b{display:block;margin-top:.2rem;font-size:1rem}.ct-meta .mono{font:600 .9rem 'JetBrains Mono',monospace;overflow-wrap:anywhere}
.ct-meta>div:first-child{text-align:left}.ct-meta>div:last-child{text-align:right}
.ct-seal{position:relative;perspective:500px;width:6rem;height:6rem}
.rv{opacity:0;animation:ct-up .7s cubic-bezier(.2,.8,.2,1) var(--d,0s) forwards}
@keyframes ct-up{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.ct-btn.ghost{background:transparent;color:#14173A;box-shadow:inset 0 0 0 1.5px rgba(20,23,58,.35);margin-right:.5rem}.ct-btn.ghost:hover{background:#14173A;color:#fff}
.ct-acts{display:flex;gap:.5rem}
.ct-shine{position:absolute;inset:0;z-index:3;border-radius:1.6rem;overflow:hidden;pointer-events:none}
.ct-shine::after{content:'';position:absolute;top:-20%;bottom:-20%;width:30%;left:-40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);transform:skewX(-18deg);animation:ct-sw 1.3s ease-out 3.1s both}
@keyframes ct-sw{to{left:130%}}
.ct-cert{animation:ct-in 1s cubic-bezier(.2,.8,.2,1) both,ct-thud .5s cubic-bezier(.3,1.6,.5,1) 2.5s}
@keyframes ct-thud{0%{transform:rotateX(2deg) translateY(0)}30%{transform:rotateX(2deg) translateY(7px) scale(.995)}100%{transform:rotateX(2deg)}}
.ct-seal .disc{opacity:0;animation:ct-stamp .55s cubic-bezier(.5,0,.8,.4) 2s forwards,ct-sp 7s ease-in-out 3.2s infinite}
@keyframes ct-stamp{0%{opacity:0;transform:scale(3.2) rotate(-28deg)}70%{opacity:1;transform:scale(.88) rotate(3deg)}100%{opacity:1;transform:scale(1) rotate(0)}}
.ct-seal .wave{position:absolute;inset:0;border-radius:50%;border:3px solid #E8A91F;opacity:0;animation:ct-wv 1.1s ease-out 2.5s}
.ct-seal .wave.w2{animation-delay:2.7s;border-color:#6A63F5}
@keyframes ct-wv{0%{opacity:.9;transform:scale(.9)}100%{opacity:0;transform:scale(3.4)}}
.ct-seal .bits{position:absolute;left:50%;top:50%;pointer-events:none}
.ct-seal .bits i{position:absolute;border-radius:2px;opacity:0;animation:ct-bit 1.9s cubic-bezier(.1,.7,.3,1) forwards}
@keyframes ct-bit{0%{opacity:1;transform:translate(0,0) rotate(0)}60%{opacity:1}100%{opacity:0;transform:translate(var(--x),calc(var(--y) + 180px)) rotate(calc(var(--r) * 3))}}
.ct-seal .disc{position:relative;display:grid;place-items:center;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 30% 25%,#FFF1B8,#FFB938 55%,#C98200);box-shadow:inset 0 0 0 5px rgba(255,255,255,.35),inset 0 0 0 9px rgba(160,100,0,.35),0 14px 20px -10px rgba(120,70,0,.7);transform-style:preserve-3d}
.ct-seal em{font:700 2.4rem Inter;font-style:normal;color:#14173A}
.ct-seal .rib{position:absolute;bottom:-1.4rem;width:1.6rem;height:2.6rem;background:#4B45E8;z-index:-1;clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)}.ct-seal .rib.l{left:1.1rem;transform:rotate(12deg)}.ct-seal .rib.r{right:1.1rem;transform:rotate(-12deg);background:#6A63F5}
@keyframes ct-sp{0%,100%{transform:rotateY(-24deg)}50%{transform:rotateY(24deg)}}
@media(max-width:640px){.ct-meta{grid-template-columns:1fr;justify-items:center}.ct-meta>div{text-align:center!important}.ct-seal{order:-1}.ct-in{padding-top:2.4rem}}
@media(prefers-reduced-motion:reduce){.ct-bg i,.ct-name,.ct-cert,.ct-shine,.ct-seal .wave,.ct-seal .bits{animation:none!important;display:none}.rv,.ct-seal .disc{animation:none!important;opacity:1}}
@media print{
 @page{size:landscape;margin:8mm}
 .ct-bar,.ct-bg{display:none!important}
 .ct-page{background:#fff;padding:0;min-height:0}
 .ct-cert{animation:none;transform:none;box-shadow:none;-webkit-print-color-adjust:exact;print-color-adjust:exact}
 .ct-name{animation:none;background:none;color:#14173A;-webkit-text-fill-color:#14173A}
 .ct-seal .disc{animation:none;transform:none;opacity:1}
 .rv{animation:none;opacity:1}
 .ct-shine,.ct-seal .wave,.ct-seal .bits{display:none}
}
`;
