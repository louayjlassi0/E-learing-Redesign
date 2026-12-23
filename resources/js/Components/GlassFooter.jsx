import { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import Logo from '@/Components/Logo';
import VideoWordmark from '@/Components/VideoWordmark';
import { LETTER_SCENES } from '@/Components/letterScenes';
import { detectLite, frameThrottle, setEffects } from '@/Components/perf';

/**
 * Frosted glass footer: a dark scene (soft lights and a giant outlined word) with a pane of blurred
 * glass over it. The word shows through the glass, so it looks etched into it. A light follows the cursor.
 */
export default function GlassFooter() {
    const auth = usePage().props.auth ?? { user: null };
    const root = useRef(null);
    const [lite, setLite] = useState(false);
    const year = new Date().getFullYear();

    useEffect(() => {
        const sync = () => setLite(detectLite());
        sync();
        window.addEventListener('stepwise-perf', sync);
        return () => window.removeEventListener('stepwise-perf', sync);
    }, []);

    useEffect(() => {
        const el = root.current;
        if (!el || window.matchMedia?.('(hover: none)').matches) return undefined;
        const move = frameThrottle((e) => {
            const r = el.getBoundingClientRect();
            el.style.setProperty('--mx', `${e.clientX - r.left}px`);
            el.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
        el.addEventListener('pointermove', move);
        return () => el.removeEventListener('pointermove', move);
    }, []);

    const explore = [[route('catalog.courses'), 'Courses'], [route('catalog.internships'), 'Internships']];
    const topics = ['Tech', 'Data', 'Design', 'Business'].map((c) => [route('catalog.courses', { category: c }), c]);
    const account = auth.user
        ? [[route('dashboard'), 'My dashboard'], [route('profile.edit'), 'Profile']]
        : [[route('login'), 'Sign in'], [route('register'), 'Create an account']];

    return (
        <footer ref={root} className={`gf${lite ? ' lite' : ''}`} data-dark="1">
            <style>{CSS}</style>
            <i className="orb o1" /><i className="orb o2" /><i className="orb o3" />
            <i className="glint" aria-hidden="true" />

            <div className="wrap">
                <div className="glass">
                    <div className="top">
                        <div className="brand">
                            <Logo tone="light" />
                            <p>Courses taught by real teachers, and internship offers for the students who finish them.</p>
                        </div>

                        <nav className="col" aria-label="Explore">
                            <h4>Explore</h4>
                            {explore.map(([href, label]) => <Link key={label} href={href}><span>{label}</span><i aria-hidden="true">↗</i></Link>)}
                        </nav>

                        <nav className="col" aria-label="Topics">
                            <h4>Topics</h4>
                            {topics.map(([href, label]) => <Link key={label} href={href}><span>{label}</span><i aria-hidden="true">↗</i></Link>)}
                        </nav>

                        <nav className="col" aria-label="Account">
                            <h4>Account</h4>
                            {account.map(([href, label]) => <Link key={label} href={href}><span>{label}</span><i aria-hidden="true">↗</i></Link>)}
                        </nav>

                        <div className="col cta">
                            <h4>Start today</h4>
                            <p>Learn a skill, earn a certificate, then apply.</p>
                            <Link href={auth.user ? route('dashboard') : route('register')} className="go">{auth.user ? 'Open my dashboard' : 'Get started free'} <i aria-hidden="true">→</i></Link>
                        </div>
                    </div>

                    <ul className="perks" aria-label="Why Stepwise">
                        <li><i style={{ background: '#2EC4B6' }} />Free to browse</li>
                        <li><i style={{ background: '#FFC857' }} />Certificates you can print</li>
                        <li><i style={{ background: '#FF8FA3' }} />Real internship offers</li>
                        <li><i style={{ background: '#8F8BFF' }} />Taught by real teachers</li>
                    </ul>

                    <div className="bottom">
                        <span>&copy; {year} Stepwise</span>
                        <button type="button" className="top-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top <i aria-hidden="true">↑</i></button>
                        <button type="button" className="fx" aria-pressed={lite} onClick={() => setEffects(lite ? 'full' : 'lite')}>
                            <i aria-hidden="true" />{lite ? 'Effects: light' : 'Effects: full'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="gf-word wrap">
                <VideoWordmark word="STEPWISE" scenes={LETTER_SCENES} />
            </div>
        </footer>
    );
}

const CSS = `
.gf{--mx:50%;--my:30%;--fs:min(21vw,20rem);position:relative;overflow:hidden;isolation:isolate;background:rgba(9,12,34,.62);-webkit-backdrop-filter:blur(22px) saturate(150%);backdrop-filter:blur(22px) saturate(150%);color:#E9EAF7;padding:6rem 0 2.5rem;font-family:Inter,ui-sans-serif,system-ui,sans-serif}
.gf .orb{position:absolute;z-index:-3;border-radius:50%;filter:blur(80px);opacity:.55;animation:gf-drift 20s ease-in-out infinite alternate;pointer-events:none}
.gf .o1{width:30rem;height:30rem;left:-8rem;top:-6rem;background:#4B45E8}
.gf .o2{width:26rem;height:26rem;right:-6rem;top:2rem;background:#2EC4B6;opacity:.35;animation-delay:-7s}
.gf .o3{width:22rem;height:22rem;left:42%;bottom:-10rem;background:#FFC857;opacity:.3;animation-delay:-13s}
@keyframes gf-drift{to{transform:translate(50px,-30px) scale(1.15)}}
.gf .big{position:absolute;z-index:-2;left:0;right:0;bottom:1.4rem;text-align:center;white-space:nowrap;font-family:'Instrument Serif',Georgia,serif;font-size:var(--fs);line-height:.8;letter-spacing:-.03em;color:rgba(255,255,255,.06);-webkit-text-stroke:1.5px rgba(255,255,255,.78);paint-order:stroke fill;user-select:none;pointer-events:none;text-rendering:geometricPrecision}
.gf .gf-word{margin-top:2.2rem}.gf .gf-word .vw{color:#F6EFDD}
.gf .perks{list-style:none;display:flex;flex-wrap:wrap;gap:.6rem;margin:2rem 0 0;padding:0}
.gf .perks li{display:inline-flex;align-items:center;gap:.5rem;padding:.4rem .85rem;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);font-size:.85rem;color:#E9EAF7}
.gf .perks i{width:.5rem;height:.5rem;border-radius:50%}
.gf .top-btn{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem .8rem;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#E9EAF7;font:inherit;cursor:pointer;transition:.2s}
.gf .top-btn:hover{background:rgba(255,255,255,.14);transform:translateY(-2px)}
.gf .glint{position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(18rem circle at var(--mx) var(--my),rgba(255,255,255,.16),transparent 65%)}
.gf .wrap{width:min(1180px,100% - 2.5rem);margin-inline:auto}
.gf .glass{position:relative;border-radius:2rem;padding:2.4rem 2.4rem 1.4rem;background:linear-gradient(135deg,rgba(255,255,255,.12),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.22);-webkit-backdrop-filter:blur(12px) saturate(160%);backdrop-filter:blur(12px) saturate(160%);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 30px 80px -30px rgba(0,0,0,.7)}
.gf .top{display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr 1.3fr;gap:2rem}
.gf .brand p{max-width:17rem;margin:1rem 0 0;font-size:.95rem;line-height:1.55;color:#C9CBE6}
.gf h4{margin:0 0 .9rem;font:600 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#FFC857}
.gf .col{display:flex;flex-direction:column;gap:.15rem}
.gf .col>a:not(.go){display:flex;align-items:center;justify-content:space-between;padding:.6rem 0;border-bottom:1px solid rgba(255,255,255,.12);font-size:1.02rem;color:#F4F4FC;text-decoration:none;transition:padding .3s cubic-bezier(.2,.8,.2,1),color .2s,border-color .2s}
.gf .col>a:not(.go) i{font-style:normal;opacity:0;transform:translate(-6px,6px);transition:.3s;color:#FFC857}
.gf .col>a:not(.go):hover{padding-left:.6rem;color:#fff;border-color:rgba(255,200,87,.7)}.gf .col>a:not(.go):hover i{opacity:1;transform:none}
.gf .cta p{margin:0 0 1rem;font-size:.95rem;line-height:1.5;color:#C9CBE6}
.gf .go{white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:.6rem;align-self:flex-start;padding:.8rem 1.3rem;border-radius:999px;background:#FFC857;color:#14173A;font-weight:600;text-decoration:none;transition:transform .25s,box-shadow .25s}
.gf .go:hover{transform:translateY(-3px);box-shadow:0 12px 28px -10px rgba(255,200,87,.7)}.gf .go i{font-style:normal;transition:transform .25s}.gf .go:hover i{transform:translateX(4px)}
.gf .bottom{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.8rem;margin-top:2.2rem;padding-top:1.1rem;border-top:1px solid rgba(255,255,255,.14);font:500 .78rem 'JetBrains Mono',ui-monospace,monospace;color:#A9ACD0}
.gf .fx{display:inline-flex;align-items:center;gap:.5rem;padding:.4rem .8rem;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#E9EAF7;font:inherit;cursor:pointer;transition:.2s}
.gf .fx:hover{background:rgba(255,255,255,.14)}.gf .fx i{width:.55rem;height:.55rem;border-radius:50%;background:#2EC4B6;box-shadow:0 0 0 3px rgba(46,196,182,.25)}.gf .fx[aria-pressed=true] i{background:#FFC857;box-shadow:0 0 0 3px rgba(255,200,87,.25)}
.gf a:focus-visible,.gf button:focus-visible{outline:3px solid #8F8BFF;outline-offset:3px;border-radius:.5rem}
@media(max-width:1000px){.gf .top{grid-template-columns:1fr 1fr 1fr}.gf .brand,.gf .cta{grid-column:1/-1}}
@media(max-width:900px){.gf{padding-top:4.5rem}.gf .top{grid-template-columns:1fr 1fr}.gf .brand,.gf .cta{grid-column:1/-1}.gf .glass{padding:1.6rem 1.4rem 1.1rem}}
@media(prefers-reduced-motion:reduce){.gf .orb{animation:none}}
.gf.lite{-webkit-backdrop-filter:none;backdrop-filter:none;background:#0B0E26}
`;
