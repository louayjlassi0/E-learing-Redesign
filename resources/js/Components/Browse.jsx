import { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import VenomField from '@/Components/Venom';
import { A3_CSS, BookStack, Briefcase, PaperPlane } from '@/Components/Art3D';
import BookCover, { BOOK_CSS } from '@/Components/BookCover';

/* Shared building blocks for the Courses and Internships pages (Stepwise look). */

const TINT = {
    Tech: ['#EEF0FF', '#3B35C4', '#6A63F5'],
    Data: ['#E1F6F3', '#12857A', '#2EC4B6'],
    Design: ['#FFE8EE', '#C23F5B', '#FF8FA3'],
    Business: ['#FFF1D0', '#A8620A', '#FFC857'],
};
const tint = (cat) => TINT[cat] || TINT.Tech;
const cx = (...a) => a.filter(Boolean).join(' ');

/** Subtle pop-up when scrolled into view. */
export function Pop({ children, delay = 0, className = '' }) {
    const ref = useRef(null);
    const [on, setOn] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return undefined; }
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return <div ref={ref} className={cx('bw-pop', on && 'is-in', className)} style={{ '--d': `${delay}ms` }}>{children}</div>;
}

/** Page shell: styles, the venom canvas, and the cream background. */
export function BrowsePage({ children }) {
    return (
        <div className="bw">
            <style>{CSS}{BOOK_CSS}{A3_CSS}{LOAD_CSS}</style>
            <VenomField />
            <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
                <filter id="bw-liquid" x="-10%" y="-10%" width="120%" height="120%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" result="n" />
                    <feDisplacementMap in="SourceGraphic" in2="n" scale="22" />
                </filter>
            </svg>
            {children}
        </div>
    );
}

/** An anchor-style pill the venom field can reach for. `ink` is the colour of the tendrils (= the pill colour). */
export function VenomPill({ href, children, ink = '#14173A', color = '#fff', as = 'link', className = '', ...rest }) {
    const style = { background: ink, color };
    if (as === 'span') return <span data-venom data-venom-ink={ink} className={cx('bw-vpill', className)} style={style} {...rest}>{children}</span>;
    if (as === 'a') return <a href={href} data-venom data-venom-ink={ink} className={cx('bw-vpill', className)} style={style} {...rest}>{children}</a>;
    return <Link href={href} data-venom data-venom-ink={ink} className={cx('bw-vpill', className)} style={style} {...rest}>{children}</Link>;
}

/** Liquid-fill pill: on hover a wobbly blob of colour floods in from wherever the cursor entered. */
export function LiquidPill({ children, fill = '#14173A', on = '#fff', edge, text }) {
    const place = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--x', `${((e.clientX - r.left) / r.width) * 100}%`);
        e.currentTarget.style.setProperty('--y', `${((e.clientY - r.top) / r.height) * 100}%`);
    };
    return (
        <span className="bw-liq" onPointerEnter={place} onPointerLeave={place} style={{ '--fill': fill, '--on': on, '--edge': edge || fill, '--text': text || fill }}>
            <span className="liq" aria-hidden="true" />
            <span className="lab">{children}</span>
        </span>
    );
}

const Arrow = () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

function ArtStack() {
    return <div className="bw-art"><BookStack /></div>;
}

function ArtRoute() {
    return (
        <div className="bw-art is-route">
            <div className="case"><Briefcase /></div>
            <div className="plane"><PaperPlane /></div>
        </div>
    );
}

export function BrowseHero({ eyebrow, title, italic, text, figures, art, cta, children }) {
    return (
        <section className="bw-hero">
            <svg className="bw-ribbon" viewBox="0 0 1400 520" preserveAspectRatio="none" aria-hidden="true">
                <path d="M-40 420 C 200 520, 330 250, 620 330 S 1000 520, 1440 140" />
            </svg>
            <div className="bw-wrap bw-herogrid">
                <div>
                    <p className="bw-eyebrow bw-in" style={{ '--d': '0ms' }}><i />{eyebrow}</p>
                    <h1 className="bw-h1 bw-in" style={{ '--d': '90ms' }}>{title} <em>{italic}</em></h1>
                    <p className="bw-lead bw-in" style={{ '--d': '180ms' }}>{text}</p>
                    <div className="bw-in" style={{ '--d': '270ms' }}>{children}</div>
                    {cta && (
                        <div className="bw-cta bw-in" style={{ '--d': '360ms' }}>
                            <VenomPill as="a" href={cta.href} className="bw-vbig">{cta.label} <span><Arrow /></span></VenomPill>
                        </div>
                    )}
                </div>
                <div className="bw-artwrap bw-in" style={{ '--d': '200ms' }}>
                    {art === 'route' ? <ArtRoute /> : <ArtStack />}
                </div>
            </div>
            {figures && (
                <div className="bw-wrap">
                    <div className="bw-figs bw-in" style={{ '--d': '440ms' }}>
                        {figures.map(([n, label]) => (
                            <div key={label}><b>{n}</b><span>{label}</span></div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}

export function SearchField({ value, onChange, placeholder, label }) {
    return (
        <div className="bw-search">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input type="text" inputMode="search" value={value} placeholder={placeholder} aria-label={label} onChange={(e) => onChange(e.target.value)} />
            {value && <button type="button" onClick={() => onChange('')} aria-label="Clear search">×</button>}
        </div>
    );
}

export function FilterBar({ children, right }) {
    return (
        <div className="bw-filters">
            <div className="bw-chips">{children}</div>
            {right}
        </div>
    );
}

export function Chip({ active, count, dot, onClick, children }) {
    return (
        <button type="button" aria-pressed={active} onClick={onClick} className={cx('bw-chip', active && 'is-on')}>
            {dot && <i style={{ background: dot }} />}
            {children}
            {count != null && <small>{count}</small>}
        </button>
    );
}

export function ResultsLine({ count, noun, onClear }) {
    return (
        <p className="bw-results" id="results">
            Showing <b key={count}>{count}</b> {noun}{count === 1 ? '' : 's'}
            {onClear && <button type="button" onClick={onClear}>Clear filters</button>}
        </p>
    );
}

const EMPTY_ART = {
    course: (
        <svg viewBox="0 0 120 100" aria-hidden="true">
            <path d="M14 26 Q37 14 60 28 Q83 14 106 26 V80 Q83 68 60 82 Q37 68 14 80 Z" fill="#fff" stroke="#14173A" strokeWidth="3" strokeLinejoin="round" />
            <path d="M60 28 V82 M24 38 q13 -5 26 2 M24 50 q13 -5 26 2 M70 40 q13 -7 26 -2 M70 52 q13 -7 26 -2" fill="none" stroke="#6A63F5" strokeWidth="3" strokeLinecap="round" />
        </svg>
    ),
    internship: (
        <svg viewBox="0 0 120 100" aria-hidden="true">
            <path d="M42 30 V20 q0 -6 6 -6 h24 q6 0 6 6 v10" fill="none" stroke="#14173A" strokeWidth="4" />
            <rect x="14" y="30" width="92" height="58" rx="12" fill="#FFC857" stroke="#14173A" strokeWidth="3" />
            <path d="M14 52 q46 20 92 0" fill="none" stroke="#14173A" strokeWidth="3" />
            <rect x="52" y="54" width="16" height="14" rx="4" fill="#fff" stroke="#14173A" strokeWidth="3" />
        </svg>
    ),
};

export function Empty({ title, text, onClear, kind = 'course' }) {
    return (
        <div className="bw-empty">
            <span className="bw-eart">{EMPTY_ART[kind] || EMPTY_ART.course}</span>
            <h2>{title}</h2>
            <p>{text}</p>
            {onClear && <button type="button" onClick={onClear} className="bw-vpill" style={{ background: '#14173A', color: '#fff' }}>Clear filters</button>}
        </div>
    );
}

/** True while a filter or search visit is running. Waits a moment first so fast replies do not flash. */
export function useLoading() {
    const [loading, setLoading] = useState(false);
    const timer = useRef(null);
    useEffect(() => () => clearTimeout(timer.current), []);
    const visit = useRef({
        onStart: () => { clearTimeout(timer.current); timer.current = setTimeout(() => setLoading(true), 120); },
        onFinish: () => { clearTimeout(timer.current); setLoading(false); },
    });
    return [loading, visit.current];
}

const Bone = ({ w, h, r = '.6rem', style }) => <i className="bw-bone" style={{ width: w, height: h, borderRadius: r, ...style }} />;

export function CourseSkeletons({ count = 6 }) {
    return (
        <div className="bw-grid" role="status" aria-label="Loading courses">
            {Array.from({ length: count }, (_, i) => (
                <div key={i} className="bw-skel">
                    <Bone w="4.5rem" h=".8rem" />
                    <Bone w="8rem" h="11rem" r=".5rem" style={{ alignSelf: 'center', margin: '.6rem 0' }} />
                    <Bone w="80%" h="1.6rem" />
                    <Bone w="45%" h=".8rem" />
                    <Bone w="100%" h=".8rem" />
                    <div className="row"><Bone w="7rem" h=".9rem" /><Bone w="5.5rem" h="2.4rem" r="99px" /></div>
                </div>
            ))}
        </div>
    );
}

export function OfferSkeletons({ count = 4 }) {
    return (
        <div className="bw-list" role="status" aria-label="Loading internships">
            {Array.from({ length: count }, (_, i) => (
                <div key={i} className="bw-skel is-row">
                    <Bone w="3.6rem" h="3.6rem" r="1.1rem" />
                    <div className="mid"><Bone w="60%" h="1.5rem" /><Bone w="40%" h=".8rem" /><Bone w="85%" h=".8rem" /></div>
                    <Bone w="7rem" h="2.6rem" r="99px" />
                </div>
            ))}
        </div>
    );
}

export function CourseTile({ course: c, featured, delay = 0 }) {
    const [bg, fg, ac] = tint(c.category);
    const popular = c.students >= 3;
    const top = c.rating >= 4.5 && c.reviews >= 1;
    return (
        <Pop delay={delay} className={cx('bw-cell', featured && 'is-feat')}>
            <Link href={route('catalog.course', c.id)} className="bw-course" style={{ '--bg': bg, '--fg': fg, '--ac': ac }}>
                <div className="bw-ctop">
                    <span className="bw-cat"><i />{c.category}</span>
                    <span className="bw-tags">
                        {popular && <em>Popular</em>}
                        {top && <em className="hot">Top rated</em>}
                    </span>
                </div>
                <div className="bw-book"><BookCover category={c.category} lessons={c.lessons} /></div>
                <h3>{c.title}</h3>
                <p className="bw-by">by {c.teacher} · {c.level}</p>
                <p className="bw-desc">{c.description}</p>
                <div className="bw-cfoot">
                    <span className="bw-rate">★ {Number(c.rating || 0).toFixed(1)} <small>({c.reviews}) · {c.students} {c.students === 1 ? 'student' : 'students'}</small></span>
                    <LiquidPill>Open <Arrow /></LiquidPill>
                </div>
            </Link>
        </Pop>
    );
}

export function OfferRow({ offer: o, delay = 0 }) {
    return (
        <Pop delay={delay}>
            <Link href={route('catalog.internship', o.id)} className="bw-offer">
                <span className="bw-logo">{o.company.charAt(0)}</span>
                <div className="bw-omain">
                    <h3>{o.title}</h3>
                    <p>{o.company} · {o.location}</p>
                    <p className="bw-odesc">{o.description}</p>
                </div>
                <div className="bw-otags">
                    <span className="mode">{o.mode}</span>
                    <span>{o.duration}</span>
                    {(o.skills || []).slice(0, 3).map((s) => <span key={s}>{s}</span>)}
                </div>
                <div className="bw-oend">
                    {o.posted && <small>{o.posted}</small>}
                    <LiquidPill fill="#FFB938" on="#14173A" edge="#FFB938" text="#FFB938">View offer <Arrow /></LiquidPill>
                </div>
            </Link>
        </Pop>
    );
}

export function CtaBand({ title, text, button, href }) {
    return (
        <Pop className="bw-band-wrap">
            <div className="bw-band" data-dark="1">
                <div><h2>{title}</h2><p>{text}</p></div>
                <VenomPill href={href} ink="#FFB938" color="#14173A" className="bw-vbig">{button} <span><Arrow /></span></VenomPill>
            </div>
        </Pop>
    );
}

const CSS = `
.bw{--ink:#14173A;--paper:#FBF6EA;--indigo:#4B45E8;--serif:'Instrument Serif',Georgia,serif;background:var(--paper);color:var(--ink);min-height:100vh;overflow-x:clip}
.bw *{box-sizing:border-box}
.page-enter{animation:none!important;transform:none!important}
.bw-wrap{max-width:1248px;margin:0 auto;padding:0 1.5rem}
.bw-hero{position:relative;padding:8.5rem 0 3rem;overflow:hidden}
.bw-ribbon{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.bw-ribbon path{fill:none;stroke:#6A63F5;stroke-width:34;stroke-linecap:round;opacity:.16;stroke-dasharray:2400;stroke-dashoffset:2400;animation:bw-draw 2.4s .2s cubic-bezier(.3,.7,.2,1) forwards}
@keyframes bw-draw{to{stroke-dashoffset:0}}
.bw-herogrid{position:relative;display:grid;grid-template-columns:1.25fr .75fr;gap:2rem;align-items:center}
.bw-eyebrow{display:flex;align-items:center;gap:.7rem;font:600 .75rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#5A5E80}
.bw-eyebrow i{width:2.2rem;height:2px;background:var(--indigo)}
.bw-h1{font-family:var(--serif);font-weight:400;font-size:clamp(3.4rem,8.4vw,7.6rem);line-height:.92;letter-spacing:-.02em;margin:1rem 0 0}
.bw-h1 em{color:var(--indigo)}
.bw-lead{max-width:34rem;margin:1.4rem 0 0;font-size:1.12rem;line-height:1.55;color:#3C4068}
.bw-cta{margin-top:1.6rem}
.bw-in{opacity:0;transform:translateY(22px);animation:bw-up .9s cubic-bezier(.2,.8,.2,1) var(--d,0ms) forwards}
@keyframes bw-up{to{opacity:1;transform:none}}
.bw-artwrap{display:flex;justify-content:center}
.bw-art{width:100%;max-width:380px;overflow:visible}
.bw-art.is-route{position:relative;padding:3.5rem 2rem 0 0}.bw-art.is-route .case{width:88%}.bw-art.is-route .plane{position:absolute;right:-1rem;top:-1rem;width:46%}
@keyframes bw-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@keyframes bw-dash{to{stroke-dashoffset:-240}}

.bw-search{position:relative;display:flex;align-items:center;gap:.7rem;max-width:36rem;margin-top:1.8rem;padding:0 .6rem 0 1.2rem;background:#fff;border:1.5px solid var(--ink);border-radius:999px;box-shadow:0 14px 30px -20px rgba(20,23,58,.6);transition:box-shadow .3s,transform .3s}
.bw-search:focus-within{box-shadow:0 0 0 4px rgba(106,99,245,.22),0 14px 30px -20px rgba(20,23,58,.6)}
.bw-search input{flex:1;min-width:0;border:0;outline:0;background:transparent;padding:1.05rem 0;font:500 1rem Inter,system-ui,sans-serif;color:var(--ink)}
.bw-search input:focus{box-shadow:none}
.bw-search button{width:2rem;height:2rem;border-radius:50%;border:0;background:#F0EAD8;font-size:1.2rem;line-height:1;cursor:pointer}

.bw-figs{display:flex;flex-wrap:wrap;gap:2.6rem;margin-top:3.2rem;padding-top:1.6rem;border-top:1px solid rgba(20,23,58,.14)}
.bw-figs b{display:block;font-family:var(--serif);font-weight:400;font-size:3rem;line-height:1}
.bw-figs span{font:600 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#5A5E80}

/* venom pills */
.bw-vpill{display:inline-flex;align-items:center;gap:.55rem;border-radius:999px;font:600 .95rem Inter,system-ui,sans-serif;text-decoration:none;white-space:nowrap;border:0;cursor:pointer;will-change:transform}
.bw-vbig{padding:1.05rem 1.7rem;font-size:1rem;box-shadow:0 18px 34px -18px rgba(20,23,58,.8)}
.bw-vbig span{display:grid;place-items:center;width:1.8rem;height:1.8rem;border-radius:50%;background:#FFB938;color:#14173A}
.bw-vsm{padding:.6rem 1.05rem;font-size:.85rem}

/* liquid-fill pill */
.bw-liq{position:relative;display:inline-flex;overflow:hidden;isolation:isolate;border-radius:999px;border:1.5px solid var(--edge);color:var(--text);font:600 .85rem Inter,system-ui,sans-serif;white-space:nowrap;transition:color .45s .08s}
.bw-liq .lab{position:relative;z-index:1;display:inline-flex;align-items:center;gap:.5rem;padding:.6rem 1.05rem}
.bw-liq .lab svg{transition:transform .4s cubic-bezier(.2,.8,.2,1)}
.bw-liq .liq{position:absolute;z-index:0;left:var(--x,0%);top:var(--y,50%);width:300%;aspect-ratio:1;border-radius:50%;background:var(--fill);transform:translate(-50%,-50%) scale(0);transition:transform .8s cubic-bezier(.2,.8,.2,1);filter:url(#bw-liquid);pointer-events:none}
.bw-liq:hover .liq,.bw-course:hover .liq,.bw-offer:hover .liq{transform:translate(-50%,-50%) scale(1)}
.bw-liq:hover,.bw-course:hover .bw-liq,.bw-offer:hover .bw-liq{color:var(--on)}
.bw-liq:hover .lab svg,.bw-course:hover .lab svg,.bw-offer:hover .lab svg{transform:translateX(3px)}

/* filters */
.bw-body{padding:1rem 0 5rem}
.bw-filters{position:sticky;top:.75rem;z-index:20;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.8rem;margin:0 0 2rem;padding:.6rem .7rem;background:rgba(251,246,234,.82);backdrop-filter:blur(12px);border:1px solid rgba(20,23,58,.1);border-radius:999px}
.bw-chips{display:flex;flex-wrap:wrap;gap:.4rem}
.bw-chip{display:inline-flex;align-items:center;gap:.5rem;padding:.55rem 1rem;border-radius:999px;border:1px solid transparent;background:transparent;font:600 .9rem Inter,system-ui,sans-serif;color:#3C4068;cursor:pointer;transition:background .25s,color .25s,transform .25s}
.bw-chip:hover{background:rgba(20,23,58,.07);transform:translateY(-1px)}
.bw-chip i{width:.5rem;height:.5rem;border-radius:50%}
.bw-chip small{font-size:.72rem;opacity:.6}
.bw-chip.is-on{background:var(--ink);color:#fff}
.bw-sort{display:flex;align-items:center;gap:.6rem;font:600 .85rem Inter,system-ui,sans-serif;color:#3C4068;padding-right:.4rem}
.bw-sort select{border:1px solid rgba(20,23,58,.2);border-radius:999px;background:#fff;padding:.5rem 2rem .5rem 1rem;font:600 .85rem Inter,system-ui,sans-serif;color:var(--ink)}
.bw-results{margin:0 0 1.3rem;font-size:.9rem;color:#5A5E80}
.bw-results b{display:inline-block;color:var(--ink);animation:bw-up .5s both}
.bw-results button{margin-left:.9rem;background:none;border:0;color:var(--indigo);font-weight:700;cursor:pointer}
.bw-results button:hover{text-decoration:underline}

/* pop-up reveal */
.bw-pop{opacity:0;transform:translateY(40px) scale(.96);transition:opacity .8s cubic-bezier(.2,.8,.2,1) var(--d),transform .9s cubic-bezier(.2,.95,.3,1.08) var(--d)}
.bw-pop.is-in{opacity:1;transform:none}

/* course grid */
.bw-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.2rem}
.bw-cell{height:100%}
.bw-cell.is-feat{grid-column:span 2}
.bw-course{position:relative;display:flex;flex-direction:column;height:100%;min-height:23rem;padding:1.4rem;border-radius:1.8rem;background:var(--bg);color:var(--ink);text-decoration:none;overflow:hidden;transition:transform .5s cubic-bezier(.2,.8,.2,1),box-shadow .5s}
.bw-course:hover{transform:translateY(-6px);box-shadow:0 30px 50px -30px var(--ac)}
.bw-ctop{display:flex;justify-content:space-between;gap:.6rem;align-items:flex-start}
.bw-cat{display:inline-flex;align-items:center;gap:.5rem;font:700 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fg)}
.bw-cat i{width:.55rem;height:.55rem;border-radius:50%;background:var(--ac)}
.bw-tags{display:flex;gap:.35rem;flex-wrap:wrap;justify-content:flex-end}
.bw-tags em{font:700 .68rem Inter,sans-serif;font-style:normal;padding:.22rem .6rem;border-radius:999px;background:var(--ink);color:#fff}
.bw-tags em.hot{background:#FFB938;color:var(--ink)}
.bw-book{display:flex;justify-content:center;height:11.5rem;margin:1.1rem 0 1.2rem}
.bw-course h3{margin:auto 0 0;font-family:var(--serif);font-weight:400;font-size:2rem;line-height:1.02;letter-spacing:-.01em}
.bw-cell.is-feat .bw-course h3{font-size:3rem}
.bw-cell.is-feat .bw-book{position:absolute;right:3rem;top:4rem;height:14.5rem;margin:0}
.bw-cell.is-feat .bw-course h3,.bw-cell.is-feat .bw-by,.bw-cell.is-feat .bw-desc{max-width:calc(100% - 16rem)}
.bw-by{margin:.5rem 0 0;font-size:.85rem;color:#4A4E72}
.bw-desc{margin:.6rem 0 0;font-size:.9rem;line-height:1.5;color:#3C4068;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bw-cell.is-feat .bw-desc{-webkit-line-clamp:3;max-width:34rem}
.bw-cfoot{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-top:1.3rem}
.bw-rate{font-weight:700;font-size:.9rem}
.bw-rate small{font-weight:500;color:#5A5E80}

/* internship rows */
.bw-list{display:grid;gap:.9rem}
.bw-offer{display:grid;grid-template-columns:auto 1.4fr 1fr auto;gap:1.4rem;align-items:center;padding:1.3rem 1.5rem;border-radius:1.8rem;background:#0E1230;color:#fff;text-decoration:none;transition:transform .5s cubic-bezier(.2,.8,.2,1),background .4s,box-shadow .5s}
.bw-offer:hover{transform:translateY(-4px) translateX(6px);background:#161B45;box-shadow:0 28px 46px -28px rgba(14,18,48,.9)}
.bw-logo{display:grid;place-items:center;width:3.6rem;height:3.6rem;border-radius:1.1rem;background:#FFB938;color:#14173A;font-family:var(--serif);font-size:2rem;transition:transform .4s}
.bw-offer:hover .bw-logo{transform:rotate(-8deg) scale(1.08)}
.bw-omain h3{margin:0;font-family:var(--serif);font-weight:400;font-size:1.9rem;line-height:1.05}
.bw-omain p{margin:.35rem 0 0;font-size:.88rem;color:rgba(255,255,255,.65)}
.bw-omain .bw-odesc{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;color:rgba(255,255,255,.5)}
.bw-otags{display:flex;flex-wrap:wrap;gap:.4rem}
.bw-otags span{padding:.3rem .75rem;border-radius:999px;border:1px solid rgba(255,255,255,.2);font:600 .75rem Inter,sans-serif;color:rgba(255,255,255,.85)}
.bw-otags .mode{background:rgba(255,184,56,.16);border-color:rgba(255,184,56,.5);color:#FFC857}
.bw-oend{display:flex;flex-direction:column;align-items:flex-end;gap:.6rem}
.bw-oend small{font-size:.75rem;color:rgba(255,255,255,.45)}

.bw-empty{display:grid;justify-items:center;gap:.5rem;padding:4rem 1.5rem;text-align:center;border:1.5px dashed rgba(20,23,58,.25);border-radius:2rem}
.bw-eart{display:block;width:7.5rem;animation:bw-bob 3.4s ease-in-out infinite}.bw-eart svg{display:block;width:100%}
@keyframes bw-bob{50%{transform:translateY(-7px) rotate(-2deg)}}
.bw-empty h2{margin:0;font-family:var(--serif);font-weight:400;font-size:2.2rem}
.bw-empty p{margin:0 0 1rem;color:#5A5E80}

.bw-band-wrap{margin-top:4rem}
.bw-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1.5rem;padding:2.4rem;border-radius:2.2rem;background:#0E1230;color:#fff}
.bw-band h2{margin:0;font-family:var(--serif);font-weight:400;font-size:clamp(2rem,4vw,3rem);line-height:1}
.bw-band p{margin:.6rem 0 0;color:rgba(255,255,255,.65)}

@media (max-width:1000px){
  .bw-grid{grid-template-columns:repeat(2,1fr)}
  .bw-offer{grid-template-columns:auto 1fr auto}
  .bw-otags{grid-column:2/4;grid-row:2}
}
@media (max-width:760px){
  .bw-hero{padding-top:7rem}
  .bw-herogrid{grid-template-columns:1fr}
  .bw-artwrap{display:none}
  .bw-grid{grid-template-columns:1fr}
  .bw-cell.is-feat{grid-column:auto}
  .bw-cell.is-feat .bw-course h3{font-size:2.2rem}
  .bw-cell.is-feat .bw-book{position:static;height:11.5rem;margin:1.1rem 0 1.2rem}
  .bw-cell.is-feat .bw-course h3,.bw-cell.is-feat .bw-by,.bw-cell.is-feat .bw-desc{max-width:none}
  .bw-course{min-height:20rem}
  .bw-filters{border-radius:1.6rem}
  .bw-figs{gap:1.6rem}
  .bw-offer{grid-template-columns:auto 1fr;gap:1rem}
  .bw-otags{grid-column:1/3;grid-row:auto}
  .bw-oend{grid-column:1/3;flex-direction:row;justify-content:space-between;align-items:center}
}
@media (prefers-reduced-motion:reduce){.bw-in,.bw-pop,.bw-ribbon path{animation:none;opacity:1;transform:none;stroke-dashoffset:0;transition:none}}
`;

const LOAD_CSS = `
.bw-skel{display:flex;flex-direction:column;gap:.8rem;min-height:23rem;padding:1.4rem;border-radius:1.8rem;background:#fff;border:1px solid rgba(20,23,58,.08)}
.bw-skel .row{display:flex;justify-content:space-between;align-items:center;margin-top:auto}
.bw-skel.is-row{flex-direction:row;align-items:center;gap:1.4rem;min-height:0;padding:1.3rem 1.5rem}
.bw-skel.is-row .mid{display:grid;gap:.6rem;flex:1;min-width:0}
.bw-bone{display:block;flex:none;max-width:100%;background:linear-gradient(100deg,#ECE9DF 40%,#F8F6EE 50%,#ECE9DF 60%);background-size:250% 100%;animation:bw-wave 1.3s linear infinite}
@keyframes bw-wave{from{background-position:100% 0}to{background-position:-150% 0}}
html[data-theme="dark"] .bw-skel{background:#171B3C;border-color:rgba(255,255,255,.08)}
html[data-theme="dark"] .bw-bone{background:linear-gradient(100deg,#252A52 40%,#333A6B 50%,#252A52 60%);background-size:250% 100%}
html[data-theme="dark"] .bw-course .bw-liq{--edge:#FFC857!important;--text:#FFC857!important;--fill:#FFC857!important;--on:#14173A!important}
@media(prefers-reduced-motion:reduce){.bw-bone,.bw-eart{animation:none}}
`;
