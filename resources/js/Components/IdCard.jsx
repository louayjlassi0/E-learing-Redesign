import { useEffect, useRef, useState } from 'react';

/* The Stepwise ID card. It hangs on a lanyard, swings when dragged, and flips to show its back.
   Used by the sign-in pages and by the profile page. All card surfaces use saturated colours with
   white text, so the card looks the same in light and dark mode. */

const ROLE = {
    student: ['Student', '#4B45E8', '#2F2AA8'],
    teacher: ['Teacher', '#0F766E', '#0A4F4A'],
    admin: ['Admin', '#B4335A', '#7A1F3C'],
    member: ['Member', '#3B3FA8', '#1F2266'],
};

const initials = (name) => (name || '').trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();

export function scorePassword(p) {
    if (!p) return [0, 'Type a password'];
    if (p.length < 8) return [1, `${8 - p.length} more character${8 - p.length > 1 ? 's' : ''} needed`];
    const extra = [p.length >= 12, /[a-z]/.test(p) && /[A-Z]/.test(p), /\d|[^A-Za-z0-9]/.test(p)].filter(Boolean).length;
    return [Math.min(4, 2 + extra - (extra > 2 ? 1 : 0)), ['Okay', 'Good', 'Strong', 'Strong'][extra]];
}

function Bars() {
    const w = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 1, 1, 4, 2, 1, 3];
    let x = 0;
    return (
        <svg className="idc-bars" viewBox="0 0 80 20" preserveAspectRatio="none" aria-hidden="true">
            {w.map((n, i) => { const r = i % 2 === 0 ? <rect key={i} x={x} y="0" width={n} height="20" fill="#fff" /> : null; x += n + (i % 2 ? 0 : 0.6); return r; })}
        </svg>
    );
}

export default function IdCard({ name, email, role = 'member', photo, since, back = false, password = '', showStrength = false, match, stamp, busy, bump, backTitle, backText, placeholder = 'Your name' }) {
    const swing = useRef(null);
    const tilt = useRef(null);
    const phys = useRef({ a: 9, v: 0, drag: null });
    const [turned, setTurned] = useState(false);
    const [roleName, c1, c2] = ROLE[role] || ROLE.member;
    const [score, word] = scorePassword(password);
    const flipped = back !== turned;

    useEffect(() => {
        const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (still) return undefined;
        let raf;
        const tick = (t) => {
            const s = phys.current;
            if (!s.drag) {
                const rest = Math.sin(t / 1400) * 1.1;
                s.v += (rest - s.a) * 0.012;
                s.v *= 0.975;
                s.a += s.v;
            }
            if (swing.current) swing.current.style.transform = `rotate(${s.a.toFixed(2)}deg)`;
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, []);

    // A wrong password or a taken email gives the card a shove
    useEffect(() => { if (bump) phys.current.v += 3.2; }, [bump]);

    const down = (e) => {
        phys.current.drag = { x: e.clientX, a: phys.current.a, last: phys.current.a, moved: 0 };
        e.currentTarget.setPointerCapture?.(e.pointerId);
    };
    const move = (e) => {
        const s = phys.current;
        const r = e.currentTarget.getBoundingClientRect();
        if (tilt.current) {
            tilt.current.style.transform = `rotateY(${(((e.clientX - r.left) / r.width - 0.5) * 16).toFixed(1)}deg) rotateX(${((0.5 - (e.clientY - r.top) / r.height) * 10).toFixed(1)}deg)`;
        }
        if (!s.drag) return;
        const dx = e.clientX - s.drag.x;
        s.drag.moved = Math.max(s.drag.moved, Math.abs(dx));
        s.drag.last = s.a;
        s.a = Math.max(-26, Math.min(26, s.drag.a - dx * 0.12));
    };
    const up = () => {
        const s = phys.current;
        if (!s.drag) return;
        if (s.drag.moved < 5) setTurned((t) => !t);
        else s.v = (s.a - s.drag.last) * 0.6;
        s.drag = null;
    };
    const leave = () => { if (tilt.current) tilt.current.style.transform = ''; };

    return (
        <div className="idc-wrap">
            <style>{IDC_CSS}</style>
            <div ref={swing} className="idc-swing">
                <div className="idc-strap" aria-hidden="true"><span>STEPWISE · STEPWISE · STEPWISE · STEPWISE</span></div>
                <div className="idc-clip" aria-hidden="true" />
                <div ref={tilt} className="idc-tilt" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={leave}>
                    <div className={`idc-flip${flipped ? ' on' : ''}${busy ? ' busy' : ''}`} style={{ '--c1': c1, '--c2': c2 }} data-sw-keep="1">
                        <div className="idc-face idc-front">
                            <i className="idc-slot" />
                            <header><b>Step<em>wise</em></b><span>{roleName} pass</span></header>
                            <div className="idc-photo">{photo ? <img src={photo} alt="" draggable="false" /> : initials(name) || <svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>}</div>
                            <p className={`idc-name${name ? '' : ' ghost'}`}>{name || placeholder}</p>
                            <p className={`idc-mail${email ? '' : ' ghost'}`}>{email || 'you@example.com'}</p>
                            <footer>
                                <Bars />
                                <small>{since ? `Member since ${since}` : `Since ${new Date().getFullYear()}`}</small>
                            </footer>
                            {stamp && <span key={stamp} className="idc-stamp">{stamp}</span>}
                        </div>
                        <div className="idc-face idc-back">
                            <i className="idc-slot" />
                            <div className="idc-mag" />
                            <p className="idc-bt">{backTitle || 'Keep it private'}</p>
                            <div className="idc-dots" aria-hidden="true">
                                {Array.from({ length: Math.min(password.length, 24) }, (_, i) => <i key={i} />)}
                                {!password && <u />}
                            </div>
                            {showStrength ? (
                                <>
                                    <div className="idc-meter" data-s={score}><i /><i /><i /><i /></div>
                                    <p className="idc-word">{word}</p>
                                    {match !== undefined && <p className={`idc-match${match ? ' ok' : ''}`}>{match ? '✓ Both passwords match' : 'Passwords don’t match yet'}</p>}
                                </>
                            ) : <p className="idc-word">{backText || 'Nobody at Stepwise will ask you for it.'}</p>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

const IDC_CSS = `
.idc-wrap{display:flex;justify-content:center;perspective:1100px;user-select:none}
.idc-swing{display:flex;flex-direction:column;align-items:center;transform-origin:50% 0;will-change:transform}
.idc-strap{width:38px;height:var(--strap,110px);overflow:hidden;background:linear-gradient(90deg,#D99A24,#FFC857 45%,#D99A24);display:flex;justify-content:center}
.idc-strap span{writing-mode:vertical-rl;white-space:nowrap;font:700 .6rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.24em;color:#4A2F00;line-height:38px;align-self:flex-end}
.idc-clip{position:relative;z-index:2;width:58px;height:34px;margin-bottom:-22px;border-radius:8px 8px 14px 14px;background:linear-gradient(180deg,#E6E9F5,#8D93B5);box-shadow:0 6px 10px -4px rgba(0,0,0,.6)}
.idc-clip::after{content:'';position:absolute;left:17px;right:17px;bottom:7px;height:6px;border-radius:6px;background:#3A3F63}
.idc-tilt{width:290px;height:420px;transform-style:preserve-3d;transition:transform .25s ease-out;cursor:grab;touch-action:pan-y}
.idc-tilt:active{cursor:grabbing}
.idc-flip{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,1.3,.45,1)}
.idc-flip.on{transform:rotateY(180deg)}
.idc-face{position:absolute;inset:0;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:1.6rem 1.3rem 1.1rem;border-radius:26px;color:#fff;background:linear-gradient(160deg,var(--c1),var(--c2));box-shadow:0 40px 50px -28px rgba(0,0,0,.65),inset 0 0 0 1.5px rgba(255,255,255,.22);-webkit-backface-visibility:hidden;backface-visibility:hidden;transition:background .5s}
.idc-face::before{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 100% 0,rgba(255,255,255,.22),transparent 45%),repeating-radial-gradient(circle at 0 100%,transparent 0 17px,rgba(255,255,255,.09) 17px 18px)}
.idc-face::after{content:'';position:absolute;inset:-60% -20%;pointer-events:none;background:linear-gradient(115deg,transparent 45%,rgba(255,255,255,.18) 50%,transparent 55%);transform:translateX(-70%);animation:idc-sheen 6s ease-in-out infinite}
@keyframes idc-sheen{0%,55%{transform:translateX(-70%)}85%,100%{transform:translateX(70%)}}
.idc-flip.busy .idc-face::after{background:linear-gradient(180deg,transparent 47%,rgba(255,200,87,.85) 50%,transparent 53%);animation:idc-scan 1.1s linear infinite}
@keyframes idc-scan{from{transform:translateY(-35%)}to{transform:translateY(35%)}}
.idc-back{transform:rotateY(180deg)}
.idc-slot{position:absolute;top:9px;left:50%;width:46px;height:8px;margin-left:-23px;border-radius:8px;background:rgba(0,0,0,.45)}
.idc-face header{position:relative;display:flex;width:100%;justify-content:space-between;align-items:center;margin-top:.3rem}
.idc-face header b{font:400 1.5rem 'Instrument Serif',Georgia,serif}.idc-face header em{color:#FFC857}
.idc-face header span{padding:.28rem .6rem;border-radius:99px;background:rgba(255,255,255,.18);font:600 .58rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase}
.idc-photo{position:relative;display:grid;place-items:center;width:128px;height:128px;margin:1.3rem 0 1rem;border-radius:34px;overflow:hidden;background:rgba(255,255,255,.16);box-shadow:0 0 0 4px rgba(255,255,255,.28);font:400 3.4rem 'Instrument Serif',Georgia,serif}
.idc-photo img{width:100%;height:100%;object-fit:cover}
.idc-photo svg{width:62%;fill:none;stroke:rgba(255,255,255,.75);stroke-width:1.5;stroke-linecap:round}
.idc-name{position:relative;margin:0;max-width:100%;font:400 2rem/1.1 'Instrument Serif',Georgia,serif;text-align:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.idc-mail{position:relative;margin:.35rem 0 0;max-width:100%;font:400 .72rem 'JetBrains Mono',ui-monospace,monospace;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.idc-name.ghost,.idc-mail.ghost{opacity:.45}
.idc-face footer{position:relative;display:grid;justify-items:center;gap:.45rem;width:100%;margin-top:auto;padding-top:.8rem;border-top:1.5px dashed rgba(255,255,255,.35)}
.idc-bars{width:170px;height:30px}
.idc-face footer small{font:600 .6rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;opacity:.85}
.idc-stamp{position:absolute;right:.7rem;top:10.9rem;padding:.35rem .7rem;border:3px solid #FFC857;border-radius:.6rem;color:#FFC857;background:rgba(14,18,48,.82);font:700 .82rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;transform:rotate(-13deg);animation:idc-stamp .45s cubic-bezier(.2,1.6,.4,1) both}
@keyframes idc-stamp{from{opacity:0;transform:rotate(-13deg) scale(2.4)}}
.idc-mag{width:calc(100% + 2.6rem);height:48px;margin:1.2rem -1.3rem 1.8rem;background:#0E1230}
.idc-bt{position:relative;margin:0;font:400 1.9rem/1.1 'Instrument Serif',Georgia,serif;text-align:center}
.idc-dots{position:relative;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:.4rem;width:100%;min-height:72px;margin:1.1rem 0;padding:.8rem;border-radius:1rem;background:rgba(0,0,0,.26)}
.idc-dots i{width:11px;height:11px;border-radius:50%;background:#FFC857;animation:idc-pop .25s cubic-bezier(.2,1.8,.4,1) both}
.idc-dots u{width:2px;height:22px;background:#FFC857;animation:idc-blink 1s steps(1) infinite}
@keyframes idc-pop{from{transform:scale(0)}}
@keyframes idc-blink{50%{opacity:0}}
.idc-meter{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:.35rem;width:100%}
.idc-meter i{height:8px;border-radius:8px;background:rgba(255,255,255,.22);transition:background .3s}
.idc-meter[data-s="1"] i:nth-child(-n+1){background:#FF8FA3}
.idc-meter[data-s="2"] i:nth-child(-n+2){background:#FFC857}
.idc-meter[data-s="3"] i:nth-child(-n+3){background:#8EF0C4}
.idc-meter[data-s="4"] i{background:#8EF0C4}
.idc-word{position:relative;margin:.7rem 0 0;font-size:.82rem;text-align:center;line-height:1.45}
.idc-match{position:relative;margin:auto 0 .4rem;padding:.45rem .8rem;border-radius:99px;background:rgba(0,0,0,.28);font-size:.75rem;font-weight:600}
.idc-match.ok{color:#8EF0C4}
html[data-theme="dark"] .idc-strap{background:linear-gradient(90deg,#D99A24,#FFC857 45%,#D99A24) !important}
html[data-theme="dark"] .idc-strap span{color:#4A2F00 !important}
html[data-theme="dark"] .idc-clip{background:linear-gradient(180deg,#E6E9F5,#8D93B5) !important}
@media(prefers-reduced-motion:reduce){.idc-face::after,.idc-dots i,.idc-dots u,.idc-stamp{animation:none}.idc-flip{transition:none}}
`;
