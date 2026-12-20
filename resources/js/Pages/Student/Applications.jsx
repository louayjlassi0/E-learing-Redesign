import { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&display=swap';
const cx = (...a) => a.filter(Boolean).join(' ');
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// pending = amber, accepted = teal, rejected = rose
const ST = {
    pending: { label: 'Pending', bg: '#FFF1D0', fg: '#A8620A', ac: '#FFC857', note: 'Waiting for the teacher to review it' },
    accepted: { label: 'Accepted', bg: '#E1F6F3', fg: '#12857A', ac: '#2EC4B6', note: 'Congratulations, you were accepted' },
    rejected: { label: 'Declined', bg: '#FFE8EE', fg: '#C23F5B', ac: '#FF8FA3', note: 'Not this time, keep applying' },
};
const st = (s) => ST[s] || ST.pending;

const Arrow = () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

function useSeen(threshold = 0.1) {
    const ref = useRef(null);
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === 'undefined') { setSeen(true); return undefined; }
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
        io.observe(el);
        return () => io.disconnect();
    }, [threshold]);
    return [ref, seen];
}

function Rv({ children, delay = 0, className = '' }) {
    const [ref, seen] = useSeen();
    return <div ref={ref} className={cx('mc-rv', seen && 'is-in', className)} style={{ '--d': `${delay}ms` }}>{children}</div>;
}

function CountUp({ value, suffix = '' }) {
    const [ref, seen] = useSeen(0.3);
    const [n, setN] = useState(0);
    useEffect(() => {
        if (!seen) return undefined;
        if (reduced()) { setN(value); return undefined; }
        let raf = 0; const t0 = performance.now();
        const tick = (t) => {
            const p = Math.min(1, (t - t0) / 1100);
            setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [seen, value]);
    return <span ref={ref}>{n}{suffix}</span>;
}

function Ring({ p, size = '3.6rem', color = '#4B45E8', light }) {
    return (
        <span className={cx('mc-ring', light && 'light')} style={{ '--p': p, '--rc': color, width: size, height: size }}>
            <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" /><circle className="v" cx="22" cy="22" r="18" /></svg>
            <b>{p}%</b>
        </span>
    );
}

/** Calm background: soft blobs, a dot grid and a few shapes kept to the edges. */
function Backdrop() {
    return (
        <div className="mc-bg" aria-hidden="true">
            <style>{CSS}</style>
            <span className="mc-blob b1" /><span className="mc-blob b2" /><span className="mc-blob b3" />
            <span className="mc-grid" />
            <span className="mc-shape ring" style={{ '--x': '95%', '--y': '5%', '--s': '54px', '--t': '11s' }} />
            <span className="mc-shape dot" style={{ '--x': '97%', '--y': '38%', '--s': '14px', '--t': '8s', '--c': '#2EC4B6' }} />
            <span className="mc-shape dot" style={{ '--x': '1.5%', '--y': '55%', '--s': '16px', '--t': '10s', '--c': '#FF8FA3' }} />
            <span className="mc-shape cube" style={{ '--x': '96%', '--y': '70%', '--s': '36px', '--t': '16s' }}><i /><i /><i /><i /><i /><i /></span>
            <span className="mc-shape cube" style={{ '--x': '1%', '--y': '88%', '--s': '26px', '--t': '13s', '--c': '#6A63F5' }}><i /><i /><i /><i /><i /><i /></span>
        </div>
    );
}

function Slab({ i, top, side, dark }) {
    return (
        <div className="mc-slab" data-sw-keep="" style={{ '--i': i, '--top': top, '--side': side, '--dark': dark }}>
            <i className="t" /><i className="f" /><i className="b" /><i className="l" /><i className="r" />
        </div>
    );
}

/** Four layers that turn and breathe apart, tilting a little toward the cursor. */
function Stack3D() {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || !fine() || reduced()) return undefined;
        let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
        const loop = () => {
            x += (tx - x) * 0.07; y += (ty - y) * 0.07;
            el.style.setProperty('--px', x.toFixed(3)); el.style.setProperty('--py', y.toFixed(3));
            raf = (Math.abs(tx - x) + Math.abs(ty - y) > 0.002) ? requestAnimationFrame(loop) : 0;
        };
        const move = (e) => {
            tx = (e.clientX / window.innerWidth - 0.5) * 2; ty = (e.clientY / window.innerHeight - 0.5) * 2;
            if (!raf) raf = requestAnimationFrame(loop);
        };
        window.addEventListener('pointermove', move, { passive: true });
        return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); };
    }, []);
    return (
        <div ref={ref} className="mc-scene" aria-hidden="true">
            <div className="mc-tilt"><div className="mc-float"><div className="mc-stack">
                <Slab i={0} top="#6A63F5" side="#4B45E8" dark="#3B35C4" />
                <Slab i={1} top="#2EC4B6" side="#1FA396" dark="#12857A" />
                <Slab i={2} top="#FFC857" side="#F2AE2E" dark="#D9930F" />
                <Slab i={3} top="#FF8FA3" side="#E9647F" dark="#C23F5B" />
            </div></div></div>
            <span className="mc-shadow" />
        </div>
    );
}


const QUOTES = [
    ['Well begun is half done.', 'Aristotle'],
    ['It does not matter how slowly you go as long as you do not stop.', 'Confucius'],
    ['A journey of a thousand miles begins with a single step.', 'Lao Tzu'],
    ['The expert in anything was once a beginner.', 'Helen Hayes'],
];

function Quote() {
    const [i, setI] = useState(Math.floor(Date.now() / 86400000) % QUOTES.length);
    useEffect(() => {
        const t = setInterval(() => setI((n) => (n + 1) % QUOTES.length), 9000);
        return () => clearInterval(t);
    }, []);
    return (
        <div className="mc-quote">
            <span className="mark" aria-hidden="true">“</span>
            <blockquote key={i}><p>{QUOTES[i][0]}</p><cite>{QUOTES[i][1]}</cite></blockquote>
        </div>
    );
}

/** Three steps: sent, under review, decision. */
function Tracker({ status }) {
    const s = st(status);
    const step = status === 'pending' ? 1 : 2;
    const labels = ['Sent', 'Review', status === 'accepted' ? 'Accepted' : status === 'rejected' ? 'Declined' : 'Decision'];
    return (
        <ol className="ap-track" style={{ '--ac': s.ac, '--fg': s.fg }}>
            {labels.map((l, i) => (
                <li key={l} className={cx(i < step && 'done', i === step && 'now', i === 2 && status !== 'pending' && 'final')}>
                    <span className="dot">{i < step || (i === 2 && status !== 'pending') ? '✓' : ''}</span>
                    <em>{l}</em>
                </li>
            ))}
        </ol>
    );
}

function Feature({ a, onWithdraw }) {
    const s = st(a.status);
    return (
        <Rv className="mc-feat" >
            <svg className="rib" viewBox="0 0 800 260" preserveAspectRatio="none" aria-hidden="true">
                <path d="M-20 220 C 140 270, 260 90, 420 150 S 660 30, 830 80" />
                <path className="b" d="M-20 255 C 160 300, 300 140, 440 195 S 680 90, 830 140" />
            </svg>
            <div className="txt">
                <p className="tag"><i />{a.status === 'pending' ? 'Latest application in review' : 'Latest decision'}</p>
                <h2>{a.title}</h2>
                <p className="by">{a.company} · applied {a.date}</p>
                <div className="ap-trackwrap"><Tracker status={a.status} /></div>
                <p className="ap-note">{s.note}.</p>
                <div className="acts">
                    <Link href={route('applications.show', a.id)} className="mc-btn is-cream">Open conversation<Arrow /></Link>
                    {a.status === 'pending' && <button type="button" className="mc-btn is-ghost" onClick={() => onWithdraw(a)}>Withdraw</button>}
                </div>
            </div>
            <Stack3D />
        </Rv>
    );
}

function AppCard({ a, delay, list, onWithdraw }) {
    const ref = useRef(null);
    const s = st(a.status);
    const move = (e) => {
        if (list || !fine() || reduced()) return;
        const el = ref.current; const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-4px)`;
        el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(0)}%`);
        el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(0)}%`);
    };
    const leave = () => { if (ref.current) ref.current.style.transform = ''; };
    return (
        <Rv delay={delay} className="mc-cw">
            <article ref={ref} className={cx('mc-card ap-card', list && 'is-list')} style={{ '--bg': s.bg, '--fg': s.fg, '--ac': s.ac }} onPointerMove={move} onPointerLeave={leave}>
                <i className="glow" />
                <div className="cover">
                    <span className="cat"><i />{(a.company || '').slice(0, 22)}</span>
                    <b>{(a.company || '?').charAt(0).toUpperCase()}</b>
                    <span className={cx('st', a.status === 'accepted' && 'ok')}>{s.label}</span>
                </div>
                <div className="body">
                    <h3>{a.title}</h3>
                    <p className="by">{a.company}</p>
                    <div className="meta">
                        <span>Applied {a.date}</span>
                        <span>{a.hasCv ? 'CV attached' : 'No CV'}</span>
                    </div>
                    <Tracker status={a.status} />
                    <div className="acts">
                        <Link href={route('applications.show', a.id)} className="mc-btn">Open<Arrow /></Link>
                        {a.status === 'pending' && <button type="button" className="mc-btn is-danger" onClick={() => onWithdraw(a)}>Withdraw</button>}
                    </div>
                </div>
            </article>
        </Rv>
    );
}

const TIPS = [
    ['Attach your CV', 'Applications with a CV get read first.'],
    ['Write to the teacher', 'A short message on the conversation page shows interest.'],
    ['Apply to several offers', 'Do not wait for one answer before sending the next.'],
    ['Finish a course first', 'A certificate backs up the skills you list.'],
];

const FILTERS = [['all', 'All'], ['pending', 'Pending'], ['accepted', 'Accepted'], ['rejected', 'Declined']];

export default function Applications({ applications }) {
    const [filter, setFilter] = useState('all');
    const [q, setQ] = useState('');
    const [sort, setSort] = useState('newest');
    const [view, setView] = useState('grid');

    const withdraw = (a) => {
        if (confirm('Withdraw this application?')) router.delete(route('student.withdraw', a.id), { preserveScroll: true });
    };

    const stats = useMemo(() => {
        const c = { all: applications.length, pending: 0, accepted: 0, rejected: 0 };
        applications.forEach((a) => { if (c[a.status] != null) c[a.status] += 1; });
        const decided = c.accepted + c.rejected;
        c.rate = decided ? Math.round((c.accepted / decided) * 100) : 0;
        c.decided = decided;
        c.withCv = applications.filter((a) => a.hasCv).length;
        return c;
    }, [applications]);

    const list = useMemo(() => {
        const s = q.trim().toLowerCase();
        const r = applications.filter((a) => (filter === 'all' || a.status === filter) && (!s || `${a.title} ${a.company}`.toLowerCase().includes(s)));
        if (sort === 'oldest') return [...r].reverse();
        if (sort === 'company') return [...r].sort((a, b) => a.company.localeCompare(b.company));
        return r;
    }, [applications, filter, q, sort]);

    const latest = applications.find((a) => a.status === 'pending') || applications[0];
    const filtered = filter !== 'all' || q;
    const clear = () => { setFilter('all'); setQ(''); };

    const tiles = [
        [stats.all, 'Sent', '#4B45E8', '#fff'],
        [stats.pending, 'Pending', '#FFC857', '#14173A'],
        [stats.accepted, 'Accepted', '#14B8A6', '#06241F'],
        [stats.rejected, 'Declined', '#0E1230', '#fff'],
    ];

    return (
        <AppLayout title="My applications" bare backdrop={<Backdrop />}>
            <Head title="My applications">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="stylesheet" href={FONTS} />
            </Head>

            <header className="mc-head">
                <div>
                    <p className="mc-eyebrow mc-in" style={{ '--d': '0ms' }}><i />Your internships</p>
                    <h1 className="mc-h1 mc-in" style={{ '--d': '80ms' }}>My <em>applications.</em></h1>
                    <p className="mc-lead mc-in" style={{ '--d': '160ms' }}>Follow every application from sent to decision, and talk with the teacher on each one.</p>
                </div>
                <Link href={route('catalog.internships')} className="mc-btn mc-in" style={{ '--d': '240ms' }}>Find internships<Arrow /></Link>
            </header>

            <section className="mc-tiles">
                {tiles.map(([v, label, bg, fg], i) => (
                    <Rv key={label} delay={i * 80}>
                        <div className="mc-tile" style={{ background: bg, color: fg }}>
                            <span>{label}</span>
                            <b><CountUp value={v} /></b>
                            <i />
                        </div>
                    </Rv>
                ))}
            </section>

            {applications.length === 0 ? (
                <Rv className="mc-empty">
                    <span className="stackicon"><i /><i /><i /></span>
                    <h2>No applications <em>yet</em></h2>
                    <p>Apply to an internship offer and you can follow it here, step by step.</p>
                    <Link href={route('catalog.internships')} className="mc-btn">Find internships<Arrow /></Link>
                </Rv>
            ) : (
                <>
                    {latest && <Feature a={latest} onWithdraw={withdraw} />}

                    <div className="mc-toolbar">
                        <div className="chips">
                            {FILTERS.map(([k, label]) => (
                                <button key={k} type="button" className={cx('chip', filter === k && 'on')} onClick={() => setFilter(k)}>
                                    {label}<small>{stats[k]}</small>
                                </button>
                            ))}
                        </div>
                        <div className="tools">
                            <label className="search">
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search role or company" aria-label="Search applications" />
                            </label>
                            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
                                <option value="newest">Newest first</option>
                                <option value="oldest">Oldest first</option>
                                <option value="company">Company A to Z</option>
                            </select>
                            <div className="view" role="group" aria-label="View">
                                <button type="button" className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')} aria-label="Grid view">
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /></svg>
                                </button>
                                <button type="button" className={view === 'list' ? 'on' : ''} onClick={() => setView('list')} aria-label="List view">
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="3" y="4" width="18" height="4" rx="2" /><rect x="3" y="10" width="18" height="4" rx="2" /><rect x="3" y="16" width="18" height="4" rx="2" /></svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="mc-body">
                        <div className="mc-main">
                            <div className="mc-gridhead">
                                <h2>{filtered ? 'Results' : 'All applications'}</h2>
                                <span>{list.length} {list.length === 1 ? 'application' : 'applications'}{filtered && <button type="button" onClick={clear}>Clear filters</button>}</span>
                            </div>
                            {list.length ? (
                                <div className={cx('mc-list', view === 'list' && 'is-list')} key={`${filter}|${q}|${sort}|${view}`}>
                                    {list.map((a, i) => <AppCard key={a.id} a={a} list={view === 'list'} onWithdraw={withdraw} delay={(i % 2) * 80} />)}
                                </div>
                            ) : (
                                <div className="mc-empty small">
                                    <h2>No application <em>matches</em></h2>
                                    <p>Try another word, or switch the filter.</p>
                                    <button type="button" className="mc-btn" onClick={clear}>Clear filters</button>
                                </div>
                            )}
                        </div>

                        <aside className="mc-side">
                            <Rv className="mc-panel">
                                <h3>Answers so far</h3>
                                <div className="overall">
                                    <Ring p={stats.rate} size="5.6rem" color="#2EC4B6" />
                                    <div>
                                        <b>{stats.accepted} of {stats.decided}</b>
                                        <span>{stats.decided ? 'decided applications were accepted' : 'No decision yet. Answers show up here.'}</span>
                                    </div>
                                </div>
                            </Rv>

                            <Rv className="mc-panel">
                                <h3>By status</h3>
                                <div className="topics">
                                    {['pending', 'accepted', 'rejected'].map((k) => {
                                        const s = st(k);
                                        return (
                                            <button key={k} type="button" className={cx('t', filter === k && 'on')} onClick={() => setFilter(filter === k ? 'all' : k)}>
                                                <span className="d" style={{ background: s.ac }} />
                                                <span className="n">{s.label}</span>
                                                <span className="b"><i style={{ width: `${stats.all ? (stats[k] / stats.all) * 100 : 0}%`, background: s.ac }} /></span>
                                                <span className="c">{stats[k]}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                                <p className="hint" style={{ marginTop: '.7rem' }}>{stats.withCv} of {stats.all} with a CV attached.</p>
                            </Rv>

                            <Rv className="mc-panel">
                                <h3>Tips to get a yes</h3>
                                <ul className="ap-tips">
                                    {TIPS.map(([t, d], i) => <li key={t}><b>{String(i + 1).padStart(2, '0')}</b><div><p>{t}</p><small>{d}</small></div></li>)}
                                </ul>
                            </Rv>

                            <Rv className="mc-panel dark"><Quote /></Rv>
                        </aside>
                    </div>

                    <Rv className="mc-cta">
                        <div><p>Keep going</p><h2>Send another <em>application.</em></h2></div>
                        <div className="b">
                            <Link href={route('catalog.internships')} className="mc-btn is-cream">Browse internships<Arrow /></Link>
                            <Link href={route('student.courses')} className="mc-btn is-ghost">My courses</Link>
                        </div>
                    </Rv>
                </>
            )}
        </AppLayout>
    );
}

const CSS = `
.mc-bg{position:absolute;inset:0;z-index:0;pointer-events:none;background:#FBF6EA;overflow:hidden}
.mc-blob{position:absolute;border-radius:50%;filter:blur(70px);opacity:.5;animation:mc-drift 22s ease-in-out infinite}
.mc-blob.b1{width:420px;height:420px;left:-120px;top:-100px;background:#C9C5FF}
.mc-blob.b2{width:380px;height:380px;right:-100px;top:420px;background:#FFE0A3;animation-delay:-8s}
.mc-blob.b3{width:360px;height:360px;left:30%;bottom:-140px;background:#BDEFE9;animation-delay:-14s}
@keyframes mc-drift{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(40px,30px) scale(1.12)}}
.mc-grid{position:absolute;inset:0;background-image:radial-gradient(rgba(20,23,58,.15) 1.1px,transparent 1.2px);background-size:26px 26px;mask-image:linear-gradient(180deg,#000 0,transparent 70%);-webkit-mask-image:linear-gradient(180deg,#000 0,transparent 70%)}
.mc-shape{position:absolute;left:var(--x);top:var(--y);width:var(--s);height:var(--s);opacity:.8;animation:mc-bob var(--t) ease-in-out infinite}
.mc-shape.ring{border:3px solid var(--c,#6A63F5);border-radius:50%}
.mc-shape.dot{background:var(--c);border-radius:50%}
@keyframes mc-bob{0%,100%{translate:0 0}50%{translate:0 -16px}}
.mc-shape.cube{transform-style:preserve-3d;animation:mc-bob var(--t) ease-in-out infinite,mc-cube 20s linear infinite}
@keyframes mc-cube{from{transform:rotateX(-25deg) rotateY(0)}to{transform:rotateX(-25deg) rotateY(360deg)}}
.mc-shape.cube i{position:absolute;inset:0;border:2px solid var(--c,#14173A);background:rgba(255,255,255,.25)}
.mc-shape.cube i:nth-child(1){transform:translateZ(calc(var(--s)/2))}
.mc-shape.cube i:nth-child(2){transform:rotateY(180deg) translateZ(calc(var(--s)/2))}
.mc-shape.cube i:nth-child(3){transform:rotateY(90deg) translateZ(calc(var(--s)/2))}
.mc-shape.cube i:nth-child(4){transform:rotateY(-90deg) translateZ(calc(var(--s)/2))}
.mc-shape.cube i:nth-child(5){transform:rotateX(90deg) translateZ(calc(var(--s)/2))}
.mc-shape.cube i:nth-child(6){transform:rotateX(-90deg) translateZ(calc(var(--s)/2))}

.page-enter{animation:none!important}
.mc-in{opacity:0;transform:translateY(24px);animation:mc-up .9s cubic-bezier(.2,.8,.2,1) var(--d,0ms) forwards}
@keyframes mc-up{to{opacity:1;transform:none}}
.mc-rv{opacity:0;transform:translateY(34px) scale(.975);transition:opacity .8s cubic-bezier(.2,.8,.2,1) var(--d,0ms),transform .9s cubic-bezier(.2,.95,.3,1.06) var(--d,0ms)}
.mc-rv.is-in{opacity:1;transform:none}

/* header */
.mc-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:1.2rem;padding:.8rem 0 1.4rem}
.mc-eyebrow{display:flex;align-items:center;gap:.7rem;margin:0;font:600 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#5A5E80}
.mc-eyebrow i{width:2rem;height:2px;background:#4B45E8}
.mc-h1{margin:.7rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(3rem,6vw,5.4rem);line-height:.92;letter-spacing:-.02em;color:#14173A}
.mc-h1 em{color:#4B45E8}
.mc-lead{max-width:32rem;margin:.9rem 0 0;font-size:1rem;color:#3C4068}
.mc-btn{display:inline-flex;align-items:center;gap:.5rem;padding:.7rem 1.2rem;border:0;border-radius:999px;background:#14173A;color:#fff;font:600 .88rem Inter,system-ui,sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer;transition:background .25s,transform .25s,box-shadow .25s}
.mc-btn:hover{background:#4B45E8;transform:translateY(-2px);box-shadow:0 12px 22px -12px rgba(75,69,232,.8)}
.mc-btn svg{transition:transform .25s}.mc-btn:hover svg{transform:translateX(3px)}
.mc-btn.is-amber{background:#FFB938;color:#14173A}.mc-btn.is-amber:hover{background:#FFC857;box-shadow:0 12px 22px -12px rgba(255,184,56,.9)}
.mc-btn.is-cream{background:#FBF6EA;color:#14173A}.mc-btn.is-cream:hover{background:#FFC857;box-shadow:none}
.mc-btn.is-ghost{background:transparent;color:#FBF6EA;box-shadow:inset 0 0 0 1.5px rgba(251,246,234,.45)}.mc-btn.is-ghost:hover{background:rgba(251,246,234,.12);box-shadow:inset 0 0 0 1.5px #FBF6EA}
.mc-link{font-size:.82rem;font-weight:700;color:#4B45E8;text-decoration:none}.mc-link:hover{text-decoration:underline}

.mc-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:.9rem;margin-bottom:1.4rem}
.mc-tile{position:relative;overflow:hidden;height:100%;padding:1.1rem 1.3rem 1.3rem;border-radius:1.6rem;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.mc-tile:hover{transform:translateY(-4px)}
.mc-tile>span{display:block;font:600 .66rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;opacity:.85}
.mc-tile b{display:block;margin-top:.7rem;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:3.2rem;line-height:.95}
.mc-tile i{position:absolute;right:-24px;bottom:-24px;width:80px;height:80px;border-radius:50%;background:currentColor;opacity:.14}

/* continue card */
.mc-feat{position:relative;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);align-items:center;overflow:hidden;margin-bottom:2rem;padding:2.2rem 2.4rem;border-radius:2.2rem;background:#14173A;color:#FBF6EA}
.mc-feat .rib{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.mc-feat .rib path{fill:none;stroke:#6A63F5;stroke-width:24;stroke-linecap:round;opacity:.4;stroke-dasharray:1400;stroke-dashoffset:1400;animation:mc-draw 3s .3s cubic-bezier(.3,.7,.2,1) forwards}
.mc-feat .rib path.b{stroke:#FFB938;stroke-width:7;opacity:.5;animation-delay:.6s}
@keyframes mc-draw{to{stroke-dashoffset:0}}
.mc-feat>*:not(.rib){position:relative;z-index:1}
.mc-feat .tag{display:flex;align-items:center;gap:.6rem;margin:0;font:600 .68rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#FFC857}
.mc-feat .tag i{width:.5rem;height:.5rem;border-radius:50%;background:#FFC857;animation:mc-pulse 1.8s infinite}
@keyframes mc-pulse{50%{opacity:.35;transform:scale(1.4)}}
.mc-feat h2{margin:.9rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2.2rem,4.2vw,3.8rem);line-height:.98;letter-spacing:-.015em;max-width:30rem}
.mc-feat .by{margin:.6rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-size:1.4rem;color:rgba(251,246,234,.7)}
.mc-feat .facts{display:flex;flex-wrap:wrap;gap:2rem;margin-top:1.6rem}
.mc-feat .facts b{display:block;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:2.2rem;line-height:1;color:#FFC857}
.mc-feat .facts div>span{font:600 .62rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;opacity:.65}
.mc-feat .segs{display:grid;grid-template-columns:repeat(10,1fr);gap:.35rem;max-width:30rem;margin-top:1.4rem}
.mc-feat .segs i{height:.5rem;border-radius:99px;background:rgba(251,246,234,.16)}
.mc-feat .segs i.on{background:linear-gradient(90deg,#6A63F5,#2EC4B6);animation:mc-seg .6s both;animation-delay:calc(var(--k) * 70ms + .6s)}
@keyframes mc-seg{from{transform:scaleX(0);opacity:0}to{transform:none;opacity:1}}
.mc-feat .acts{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.5rem}
.mc-feat .big{position:absolute!important;right:2.4rem;top:1.2rem;display:flex;align-items:flex-start;color:rgba(255,200,87,.95);font-family:'Instrument Serif',Georgia,serif;line-height:.8;pointer-events:none}
.mc-feat .big b{font-weight:400;font-size:clamp(4rem,7vw,7rem)}.mc-feat .big>span{font-size:2.4rem;padding-top:.4rem}

/* 3D layers */
.mc-scene{position:relative;height:17rem;perspective:1100px;display:grid;place-items:center;margin-top:2.6rem}
.mc-tilt{transform-style:preserve-3d;transform:rotateX(calc(var(--py,0) * -7deg)) rotateY(calc(var(--px,0) * 9deg))}
.mc-float{transform-style:preserve-3d;animation:mc-hover 6s ease-in-out infinite}
@keyframes mc-hover{0%,100%{transform:translateY(-6px)}50%{transform:translateY(12px)}}
.mc-stack{position:relative;width:130px;height:130px;transform-style:preserve-3d;transform:rotateX(60deg) rotateZ(0deg);animation:mc-spin 36s linear infinite}
@keyframes mc-spin{from{transform:rotateX(60deg) rotateZ(0)}to{transform:rotateX(60deg) rotateZ(360deg)}}
.mc-slab{position:absolute;inset:0;transform-style:preserve-3d;animation:mc-breathe 6s ease-in-out infinite;animation-delay:calc(var(--i) * -.25s)}
@keyframes mc-breathe{0%,100%{transform:translateZ(calc(var(--i) * 24px - 30px))}50%{transform:translateZ(calc(var(--i) * 38px - 46px))}}
.mc-slab i{position:absolute;left:0;top:0;width:130px;height:14px;transform-origin:0 0}
.mc-slab i.t{height:130px;background:var(--top);border-radius:8px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}
.mc-slab i.f{background:var(--dark);transform:translateY(130px) rotateX(-90deg)}
.mc-slab i.b{background:var(--dark);transform:rotateX(-90deg)}
.mc-slab i.l{background:var(--side);transform:rotateZ(90deg) rotateX(-90deg)}
.mc-slab i.r{background:var(--side);transform:translateX(130px) rotateZ(90deg) rotateX(-90deg)}
.mc-shadow{position:absolute;left:50%;bottom:.4rem;width:160px;height:20px;margin-left:-80px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.4),transparent);animation:mc-sh 6s ease-in-out infinite}
@keyframes mc-sh{0%,100%{transform:scale(1)}50%{transform:scale(.8);opacity:.6}}

/* toolbar */
.mc-toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.8rem;margin-bottom:1.4rem;padding:.55rem .7rem;border-radius:999px;background:rgba(251,246,234,.85);backdrop-filter:blur(10px);border:1px solid rgba(20,23,58,.1)}
.mc-toolbar .chips{display:flex;flex-wrap:wrap;gap:.35rem}
.mc-toolbar .chip{display:inline-flex;align-items:center;gap:.45rem;padding:.5rem .95rem;border-radius:999px;border:0;background:transparent;font:600 .85rem Inter,system-ui,sans-serif;color:#3C4068;cursor:pointer;transition:background .25s,color .25s,transform .25s}
.mc-toolbar .chip:hover{background:rgba(20,23,58,.07);transform:translateY(-1px)}
.mc-toolbar .chip small{font-size:.7rem;opacity:.6}
.mc-toolbar .chip.on{background:#14173A;color:#fff}
.mc-toolbar .tools{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}
.mc-toolbar .search{display:flex;align-items:center;gap:.5rem;padding:0 .9rem;border-radius:999px;background:#fff;border:1px solid rgba(20,23,58,.15);color:#5A5E80}
.mc-toolbar .search input{border:0;outline:0;background:transparent;padding:.55rem 0;width:10rem;font:500 .85rem Inter,system-ui,sans-serif;color:#14173A}
.mc-toolbar .search input:focus{box-shadow:none}
.mc-toolbar select{border:1px solid rgba(20,23,58,.15);border-radius:999px;background:#fff;padding:.5rem 2rem .5rem .9rem;font:600 .82rem Inter,system-ui,sans-serif;color:#14173A}
.mc-toolbar .view{display:flex;padding:.2rem;border-radius:999px;background:rgba(20,23,58,.07)}
.mc-toolbar .view button{display:grid;place-items:center;width:2.1rem;height:2.1rem;border:0;border-radius:50%;background:transparent;color:#3C4068;cursor:pointer;transition:background .25s,color .25s}
.mc-toolbar .view button.on{background:#14173A;color:#fff}

/* body: list + sidebar */
.mc-body{display:grid;grid-template-columns:minmax(0,1fr) 21rem;gap:1.4rem;align-items:start;margin-bottom:2.6rem}
.mc-gridhead{display:flex;align-items:baseline;justify-content:space-between;gap:1rem;margin-bottom:.9rem}
.mc-gridhead h2{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:2rem;color:#14173A}
.mc-gridhead span{font:600 .68rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#5A5E80}
.mc-gridhead button{margin-left:.9rem;border:0;background:none;color:#4B45E8;font:700 .72rem Inter,sans-serif;cursor:pointer}
.mc-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.1rem}
.mc-list.is-list{grid-template-columns:1fr;gap:.8rem}
.mc-cw{height:100%}

.mc-card{position:relative;display:flex;flex-direction:column;height:100%;border-radius:1.8rem;background:rgba(255,255,255,.88);border:1px solid rgba(20,23,58,.08);overflow:hidden;transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s;will-change:transform}
.mc-card:hover{box-shadow:0 28px 40px -28px var(--ac)}
.mc-card .glow{position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(220px circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.55),transparent 70%)}
.mc-card:hover .glow{opacity:1}
.mc-card .cover{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:9rem;padding:1rem 1.2rem;background:var(--bg)}
.mc-card .cat{position:absolute;left:1.2rem;top:1rem;display:flex;align-items:center;gap:.45rem;font:700 .64rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fg)}
.mc-card .cat i{width:.5rem;height:.5rem;border-radius:50%;background:var(--ac)}
.mc-card .st{position:absolute;right:1rem;top:.9rem;padding:.22rem .65rem;border-radius:999px;background:rgba(20,23,58,.1);font-size:.68rem;font-weight:700;color:#14173A}
.mc-card .st.ok{background:#14173A;color:#fff}
.mc-card .cover b{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:5.2rem;line-height:.8;color:transparent;-webkit-text-stroke:1.5px var(--fg);transition:color .5s}
.mc-card:hover .cover b{color:var(--ac);-webkit-text-stroke-color:var(--ac)}
.mc-card .les{position:absolute;right:1.2rem;bottom:1rem;font:700 .62rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fg)}
.mc-card .body{display:flex;flex-direction:column;flex:1;padding:1.1rem 1.2rem 1.2rem}
.mc-card h3{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:1.65rem;line-height:1.05;color:#14173A}
.mc-card .by{margin:.35rem 0 0;font-size:.8rem;color:#5A5E80}
.mc-card .meta{display:flex;flex-wrap:wrap;gap:.4rem;margin:.9rem 0 .8rem}
.mc-card .meta span{padding:.22rem .65rem;border-radius:999px;background:rgba(20,23,58,.07);font-size:.7rem;font-weight:600;color:#3C4068}
.mc-card .bar{height:.5rem;margin-top:auto;border-radius:99px;background:rgba(20,23,58,.1);overflow:hidden}
.mc-card .bar span{display:block;height:100%;border-radius:99px;background:var(--fg);transition:width 1.2s cubic-bezier(.2,.8,.2,1)}
.mc-card .acts{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin-top:1rem}
.mc-card .acts em{margin-left:auto;font-style:normal;font-size:.8rem;font-weight:700;color:#4A4E72}
/* list view */
.mc-card.is-list{flex-direction:row;align-items:stretch}
.mc-card.is-list .cover{flex:none;width:11rem;min-height:0}
.mc-card.is-list .cover b{font-size:4rem}
.mc-card.is-list .meta{margin:.6rem 0}
.mc-card.is-list .bar{margin-top:.2rem}
.mc-card.is-list .acts{margin-top:.8rem}

/* sidebar */
.mc-side{display:grid;gap:1rem;position:sticky;top:1rem}
.mc-panel{padding:1.3rem 1.4rem;border-radius:1.8rem;background:rgba(255,255,255,.85);backdrop-filter:blur(8px);border:1px solid rgba(20,23,58,.09)}
.mc-panel h3{margin:0 0 .9rem;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:1.6rem;color:#14173A}
.mc-panel.dark{background:#14173A;border-color:#14173A;color:#FBF6EA}
.overall{display:flex;align-items:center;gap:1rem}
.overall b{display:block;font-size:1rem;color:#14173A}.overall span{font-size:.8rem;color:#5A5E80}
.mc-ring{position:relative;display:inline-block;flex:none}
.mc-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
.mc-ring circle{fill:none;stroke:rgba(20,23,58,.12);stroke-width:4}
.mc-ring circle.v{stroke:var(--rc);stroke-linecap:round;stroke-dasharray:113.1;stroke-dashoffset:calc(113.1 - 113.1 * var(--p) / 100);transition:stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)}
.mc-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:.9rem;color:#14173A}
.topics{display:grid;gap:.3rem}
.topics .t{display:grid;grid-template-columns:.6rem 4.6rem 1fr 1.2rem;align-items:center;gap:.6rem;padding:.55rem .6rem;border:0;border-radius:.9rem;background:transparent;font:600 .82rem Inter,sans-serif;color:#14173A;text-align:left;cursor:pointer;transition:background .25s}
.topics .t:hover{background:rgba(20,23,58,.06)}.topics .t.on{background:rgba(75,69,232,.12)}
.topics .d{width:.6rem;height:.6rem;border-radius:50%}
.topics .b{height:.4rem;border-radius:99px;background:rgba(20,23,58,.1);overflow:hidden}.topics .b i{display:block;height:100%;border-radius:99px}
.topics .c{text-align:right;color:#5A5E80;font-size:.75rem}
.cert{display:flex;align-items:center;gap:.8rem;padding:.7rem .3rem;border-top:1px solid rgba(20,23,58,.09);text-decoration:none;color:#14173A;transition:padding .25s}
.cert:hover{padding-left:.7rem}
.cert .medal{display:grid;place-items:center;flex:none;width:2.2rem;height:2.2rem;border-radius:50%;background:#FFB938;color:#14173A;font-size:.95rem}
.cert b{display:block;font-size:.88rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cert small{font-size:.72rem;color:#5A5E80}
.mc-panel .hint{margin:0;font-size:.85rem;color:#5A5E80}
.mc-quote{position:relative;padding:.4rem 0 0 2.4rem}
.mc-quote .mark{position:absolute;left:0;top:-1rem;font-family:'Instrument Serif',Georgia,serif;font-size:5rem;line-height:1;color:#FFB938}
.mc-quote blockquote{margin:0;animation:mc-up .8s both}
.mc-quote p{margin:0;font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-size:1.45rem;line-height:1.15}
.mc-quote cite{display:block;margin-top:.7rem;font:600 .64rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;font-style:normal;color:#FFC857}

.mc-cta{position:relative;overflow:hidden;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1.4rem;padding:2.4rem;margin-bottom:2rem;border-radius:2.2rem;background:#14173A;color:#FBF6EA}
.mc-cta::before{content:'';position:absolute;right:-80px;top:-80px;width:300px;height:300px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,184,56,.5),transparent)}
.mc-cta>*{position:relative}
.mc-cta p{margin:0;font:600 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#FFC857}
.mc-cta h2{margin:.5rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2rem,4vw,3.1rem);line-height:1}.mc-cta h2 em{color:#FFC857}
.mc-cta .b{display:flex;flex-wrap:wrap;gap:.6rem}

.mc-empty{display:grid;justify-items:center;gap:.6rem;padding:3.5rem 1.5rem;margin:1rem 0 2rem;text-align:center;border-radius:2.2rem;background:rgba(255,255,255,.7);border:1.5px dashed rgba(20,23,58,.25)}
.mc-empty h2{margin:.4rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:2.6rem}.mc-empty h2 em{color:#4B45E8}
.mc-empty p{margin:0 0 1rem;max-width:26rem;color:#5A5E80}
.mc-empty.small{padding:2.4rem 1.5rem;margin:0}
.stackicon{position:relative;display:block;width:90px;height:90px;transform-style:preserve-3d;transform:rotateX(60deg) rotateZ(35deg);animation:mc-spin2 12s linear infinite}
.stackicon i{position:absolute;inset:0;border-radius:10px;box-shadow:0 8px 0 rgba(0,0,0,.18)}
.stackicon i:nth-child(1){background:#6A63F5}.stackicon i:nth-child(2){background:#2EC4B6;transform:translateZ(22px)}.stackicon i:nth-child(3){background:#FFC857;transform:translateZ(44px)}
@keyframes mc-spin2{to{transform:rotateX(60deg) rotateZ(395deg)}}

@media (max-width:1150px){.mc-body{grid-template-columns:1fr}.mc-side{position:static;grid-template-columns:repeat(2,1fr)}.mc-tiles{grid-template-columns:repeat(2,1fr)}}
@media (max-width:800px){
  .mc-feat{grid-template-columns:1fr;padding:1.6rem}.mc-feat .big{display:none}.mc-scene{height:11rem;margin-top:.5rem;transform:scale(.8)}
  .mc-list{grid-template-columns:1fr}.mc-side{grid-template-columns:1fr}
  .mc-toolbar{border-radius:1.6rem}.mc-toolbar .search input{width:7.5rem}
  .mc-card.is-list{flex-direction:column}.mc-card.is-list .cover{width:auto;min-height:7rem}
  .mc-shape.cube{display:none}
}
@media (prefers-reduced-motion:reduce){.mc-in,.mc-rv{animation:none;opacity:1;transform:none;transition:none}.mc-blob,.mc-shape,.mc-float,.mc-stack,.mc-slab,.mc-shadow,.stackicon{animation:none}.mc-feat .rib path{animation:none;stroke-dashoffset:0}.mc-slab{transform:translateZ(calc(var(--i) * 30px - 40px))}}

.mc-btn.is-danger{background:transparent;color:#C23F5B;box-shadow:inset 0 0 0 1.5px rgba(194,63,91,.5)}
.mc-btn.is-danger:hover{background:#C23F5B;color:#fff;box-shadow:none}
.ap-card .cover b{font-size:6rem}
.ap-card .cover{min-height:8.5rem}
.ap-card .cat{max-width:70%}
.ap-card .acts{margin-top:.9rem}
.ap-track{display:flex;list-style:none;margin:.2rem 0 0;padding:0}
.ap-track li{position:relative;flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:.35rem}
.ap-track li::before{content:'';position:absolute;left:1.5rem;right:-.2rem;top:.7rem;height:2px;background:rgba(20,23,58,.15)}
.ap-track li:last-child::before{display:none}
.ap-track li.done::before{background:var(--ac)}
.ap-track .dot{position:relative;z-index:1;display:grid;place-items:center;width:1.4rem;height:1.4rem;border-radius:50%;background:#fff;border:2px solid rgba(20,23,58,.2);font-size:.7rem;font-weight:800;color:#fff}
.ap-track li.done .dot,.ap-track li.final .dot{background:var(--ac);border-color:var(--ac)}
.ap-track li.now .dot{border-color:var(--ac);animation:mc-pulse 1.8s infinite}
.ap-track em{font:600 .62rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;font-style:normal;color:#5A5E80}
.mc-feat .ap-trackwrap{max-width:30rem;margin-top:1.5rem}
.mc-feat .ap-track li::before{background:rgba(251,246,234,.2)}
.mc-feat .ap-track li.done::before{background:var(--ac)}
.mc-feat .ap-track .dot{background:#14173A;border-color:rgba(251,246,234,.35)}
.mc-feat .ap-track li.done .dot,.mc-feat .ap-track li.final .dot{background:var(--ac);border-color:var(--ac);color:#14173A}
.mc-feat .ap-track em{color:rgba(251,246,234,.7)}
.ap-note{margin:1rem 0 0;font-size:.95rem;color:rgba(251,246,234,.75)}
.mc-feat .acts{margin-top:1.2rem}
.ap-tips{list-style:none;margin:0;padding:0}
.ap-tips li{display:flex;gap:.8rem;padding:.7rem 0;border-top:1px solid rgba(20,23,58,.09)}
.ap-tips li:first-child{border-top:0;padding-top:0}
.ap-tips b{font:700 .68rem 'JetBrains Mono',ui-monospace,monospace;color:#4B45E8;padding-top:.2rem}
.ap-tips p{margin:0;font-size:.88rem;font-weight:600;color:#14173A}.ap-tips small{font-size:.76rem;color:#5A5E80}
`;
