import { useEffect, useRef, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge } from '@/Components/UI';
import Stairs3D from '@/Components/Stairs3D';

const TINT = {
    Tech: ['#EEF0FF', '#3B35C4', '#6A63F5'],
    Data: ['#E1F6F3', '#12857A', '#2EC4B6'],
    Design: ['#FFE8EE', '#C23F5B', '#FF8FA3'],
    Business: ['#FFF1D0', '#A8620A', '#FFC857'],
};
const tint = (c) => TINT[c] || TINT.Tech;
const cx = (...a) => a.filter(Boolean).join(' ');

const Arrow = () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

/** A plain pill button: no cursor effects, just a soft lift and a nudging arrow. */
function Btn({ href, children, tone = 'dark', method, as }) {
    return <Link href={href} method={method} as={as} className={cx('sd-btn', tone === 'light' && 'is-light')}>{children}<Arrow /></Link>;
}

/** Soft colour blobs, a dot grid and a few drifting shapes behind everything. */
function Backdrop() {
    return (
        <div className="sd-bg" aria-hidden="true">
            <style>{CSS}</style>
            <span className="sd-blob b1" /><span className="sd-blob b2" /><span className="sd-blob b3" />
            <span className="sd-grid" />
        </div>
    );
}

function greeting() {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

const QUOTES = [
    ['A journey of a thousand miles begins with a single step.', 'Lao Tzu'],
    ['Education is the most powerful weapon which you can use to change the world.', 'Nelson Mandela'],
    ['The expert in anything was once a beginner.', 'Helen Hayes'],
    ['It does not matter how slowly you go as long as you do not stop.', 'Confucius'],
    ['The beautiful thing about learning is that no one can take it away from you.', 'B. B. King'],
    ['Well begun is half done.', 'Aristotle'],
];

/** A quote card that changes every few seconds. It starts on a different quote each day. */
function Quotes() {
    const day = Math.floor(Date.now() / 86400000);
    const [i, setI] = useState(day % QUOTES.length);
    const [paused, setPaused] = useState(false);
    useEffect(() => {
        if (paused) return undefined;
        const t = setInterval(() => setI((n) => (n + 1) % QUOTES.length), 8000);
        return () => clearInterval(t);
    }, [paused]);
    const [text, who] = QUOTES[i];
    return (
        <figure className="sd-quote sd-in" style={{ '--d': '600ms' }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <span className="mark" aria-hidden="true">“</span>
            <blockquote key={i}>
                <p>{text}</p>
                <figcaption>{who}</figcaption>
            </blockquote>
            <div className="dots">
                {QUOTES.map((_, n) => <button key={n} type="button" aria-label={`Quote ${n + 1}`} className={n === i ? 'on' : ''} onClick={() => setI(n)} />)}
            </div>
        </figure>
    );
}

function Empty({ icon, title, text, href, action }) {
    return (
        <div className="sd-empty sx-empty">
            {icon && <span className="ic"><QIcon n={icon} /></span>}
            <b>{title}</b><span>{text}</span>
            {href && <Link href={href} className="sx-emptybtn">{action}</Link>}
        </div>
    );
}

function Ring({ pct }) {
    const [ref, seen] = useSeen(0.3);
    const c = 2 * Math.PI * 20;
    return (
        <span ref={ref} className="sx-ring" aria-hidden="true">
            <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" /><circle className="v" cx="24" cy="24" r="20" style={{ strokeDasharray: c, strokeDashoffset: seen ? c * (1 - pct / 100) : c, stroke: pct >= 100 ? '#2EC4B6' : '#6A63F5' }} /></svg>
            <b>{pct >= 100 ? '✓' : `${pct}%`}</b>
        </span>
    );
}

/** The top stage: greeting, the chosen course and the 3D staircase that shows how far up it you are. */
function Stage({ user, first, role, enrolled, resume }) {
    const [id, setId] = useState(resume?.id);
    const cur = enrolled.find((c) => c.id === id) || resume;
    const pct = cur ? Math.max(0, Math.min(100, Number(cur.progress) || 0)) : 0;
    const left = 12 - Math.round((pct / 100) * 12);
    return (
        <section className="sx-stage sd-in" data-sw-keep="">
            <div className="sx-copy">
                <p className="sx-eyebrow"><i />{greeting()} · {role}</p>
                <h1>Welcome back, <em>{first}.</em></h1>
                {cur ? (
                    <>
                        {enrolled.length > 1 && (
                            <div className="sx-chips" role="group" aria-label="Choose a course">
                                {enrolled.slice(0, 4).map((c) => <button key={c.id} type="button" aria-pressed={c.id === cur.id} onClick={() => setId(c.id)}>{c.title}</button>)}
                            </div>
                        )}
                        <div className="sx-cur" key={cur.id}>
                            <small>{pct >= 100 ? 'Completed' : 'Up next'} · with {cur.teacher}</small>
                            <h2>{cur.title}</h2>
                            <div className="sx-pct"><b>{pct}<i>%</i></b><span>{pct >= 100 ? 'You reached the top.' : `${left} step${left === 1 ? '' : 's'} left to the cap.`}</span></div>
                        </div>
                        <div className="sx-acts">
                            <Link href={route('student.course', cur.id)} className="sd-btn is-cream">{pct >= 100 ? 'Review course' : pct > 0 ? 'Continue' : 'Start'}<Arrow /></Link>
                            <Link href={route('student.courses')} className="sx-ghost">All my courses</Link>
                        </div>
                    </>
                ) : (
                    <>
                        <p className="sx-lead">Your staircase is waiting. Enroll in a course and every lesson takes you one step higher.</p>
                        <div className="sx-acts"><Link href={route('catalog.courses')} className="sd-btn is-cream">Browse courses<Arrow /></Link></div>
                    </>
                )}
            </div>
            <div className="sx-3d">
                <Stairs3D progress={pct} />
                <span className="sx-hint">Drag to turn</span>
            </div>
        </section>
    );
}


const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&display=swap';
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** True once the element has scrolled into view (once). */
function useSeen(threshold = 0.2) {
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

/** Soft pop-up when scrolled into view. */
function Rv({ children, delay = 0, className = '', style }) {
    const [ref, seen] = useSeen(0.12);
    return <div ref={ref} className={cx('sd-rv', seen && 'is-in', className)} style={{ '--d': `${delay}ms`, ...style }}>{children}</div>;
}

/** Counts up to `value` the first time it is seen. */
function CountUp({ value, suffix = '' }) {
    const [ref, seen] = useSeen(0.3);
    const [n, setN] = useState(0);
    useEffect(() => {
        if (!seen) return undefined;
        if (reduced()) { setN(value); return undefined; }
        let raf = 0; const t0 = performance.now(); const dur = 1200;
        const tick = (t) => {
            const p = Math.min(1, (t - t0) / dur);
            setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [seen, value]);
    return <span ref={ref}>{n}{suffix}</span>;
}

/** A progress bar that grows when seen. */
function Bar({ pct, className = '', style }) {
    const [ref, seen] = useSeen(0.3);
    return <div ref={ref} className={cx('sd-barfill', className)} style={{ width: seen ? `${pct}%` : '0%', ...style }} />;
}

/** Card that tilts in 3D toward the cursor. */
function Tilt({ children, className = '', style, delay = 0 }) {
    const ref = useRef(null);
    const on = useRef(false);
    useEffect(() => { on.current = fine() && !reduced(); }, []);
    const move = (e) => {
        if (!on.current) return;
        const el = ref.current; const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(800px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg) translateY(-4px)`;
    };
    const leave = () => { if (ref.current) ref.current.style.transform = ''; };
    return (
        <Rv delay={delay} className="sd-tiltwrap">
            <div ref={ref} className={cx('sd-tilt3', className)} style={style} onPointerMove={move} onPointerLeave={leave}>{children}</div>
        </Rv>
    );
}

const TIPS = [
    ['Study a little every day', 'Twenty minutes beats a long weekend session.'],
    ['Finish what you start', 'A certificate stands out on every application.'],
    ['Ask your teacher', 'Questions on a lesson get answered by a real person.'],
    ['Apply early', 'Offers fill up, so send your CV in the first week.'],
    ['Keep your profile fresh', 'Add your new skills as soon as you earn them.'],
];

const CATS = [['Tech', '#6A63F5', '#fff'], ['Data', '#2EC4B6', '#0E1230'], ['Design', '#FF8FA3', '#0E1230'], ['Business', '#FFC857', '#0E1230']];

const QL = {
    book: <><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>,
    file: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>,
};
function QIcon({ n }) {
    return <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{QL[n]}</svg>;
}

/** Image-accordion style row: the panel under the cursor opens up, the others fold. */
function Accordion({ courses }) {
    const [on, setOn] = useState(0);
    return (
        <div className="sd-acc">
            {courses.map((c, i) => {
                const [bg, fg, ac] = tint(c.category);
                return (
                    <Link key={c.id} href={route('catalog.course', c.id)} className={cx('sd-pan', on === i && 'is-on')} style={{ '--bg': bg, '--fg': fg, '--ac': ac }}
                        onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)}>
                        <div className="in">
                            <span className="cat"><i />{c.category}</span>
                            <b>{String(c.lessons).padStart(2, '0')}</b>
                            <span className="les">lessons</span>
                            <h3>{c.title}</h3>
                            <p>{c.teacher} · {c.level}</p>
                            <span className="open">Open <Arrow /></span>
                        </div>
                    </Link>
                );
            })}
        </div>
    );
}

function SecTitle({ no, label, title, link }) {
    return (
        <div className="sd-sectitle">
            <span className="no"><b>{no}</b>{label}</span>
            <h2>{title}</h2>
            {link && <Link href={link[0]} className="sd-more">{link[1]} <Arrow /></Link>}
        </div>
    );
}

/* Optional prop (the page works without it):
     activity: { days: [{ label, count }] (last 7 days, oldest first), streak: number }   lessons you completed per day */
function Week({ activity }) {
    const [ref, seen] = useSeen(0.25);
    const days = activity.days;
    const max = Math.max(1, ...days.map((d) => d.count));
    const total = days.reduce((n, d) => n + d.count, 0);
    return (
        <Rv className="sd-card sv-week">
            <div className="sd-cardhead"><h3>This week</h3><span>{total} lesson{total === 1 ? '' : 's'}</span></div>
            <div className="sv-streak">
                <span className="sv-flame" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M12 2c1 3.5-1.5 5-1.5 7.5A2.5 2.5 0 0 0 13 12c0-1.3.7-2 1.5-3C17 11 18 13 18 15.5a6 6 0 0 1-12 0C6 11 10 9.5 12 2z" fill="currentColor" /></svg>
                </span>
                <div><b><CountUp value={activity.streak || 0} /></b><small>{activity.streak === 1 ? 'day streak' : 'day streak'}</small></div>
                <p>{activity.streak ? 'Keep it going, one short lesson is enough.' : 'Finish a lesson today to start a streak.'}</p>
            </div>
            <div className="sv-days" ref={ref}>
                {days.map((d, i) => (
                    <div key={d.label + i} className={cx('sv-day', i === days.length - 1 && 'now', d.count > 0 && 'on')}>
                        <span><i style={{ height: seen ? `${d.count ? Math.max(14, (d.count / max) * 100) : 6}%` : '0%', transitionDelay: `${i * 70}ms` }} /></span>
                        <small>{d.label}</small>
                    </div>
                ))}
            </div>
        </Rv>
    );
}

function TipCard() {
    const [i, setI] = useState(() => new Date().getDate() % TIPS.length);
    const [t, d] = TIPS[i];
    return (
        <Rv className="sd-card sv-tip">
            <div className="sd-cardhead"><h3>Study tip</h3><span>{String(i + 1).padStart(2, '0')}/{String(TIPS.length).padStart(2, '0')}</span></div>
            <p key={i} className="sv-tip-t">{t}</p>
            <small key={`s${i}`}>{d}</small>
            <div className="sv-dots">{TIPS.map((_, n) => <button key={n} onClick={() => setI(n)} aria-label={`Tip ${n + 1}`} className={n === i ? 'on' : ''} />)}</div>
        </Rv>
    );
}

export default function Dashboard({ stats, enrolled, courses, offers, applications, activity = null }) {
    const user = usePage().props.auth.user;
    const first = (user.name || '').split(' ')[0];
    const resume = enrolled.find((c) => c.progress < 100) || enrolled[0];
    const done = enrolled.filter((c) => c.progress >= 100).length;
    const role = user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Student';

    const tiles = [
        { label: 'Courses in progress', n: stats.courses, suffix: '', sub: `${done} completed`, bg: '#4B45E8', fg: '#fff', ac: '#FFC857' },
        { label: 'Average progress', n: stats.progress, suffix: '%', sub: 'across your courses', bg: '#14B8A6', fg: '#06241F', ac: '#06241F', bar: stats.progress },
        { label: 'Applications sent', n: stats.applications, suffix: '', sub: 'internship offers', bg: '#FFC857', fg: '#14173A', ac: '#14173A' },
        { label: 'Offers accepted', n: stats.accepted, suffix: '', sub: stats.accepted ? 'well done' : 'your first one is close', bg: '#0E1230', fg: '#fff', ac: '#FF8FA3' },
    ];

    return (
        <AppLayout title="Your dashboard" bare backdrop={<Backdrop />}>
            <Head title="Your dashboard">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="stylesheet" href={FONTS} />
            </Head>

            <Stage user={user} first={first} role={role} enrolled={enrolled} resume={resume} />

            {/* Stat tiles */}
            <section className="sd-stats">
                {tiles.map((t, i) => (
                    <Tilt key={t.label} delay={i * 90} style={{ background: t.bg, color: t.fg }}>
                        <span className="lab">{t.label}</span>
                        <b><CountUp value={Number(t.n) || 0} suffix={t.suffix} /></b>
                        {t.bar != null && <div className="trk"><Bar pct={t.bar} style={{ background: t.ac }} /></div>}
                        <small>{t.sub}</small>
                        <i style={{ background: t.ac }} />
                    </Tilt>
                ))}
            </section>

            {/* Main grid */}
            <section className="sd-grid2">
                <div className="sd-colL">
                    <Rv className="sd-card sd-list">
                        <div className="sd-cardhead"><h3>Your courses</h3><span>{done}/{enrolled.length} completed</span></div>
                        <div className="trk big"><Bar pct={enrolled.length ? Math.round((done / enrolled.length) * 100) : 0} style={{ background: '#2EC4B6' }} /></div>
                        {enrolled.length ? (
                            <div className="sx-cgrid">
                                {enrolled.map((c) => (
                                    <Link key={c.id} href={route('student.course', c.id)} className="sx-ccard">
                                        <Ring pct={c.progress} />
                                        <div><h4>{c.title}</h4><p>{c.teacher}</p></div>
                                        <Arrow />
                                    </Link>
                                ))}
                            </div>
                        ) : <Empty icon="book" title="Start your first course" text="Your progress and certificates will live here." href={route('catalog.courses')} action="Browse courses" />}
                    </Rv>
                <Quotes />
                <Rv className="sd-cats">
                    <p>Explore by topic</p>
                    <div>
                        {CATS.map(([name, bg, fg]) => (
                            <Link key={name} href={route('catalog.courses', { category: name })} className="cat" style={{ background: bg, color: fg }}>{name}</Link>
                        ))}
                    </div>
                </Rv>
                </div>

                <div className="sd-colR">
                    {activity ? <Week activity={activity} /> : (
                        <Rv className="sd-card">
                            <div className="sd-cardhead"><h3>Study tips</h3></div>
                            <ul className="sd-tips">
                                {TIPS.slice(0, 3).map(([t, d], i) => <li key={t}><b>{String(i + 1).padStart(2, '0')}</b><div><p>{t}</p><small>{d}</small></div></li>)}
                            </ul>
                        </Rv>
                    )}

                    <Rv className="sd-card">
                        <div className="sd-cardhead"><h3>Applications</h3><Link href={route('student.applications')} className="sd-more">See all <Arrow /></Link></div>
                        {applications.length ? applications.map((a) => (
                            <Link key={a.id} href={route('applications.show', a.id)} className="sd-arow">
                                <span className="dot">{a.company.charAt(0)}</span>
                                <div className="min-w-0 flex-1"><h4>{a.title}</h4><p>{a.company}</p></div>
                                <Badge value={a.status} />
                            </Link>
                        )) : <Empty icon="briefcase" title="No applications yet" text="Apply to an internship and follow it here." href={route('catalog.internships')} action="See internships" />}
                    </Rv>

                    {activity && <TipCard />}
                </div>
            </section>

            {courses.length > 0 && (
                <section className="sd-explore">
                    <SecTitle no="01" label="Explore" title="Courses you may like" link={[route('catalog.courses'), 'See all']} />
                    <Rv><Accordion courses={courses.slice(0, 5)} /></Rv>
                </section>
            )}

            <section className="sd-explore">
                <SecTitle no="02" label="Discover" title="Internships for you" link={[route('catalog.internships'), 'See all offers']} />
                <Rv className="sd-card sd-dark">
                    {offers.length ? offers.map((o) => (
                        <Link key={o.id} href={route('catalog.internship', o.id)} className="sd-row sd-offer">
                            <span className="sd-logo">{o.company.charAt(0)}</span>
                            <div className="min-w-0 flex-1"><h3>{o.title}</h3><p>{o.company} · {o.location}</p></div>
                            <span className="sd-mode">{o.mode}</span>
                            <span className="sd-go light"><Arrow /></span>
                        </Link>
                    )) : <Empty title="Nothing new right now" text="You have applied to every open offer." />}
                </Rv>
            </section>

            {/* Closing call to action */}
            <Rv className="sd-cta">
                <div>
                    <p>Next step</p>
                    <h2>Ready for your <em>next lesson?</em></h2>
                </div>
                <div className="b">
                    {resume && <Link href={route('student.course', resume.id)} className="sd-btn is-cream">Continue learning<Arrow /></Link>}
                    <Link href={route('catalog.internships')} className="sd-ghost">Browse internships</Link>
                </div>
            </Rv>
        </AppLayout>
    );
}

const CSS = `
.sd-bg{position:absolute;inset:0;z-index:0;pointer-events:none;background:#FBF6EA;overflow:hidden}
.sd-blob{position:absolute;border-radius:50%;filter:blur(70px);opacity:.5;animation:sd-drift 22s ease-in-out infinite}
.sd-blob.b1{width:420px;height:420px;left:-120px;top:-100px;background:#C9C5FF}
.sd-blob.b2{width:380px;height:380px;right:-100px;top:140px;background:#FFE0A3;animation-delay:-8s}
.sd-blob.b3{width:340px;height:340px;left:35%;bottom:-140px;background:#BDEFE9;animation-delay:-14s}
@keyframes sd-drift{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(40px,30px) scale(1.12)}}
.sd-grid{position:absolute;inset:0;background-image:radial-gradient(rgba(20,23,58,.16) 1.1px,transparent 1.2px);background-size:26px 26px;mask-image:linear-gradient(180deg,#000 0,transparent 70%);-webkit-mask-image:linear-gradient(180deg,#000 0,transparent 70%)}
.sd-shape{position:absolute;left:var(--x);top:var(--y);width:var(--s);height:var(--s);animation:sd-bob var(--t) ease-in-out infinite;opacity:.8}
.sd-shape.ring{border:3px solid var(--c,#6A63F5);border-radius:50%}
.sd-shape.dot{background:var(--c);border-radius:50%}
.sd-shape.plus::before,.sd-shape.plus::after{content:'';position:absolute;background:var(--c,#14173A);border-radius:2px}
.sd-shape.plus::before{left:0;right:0;top:calc(50% - 1.5px);height:3px}
.sd-shape.plus::after{top:0;bottom:0;left:calc(50% - 1.5px);width:3px}
.sd-shape.plus{animation-name:sd-bob,sd-turn;animation-duration:var(--t),24s;animation-iteration-count:infinite;animation-timing-function:ease-in-out,linear}
@keyframes sd-bob{0%,100%{translate:0 0}50%{translate:0 -18px}}
@keyframes sd-turn{to{rotate:360deg}}
.sd-shape.cube{transform-style:preserve-3d;perspective:300px;animation:sd-bob var(--t) ease-in-out infinite}
.sd-shape.cube i{position:absolute;inset:0;border:2px solid var(--c,#14173A);background:rgba(255,255,255,.25);opacity:.9}
.sd-shape.cube{animation-name:sd-bob,sd-cube}
.sd-shape.cube{animation-duration:var(--t),20s;animation-timing-function:ease-in-out,linear}
@keyframes sd-cube{from{transform:rotateX(-25deg) rotateY(0)}to{transform:rotateX(-25deg) rotateY(360deg)}}
.sd-shape.cube i:nth-child(1){transform:translateZ(calc(var(--s)/2))}
.sd-shape.cube i:nth-child(2){transform:rotateY(180deg) translateZ(calc(var(--s)/2))}
.sd-shape.cube i:nth-child(3){transform:rotateY(90deg) translateZ(calc(var(--s)/2))}
.sd-shape.cube i:nth-child(4){transform:rotateY(-90deg) translateZ(calc(var(--s)/2))}
.sd-shape.cube i:nth-child(5){transform:rotateX(90deg) translateZ(calc(var(--s)/2))}
.sd-shape.cube i:nth-child(6){transform:rotateX(-90deg) translateZ(calc(var(--s)/2))}

.page-enter{animation:none!important}
.sd-in{opacity:0;transform:translateY(24px);animation:sd-up .9s cubic-bezier(.2,.8,.2,1) var(--d,200ms) forwards}
@keyframes sd-up{to{opacity:1;transform:none}}

.sd-hero{display:grid;grid-template-columns:1.15fr .85fr;gap:1rem;align-items:center;min-height:25rem;padding:.5rem 0 1.5rem}
.sd-eyebrow{display:flex;align-items:center;gap:.7rem;margin:0;font:600 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#5A5E80}
.sd-eyebrow i{width:2rem;height:2px;background:#4B45E8}
.sd-h1{margin:.8rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2.8rem,5.6vw,5.2rem);line-height:.95;letter-spacing:-.02em;color:#14173A}
.sd-h1 em{color:#4B45E8}
.sd-lead{margin:1rem 0 1.6rem;font-size:1.05rem;color:#3C4068}

.sd-resume{display:flex;align-items:center;gap:1.1rem;max-width:36rem;padding:1rem 1.1rem;background:rgba(255,255,255,.85);backdrop-filter:blur(8px);border:1px solid rgba(20,23,58,.1);border-radius:1.6rem;box-shadow:0 24px 40px -30px rgba(20,23,58,.5)}
.sd-resume small{font:700 .68rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#4B45E8}
.sd-resume h3{margin:.15rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:1.55rem;line-height:1.05;color:#14173A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-resume p{margin:.2rem 0 0;font-size:.82rem;color:#5A5E80}
.sd-ring{position:relative;flex:none;width:3.8rem;height:3.8rem}
.sd-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
.sd-ring circle{fill:none;stroke:#E6E0F7;stroke-width:4}
.sd-ring circle.v{stroke:#4B45E8;stroke-linecap:round;stroke-dasharray:113.1;stroke-dashoffset:calc(113.1 - 113.1 * var(--p) / 100);transition:stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)}
.sd-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:.78rem;color:#14173A}

.sd-btn{display:inline-flex;align-items:center;gap:.55rem;padding:.7rem 1.2rem;border-radius:999px;background:#14173A;color:#fff;font:600 .9rem Inter,system-ui,sans-serif;text-decoration:none;white-space:nowrap;transition:background .25s,transform .25s,box-shadow .25s}
.sd-btn:hover{background:#4B45E8;transform:translateY(-2px);box-shadow:0 12px 22px -12px rgba(75,69,232,.8)}
.sd-btn svg{transition:transform .25s}.sd-btn:hover svg{transform:translateX(3px)}

/* 3D scene */
.sd-scene{position:relative;height:25rem;perspective:1100px;display:grid;place-items:center}
.sd-tilt{transform-style:preserve-3d;transform:rotateX(calc(var(--py,0) * -7deg)) rotateY(calc(var(--px,0) * 9deg))}
.sd-float{transform-style:preserve-3d;animation:sd-hover 6s ease-in-out infinite}
@keyframes sd-hover{0%,100%{transform:translateY(-6px)}50%{transform:translateY(14px)}}
.sd-stack{position:relative;width:170px;height:170px;transform-style:preserve-3d;transform:rotateX(60deg) rotateZ(0deg);animation:sd-spin 36s linear infinite}
@keyframes sd-spin{from{transform:rotateX(60deg) rotateZ(0)}to{transform:rotateX(60deg) rotateZ(360deg)}}
.sd-slab{position:absolute;inset:0;transform-style:preserve-3d;animation:sd-breathe 6s ease-in-out infinite;animation-delay:calc(var(--i) * -.25s)}
@keyframes sd-breathe{0%,100%{transform:translateZ(calc(var(--i) * 30px - 40px))}50%{transform:translateZ(calc(var(--i) * 48px - 60px))}}
.sd-slab i{position:absolute;left:0;top:0;width:170px;height:18px;transform-origin:0 0;backface-visibility:visible}
.sd-slab i.t{height:170px;background:var(--top);border-radius:10px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}
.sd-slab i.f{background:var(--dark);transform:translateY(170px) rotateX(-90deg)}
.sd-slab i.b{background:var(--dark);transform:rotateX(-90deg)}
.sd-slab i.l{background:var(--side);transform:rotateZ(90deg) rotateX(-90deg)}
.sd-slab i.r{background:var(--side);transform:translateX(170px) rotateZ(90deg) rotateX(-90deg)}
.sd-shadow{position:absolute;left:50%;bottom:1.2rem;width:200px;height:26px;margin-left:-100px;border-radius:50%;background:radial-gradient(closest-side,rgba(20,23,58,.28),transparent);animation:sd-shadow 6s ease-in-out infinite}
@keyframes sd-shadow{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(.8);opacity:.55}}

/* stat tiles */
.sd-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:.9rem;margin:0 0 2rem}
.sd-tile{position:relative;overflow:hidden;padding:1.1rem 1.2rem 1.3rem;border-radius:1.5rem;background:rgba(255,255,255,.82);backdrop-filter:blur(8px);border:1px solid rgba(20,23,58,.08);transition:transform .4s cubic-bezier(.2,.8,.2,1),box-shadow .4s}
.sd-tile:hover{transform:translateY(-4px);box-shadow:0 22px 34px -26px rgba(20,23,58,.6)}
.sd-tile b{display:block;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:3rem;line-height:1;color:#14173A}
.sd-tile span{display:block;margin-top:.35rem;font-size:.82rem;font-weight:600;color:#5A5E80}
.sd-tile i{position:absolute;left:0;right:0;bottom:0;height:4px;background:var(--c)}

/* columns */
.sd-cols{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:1.6rem;align-items:start}
.sd-sec{margin-bottom:2rem}
.sd-sechead{display:flex;align-items:baseline;justify-content:space-between;gap:1rem;margin-bottom:.8rem}
.sd-sechead h2{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:1.9rem;color:#14173A}
.sd-more{display:inline-flex;align-items:center;gap:.35rem;font-size:.85rem;font-weight:700;color:#4B45E8;text-decoration:none}
.sd-more svg{transition:transform .25s}.sd-more:hover svg{transform:translateX(3px)}
.sd-card{overflow:hidden;border-radius:1.6rem;background:rgba(255,255,255,.88);backdrop-filter:blur(8px);border:1px solid rgba(20,23,58,.08)}
.sd-row{display:flex;align-items:center;gap:1rem;padding:1rem 1.2rem;text-decoration:none;color:#14173A;border-top:1px solid rgba(20,23,58,.07);transition:background .25s,padding .25s}
.sd-row:first-child{border-top:0}
.sd-row:hover{background:rgba(106,99,245,.07);padding-left:1.5rem}
.sd-row h3{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:1.35rem;line-height:1.1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-row p{margin:.15rem 0 0;font-size:.8rem;color:#5A5E80}
.sd-bar{flex:none;width:7.5rem;height:.5rem;border-radius:99px;background:#ECE7D6;overflow:hidden}
.sd-bar span{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#6A63F5,#2EC4B6)}
.sd-row em{flex:none;width:2.4rem;font-style:normal;font-size:.8rem;font-weight:700;color:#5A5E80}
.sd-go{display:grid;place-items:center;flex:none;width:2rem;height:2rem;border-radius:50%;background:#14173A;color:#fff;transition:transform .25s,background .25s}
.sd-row:hover .sd-go{transform:translateX(3px);background:#4B45E8}
.sd-empty{display:grid;gap:.2rem;padding:1.6rem 1.2rem;text-align:center;font-size:.85rem;color:#5A5E80}
.sd-empty b{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:1.4rem;color:#14173A}

.sd-rail{display:flex;gap:.9rem;overflow-x:auto;padding:.3rem .2rem 1rem;scroll-snap-type:x proximity}
.sd-mini{flex:none;width:13.5rem;min-height:14rem;display:flex;flex-direction:column;padding:1.1rem;border-radius:1.6rem;background:var(--bg);color:#14173A;text-decoration:none;scroll-snap-align:start;transition:transform .4s cubic-bezier(.2,.8,.2,1),box-shadow .4s}
.sd-mini:hover{transform:translateY(-6px) rotate(-.6deg);box-shadow:0 24px 36px -24px var(--ac)}
.sd-mini .cat{display:flex;align-items:center;gap:.45rem;font:700 .64rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fg)}
.sd-mini .cat i{width:.5rem;height:.5rem;border-radius:50%;background:var(--ac)}
.sd-mini b{margin:.5rem 0 auto;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:4rem;line-height:.9;color:transparent;-webkit-text-stroke:1.4px var(--fg);transition:color .4s}
.sd-mini:hover b{color:var(--ac);-webkit-text-stroke-color:var(--ac)}
.sd-mini h3{margin:1rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:1.4rem;line-height:1.05}
.sd-mini p{margin:.35rem 0 0;font-size:.76rem;color:#4A4E72}

.sd-dark{background:#0E1230;border-color:#0E1230}
.sd-dark .sd-row{color:#fff;border-color:rgba(255,255,255,.1)}
.sd-dark .sd-row:hover{background:rgba(255,255,255,.07)}
.sd-dark .sd-row p{color:rgba(255,255,255,.55)}
.sd-dark .sd-empty{color:rgba(255,255,255,.6)}.sd-dark .sd-empty b{color:#fff}
.sd-logo{display:grid;place-items:center;flex:none;width:2.6rem;height:2.6rem;border-radius:.9rem;background:#FFB938;color:#14173A;font-family:'Instrument Serif',Georgia,serif;font-size:1.5rem}
.sd-mode{flex:none;padding:.25rem .65rem;border-radius:999px;background:rgba(255,184,56,.16);border:1px solid rgba(255,184,56,.5);color:#FFC857;font-size:.7rem;font-weight:700}

/* quote */
.sd-quote{position:relative;margin:0 0 2.6rem;padding:2.2rem 2.4rem 1.8rem 5.4rem;border-radius:2rem;background:#14173A;color:#fff;overflow:hidden}
.sd-quote::after{content:'';position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(closest-side,rgba(106,99,245,.55),transparent)}
.sd-quote .mark{position:absolute;left:1.5rem;top:-.4rem;font-family:'Instrument Serif',Georgia,serif;font-size:8rem;line-height:1;color:#FFB938}
.sd-quote blockquote{position:relative;z-index:1;margin:0;min-height:6.2rem;animation:sd-q .8s cubic-bezier(.2,.8,.2,1)}
@keyframes sd-q{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.sd-quote p{margin:0;max-width:44rem;font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-size:clamp(1.5rem,2.6vw,2.2rem);line-height:1.15}
.sd-quote figcaption{margin-top:.8rem;font:600 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#FFC857}
.sd-quote .dots{position:relative;z-index:1;display:flex;gap:.4rem;margin-top:1rem}
.sd-quote .dots button{width:.5rem;height:.5rem;padding:0;border:0;border-radius:99px;background:rgba(255,255,255,.3);cursor:pointer;transition:width .3s,background .3s}
.sd-quote .dots button.on{width:1.6rem;background:#FFB938}

/* separated bands */
.sd-band{margin:0 0 3.2rem}
.sd-bandhead{display:flex;align-items:center;gap:1rem;margin-bottom:.9rem}
.sd-bandhead .no{display:inline-flex;align-items:center;gap:.6rem;font:700 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#5A5E80}
.sd-bandhead .no b{display:grid;place-items:center;width:1.9rem;height:1.9rem;border-radius:50%;background:#14173A;color:#fff;font-size:.68rem}
.sd-bandhead i{flex:1;height:1px;background:rgba(20,23,58,.18)}
.sd-sub{margin:1.8rem 0 .4rem;font:700 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#5A5E80}
.sd-courses{display:grid;grid-template-columns:repeat(2,1fr);gap:.9rem}
.sd-cc{display:flex;align-items:center;gap:1rem;padding:1.1rem 1.2rem;border-radius:1.6rem;background:rgba(255,255,255,.88);backdrop-filter:blur(8px);border:1px solid rgba(20,23,58,.08);color:#14173A;text-decoration:none;transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s}
.sd-cc:hover{transform:translateY(-4px);box-shadow:0 22px 34px -26px rgba(20,23,58,.6)}
.sd-cc h3{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:1.4rem;line-height:1.1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-cc p{margin:.2rem 0 0;font-size:.8rem;color:#5A5E80}
.sd-cc:hover .sd-go{transform:translateX(3px);background:#4B45E8}
.sd-ring.sm{width:3.2rem;height:3.2rem}.sd-ring.sm b{font-size:.68rem}
.sd-go.light{background:#FFB938;color:#14173A}
.sd-dark:hover .sd-go.light{background:#fff}
.sd-foot{margin:0;padding:1rem 0 2rem;text-align:center;font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-size:1.8rem;color:#8B8FB0}

@media (max-width:1100px){.sd-tiles{grid-template-columns:repeat(2,1fr)}.sd-courses{grid-template-columns:1fr}}
@media (max-width:800px){.sd-quote{padding:2.6rem 1.4rem 1.4rem}.sd-quote .mark{left:1rem;top:-.8rem;font-size:5rem}}
@media (max-width:800px){
  .sd-hero{grid-template-columns:1fr;min-height:0}
  .sd-scene{height:15rem;order:-1;transform:scale(.7);margin:-1.5rem 0}
  .sd-resume{flex-wrap:wrap}
  .sd-bar{width:4.5rem}
  .sd-shape.cube{display:none}
}
@media (prefers-reduced-motion:reduce){.sd-in{animation:none;opacity:1;transform:none}.sd-blob,.sd-shape,.sd-stack,.sd-slab,.sd-float,.sd-shadow{animation:none}.sd-slab{transform:translateZ(calc(var(--i) * 38px - 50px))}}

/* ---------- v2 layout ---------- */
.sd-btn.is-cream{background:#FBF6EA;color:#14173A}
.sd-btn.is-cream:hover{background:#FFC857;box-shadow:none}
.sd-ghost{display:inline-flex;align-items:center;padding:.7rem 1.2rem;border-radius:999px;border:1.5px solid rgba(251,246,234,.45);color:#FBF6EA;font:600 .9rem Inter,system-ui,sans-serif;text-decoration:none;transition:background .25s,border-color .25s}
.sd-ghost:hover{background:rgba(251,246,234,.12);border-color:#FBF6EA}
.sd-rv{opacity:0;transform:translateY(34px) scale(.975);transition:opacity .8s cubic-bezier(.2,.8,.2,1) var(--d,0ms),transform .9s cubic-bezier(.2,.95,.3,1.06) var(--d,0ms)}
.sd-rv.is-in{opacity:1;transform:none}
.sd-barfill{height:100%;border-radius:99px;transition:width 1.3s cubic-bezier(.2,.8,.2,1) .2s}
.trk{height:.5rem;border-radius:99px;background:rgba(20,23,58,.12);overflow:hidden}
.trk.big{height:.6rem;margin:.9rem 0 .5rem}

.sd-head{display:grid;grid-template-columns:1fr auto;gap:1rem;align-items:center;padding:.5rem 0 .5rem}
.sd-head .sd-scene{width:min(24rem,38vw)}
.sd-who{display:flex;flex-wrap:wrap;align-items:center;gap:.8rem;margin-top:1.6rem}
.sd-who .pill{display:flex;align-items:center;gap:.8rem;padding:.4rem .4rem .4rem 1.2rem;border-radius:999px;background:rgba(255,255,255,.7);border:1px solid rgba(20,23,58,.12)}
.sd-who .txt{text-align:right;line-height:1.2}.sd-who b{display:block;font-size:.85rem;color:#14173A}
.sd-who small{font:600 .62rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#5A5E80}
.sd-who .av{display:grid;place-items:center;width:2.6rem;height:2.6rem;border-radius:50%;background:#4B45E8;color:#fff;font-family:'Instrument Serif',Georgia,serif;font-size:1.3rem}

.sd-ticker{overflow:hidden;margin:.6rem 0 1.8rem;padding:.8rem 0;border-block:1px solid rgba(20,23,58,.14);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.sd-ticker .track{display:flex;width:max-content;animation:sd-mq 38s linear infinite}
.sd-ticker span{display:inline-flex;align-items:center;gap:.9rem;padding-right:2.2rem;font:600 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#3C4068;white-space:nowrap}
.sd-ticker i{width:.45rem;height:.45rem;transform:rotate(45deg);background:#FFB938}
.sd-ticker:hover .track{animation-play-state:paused}
@keyframes sd-mq{to{transform:translateX(-50%)}}

.sd-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.6rem}
.sd-tiltwrap{height:100%}
.sd-tilt3{position:relative;overflow:hidden;height:100%;padding:1.3rem 1.4rem 1.5rem;border-radius:1.8rem;transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s;will-change:transform}
.sd-tilt3:hover{box-shadow:0 30px 40px -28px rgba(20,23,58,.7)}
.sd-tilt3 .lab{display:block;font:600 .68rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;opacity:.85}
.sd-tilt3 b{display:block;margin-top:1rem;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:4.6rem;line-height:.95}
.sd-tilt3 .trk{margin-top:.8rem;background:rgba(0,0,0,.18)}
.sd-tilt3 small{display:block;margin-top:.8rem;font:600 .68rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;opacity:.8}
.sd-tilt3 i{position:absolute;right:-26px;bottom:-26px;width:90px;height:90px;border-radius:50%;opacity:.35}

.sd-grid2{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:1.4rem;align-items:start;margin-bottom:3rem}
.sd-colL,.sd-colR{display:grid;gap:1.4rem}
.sd-next{position:relative;overflow:hidden;padding:2rem 2.2rem;border-radius:2rem;background:#14173A;color:#FBF6EA}
.sd-next>*:not(.sd-ribbon){position:relative;z-index:1}
.sd-ribbon{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.sd-ribbon path{fill:none;stroke:#6A63F5;stroke-width:26;stroke-linecap:round;opacity:.45;stroke-dasharray:1400;stroke-dashoffset:1400;animation:sd-draw 3.2s .3s cubic-bezier(.3,.7,.2,1) forwards}
.sd-ribbon path.b{stroke:#FFB938;stroke-width:8;opacity:.55;animation-delay:.6s}
@keyframes sd-draw{to{stroke-dashoffset:0}}
.sd-next .top{display:flex;justify-content:space-between;align-items:center;font:600 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase}
.sd-next .top em{font-style:normal;padding:.3rem .8rem;border-radius:999px;background:#FFC857;color:#14173A}
.sd-next .mid{display:grid;grid-template-columns:1fr auto;gap:1.5rem;align-items:end;margin-top:2rem}
.sd-next small{font:600 .68rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;opacity:.7}
.sd-next h2{margin:.5rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2.4rem,4.6vw,4.2rem);line-height:.98;letter-spacing:-.015em;word-break:break-word}
.sd-next p{margin:.6rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-size:1.6rem;color:#FFC857}
.sd-next .big{display:flex;align-items:flex-end;gap:.6rem;color:#FFC857;animation:sd-hover 6s ease-in-out infinite}
.sd-next .big b{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(5rem,9vw,8.5rem);line-height:.8}
.sd-next .big>span{padding-bottom:.6rem;font:600 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase}
.sd-next .segs{display:grid;grid-template-columns:repeat(10,1fr);gap:.35rem;margin-top:1.8rem}
.sd-next .segs i{height:.55rem;border-radius:99px;background:rgba(251,246,234,.16)}
.sd-next .segs i.on{background:linear-gradient(90deg,#6A63F5,#2EC4B6);animation:sd-seg .6s both;animation-delay:calc(var(--k) * 70ms + .6s)}
@keyframes sd-seg{from{transform:scaleX(0);opacity:0}to{transform:none;opacity:1}}
.sd-next .acts{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.8rem}

.sd-card{padding:1.5rem 1.6rem;border-radius:1.8rem;background:rgba(255,255,255,.82);backdrop-filter:blur(8px);border:1px solid rgba(20,23,58,.09)}
.sd-cardhead{display:flex;align-items:baseline;justify-content:space-between;gap:1rem}
.sd-cardhead h3{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:1.9rem;color:#14173A}
.sd-cardhead span{font:600 .68rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#5A5E80}
.sd-crow,.sd-arow{display:flex;align-items:center;gap:.9rem;padding:.85rem .3rem;border-top:1px solid rgba(20,23,58,.09);text-decoration:none;color:#14173A;transition:padding .25s,background .25s}
.sd-crow:hover,.sd-arow:hover{padding-left:.8rem;background:rgba(106,99,245,.06)}
.sd-crow h4,.sd-arow h4{margin:0;font-size:.95rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-crow h4.done{text-decoration:line-through;opacity:.5}
.sd-crow p,.sd-arow p{margin:.1rem 0 0;font-size:.78rem;color:#5A5E80}
.sd-crow em{width:2.4rem;font-style:normal;font-size:.8rem;font-weight:700;color:#5A5E80;text-align:right}
.sd-crow .tick{display:grid;place-items:center;flex:none;width:1.5rem;height:1.5rem;border-radius:50%;border:1.5px solid rgba(20,23,58,.3);font-size:.8rem;font-weight:800;color:#fff}
.sd-crow .tick.ok{background:#2EC4B6;border-color:#2EC4B6}
.sd-arow .dot{display:grid;place-items:center;flex:none;width:2.2rem;height:2.2rem;border-radius:.8rem;background:#FFB938;color:#14173A;font-family:'Instrument Serif',Georgia,serif;font-size:1.25rem}
.sd-none{text-align:center;padding:2.6rem 1.6rem}
.sd-none .ic{display:grid;place-items:center;width:4.4rem;height:4.4rem;margin:0 auto;border-radius:1.4rem;background:#4B45E8;color:#fff}
.sd-none h3{margin:1.2rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:2.4rem}.sd-none h3 em{color:#4B45E8}
.sd-none p{margin:.5rem 0 1.4rem;color:#5A5E80}

.sd-tips{list-style:none;margin:.9rem 0 0;padding:0}
.sd-tips li{display:flex;gap:.9rem;padding:.8rem 0;border-top:1px solid rgba(20,23,58,.09);transition:transform .25s}
.sd-tips li:hover{transform:translateX(5px)}
.sd-tips b{font:700 .7rem 'JetBrains Mono',ui-monospace,monospace;color:#4B45E8;padding-top:.2rem}
.sd-tips p{margin:0;font-size:.9rem;font-weight:600}.sd-tips small{font-size:.76rem;color:#5A5E80}
.sd-card.sd-dark{background:#0E1230;border-color:#0E1230}
.sd-navy{background:#14173A;border-color:#14173A;color:#FBF6EA}
.sd-navy .sd-cardhead h3{color:#FBF6EA}
.sd-quick{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin-top:1rem}
.sd-quick .q{display:flex;flex-direction:column;align-items:center;gap:.6rem;padding:1.1rem .5rem;border-radius:1.2rem;background:rgba(251,246,234,.08);color:#FBF6EA;font-size:.78rem;font-weight:600;text-decoration:none;transition:background .25s,transform .25s}
.sd-quick .q:hover{background:rgba(251,246,234,.16);transform:translateY(-3px)}
.sd-quick .q span{display:grid;animation:sd-bob 5s ease-in-out infinite;color:#FFC857}

.sd-insp{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:1.4rem;margin-bottom:3rem;align-items:stretch}
.sd-insp .sd-quote{margin:0;height:100%;display:flex;flex-direction:column;justify-content:center}
.sd-cats{height:100%;padding:1.6rem;border-radius:2rem;background:rgba(255,255,255,.82);border:1px solid rgba(20,23,58,.09)}
.sd-cats p{margin:0 0 1rem;font-family:'Instrument Serif',Georgia,serif;font-size:1.9rem}
.sd-cats div{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}
.sd-cats .cat{padding:1.1rem .8rem;border-radius:1.2rem;text-align:center;font-weight:700;font-size:.9rem;text-decoration:none;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.sd-cats .cat:hover{transform:translateY(-4px) rotate(-1.5deg)}

.sd-explore{margin-bottom:3rem}
.sd-sectitle{display:flex;align-items:baseline;gap:1rem;flex-wrap:wrap;margin-bottom:1rem}
.sd-sectitle .no{display:inline-flex;align-items:center;gap:.6rem;font:700 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#5A5E80}
.sd-sectitle .no b{display:grid;place-items:center;width:1.9rem;height:1.9rem;border-radius:50%;background:#14173A;color:#fff;font-size:.66rem}
.sd-sectitle h2{margin:0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:2.2rem;color:#14173A}
.sd-sectitle .sd-more{margin-left:auto}

.sd-acc{display:flex;gap:.7rem;height:22rem}
.sd-pan{position:relative;flex:1;min-width:0;overflow:hidden;border-radius:1.8rem;background:var(--bg);color:#14173A;text-decoration:none;transition:flex .7s cubic-bezier(.2,.8,.2,1),box-shadow .5s}
.sd-pan.is-on{flex:3.4;box-shadow:0 28px 40px -28px var(--ac)}
.sd-pan .in{position:absolute;inset:0;display:flex;flex-direction:column;width:21rem;padding:1.4rem}
.sd-pan .cat{display:flex;align-items:center;gap:.5rem;font:700 .68rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fg)}
.sd-pan .cat i{width:.55rem;height:.55rem;border-radius:50%;background:var(--ac)}
.sd-pan b{margin-top:1rem;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:6rem;line-height:.85;color:transparent;-webkit-text-stroke:1.5px var(--fg);transition:color .5s}
.sd-pan.is-on b{color:var(--ac);-webkit-text-stroke-color:var(--ac)}
.sd-pan .les{font:700 .66rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fg)}
.sd-pan h3{margin:auto 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:1.9rem;line-height:1.02;max-width:18rem}
.sd-pan p{margin:.4rem 0 0;font-size:.82rem;color:#4A4E72}
.sd-pan .open{display:inline-flex;align-items:center;gap:.4rem;margin-top:1rem;width:max-content;padding:.5rem .95rem;border-radius:999px;background:#14173A;color:#fff;font-size:.82rem;font-weight:600;opacity:0;transform:translateY(10px);transition:opacity .4s .2s,transform .4s .2s}
.sd-pan.is-on .open{opacity:1;transform:none}
.sd-pan:not(.is-on) .in>*:not(.cat):not(b){opacity:0;transition:opacity .3s}
.sd-pan.is-on .in>*{transition:opacity .5s .2s}

.sd-cta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1.4rem;padding:2.4rem;margin-bottom:2rem;border-radius:2.2rem;background:#14173A;color:#FBF6EA;position:relative;overflow:hidden}
.sd-cta::before{content:'';position:absolute;right:-80px;top:-80px;width:300px;height:300px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,184,56,.5),transparent)}
.sd-cta>*{position:relative}
.sd-cta p{margin:0;font:600 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#FFC857}
.sd-cta h2{margin:.5rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2rem,4vw,3.2rem);line-height:1}.sd-cta h2 em{color:#FFC857}
.sd-cta .b{display:flex;flex-wrap:wrap;gap:.6rem}

@media (max-width:1100px){.sd-stats{grid-template-columns:repeat(2,1fr)}.sd-grid2,.sd-insp{grid-template-columns:1fr}}
@media (max-width:800px){
  .sd-head{grid-template-columns:1fr}.sd-head .sd-scene{width:100%;order:-1;height:15rem;transform:scale(.7);margin:-1.5rem 0}
  .sd-next{padding:1.5rem}.sd-next .mid{grid-template-columns:1fr}
  .sd-acc{flex-direction:column;height:auto}
  .sd-pan,.sd-pan.is-on{flex:none}
  .sd-pan .in{position:relative;width:auto;inset:auto}
  .sd-pan:not(.is-on) .in>*{opacity:1!important}.sd-pan .open{opacity:1;transform:none}
  .sd-pan b{font-size:4rem}
}
@media (prefers-reduced-motion:reduce){.sd-rv{opacity:1;transform:none;transition:none}.sd-ticker .track,.sd-quick .q span,.sd-next .big{animation:none}.sd-ribbon path{animation:none;stroke-dashoffset:0}}

.sd-stats>*{min-height:0}.sd-stats .sd-tiltwrap>*{padding-top:1rem;padding-bottom:1.1rem}
.sd-grid2{align-items:stretch}.sd-colL,.sd-colR{align-content:start}
.sv-week{padding:1.3rem 1.4rem 1.2rem}
.sv-streak{display:grid;grid-template-columns:auto auto 1fr;align-items:center;gap:.8rem;margin:.6rem 0 1.1rem;padding:.8rem .95rem;border-radius:1.1rem;background:linear-gradient(120deg,#FFF1D0,#FFE0A3)}
.sv-flame{display:grid;place-items:center;width:2.6rem;height:2.6rem;border-radius:50%;background:#14173A;color:#FFC857;animation:sv-flick 2.4s ease-in-out infinite}.sv-flame svg{width:1.4rem;height:1.4rem}
@keyframes sv-flick{0%,100%{transform:scale(1) rotate(-3deg)}50%{transform:scale(1.1) rotate(3deg)}}
.sv-streak b{font:400 2.4rem/1 'Instrument Serif',Georgia,serif;color:#14173A;display:block}.sv-streak small{font:600 .62rem 'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.08em;color:#8A5A00}
.sv-streak p{margin:0;font-size:.78rem;line-height:1.35;color:#5A4200}
.sv-days{display:flex;gap:.5rem;height:7.5rem;align-items:flex-end}
.sv-day{flex:1;display:flex;flex-direction:column;align-items:center;gap:.4rem;height:100%}
.sv-day>span{flex:1;width:100%;display:flex;align-items:flex-end;border-radius:.7rem;background:rgba(20,23,58,.05);overflow:hidden}
.sv-day i{display:block;width:100%;border-radius:.7rem;background:#C9C7FA;transition:height .9s cubic-bezier(.2,.8,.2,1)}
.sv-day.on i{background:#4B45E8}.sv-day.now i{background:#2EC4B6}
.sv-day small{font:600 .6rem 'JetBrains Mono',monospace;color:#5A5E80;text-transform:uppercase}.sv-day.now small{color:#0F7A71}
.sv-tip{padding:1.3rem 1.4rem}.sv-tip-t{margin:.7rem 0 .2rem;font:400 1.6rem/1.15 'Instrument Serif',Georgia,serif;color:#14173A;animation:sv-in .5s ease both}
.sv-tip small{display:block;font-size:.8rem;color:#5A5E80;animation:sv-in .5s .05s ease both}
@keyframes sv-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.sv-dots{display:flex;gap:.4rem;margin-top:.9rem}.sv-dots button{width:.45rem;height:.45rem;border-radius:99px;border:0;background:rgba(20,23,58,.2);cursor:pointer;padding:0;transition:width .3s,background .3s}.sv-dots button.on{width:1.5rem;background:#4B45E8}
@media (prefers-reduced-motion:reduce){.sv-flame{animation:none}}
.sd-tilt3{padding:1.1rem 1.3rem 1.2rem}.sd-tilt3 b{font-size:3.4rem;margin-top:.55rem}.sd-tilt3 small{margin-top:.55rem}

html[data-theme="dark"] .sv-days .sv-day>span{background:rgba(255,255,255,.09)!important}
html[data-theme="dark"] .sv-days .sv-day i{background:#7D78F5!important}
html[data-theme="dark"] .sv-days .sv-day.on i{background:#8F8AFF!important}
html[data-theme="dark"] .sv-days .sv-day.now i{background:#2EC4B6!important}
html[data-theme="dark"] .sv-days .sv-day small{color:#A9AED6!important}
html[data-theme="dark"] .sv-days .sv-day.now small{color:#5FE0D3!important}
html[data-theme="dark"] .sv-dots button{background:rgba(255,255,255,.28)!important}
html[data-theme="dark"] .sv-dots button.on{background:#FFC857!important}
html[data-theme="dark"] .sd-quote .dots button{background:rgba(255,255,255,.4)!important}
html[data-theme="dark"] .sd-quote .dots button.on{background:#FFC857!important}
html[data-theme="dark"] .sd-cats .cat:not(:first-child){color:#0E1230!important}
html[data-theme="dark"] .sd-cats .cat:first-child{color:#fff!important}
html[data-theme="dark"] .sd-cats .cat:nth-child(3){background:#FF8FA3!important}
.sx-stage{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:1rem;margin-bottom:1.2rem;border-radius:2.2rem;background:radial-gradient(60% 90% at 80% 20%,#2D2A78 0,transparent 70%),radial-gradient(40% 60% at 0% 100%,#173B55 0,transparent 70%),#0F1236;color:#FBF6EA;box-shadow:0 40px 60px -45px rgba(20,23,58,.8)}
.sx-copy{display:flex;flex-direction:column;justify-content:center;min-width:0;padding:2rem 0 2rem 2.4rem}
.sx-eyebrow{display:flex;align-items:center;gap:.6rem;margin:0;font:600 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#FFC857}
.sx-eyebrow i{width:2rem;height:1px;background:#FFC857}
.sx-stage h1{margin:.7rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2.2rem,3.8vw,3.4rem);line-height:1;color:#FBF6EA}
.sx-stage h1 em{color:#A9A4FF}
.sx-chips{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:1.2rem}
.sx-chips button{max-width:14rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:.35rem .8rem;border-radius:999px;border:1px solid rgba(251,246,234,.25);background:transparent;color:#D9DBF5;font-size:.78rem;cursor:pointer;transition:.2s}
.sx-chips button:hover{border-color:#FFC857;color:#fff}
.sx-chips button[aria-pressed=true]{background:#FFC857;border-color:#FFC857;color:#14173A;font-weight:600}
.sx-cur{margin-top:1.2rem;animation:sx-in .5s both}
@keyframes sx-in{from{opacity:0;transform:translateY(10px)}}
.sx-cur small{font:600 .66rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#A9ACD8}
.sx-cur h2{margin:.35rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(1.6rem,2.6vw,2.3rem);line-height:1.05;color:#FBF6EA}
.sx-pct{display:flex;align-items:flex-end;gap:.9rem;margin-top:.5rem}
.sx-pct b{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:4.6rem;line-height:.9;color:#FFC857}
.sx-pct b i{font-style:normal;font-size:2rem}
.sx-pct span{padding-bottom:.45rem;font-size:.9rem;color:#C9CBE6}
.sx-lead{max-width:26rem;margin:1.2rem 0 0;line-height:1.6;color:#C9CBE6}
.sx-acts{display:flex;flex-wrap:wrap;align-items:center;gap:.7rem;margin-top:1.3rem}
.sx-ghost{padding:.7rem 1.2rem;border-radius:999px;border:1px solid rgba(251,246,234,.3);color:#FBF6EA;font-weight:600;font-size:.9rem;text-decoration:none}
.sx-ghost:hover{background:rgba(251,246,234,.1)}
.sx-3d{position:relative;height:29rem;min-width:0}
.sx-hint{position:absolute;right:1.4rem;bottom:1rem;font:600 .62rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#8D91C4;pointer-events:none}
.sx-cgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));gap:.8rem;margin-top:1rem}
.sx-ccard{display:flex;align-items:center;gap:.9rem;padding:.9rem 1rem;border-radius:1.2rem;border:1px solid rgba(20,23,58,.1);text-decoration:none;color:#14173A;transition:transform .25s,box-shadow .25s,border-color .25s}
.sx-ccard:hover{transform:translateY(-3px);border-color:#6A63F5;box-shadow:0 18px 30px -22px rgba(75,69,232,.8)}
.sx-ccard>div{flex:1;min-width:0}.sx-ccard h4{margin:0;font-size:.92rem;font-weight:600;line-height:1.3}.sx-ccard p{margin:.15rem 0 0;font-size:.76rem;color:#6B6F8F}
.sx-ring{position:relative;flex:none;width:52px;height:52px;display:grid;place-items:center}
.sx-ring svg{position:absolute;inset:0;transform:rotate(-90deg)}
.sx-ring circle{fill:none;stroke:rgba(20,23,58,.1);stroke-width:5}
.sx-ring circle.v{stroke-linecap:round;transition:stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)}
.sx-ring b{font-size:.7rem;font-weight:700}
.sx-empty{display:flex;flex-direction:column;align-items:center;gap:.35rem;text-align:center;padding:1.4rem 1rem}
.sx-empty .ic{display:grid;place-items:center;width:52px;height:52px;border-radius:16px;background:#E8E6FF;color:#4B45E8;margin-bottom:.3rem}
.sx-emptybtn{margin-top:.5rem;padding:.5rem 1rem;border-radius:999px;background:#14173A;color:#FBF6EA;font-size:.82rem;font-weight:600;text-decoration:none}
@media (max-width:860px){.sx-stage{grid-template-columns:1fr}.sx-copy{padding:1.6rem 1.4rem 0}.sx-3d{height:21rem}}
@media (prefers-reduced-motion:reduce){.sx-cur{animation:none}}
.sd-colL .sd-quote,.sd-colL .sd-cats{margin:0}
html[data-theme="dark"] .sx-stage .sd-btn.is-cream{background:#FBF6EA;color:#14173A}
html[data-theme="dark"] .sx-stage .sx-chips button[aria-pressed=true]{background:#FFC857;color:#14173A}
html[data-theme="dark"] .sd-stats .sd-tilt3[style*="20, 184, 166"]{color:#06241F!important}
`;
