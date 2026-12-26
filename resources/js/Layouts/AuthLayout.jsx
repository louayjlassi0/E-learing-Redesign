import { PERF_CSS, usePerf } from '@/Components/perf';
import { THEME_CSS, ThemeToggle, useTheme } from '@/Components/theme';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import Logo from '@/Components/Logo';
import IdCard from '@/Components/IdCard';

/**
 * Shared frame for sign in, register, forgot / reset / confirm password and verify email.
 * `card` is passed straight to the ID card on the right; each page fills it from its own form.
 * `caption` is the line under the card.
 */
export default function AuthLayout({ children, card = {}, caption = 'Drag the card to swing it. Click it to flip it.' }) {
    usePerf();
    useTheme();
    return (
        <div className="au-root">
            <Head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&display=swap" />
            </Head>
            <style>{CSS}{PERF_CSS}{THEME_CSS}</style>

            <section className="au-main">
                <div className="au-top">
                    <Link href={route('home')} className="group block w-fit"><Logo compact /></Link>
                    <div className="au-tools">
                        <Link href={route('home')} className="au-back">← Back to site</Link>
                        <ThemeToggle />
                    </div>
                </div>
                <div className="au-form">{children}</div>
            </section>

            <section className="au-stage" data-dark="1">
                <span className="au-rules" /><span className="au-glow g1" /><span className="au-glow g2" />
                <div className="au-hang"><IdCard {...card} /></div>
                <p className="au-cap">{caption}</p>
            </section>
        </div>
    );
}

/* Password input with a Show button. `onActive` tells the page when the field has focus, so the card can flip. */
export function PasswordInput({ id, value, onChange, onActive, invalid, ...rest }) {
    const [show, setShow] = useState(false);
    return (
        <div className="au-pw"
            onFocus={() => onActive?.(true)}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) onActive?.(false); }}>
            <input id={id} type={show ? 'text' : 'password'} value={value} required aria-invalid={invalid ? true : undefined}
                className={`input${invalid ? ' bad' : ''}`} onChange={(e) => onChange(e.target.value)} {...rest} />
            <button type="button" onClick={() => setShow(!show)} aria-pressed={show}>{show ? 'Hide' : 'Show'}</button>
        </div>
    );
}

const CSS = `
.au-root{min-height:100vh;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);background:#FBF6EA;color:#14173A}
.au-main{position:relative;display:flex;flex-direction:column;padding:1.6rem clamp(1.2rem,5vw,4rem) 3rem}
.au-top{display:flex;align-items:center;justify-content:space-between;gap:1rem}
.au-tools{display:flex;align-items:center;gap:.9rem}
.au-back{font-size:.82rem;font-weight:600;color:#5A5E80;text-decoration:none;white-space:nowrap}.au-back:hover{color:#4B45E8}
.au-form{width:100%;max-width:27rem;margin:auto;padding-top:2.2rem;animation:au-up .6s cubic-bezier(.2,.8,.2,1) both}
@keyframes au-up{from{opacity:0;transform:translateY(16px)}}
.au-form h2{margin:0;font:400 clamp(2.7rem,5vw,3.8rem)/.98 'Instrument Serif',Georgia,serif;letter-spacing:-.025em;color:#14173A}
.au-form h2 em{color:#4B45E8}
.au-form .au-sub{margin:.8rem 0 0;line-height:1.55;color:#5A5E80}
.au-form form{margin-top:1.8rem}
.au-form .label{font-size:.68rem;font-family:'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#5A5E80}
.au-form .input{width:100%;background:#fff;border:0;border-bottom:2px solid rgba(20,23,58,.18);border-radius:.8rem .8rem .2rem .2rem;padding:.8rem .95rem;font-size:.95rem;color:#14173A;box-shadow:none;transition:border-color .2s,box-shadow .2s}
.au-form .input:focus{outline:none;border-bottom-color:#4B45E8;box-shadow:0 8px 20px -12px rgba(75,69,232,.6)}
.au-form .input.bad{border-bottom-color:#C2415A}
.au-pw{position:relative}.au-pw .input{padding-right:4.2rem}
.au-pw button{position:absolute;right:.7rem;top:0;bottom:0;border:0;background:none;font-size:.8rem;font-weight:700;color:#5A5E80;cursor:pointer}.au-pw button:hover{color:#4B45E8}
.au-go{position:relative;display:flex;width:100%;align-items:center;justify-content:space-between;margin-top:.4rem;padding:.55rem .55rem .55rem 1.4rem;border:0;border-radius:99px;background:#4B45E8;color:#fff;font-weight:700;font-size:.98rem;cursor:pointer;transition:transform .25s,box-shadow .25s}
.au-go i{display:grid;place-items:center;width:2.5rem;height:2.5rem;border-radius:50%;background:#FFC857;color:#4A2F00;font-style:normal;transition:transform .3s}
.au-go:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 16px 26px -14px rgba(75,69,232,.9)}.au-go:hover:not(:disabled) i{transform:rotate(-45deg)}
.au-go:disabled{opacity:.6;cursor:wait}
.au-alt{margin:1.6rem 0 0;text-align:center;font-size:.92rem;color:#5A5E80}
.au-link{border:0;background:none;padding:0;font:inherit;font-weight:700;color:#4B45E8;cursor:pointer}.au-link:hover{text-decoration:underline}
.au-note{margin-top:1.3rem;padding:.8rem 1rem;border-radius:.9rem;border-left:4px solid #0F766E;background:#E3F6F2;font-size:.9rem;font-weight:600;color:#0B4F49}
.au-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.6rem;margin:-.4rem 0 1.2rem;font-size:.86rem}
.au-check{display:flex;align-items:center;gap:.5rem;color:#5A5E80}.au-check input{accent-color:#4B45E8;border-radius:.3rem}

.au-stage{position:sticky;top:0;height:100vh;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;align-items:center;background:radial-gradient(110% 80% at 50% 0%,#232870 0%,#0E1230 65%)}
.au-rules{position:absolute;inset:0;z-index:-1;background-image:linear-gradient(rgba(255,255,255,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.055) 1px,transparent 1px);background-size:44px 44px;-webkit-mask-image:radial-gradient(closest-side,#000,transparent);mask-image:radial-gradient(closest-side,#000,transparent)}
.au-glow{position:absolute;z-index:-1;width:320px;height:320px;border-radius:50%;filter:blur(90px);opacity:.45}
.au-glow.g1{left:-80px;bottom:-60px;background:#12857A}.au-glow.g2{right:-90px;top:30%;background:#4B45E8}
.au-hang{--strap:clamp(56px,calc(50vh - 240px),240px);width:100%}
.au-cap{position:absolute;bottom:1.4rem;left:1rem;right:1rem;margin:0;text-align:center;font:400 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.06em;color:#B9BEE0}

html[data-theme="dark"] .au-go i{background:#FFC857 !important;color:#4A2F00 !important}
@media(max-width:1023px){
  .au-root{display:flex;flex-direction:column}
  .au-main{display:contents}
  .au-top{order:1;padding:1rem 1.1rem}
  .au-stage{order:2}
  .au-form{order:3;margin:0 auto;padding:1.8rem 1.1rem 3rem;max-width:29rem}
  .au-stage{position:relative;height:auto;padding-bottom:1.6rem}
  .au-hang{--strap:36px;zoom:.62}
  .au-cap,.au-glow{display:none}
  .au-back{display:none}
}
@media(prefers-reduced-motion:reduce){.au-form{animation:none}}
`;
