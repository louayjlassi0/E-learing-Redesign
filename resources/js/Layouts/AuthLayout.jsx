import { PERF_CSS, usePerf } from '@/Components/perf';
import { THEME_CSS, useTheme } from '@/Components/theme';
import { Head, Link } from '@inertiajs/react';
import Logo from '@/Components/Logo';
import Scene3D from '@/Components/Scene3D';

const CSS = `
.au-root{--ink:#14173A;--navy:#0E1230;--paper:#FBF6EA;--indigo:#4B45E8;--amber:#FFC857;--serif:'Instrument Serif',Georgia,serif;min-height:100vh;display:grid;grid-template-columns:1.05fr 1fr;background:var(--paper)}
.au-side{position:relative;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;justify-content:space-between;gap:2rem;padding:2.4rem 3.4rem 3rem;color:#FBF6EA;background:radial-gradient(120% 90% at 20% 0%,#1B2060 0%,var(--navy) 60%)}
.au-side .dots{position:absolute;inset:0;z-index:-1;background-image:radial-gradient(rgba(251,246,234,.16) 1.1px,transparent 1.2px);background-size:26px 26px;-webkit-mask-image:linear-gradient(180deg,#000,transparent 85%);mask-image:linear-gradient(180deg,#000,transparent 85%)}
.au-side .blob{position:absolute;z-index:-1;border-radius:50%;filter:blur(80px);opacity:.55;animation:au-drift 20s ease-in-out infinite}
.au-side .b1{width:340px;height:340px;right:-80px;top:-60px;background:#4B45E8}
.au-side .b2{width:300px;height:300px;left:-90px;bottom:-60px;background:#12857A;animation-delay:-9s}
.au-side .b3{width:220px;height:220px;right:18%;bottom:12%;background:#C77D0A;opacity:.35;animation-delay:-5s}
@keyframes au-drift{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,24px) scale(1.1)}}
.au-side .ribbon{position:absolute;inset:0;z-index:-1;width:100%;height:100%;opacity:.5}
.au-side .ribbon path{stroke-dasharray:1600;stroke-dashoffset:1600;animation:au-draw 3.2s .3s ease forwards}
@keyframes au-draw{to{stroke-dashoffset:0}}
.au-eyebrow{display:flex;align-items:center;gap:.7rem;margin:0 0 1rem;font:600 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:rgba(251,246,234,.65)}
.au-eyebrow i{width:2rem;height:2px;background:var(--amber)}
.au-h1{margin:0;font-family:var(--serif);font-weight:400;font-size:clamp(3rem,5.6vw,5.4rem);line-height:.94;letter-spacing:-.02em}
.au-h1 em{color:var(--amber)}
.au-lead{max-width:27rem;margin:1.1rem 0 0;color:rgba(251,246,234,.72);line-height:1.55}
.au-stage{position:relative;flex:1;min-height:21rem;perspective:1200px}
.au-canvas{position:absolute!important;inset:0}
.au-world{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(calc(-15deg + var(--py,0) * -8deg)) rotateY(calc(-26deg + var(--px,0) * 14deg));transition:transform .15s linear}
.au-obj{position:absolute;left:50%;top:50%;transform-style:preserve-3d}
.au-box{position:absolute;left:0;top:0;transform-style:preserve-3d}
.au-face{position:absolute;left:50%;top:50%;backface-visibility:hidden}
.au-wing{backface-visibility:visible}
.au-disc{position:absolute;left:50%;top:50%;width:340px;height:340px;margin:-170px 0 0 -170px;border-radius:50%;transform:translate3d(0,112px,0) rotateX(90deg);background:radial-gradient(closest-side,rgba(255,200,87,.22),transparent 70%);border:2px dashed rgba(255,200,87,.35)}
.au-float{animation:au-float 6s ease-in-out infinite}
@keyframes au-float{0%,100%{translate:0 -8px}50%{translate:0 10px}}
.au-spin{animation:au-spin 24s linear infinite}
@keyframes au-spin{to{transform:rotateY(360deg)}}
.au-orbit{animation:au-spin 11s linear infinite}
.au-tag{position:absolute;padding:.4rem .85rem;border-radius:999px;background:rgba(251,246,234,.1);border:1px solid rgba(251,246,234,.22);backdrop-filter:blur(6px);font:600 .72rem Inter,sans-serif;white-space:nowrap;animation:au-float 6s ease-in-out infinite}
.au-foot{position:relative;display:flex;gap:2rem;font-size:.82rem;color:rgba(251,246,234,.6)}
.au-foot b{display:block;font-family:var(--serif);font-weight:400;font-size:2rem;line-height:1;color:#FBF6EA}

/* form side */
.au-main{position:relative;isolation:isolate;display:grid;place-items:center;padding:2.5rem 1.5rem;overflow:hidden}
.au-main .dots{position:absolute;inset:0;z-index:-1;background-image:radial-gradient(rgba(20,23,58,.13) 1.1px,transparent 1.2px);background-size:26px 26px;-webkit-mask-image:linear-gradient(200deg,#000,transparent 65%);mask-image:linear-gradient(200deg,#000,transparent 65%)}
.au-main .blob{position:absolute;z-index:-1;border-radius:50%;filter:blur(70px);opacity:.5}
.au-main .m1{width:300px;height:300px;right:-90px;top:-70px;background:#C9C5FF}
.au-main .m2{width:280px;height:280px;left:-90px;bottom:-60px;background:#FFE0A3}
.au-card{position:relative;width:100%;max-width:27rem;padding:2.4rem 2.2rem 2rem;border-radius:2rem;background:rgba(255,255,255,.82);border:1px solid rgba(20,23,58,.09);box-shadow:0 40px 60px -40px rgba(20,23,58,.35);backdrop-filter:blur(8px);animation:au-up .6s cubic-bezier(.2,.8,.2,1) both}
@keyframes au-up{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
.au-card::before{content:'';position:absolute;left:2.2rem;right:2.2rem;top:0;height:3px;border-radius:0 0 3px 3px;background:linear-gradient(90deg,#4B45E8,#2EC4B6,#FFC857,#FF8FA3)}
.au-card h2{font-family:var(--serif)!important;font-weight:400!important;font-size:2.7rem!important;line-height:1!important;letter-spacing:-.02em;color:var(--ink)}
.au-card h2::after{content:'.';color:var(--indigo)}
.au-card .label{font-size:.78rem;letter-spacing:.04em;color:#3C4068}
.au-card .input{background:#fff;border:1.5px solid rgba(20,23,58,.14);border-radius:1rem;padding:.7rem .95rem;font-size:.92rem;color:var(--ink)}
.au-card .input:focus{border-color:var(--indigo);box-shadow:0 0 0 4px rgba(75,69,232,.18)}
.au-card .btn-primary{border-radius:999px;background:var(--ink);border-color:var(--ink);color:#FBF6EA;font-size:.95rem;padding:.8rem 1rem}
.au-card .btn-primary:hover{background:var(--indigo);border-color:var(--indigo);box-shadow:0 14px 26px -14px rgba(75,69,232,.8)}
.au-card .btn-primary::after{background:linear-gradient(110deg,transparent 30%,rgba(255,200,87,.5) 50%,transparent 70%)}
.au-card a.font-semibold{color:var(--indigo)}
.au-card input[type=checkbox]{accent-color:var(--indigo)}
.au-card input[type=radio]:checked + span{border-color:#4B45E8!important;background:#EEEDFF!important;box-shadow:0 0 0 3px rgba(75,69,232,.15)}
.au-card input[type=radio]+span{border-radius:1.1rem!important;transition:.2s}
.au-back{position:absolute;left:1.5rem;top:1.4rem;font-size:.82rem;font-weight:600;color:#5A5E80;text-decoration:none}
.au-back:hover{color:var(--indigo)}

@media(max-width:1023px){
  .au-root{grid-template-columns:1fr}
  .au-side{padding:1.6rem 1.5rem 2rem;gap:1rem}
  .au-stage,.au-foot,.au-lead{display:none}
  .au-h1{font-size:clamp(2.4rem,10vw,3.4rem)}
  .au-main{padding:1.5rem 1rem 3rem}
  .au-card{padding:2rem 1.5rem 1.6rem}
}
@media(prefers-reduced-motion:reduce){.au-root *{animation:none!important}.au-side .ribbon path{stroke-dashoffset:0!important}}
`;

export default function AuthLayout({ children }) {
    usePerf();
    useTheme();
    return (
        <div className="au-root">
            <Head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&display=swap" />
            </Head>
            <style>{CSS}{PERF_CSS}{THEME_CSS}</style>

            <section className="au-side" data-dark="1">
                <span className="dots" /><span className="blob b1" /><span className="blob b2" /><span className="blob b3" />
                <svg className="ribbon" viewBox="0 0 800 900" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M-20 760 C 160 560, 120 380, 330 400 S 560 640, 820 300" fill="none" stroke="#FFC857" strokeWidth="14" strokeLinecap="round" />
                </svg>

                <div>
                    <Link href={route('home')} className="group block w-fit"><Logo tone="light" /></Link>
                </div>

                <div>
                    <p className="au-eyebrow"><i />Courses · Internships · Teachers</p>
                    <h1 className="au-h1">Find your next <em>step.</em></h1>
                    <p className="au-lead">Courses taught by real teachers, and internship offers waiting for the students who finish them.</p>
                </div>

                <div className="au-stage" aria-hidden="true">
                    <Scene3D scene="hero" className="au-canvas" />
                    <span className="au-tag" style={{ left: '4%', top: '12%' }}>Lesson 3 of 12</span>
                    <span className="au-tag" style={{ right: '6%', top: '4%', animationDelay: '-2s' }}>Certificate ready</span>
                    <span className="au-tag" style={{ right: '10%', bottom: '14%', animationDelay: '-4s' }}>New offer</span>
                </div>

                <div className="au-foot">
                    <div><b>Learn</b>step by step</div>
                    <div><b>Certify</b>prove it</div>
                    <div><b>Apply</b>to real offers</div>
                </div>
            </section>

            <section className="au-main">
                <span className="dots" /><span className="blob m1" /><span className="blob m2" />
                <Link href={route('home')} className="au-back">← Back to site</Link>
                <div className="au-card">{children}</div>
            </section>
        </div>
    );
}
