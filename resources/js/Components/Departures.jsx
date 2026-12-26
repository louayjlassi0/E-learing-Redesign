import { Link } from '@inertiajs/react';
import { Pop } from '@/Components/Browse';

/* The internship list as a departures board and boarding passes. */

const MODE_COLOR = { Remote: '#6A63F5', Hybrid: '#F5A623', 'On-site': '#1FA697' };
const code = (place = '') => String(place).replace(/[^\p{L}]/gu, '').slice(0, 3).toUpperCase() || '···';

/* A word shown on split-flap tiles that turn over one after the other */
function Flaps({ text = '', len, row }) {
    const chars = String(text).toUpperCase().slice(0, len).padEnd(len, ' ').split('');
    return (
        <span className="dp-flaps">
            <span className="sr">{text}</span>
            {chars.map((ch, i) => <i key={i} aria-hidden="true" style={{ animationDelay: `${row * 130 + i * 28}ms` }}>{ch}</i>)}
        </span>
    );
}

export function DeparturesHero({ offers, meta, children }) {
    return (
        <section className="dp-hero" data-dark="1">
            <style>{CSS}</style>
            <div className="dp-in">
                <p className="dp-eyebrow">Internship departures</p>
                <h1>Where to <em>next?</em></h1>
                <p className="dp-lead">Offers posted by teachers and partner companies. Send your CV and talk directly with the person who posted it.</p>
                <div className="dp-search">{children}</div>

                <div className="dp-board">
                    <div className="dp-row head" aria-hidden="true"><span>Role</span><span>Company</span><span>City</span><span>Mode</span></div>
                    {offers.slice(0, 4).map((o, r) => (
                        <Link key={o.id} href={route('catalog.internship', o.id)} className="dp-row">
                            <Flaps text={o.title} len={20} row={r} />
                            <Flaps text={o.company} len={12} row={r} />
                            <Flaps text={o.location} len={8} row={r} />
                            <span className="dp-mode" style={{ '--m': MODE_COLOR[o.mode] || '#FFB938' }}><b />{o.mode}</span>
                        </Link>
                    ))}
                    {!offers.length && <div className="dp-row none"><Flaps text="No departures yet" len={20} row={0} /></div>}
                </div>
                <p className="dp-figs"><b>{meta.offers}</b> open offers <i /> <b>{meta.companies}</b> companies <i /> <b>{meta.places}</b> places</p>
            </div>
        </section>
    );
}

function Barcode({ seed }) {
    let x = 0;
    const bars = Array.from({ length: 34 }, (_, i) => {
        const w = 1 + ((seed * 31 + i * i * 7 + i * 3) % 4);
        const bar = <rect key={i} x={x} y="0" width={w} height="40" />;
        x += w + 2;
        return bar;
    });
    return <svg className="dp-bars" viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" aria-hidden="true">{bars}</svg>;
}

export function Passes({ offers }) {
    return (
        <div className="dp-list">
            {offers.map((o, i) => (
                <Pop key={o.id} delay={Math.min(i, 4) * 80}>
                    <Link href={route('catalog.internship', o.id)} className="dp-pass" style={{ '--m': MODE_COLOR[o.mode] || '#FFB938' }}>
                        <span className="dp-main">
                            <span className="dp-strip"><span>Boarding pass · Internship</span><span>{o.mode}</span></span>
                            <span className="dp-content">
                                <span className="dp-route">
                                    <span><b>YOU</b><small>today</small></span>
                                    <span className="dp-line">
                                        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M2 12 22 3l-6 18-4-7z" fill="currentColor" /></svg>
                                    </span>
                                    <span><b>{code(o.location)}</b><small>{o.location}</small></span>
                                </span>
                                <span className="dp-info">
                                    <span className="dp-title">{o.title}</span>
                                    <span className="dp-desc">{o.description}</span>
                                </span>
                                <span className="dp-facts">
                                    <span><small>Company</small><b>{o.company}</b></span>
                                    <span><small>Duration</small><b>{o.duration}</b></span>
                                    {o.posted && <span><small>Posted</small><b>{o.posted}</b></span>}
                                    {(o.skills || []).length > 0 && <span className="wide"><small>Pack these skills</small><span className="dp-skills">{o.skills.slice(0, 4).map((s) => <em key={s}>{s}</em>)}</span></span>}
                                </span>
                            </span>
                        </span>
                        <span className="dp-stub">
                            <small>Gate</small>
                            <b className="dp-gate">{String.fromCharCode(65 + (o.id % 6))}{(o.id * 7) % 30 + 1}</b>
                            <Barcode seed={o.id} />
                            <span className="dp-btn">View offer →</span>
                        </span>
                    </Link>
                </Pop>
            ))}
        </div>
    );
}

export function PassSkeletons({ count = 3 }) {
    return (
        <div className="dp-list" role="status" aria-label="Loading internships">
            {Array.from({ length: count }, (_, i) => <i key={i} className="bw-bone" style={{ height: '15rem', borderRadius: '1.4rem' }} />)}
        </div>
    );
}

const CSS = `
.dp-hero{position:relative;padding:7.5rem 1.5rem 3rem;margin-bottom:1.6rem;color:#F6F1DF;background:radial-gradient(60rem 32rem at 70% 0%,#2F357C,#14173A 60%,#0D0F2A);border-radius:0 0 2.6rem 2.6rem}
.dp-in{max-width:1200px;margin:0 auto}
.dp-eyebrow{margin:0;font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.3em;text-transform:uppercase;color:#FFC857}
.dp-hero h1{margin:.6rem 0 0;font:400 clamp(3rem,8vw,6.2rem)/1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em;color:#F6F1DF}
.dp-hero h1 em{color:#FFC857}
.dp-lead{max-width:34rem;margin:1rem 0 0;line-height:1.65;color:#B9BCE0}
.dp-search .bw-search{margin-top:1.5rem}
.dp-board{margin-top:2.4rem;padding:.6rem 1rem 1rem;border-radius:1.4rem;background:#090B1F;border:1px solid rgba(255,255,255,.08);box-shadow:0 30px 50px -30px rgba(0,0,0,.8)}
.dp-row{display:grid;grid-template-columns:20fr 12fr 8fr 7rem;gap:1.4rem;align-items:center;padding:.55rem 0;color:#F6F1DF;text-decoration:none;border-bottom:1px solid rgba(255,255,255,.06)}
.dp-row:last-child{border-bottom:0}
a.dp-row:hover i,a.dp-row:focus-visible i{color:#FFC857}
.dp-row.head{font:600 .62rem 'JetBrains Mono',monospace;letter-spacing:.24em;text-transform:uppercase;color:#7C80B0}
.dp-row.none{grid-template-columns:1fr}
.dp-flaps{display:flex;gap:2px;min-width:0;perspective:300px;container-type:inline-size}
.dp-flaps .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.dp-flaps i{flex:1 1 0;min-width:0;max-width:1.35rem;height:1.9rem;display:grid;place-items:center;border-radius:3px;overflow:hidden;white-space:pre;font:600 .86rem 'JetBrains Mono',monospace;font-style:normal;color:#F6F1DF;background:linear-gradient(#20244A 0 49%,#05061A 49% 52%,#191C3D 52%);animation:dp-flip .45s ease-out both;transform-origin:50% 50%;transition:color .2s}
@keyframes dp-flip{0%{transform:rotateX(90deg);color:transparent}100%{transform:none}}
.dp-mode{display:flex;align-items:center;gap:.5rem;font:600 .7rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}
.dp-mode b{width:.55rem;height:.55rem;border-radius:50%;background:var(--m);box-shadow:0 0 10px var(--m);animation:dp-blink 1.8s ease-in-out infinite}
@keyframes dp-blink{50%{opacity:.35}}
.dp-figs{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;margin:1.2rem 0 0;font-size:.82rem;color:#B9BCE0}.dp-figs b{color:#fff}.dp-figs i{width:4px;height:4px;margin:0 .4rem;border-radius:50%;background:#FFB938}

.dp-list{display:grid;gap:1.4rem;max-width:66rem;margin:0 auto}
.dp-pass{--stub:13rem;display:grid;grid-template-columns:minmax(0,1fr) var(--stub);color:#14173A;text-decoration:none;filter:drop-shadow(0 18px 22px rgba(20,23,58,.16))}
.dp-main,.dp-stub{background:#fff;transition:transform .45s cubic-bezier(.2,1.3,.4,1)}
/* half circles punched out where the stub tears off */
.dp-main{display:flex;flex-direction:column;border-radius:1.4rem 0 0 1.4rem;overflow:hidden;-webkit-mask:radial-gradient(circle 11px at 100% 0,#0000 98%,#000) top right/100% 51% no-repeat,radial-gradient(circle 11px at 100% 100%,#0000 98%,#000) bottom right/100% 51% no-repeat;mask:radial-gradient(circle 11px at 100% 0,#0000 98%,#000) top right/100% 51% no-repeat,radial-gradient(circle 11px at 100% 100%,#0000 98%,#000) bottom right/100% 51% no-repeat}
.dp-stub{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6rem;padding:1.2rem;border-radius:0 1.4rem 1.4rem 0;border-left:2px dashed rgba(20,23,58,.22);transform-origin:0 100%;-webkit-mask:radial-gradient(circle 11px at 0 0,#0000 98%,#000) top left/100% 51% no-repeat,radial-gradient(circle 11px at 0 100%,#0000 98%,#000) bottom left/100% 51% no-repeat;mask:radial-gradient(circle 11px at 0 0,#0000 98%,#000) top left/100% 51% no-repeat,radial-gradient(circle 11px at 0 100%,#0000 98%,#000) bottom left/100% 51% no-repeat}
@media(hover:hover){.dp-pass:hover .dp-stub,.dp-pass:focus-visible .dp-stub{transform:translateX(12px) rotate(3deg)}.dp-pass:hover .dp-line svg{left:calc(100% - 22px)}}
.dp-strip{display:flex;justify-content:space-between;gap:1rem;padding:.6rem 1.5rem;background:var(--m);color:#fff;font:700 .64rem 'JetBrains Mono',monospace;letter-spacing:.24em;text-transform:uppercase}
.dp-content{display:grid;grid-template-columns:auto minmax(0,1fr);gap:1.1rem 2rem;padding:1.3rem 1.5rem 1.4rem}
.dp-route{display:flex;align-items:center;gap:.8rem;align-self:start}
.dp-route>span:not(.dp-line){text-align:center}
.dp-route b{display:block;font:400 2.5rem/1 'Instrument Serif',Georgia,serif}
.dp-route small{display:block;max-width:6rem;margin:.2rem auto 0;font-size:.7rem;color:#6B6F91}
.dp-line{position:relative;width:4.6rem;height:22px;color:var(--m);background:linear-gradient(90deg,currentColor 50%,transparent 0) 0 50%/8px 2px repeat-x}
.dp-line svg{position:absolute;left:calc(50% - 11px);top:0;transform:rotate(18deg);transition:left .7s cubic-bezier(.4,0,.2,1)}
.dp-info{min-width:0}
.dp-title{display:block;font:400 1.9rem/1.1 'Instrument Serif',Georgia,serif;overflow-wrap:anywhere}
.dp-desc{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:.35rem;font-size:.86rem;line-height:1.55;color:#5A5E80}
.dp-facts{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:1rem 2.4rem;padding-top:1rem;border-top:1px solid rgba(20,23,58,.1)}
.dp-facts small,.dp-stub small{display:block;font:600 .6rem 'JetBrains Mono',monospace;letter-spacing:.2em;text-transform:uppercase;color:#8A8EAE}
.dp-facts b{font-size:.88rem}
.dp-skills{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.2rem}.dp-skills em{padding:.15rem .6rem;border-radius:99px;background:#F1EFE6;font:600 .72rem Inter,sans-serif;font-style:normal}
.dp-gate{font:400 2.4rem/1 'Instrument Serif',Georgia,serif;margin-top:-.4rem}
.dp-bars{width:100%;height:2.6rem;fill:#14173A}
.dp-btn{padding:.65rem 1.1rem;border-radius:99px;background:#14173A;color:#fff;font:700 .8rem Inter,sans-serif;white-space:nowrap}
@media(max-width:760px){
  .dp-hero{padding:6.5rem 1rem 2rem}
  .dp-row{grid-template-columns:minmax(0,1fr) 6.6rem;gap:.6rem}
  .dp-row>.dp-flaps:nth-child(2),.dp-row>.dp-flaps:nth-child(3),.dp-row.head span:nth-child(2),.dp-row.head span:nth-child(3){display:none}
  .dp-flaps i{font-size:.62rem;height:1.6rem}
  .dp-pass{grid-template-columns:minmax(0,1fr)}
  .dp-main{border-radius:1.4rem 1.4rem 0 0;-webkit-mask:none;mask:none}
  .dp-stub{flex-direction:row;justify-content:space-between;border-radius:0 0 1.4rem 1.4rem;border-left:0;border-top:2px dashed rgba(20,23,58,.22);-webkit-mask:none;mask:none}
  .dp-stub small,.dp-gate{display:none}.dp-bars{width:42%}
  .dp-content{grid-template-columns:minmax(0,1fr)}
  .dp-route{justify-content:center}
}
@media(prefers-reduced-motion:reduce){.dp-flaps i,.dp-mode b{animation:none}.dp-stub,.dp-line svg{transition:none}}
html[data-theme="dark"] .dp-hero h1{color:#F6F1DF}
html[data-theme="dark"] .dp-main,html[data-theme="dark"] .dp-stub{background:#1B1F45}
html[data-theme="dark"] .dp-pass{color:#F1F0FF}
html[data-theme="dark"] .dp-bars{fill:#F1F0FF}
html[data-theme="dark"] .dp-btn{background:#FFB938;color:#14173A}
html[data-theme="dark"] .dp-skills em{background:#2A2F63;color:#F1F0FF}
html[data-theme="dark"] .dp-stub{border-color:rgba(255,255,255,.2)}
@media(max-width:1280px){.bw .bw-body{padding-left:1.25rem;padding-right:1.25rem}}
@media(max-width:600px){.bw .bw-filters{position:static}}
.dp-search .bw-search svg{color:#5A5E80}
html[data-theme="dark"] .dp-search .bw-search svg{color:#B9BCE0}
`;
