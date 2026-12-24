import { useEffect, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { CourseOrbit } from '@/Components/Worlds3D';
import { Avatar, cx } from '@/Components/UI';

const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&display=swap';
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const QUOTES = [
    ['Teaching is the greatest act of optimism.', 'Colleen Wilcox'],
    ['The art of teaching is the art of assisting discovery.', 'Mark Van Doren'],
    ['A good teacher can inspire hope, ignite the imagination, and instill a love of learning.', 'Brad Henry'],
    ['Teachers affect eternity; no one can tell where their influence stops.', 'Henry Adams'],
    ['Tell me and I forget. Teach me and I remember. Involve me and I learn.', 'Often attributed to Benjamin Franklin'],
];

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

function Rv({ children, delay = 0, className = '', style }) {
    const [ref, seen] = useSeen(0.12);
    return <div ref={ref} className={cx('td-rv', seen && 'is-in', className)} style={{ '--d': `${delay}ms`, ...style }}>{children}</div>;
}

function CountUp({ value, suffix = '' }) {
    const [ref, seen] = useSeen(0.3);
    const [n, setN] = useState(0);
    useEffect(() => {
        if (!seen) return undefined;
        if (reduced()) { setN(value); return undefined; }
        let raf = 0; const t0 = performance.now();
        const tick = (t) => {
            const p = Math.min(1, (t - t0) / 1200);
            setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [seen, value]);
    return <span ref={ref}>{n}{suffix}</span>;
}

/** Card that tilts in 3D and lights up under the cursor. `as` can be a Link. */
function Spot({ as: Tag = 'div', className = '', tilt = 9, children, ...props }) {
    const ref = useRef(null);
    const move = (e) => {
        const el = ref.current; if (!el) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        if (fine() && !reduced()) el.style.transform = `perspective(900px) rotateX(${((0.5 - py) * tilt).toFixed(2)}deg) rotateY(${((px - 0.5) * tilt * 1.2).toFixed(2)}deg) translateY(-5px)`;
    };
    const leave = () => { if (ref.current) ref.current.style.transform = ''; };
    return <Tag ref={ref} className={cx('td-spot', className)} onPointerMove={move} onPointerLeave={leave} {...props}>{children}</Tag>;
}

/** Notebook-paper backdrop: ruled lines, a margin line, graph paper at the top and drifting chalk doodles. */
function Backdrop() {
    return (
        <div className="td-bg" aria-hidden="true">
            <span className="td-lines" />
            <span className="td-margin" />
            <span className="td-graph" />
            <span className="td-glow g1" /><span className="td-glow g2" />
            <svg className="td-doodle d1" viewBox="0 0 220 120" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M6 100 C 40 100, 50 20, 90 20 S 150 100, 214 40" /><path d="M6 100 H214 M6 10 V100" strokeWidth="1.4" opacity=".6" />
            </svg>
            <svg className="td-doodle d2" viewBox="0 0 120 110" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">
                <path d="M10 98 L60 12 L110 98 Z" /><path d="M60 12 V98" strokeDasharray="5 6" opacity=".6" /><path d="M60 80 h12 v18" opacity=".6" />
            </svg>
            <span className="td-chalk c1">f(x) = ax² + bx + c</span>
            <span className="td-chalk c2">∑ n = n(n+1)/2</span>
            <span className="td-chalk c3">A+</span>
            <svg className="td-doodle d3" viewBox="0 0 90 90" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="45" cy="45" r="30" /><path d="M45 45 L45 22 M45 45 L62 52" /></svg>
        </div>
    );
}

const Icon = ({ d, className = 'h-5 w-5' }) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const ICONS = {
    book: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 0 2 2h12',
    brief: 'M3 8h18v11H3zM9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2',
    inbox: 'M3 13l2-8h14l2 8v6H3zM3 13h5l1 3h6l1-3h5',
    chat: 'M4 5h16v11H9l-5 4z',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    check: 'M5 12l5 5 9-10',
    people: 'M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5',
};

function Greeting() {
    const h = new Date().getHours();
    return h < 5 ? 'Working late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function Quote() {
    const [i, setI] = useState(() => new Date().getDate() % QUOTES.length);
    const [hold, setHold] = useState(false);
    useEffect(() => {
        if (hold || reduced()) return undefined;
        const id = setInterval(() => setI((x) => (x + 1) % QUOTES.length), 8000);
        return () => clearInterval(id);
    }, [hold]);
    const [q, a] = QUOTES[i];
    return (
        <div className="td-quote" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
            <span className="td-qm">“</span>
            <p key={i} className="td-qt">{q}</p>
            <div className="td-qf"><span key={`a${i}`}>— {a}</span>
                <span className="td-dots">{QUOTES.map((_, n) => <button key={n} onClick={() => setI(n)} aria-label={`Quote ${n + 1}`} className={n === i ? 'on' : ''} />)}</span>
            </div>
        </div>
    );
}

function QueueRow({ a, i }) {
    const decide = (status) => router.patch(route('teacher.applications.decide', a.id), { status }, { preserveScroll: true });
    const pending = a.status === 'pending';
    return (
        <Rv delay={i * 60}>
            <div className="td-row">
                <Avatar name={a.student} src={a.avatar} size="h-11 w-11" />
                <div className="td-row-main">
                    <b>{a.student}</b>
                    <small>{a.offer} · applied {a.date}{a.hasCv ? ' · CV attached' : ''}</small>
                </div>
                <Link href={route('applications.show', a.id)} className="td-btn">Open</Link>
                {pending ? (
                    <>
                        <button className="td-btn td-yes" onClick={() => decide('accepted')}>Accept</button>
                        <button className="td-btn td-no" onClick={() => decide('rejected')}>Decline</button>
                    </>
                ) : <span className={cx('td-pill', a.status === 'accepted' ? 'ok' : 'no')}>{a.status}</span>}
            </div>
        </Rv>
    );
}

const SHORTCUTS = [
    { to: 'teacher.courses', label: 'My courses', hint: 'Create and edit lessons', icon: 'book', tone: 'i', key: '1' },
    { to: 'teacher.offers', label: 'Internship offers', hint: 'Post a new opportunity', icon: 'brief', tone: 't', key: '2' },
    { to: 'teacher.applications', label: 'Applications', hint: 'Review every candidate', icon: 'inbox', tone: 'a', key: '3' },
    { to: 'teacher.questions', label: 'Student questions', hint: 'Answer and help', icon: 'chat', tone: 'r', key: '4' },
];

/* Optional props (the page works without them):
     courses:   [{ id, title, category, lessons, students, rating, status }]   the teacher's courses
     weekly:    [{ label, count }]                                              new enrollments per week, oldest first
     questions: [{ id, course, student, text, time }]                           unanswered student questions */
function Ring({ value, total }) {
    const r = 34, c = 2 * Math.PI * r, p = total ? value / total : 0;
    return (
        <svg viewBox="0 0 84 84" className="tdv-ring" aria-hidden="true">
            <circle cx="42" cy="42" r={r} fill="none" stroke="rgba(20,23,58,.1)" strokeWidth="8" />
            <circle cx="42" cy="42" r={r} fill="none" stroke="#2EC4B6" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform="rotate(-90 42 42)" style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)' }} />
            <text x="42" y="47" textAnchor="middle" fontFamily="Instrument Serif, Georgia, serif" fontSize="22">{value}/{total}</text>
        </svg>
    );
}

function WeeklyBars({ data }) {
    const [ref, seen] = useSeen(0.25);
    const max = Math.max(1, ...data.map((d) => d.count));
    return (
        <div className="tdv-bars" ref={ref}>
            {data.map((d, i) => (
                <div key={d.label + i} className={cx('tdv-bar', i === data.length - 1 && 'now')}>
                    <em>{d.count}</em>
                    <span style={{ height: seen ? `${Math.max(6, (d.count / max) * 100)}%` : '0%', transitionDelay: `${i * 60}ms` }} />
                    <small>{d.label}</small>
                </div>
            ))}
        </div>
    );
}

export default function Dashboard({ stats, pending, courses = [], weekly = [], questions = [] }) {
    const user = usePage().props.auth.user;
    const first = (user.name || '').split(' ')[0];
    const perCourse = stats.courses ? Math.round((stats.students / stats.courses) * 10) / 10 : 0;

    useEffect(() => {
        const onKey = (e) => {
            if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
            const sc = SHORTCUTS.find((x) => x.key === e.key);
            if (sc) router.visit(route(sc.to));
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const steps = [
        { t: 'Publish your first course', done: stats.courses > 0 },
        { t: 'Welcome your first student', done: stats.students > 0 },
        { t: 'Post an internship offer', done: stats.offers > 0 },
        { t: 'Clear your review queue', done: stats.pending === 0 && stats.offers > 0 },
    ];
    const doneCount = steps.filter((s) => s.done).length;
    const topMax = Math.max(1, ...courses.map((c) => c.students));
    const weekTotal = weekly.reduce((n, w) => n + w.count, 0);
    const [pick, setPick] = useState(courses[0]?.id);
    const cur = courses.find((c) => c.id === pick) || courses[0];

    return (
        <AppLayout title="Teacher overview" bare backdrop={<Backdrop />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{CSS}</style>

            {/* 1. Stage: greeting, setup steps and the course orbit */}
            <section className="tx-stage" data-sw-keep="">
                <div className="tx-copy">
                    <p className="tx-eyebrow"><i />Teacher studio</p>
                    <h1><Greeting />, <em>{first}.</em></h1>
                    <p className="tx-lead">
                        {stats.pending > 0
                            ? <>You have <b>{stats.pending}</b> application{stats.pending === 1 ? '' : 's'} waiting for your decision.</>
                            : <>Your queue is clear. A good moment to improve a lesson or post a new offer.</>}
                    </p>
                    {cur && (
                        <div className="tx-cur">
                            {courses.length > 1 && (
                                <div className="tx-chips" role="group" aria-label="Choose a course">
                                    {courses.slice(0, 5).map((c) => <button key={c.id} type="button" aria-pressed={c.id === cur.id} onClick={() => setPick(c.id)}>{c.title}</button>)}
                                </div>
                            )}
                            <Link key={cur.id} href={route('teacher.lessons', cur.id)} className="tx-card">
                                <span><b>{cur.students}</b><small>students</small></span>
                                <span><b>{cur.lessons}</b><small>lessons</small></span>
                                <span><b>{cur.rating ? `★ ${cur.rating}` : '–'}</b><small>rating</small></span>
                                <Icon d={ICONS.arrow} className="h-4 w-4" />
                            </Link>
                        </div>
                    )}
                    <div className="tx-acts">
                        <Link href={route('teacher.courses')} className="tx-go">{stats.courses ? 'Manage courses' : 'Create a course'} <Icon d={ICONS.arrow} className="h-4 w-4" /></Link>
                        <Link href={route('teacher.applications')} className="tx-ghost">Review applications</Link>
                    </div>
                </div>
                <div className="tx-3d">
                    <CourseOrbit courses={courses} active={cur?.id} onPick={setPick} />
                    <span className="tx-hint">{courses.length ? 'Each planet is a course · tap one · drag to turn' : 'Your courses will orbit here'}</span>
                </div>
                {doneCount < steps.length && (
                    <ol className="tx-steps" aria-label="Getting set up">
                        {steps.map((s, i) => <li key={s.t} className={s.done ? 'done' : ''}><span>{s.done ? '✓' : i + 1}</span>{s.t}</li>)}
                    </ol>
                )}
            </section>

            {/* 2. Numbers */}
            <div className="tdv-kpis">
                {[
                    [stats.courses, 'Courses', 'i', stats.courses ? `${perCourse} students each on average` : 'Publish your first one', 'teacher.courses', 'book'],
                    [stats.students, 'Students enrolled', 't', weekTotal ? `${weekTotal} joined in ${weekly.length} weeks` : 'Across all your courses', 'teacher.courses', 'people'],
                    [stats.offers, 'Offers posted', 'a', 'Internships you opened', 'teacher.offers', 'brief'],
                    [stats.pending, 'To review', 'r', stats.pending ? 'Waiting on you' : 'All caught up', 'teacher.applications', 'inbox'],
                ].map(([v, l, tone, sub, to, icon], i) => (
                    <Rv key={l} delay={i * 70}>
                        <Spot as={Link} href={route(to)} tilt={7} className={cx('tdv-kpi', `tone-${tone}`)} aria-label={`${l}: ${v}. Open`}>
                            <span className="tdv-ic"><Icon d={ICONS[icon]} className="h-5 w-5" /></span>
                            <span className="tdv-kl">{l}</span>
                            <b><CountUp value={v} /></b>
                            <small>{sub}</small>
                            {tone === 'r' && v > 0 && <i className="td-ping" aria-hidden="true" />}
                            <i className="tdv-go"><Icon d={ICONS.arrow} className="h-4 w-4" /></i>
                        </Spot>
                    </Rv>
                ))}
            </div>

            {/* 3. Queue + courses */}
            <div className="tdv-grid">
                <div className="tdv-c7">
                    <Rv><h2 className="td-sec"><span>01</span>Review queue</h2></Rv>
                    <div className="td-card td-queue">
                        {pending.length ? pending.map((a, i) => <QueueRow key={a.id} a={a} i={i} />) : (
                            <div className="td-empty">
                                <div className="td-check"><Icon d={ICONS.check} className="h-7 w-7" /></div>
                                <h3>You are all caught up</h3>
                                <p>New applications to your offers will appear here.</p>
                                <Link href={route('teacher.offers')} className="td-btn">Post an offer</Link>
                            </div>
                        )}
                    </div>
                </div>

                <div className="tdv-c5">
                    <Rv><h2 className="td-sec"><span>02</span>Your courses</h2></Rv>
                    <div className="td-card tdv-courses">
                        {courses.length ? courses.slice(0, 5).map((c, i) => (
                            <Link key={c.id} href={route('teacher.lessons', c.id)} className="tdv-course">
                                <span className={cx('tdv-dot', `tone-${['i', 't', 'a', 'r'][i % 4]}`)}>{c.title[0]}</span>
                                <span className="tdv-ct">
                                    <b>{c.title}</b>
                                    <small>{c.lessons} lessons · {c.category}{c.status && c.status !== 'published' ? ` · ${c.status}` : ''}</small>
                                    <i className="tdv-meter"><u style={{ width: `${(c.students / topMax) * 100}%` }} /></i>
                                </span>
                                <span className="tdv-cn"><b>{c.students}</b><small>{c.rating ? `★ ${c.rating}` : 'no reviews'}</small></span>
                            </Link>
                        )) : (
                            <div className="td-empty">
                                <div className="td-check"><Icon d={ICONS.book} className="h-7 w-7" /></div>
                                <h3>No courses yet</h3>
                                <p>Your courses and how many students follow each will show here.</p>
                                <Link href={route('teacher.courses')} className="td-btn">Create a course</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 4. Activity */}
            <div className="tdv-grid">
                <div className="tdv-c7">
                    <Rv><h2 className="td-sec"><span>03</span>New students per week</h2></Rv>
                    <div className="td-card tdv-chart">
                        {weekly.length ? <WeeklyBars data={weekly} /> : (
                            <div className="td-impact-inline">
                                <div className="td-big-n"><CountUp value={Math.round(perCourse)} /><small>per course</small></div>
                                <p>students in each of your courses, on average ({perCourse}).</p>
                            </div>
                        )}
                    </div>
                </div>
                <div className="tdv-c5">
                    <Rv><h2 className="td-sec"><span>04</span>Student questions</h2></Rv>
                    <div className="td-card tdv-qs">
                        {questions.length ? questions.slice(0, 4).map((q) => (
                            <Link key={q.id} href={route('teacher.questions')} className="tdv-q">
                                <Avatar name={q.student} size="h-9 w-9" />
                                <span><b>{q.student}</b><small>{q.course} · {q.time}</small><em>{q.text}</em></span>
                                <i><Icon d={ICONS.arrow} className="h-4 w-4" /></i>
                            </Link>
                        )) : <Quote />}
                    </div>
                </div>
            </div>

            {/* 5. Shortcuts as a slim row */}
            <div className="tdv-sc">
                {SHORTCUTS.map((sc, i) => (
                    <Rv key={sc.to} delay={i * 60}>
                        <Link href={route(sc.to)} className={cx('tdv-sc-i', `tone-${sc.tone}`)}>
                            <kbd className="td-key">{sc.key}</kbd>
                            <span className="tdv-ic"><Icon d={ICONS[sc.icon]} className="h-5 w-5" /></span>
                            <span><b>{sc.label}</b><small>{sc.hint}</small></span>
                            <Icon d={ICONS.arrow} className="h-4 w-4" />
                        </Link>
                    </Rv>
                ))}
            </div>

            <Rv>
                <section className="td-end">
                    <div>
                        <h2>Ready to teach something <em>new?</em></h2>
                        <p>Add a lesson, publish a course, or open a new internship for your students.</p>
                    </div>
                    <div className="td-end-b">
                        <Link href={route('teacher.courses')} className="td-big light">New course <Icon d={ICONS.arrow} className="h-4 w-4" /></Link>
                        <Link href={route('teacher.offers')} className="td-link light">Post an offer</Link>
                    </div>
                </section>
            </Rv>
        </AppLayout>
    );
}

const CSS = `
.page-enter{animation:none!important;transform:none!important}
.td-bg{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;color:rgba(20,23,58,.2)}
.td-lines{position:absolute;inset:0;background:repeating-linear-gradient(180deg,transparent 0 35px,rgba(75,69,232,.09) 35px 36px)}
.td-margin{position:absolute;top:0;bottom:0;left:clamp(14px,3.4vw,58px);width:2px;background:rgba(255,143,163,.4)}
.td-graph{position:absolute;left:0;right:0;top:0;height:560px;background-image:linear-gradient(rgba(20,149,138,.11) 1px,transparent 1px),linear-gradient(90deg,rgba(20,149,138,.11) 1px,transparent 1px);background-size:34px 34px;-webkit-mask-image:linear-gradient(180deg,#000,transparent);mask-image:linear-gradient(180deg,#000,transparent)}
.td-glow{position:absolute;border-radius:50%;filter:blur(90px);opacity:.5;animation:td-drift 24s ease-in-out infinite}
.td-glow.g1{width:420px;height:420px;right:-120px;top:-80px;background:#BDEFE9}
.td-glow.g2{width:380px;height:380px;left:20%;top:900px;background:#FFE0A3;animation-delay:-10s}
@keyframes td-drift{0%,100%{transform:translate(0,0)}50%{transform:translate(36px,28px) scale(1.1)}}
.td-doodle{position:absolute;animation:td-bob 9s ease-in-out infinite}
.td-doodle.d1{width:180px;left:46%;top:36px;color:rgba(20,149,138,.5)}
.td-doodle.d2{width:70px;right:3%;top:985px;color:rgba(183,121,31,.45);animation-delay:-3s}
.td-doodle.d3{width:60px;left:4%;top:985px;color:rgba(75,69,232,.35);animation-delay:-5s}
.td-chalk{position:absolute;font:italic 400 1.5rem 'Instrument Serif',Georgia,serif;color:rgba(20,23,58,.28);animation:td-bob 11s ease-in-out infinite}
.td-chalk.c1{right:16%;top:1000px;transform:rotate(-4deg)}
.td-chalk.c2{left:20%;top:1010px;transform:rotate(3deg);animation-delay:-4s}
.td-chalk.c3{left:48%;top:995px;font-size:3rem;color:rgba(194,65,90,.35);transform:rotate(-10deg);animation-delay:-6s}
@keyframes td-bob{0%,100%{translate:0 0}50%{translate:0 -10px}}

.td-rv{opacity:0;transform:translateY(22px) scale(.98);transition:opacity .7s cubic-bezier(.2,.8,.2,1) var(--d,0ms),transform .7s cubic-bezier(.2,.8,.2,1) var(--d,0ms)}
.td-rv.is-in{opacity:1;transform:none}
.td-hero{position:relative;display:grid;grid-template-columns:1fr 1.05fr;gap:1rem;align-items:center;min-height:25rem;padding:.5rem 0 1rem}
.td-eyebrow{display:flex;align-items:center;gap:.7rem;margin:0;font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#5F6385}
.td-eyebrow i{width:2rem;height:2px;background:#14958A}
.td-h1{margin:.9rem 0 0;font:400 clamp(3rem,6vw,5.4rem)/.94 'Instrument Serif',Georgia,serif;letter-spacing:-.02em;color:#14173A}
.td-h1 em{color:#14958A}
.td-lead{max-width:30rem;margin:1.1rem 0 0;color:#3C4068;line-height:1.55}
.td-lead b{color:#14173A}
.td-cta{display:flex;align-items:center;gap:1.2rem;margin-top:1.6rem;flex-wrap:wrap}
.td-big{display:inline-flex;align-items:center;gap:.6rem;padding:.85rem 1.4rem;border-radius:999px;background:#14173A;color:#FBF6EA;font:600 .92rem Inter,sans-serif;text-decoration:none;transition:transform .2s,background .2s,box-shadow .2s}
.td-big:hover{background:#14958A;transform:translateY(-2px);box-shadow:0 16px 28px -14px rgba(20,149,138,.9)}
.td-big svg{transition:transform .2s}.td-big:hover svg{transform:translateX(3px)}
.td-big.light{background:#FBF6EA;color:#14173A}.td-big.light:hover{background:#FFC857}
.td-link{font-weight:600;color:#14173A;text-decoration:underline;text-decoration-color:rgba(20,23,58,.3);text-underline-offset:4px;font-size:.9rem}
.td-link:hover{text-decoration-color:#14958A}.td-link.light{color:#FBF6EA;text-decoration-color:rgba(251,246,234,.4)}
.td-scene{position:relative;height:26rem}
.td-canvas{position:absolute!important;inset:0}
.td-tag{position:absolute;padding:.4rem .85rem;border-radius:999px;background:#fff;border:1px solid rgba(20,23,58,.1);box-shadow:0 12px 24px -14px rgba(20,23,58,.5);font:600 .72rem Inter,sans-serif;white-space:nowrap;animation:td-bob 6s ease-in-out infinite}

.td-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:.9rem;margin-top:.8rem}
.td-spot{position:relative;display:block;color:inherit;text-decoration:none;transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s,border-color .35s;will-change:transform;--mx:50%;--my:50%}
.td-spot::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(260px circle at var(--mx) var(--my),rgba(var(--rgb),.2),transparent 62%)}
.td-spot:hover::before{opacity:1}
.td-tile{overflow:hidden;padding:1.15rem 1.25rem 1.4rem;border-radius:1.6rem;background:rgba(255,255,255,.9);backdrop-filter:blur(8px);border:1px solid rgba(20,23,58,.08);min-height:11.5rem}
.td-tile:hover{border-color:var(--c);box-shadow:0 30px 40px -28px var(--c)}
.td-tile-ic{display:grid;place-items:center;width:2.9rem;height:2.9rem;border-radius:1rem;background:var(--s);color:var(--c);transition:transform .4s cubic-bezier(.2,1.4,.4,1),background .3s,color .3s}
.td-tile:hover .td-tile-ic{transform:rotate(-8deg) scale(1.12);background:var(--c);color:#fff}
.td-tile-l{position:absolute;right:1.2rem;top:1.25rem;font-size:.78rem;font-weight:600;color:#5F6385;text-align:right}
.td-tile b{display:block;margin:1.1rem 0 .1rem;font:400 3.8rem/1 'Instrument Serif',Georgia,serif;color:#14173A;font-variant-numeric:tabular-nums;transition:transform .4s cubic-bezier(.2,.8,.2,1);transform-origin:left bottom}
.td-tile:hover b{transform:scale(1.08)}
.td-tile small{color:#5F6385;font-size:.8rem}
.td-tile-go{position:absolute;right:1.2rem;bottom:1.15rem;display:inline-flex;align-items:center;gap:.3rem;font:600 .74rem Inter,sans-serif;color:var(--c);opacity:0;transform:translateX(-8px);transition:.3s}
.td-tile:hover .td-tile-go{opacity:1;transform:none}
.td-tile-bar{position:absolute;left:0;bottom:0;height:5px;width:42%;background:var(--c);border-radius:0 5px 0 0;transition:width .5s cubic-bezier(.2,.8,.2,1)}
.td-tile:hover .td-tile-bar{width:100%;border-radius:0}
.td-ping{position:absolute;left:3.3rem;top:.95rem;width:.7rem;height:.7rem;border-radius:50%;background:var(--c);animation:td-ping 1.8s infinite}
@keyframes td-ping{0%{box-shadow:0 0 0 0 rgba(224,86,111,.55)}100%{box-shadow:0 0 0 10px rgba(224,86,111,0)}}
.tone-i{--c:#4B45E8;--s:#EEEDFF;--rgb:75,69,232}.tone-t{--c:#14958A;--s:#E1F4F1;--rgb:20,149,138}.tone-a{--c:#E9A12B;--s:#FFF3D6;--rgb:233,161,43}.tone-r{--c:#E0566F;--s:#FFE9EE;--rgb:224,86,111}

.td-cols{display:grid;grid-template-columns:1.5fr 1fr;gap:1.4rem;margin-top:2.4rem}
.td-sec{display:flex;align-items:center;gap:.8rem;margin:0 0 .9rem;font:400 2rem 'Instrument Serif',Georgia,serif;color:#14173A}
.td-sec span{font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.1em;color:#14958A;border:1px solid rgba(20,149,138,.4);border-radius:999px;padding:.15rem .55rem}
.td-card{border-radius:1.8rem;background:rgba(255,255,255,.88);backdrop-filter:blur(8px);border:1px solid rgba(20,23,58,.08)}
.td-queue{overflow:hidden}
.td-row{display:flex;align-items:center;gap:.8rem;padding:1rem 1.3rem;border-bottom:1px solid rgba(20,23,58,.07);flex-wrap:wrap;transition:background .2s}
.td-row:last-child{border-bottom:0}.td-row:hover{background:rgba(20,149,138,.05)}
.td-row-main{flex:1;min-width:10rem}
.td-row-main b{display:block;font-weight:600;font-size:1.02rem;color:#14173A}
.td-row-main small{color:#5F6385}
.td-btn{display:inline-flex;align-items:center;justify-content:center;padding:.45rem .95rem;border-radius:999px;border:1px solid rgba(20,23,58,.15);background:#fff;font:600 .78rem Inter,sans-serif;color:#14173A;cursor:pointer;text-decoration:none;transition:.15s}
.td-btn:hover{border-color:#14173A;transform:translateY(-1px)}
.td-yes{background:#14958A;border-color:#14958A;color:#fff}.td-yes:hover{background:#0F7A71;border-color:#0F7A71}
.td-no{color:#C2415A;border-color:rgba(194,65,90,.35)}.td-no:hover{background:#FFE9EE;border-color:#C2415A}
.td-pill{padding:.25rem .7rem;border-radius:999px;font:600 .75rem Inter;text-transform:capitalize}
.td-pill.ok{background:#E1F4F1;color:#14958A}.td-pill.no{background:#FFE9EE;color:#C2415A}
.td-empty{display:grid;place-items:center;text-align:center;padding:2.6rem 1.5rem;gap:.4rem}
.td-check{display:grid;place-items:center;width:3.6rem;height:3.6rem;border-radius:50%;background:#E1F4F1;color:#14958A;animation:td-pop .6s cubic-bezier(.2,1.4,.4,1) both}
@keyframes td-pop{from{transform:scale(.4);opacity:0}}
.td-empty h3{margin:.6rem 0 0;font:400 1.7rem 'Instrument Serif',Georgia,serif}
.td-empty p{margin:0 0 .6rem;color:#5F6385}

.td-short{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}
.td-sc{display:flex;flex-direction:column;gap:.15rem;min-height:11rem;padding:1.1rem 1.15rem 1rem;border-radius:1.6rem;background:linear-gradient(160deg,#fff 40%,var(--s));border:1px solid rgba(20,23,58,.08);overflow:hidden}
.td-sc:hover{border-color:var(--c);box-shadow:0 28px 38px -26px var(--c)}
.td-sc-i{display:grid;place-items:center;width:3rem;height:3rem;margin-bottom:.7rem;border-radius:1.05rem;background:#fff;color:var(--c);box-shadow:0 8px 18px -10px var(--c);transition:transform .45s cubic-bezier(.2,1.4,.4,1),background .3s,color .3s}
.td-sc:hover .td-sc-i{transform:translateY(-3px) rotate(-10deg) scale(1.1);background:var(--c);color:#fff}
.td-sc b{font:400 1.45rem/1.1 'Instrument Serif',Georgia,serif;color:#14173A}
.td-sc small{color:#5F6385;font-size:.8rem}
.td-key{position:absolute;right:1rem;top:1rem;display:grid;place-items:center;width:1.5rem;height:1.5rem;border-radius:.5rem;border:1px solid rgba(20,23,58,.15);background:#fff;font:600 .72rem 'JetBrains Mono',monospace;color:#5F6385;transition:.25s}
.td-sc:hover .td-key{background:var(--c);border-color:var(--c);color:#fff}
.td-sc-f{display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:.8rem}
.td-sc-f em{font:600 .72rem 'JetBrains Mono',monospace;font-style:normal;letter-spacing:.04em;color:var(--c)}
.td-sc-a{display:grid;place-items:center;width:2rem;height:2rem;border-radius:50%;border:1px solid rgba(20,23,58,.15);background:#fff;color:#14173A;transition:.3s}
.td-sc:hover .td-sc-a{background:var(--c);border-color:var(--c);color:#fff;transform:translateX(3px)}
.td-tip{margin:.8rem 0 0;font-size:.78rem;color:#8B8DA8}
.td-tip kbd{display:inline-grid;place-items:center;min-width:1.3rem;padding:0 .3rem;border-radius:.4rem;border:1px solid rgba(20,23,58,.18);background:#fff;font:600 .7rem 'JetBrains Mono',monospace;color:#5F6385}
.td-cols2{display:grid;grid-template-columns:1fr 1fr 1.2fr;gap:1.1rem;margin-top:1.6rem}
.td-steps,.td-impact{padding:1.5rem 1.6rem;height:100%}
.td-steps h3,.td-impact h3{display:flex;justify-content:space-between;margin:0;font:600 .95rem Inter,sans-serif}
.td-steps h3 span{color:#14958A;font-family:'JetBrains Mono',monospace}
.td-prog{height:6px;border-radius:99px;background:#EFEBDF;margin:.9rem 0 1rem;overflow:hidden}.td-prog i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#14958A,#FFC857);transition:width 1s cubic-bezier(.2,.8,.2,1)}
.td-steps ul{list-style:none;margin:0;padding:0;display:grid;gap:.65rem}
.td-steps li{display:flex;align-items:center;gap:.7rem;font-size:.92rem;color:#3C4068}
.td-steps li.done{color:#8B8DA8;text-decoration:line-through}
.td-tick{display:grid;place-items:center;width:1.3rem;height:1.3rem;border-radius:50%;border:1.5px solid rgba(20,23,58,.25);flex:none}
.td-steps li.done .td-tick{background:#14958A;border-color:#14958A;color:#fff}
.td-big-n{display:flex;align-items:baseline;gap:.2rem;margin-top:.8rem;font:400 4.2rem/1 'Instrument Serif',Georgia,serif;color:#14173A}
.td-big-n small{font-size:1.4rem;color:#8B8DA8}
.td-impact p{margin:.3rem 0 1rem;color:#5F6385;font-size:.88rem}
.td-mini{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem}
.td-mini div{padding:.6rem .4rem;border-radius:1rem;background:#F4F0E4;text-align:center}
.td-mini b{display:block;font:400 1.6rem 'Instrument Serif',serif}.td-mini span{font-size:.72rem;color:#5F6385}
.td-quote{position:relative;height:100%;padding:1.6rem 1.6rem 1.2rem;border-radius:1.8rem;background:#0E3B3A;color:#F1FBF8;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;gap:1rem}
.td-quote::after{content:'';position:absolute;right:-60px;top:-60px;width:200px;height:200px;border-radius:50%;background:#14958A;filter:blur(60px);opacity:.5}
.td-qm{position:absolute;right:1.2rem;top:-.4rem;font:400 7rem/1 'Instrument Serif',serif;color:rgba(255,200,87,.35)}
.td-qt{position:relative;margin:0;font:italic 400 1.5rem/1.25 'Instrument Serif',Georgia,serif;animation:td-q .6s ease both}
@keyframes td-q{from{opacity:0;transform:translateY(8px)}}
.td-qf{position:relative;display:flex;align-items:center;justify-content:space-between;gap:.6rem;font-size:.8rem;color:rgba(241,251,248,.7)}
.td-dots{display:flex;gap:.35rem}.td-dots button{width:7px;height:7px;border-radius:99px;border:0;background:rgba(241,251,248,.3);cursor:pointer;padding:0;transition:.25s}.td-dots button.on{width:20px;background:#FFC857}

.td-end{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:1.5rem;flex-wrap:wrap;margin-top:2rem;padding:2.2rem 2.4rem;border-radius:2rem;background:linear-gradient(120deg,#14173A,#1F2A6B);color:#FBF6EA}
.td-end::before{content:'';position:absolute;right:-80px;bottom:-120px;width:340px;height:340px;border-radius:50%;background:#14958A;filter:blur(80px);opacity:.6}
.td-end>*{position:relative}
.td-end h2{margin:0;font:400 clamp(2rem,3.4vw,3rem)/1.05 'Instrument Serif',Georgia,serif}.td-end h2 em{color:#FFC857}
.td-end p{margin:.5rem 0 0;color:rgba(251,246,234,.7)}
.td-end-b{display:flex;align-items:center;gap:1.2rem;flex-wrap:wrap}

@media(max-width:1100px){.td-cols2{grid-template-columns:1fr 1fr}.td-cols2>:last-child{grid-column:span 2}}
@media(max-width:560px){.td-short{grid-template-columns:1fr}.td-tile b{font-size:3rem}.td-tile{min-height:9.5rem}}
@media(max-width:900px){
 .td-hero{grid-template-columns:1fr;min-height:0}.td-scene{height:17rem}
 .td-tiles{grid-template-columns:1fr 1fr}.td-cols{grid-template-columns:1fr}
 .td-chalk,.td-doodle{display:none}
}
@media(max-width:640px){.td-cols2{grid-template-columns:1fr}.td-cols2>:last-child{grid-column:auto}.td-end{padding:1.6rem 1.4rem}}
@media(prefers-reduced-motion:reduce){.td-bg *,.td-tag,.td-check{animation:none!important}.td-rv{opacity:1;transform:none;transition:none}}

.tdv-top{display:grid;grid-template-columns:minmax(0,1fr) 22rem;gap:1.2rem;align-items:stretch}
.tdv-hero{min-height:19rem}.tdv-hero .td-scene{min-height:16rem}
.tdv-fill{display:grid}.tdv-fill>*{height:100%}
.tdv-setup{padding:1.4rem 1.5rem}.tdv-setup header{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:1rem}
.tdv-setup h3{margin:0;font:400 1.7rem 'Instrument Serif',Georgia,serif;color:#14173A}.tdv-setup header span{font:600 .72rem 'JetBrains Mono',monospace;color:#0F7A71;text-transform:uppercase;letter-spacing:.08em}
.tdv-setup-body{display:flex;align-items:center;gap:1.2rem}.tdv-ring{width:5.8rem;flex:none}
.tdv-setup ul{list-style:none;margin:0;padding:0;display:grid;gap:.55rem;font-size:.86rem;color:#14173A}
.tdv-setup li{display:flex;align-items:center;gap:.55rem}.tdv-setup li.done{opacity:.55;text-decoration:line-through}
.tdv-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.9rem;margin-top:1.1rem}
.tdv-kpi{--mx:50%;--my:50%;position:relative;display:grid;grid-template-columns:auto 1fr;column-gap:.8rem;align-items:center;padding:1rem 1.15rem;border-radius:1.4rem;background:rgba(255,255,255,.92);border:1px solid rgba(20,23,58,.08);color:#14173A;text-decoration:none;overflow:hidden;transition:transform .2s ease-out,box-shadow .3s;box-shadow:0 14px 30px -24px rgba(20,23,58,.45)}
.tdv-kpi:hover{box-shadow:0 22px 40px -22px rgba(var(--rgb),.5)}
.tdv-kpi::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--c)}
.tdv-kpi::after{content:"";position:absolute;inset:0;background:radial-gradient(9rem circle at var(--mx) var(--my),rgba(var(--rgb),.13),transparent 60%);opacity:0;transition:opacity .3s;pointer-events:none}.tdv-kpi:hover::after{opacity:1}
.tdv-ic{display:grid;place-items:center;width:2.6rem;height:2.6rem;border-radius:.85rem;background:var(--s);color:var(--c);grid-row:1/4}
.tdv-kl{font:600 .68rem 'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.09em;opacity:.65}
.tdv-kpi b{font:400 2.6rem/1 'Instrument Serif',Georgia,serif}.tdv-kpi small{font-size:.78rem;opacity:.7;grid-column:2}
.tdv-go{position:absolute;right:.9rem;top:.9rem;opacity:.35;transition:transform .3s,opacity .3s}.tdv-kpi:hover .tdv-go{opacity:1;transform:translateX(4px)}
.tdv-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:1.2rem;margin-top:1.8rem}
.tdv-c7{grid-column:span 7;min-width:0}.tdv-c5{grid-column:span 5;min-width:0}
.tdv-courses{padding:.5rem}
.tdv-course{display:flex;align-items:center;gap:.9rem;padding:.8rem .9rem;border-radius:1.1rem;color:#14173A;text-decoration:none;transition:background .2s,transform .25s}
.tdv-course:hover{background:rgba(75,69,232,.07);transform:translateX(4px)}
.tdv-dot{display:grid;place-items:center;flex:none;width:2.5rem;height:2.5rem;border-radius:.8rem;background:var(--c);color:#fff;font:400 1.3rem 'Instrument Serif',Georgia,serif}
.tdv-ct{display:grid;gap:.15rem;min-width:0;flex:1}.tdv-ct b{font-size:.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tdv-ct small{font-size:.74rem;opacity:.6}
.tdv-meter{display:block;height:5px;border-radius:99px;background:rgba(20,23,58,.08);margin-top:.25rem;overflow:hidden}.tdv-meter u{display:block;height:100%;border-radius:99px;background:#2EC4B6}
.tdv-cn{display:grid;text-align:right}.tdv-cn b{font:400 1.5rem/1 'Instrument Serif',Georgia,serif}.tdv-cn small{font-size:.72rem;opacity:.6}
.tdv-chart{padding:1.4rem 1.5rem 1rem}
.tdv-bars{display:flex;align-items:flex-end;gap:.7rem;height:12rem}
.tdv-bar{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:.3rem}
.tdv-bar span{display:block;width:100%;border-radius:.7rem .7rem .3rem .3rem;background:#C9C7FA;transition:height 1s cubic-bezier(.2,.8,.2,1)}.tdv-bar.now span{background:#4B45E8}
.tdv-bar em{font:normal 600 .72rem 'JetBrains Mono',monospace;opacity:.7}.tdv-bar small{font:600 .64rem 'JetBrains Mono',monospace;opacity:.5}
.tdv-qs{padding:.5rem}
.tdv-q{display:flex;align-items:flex-start;gap:.8rem;padding:.8rem .9rem;border-radius:1.1rem;color:#14173A;text-decoration:none;transition:background .2s}.tdv-q:hover{background:rgba(255,200,87,.2)}
.tdv-q span{display:grid;gap:.1rem;flex:1;min-width:0}.tdv-q b{font-size:.9rem}.tdv-q small{font-size:.72rem;opacity:.6}.tdv-q em{font:italic 400 1.05rem/1.25 'Instrument Serif',Georgia,serif;opacity:.85;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tdv-q i{opacity:.35;margin-top:.5rem}
.tdv-sc{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.9rem;margin-top:1.8rem}
.tdv-sc-i{position:relative;display:flex;align-items:center;gap:.8rem;padding:.85rem 1rem;border-radius:1.2rem;background:#fff;border:2px solid #14173A;box-shadow:4px 4px 0 var(--c);color:#14173A;text-decoration:none;transition:transform .25s,box-shadow .25s}
.tdv-sc-i:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--c)}.tdv-sc-i .tdv-ic{grid-row:auto;flex:none}
.tdv-sc-i span:not(.tdv-ic){display:grid;flex:1;min-width:0}.tdv-sc-i b{font:400 1.2rem/1.1 'Instrument Serif',Georgia,serif}.tdv-sc-i small{font-size:.72rem;opacity:.6}
.tdv-sc-i .td-key{position:static;flex:none}
@media(max-width:1100px){.tdv-top{grid-template-columns:1fr}.tdv-kpis,.tdv-sc{grid-template-columns:1fr 1fr}.tdv-c7,.tdv-c5{grid-column:1/-1}}
@media(max-width:560px){.tdv-kpis,.tdv-sc{grid-template-columns:1fr}.tdv-setup-body{flex-direction:column;align-items:flex-start}}

.tdv-hero .td-h1{font-size:clamp(2.6rem,4.6vw,4.2rem);line-height:1}
.tdv-setup{display:flex;flex-direction:column;justify-content:center}
.tdv-kpis>*{display:grid}.tdv-kpis{align-items:stretch}.tdv-kpi{align-content:center}
.tdv-q>:first-child{flex:none;width:2.25rem;height:2.25rem;border-radius:50%}
.tdv-bars{height:15rem}
.tdv-ring text{fill:#14173A}

html[data-theme="dark"] .tdv-bars .tdv-bar span{background:#7D78F5}
html[data-theme="dark"] .tdv-bars .tdv-bar.now span{background:#2EC4B6}
html[data-theme="dark"] .tdv-bar em,html[data-theme="dark"] .tdv-bar small{opacity:.85}
.tx-stage{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);margin-bottom:1.2rem;border-radius:2.2rem;background:radial-gradient(60% 80% at 78% 30%,#2D2A78 0,transparent 70%),radial-gradient(40% 60% at 0% 100%,#14454C 0,transparent 70%),#0F1236;color:#FBF6EA;box-shadow:0 40px 60px -45px rgba(20,23,58,.8)}
.tx-copy{display:flex;flex-direction:column;justify-content:center;min-width:0;padding:2rem 0 2rem 2.4rem}
.tx-eyebrow{display:flex;align-items:center;gap:.6rem;margin:0;font:600 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#FFC857}
.tx-eyebrow i{width:2rem;height:1px;background:#FFC857}
.tx-stage h1{margin:.7rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:clamp(2.2rem,3.8vw,3.4rem);line-height:1;color:#FBF6EA}
.tx-stage h1 em{color:#6FE0D4}
.tx-lead{max-width:27rem;margin:.9rem 0 0;line-height:1.6;color:#C9CBE6}.tx-lead b{color:#FFC857}
.tx-chips{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:1.2rem}
.tx-chips button{max-width:13rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:.35rem .8rem;border-radius:999px;border:1px solid rgba(251,246,234,.25);background:transparent;color:#D9DBF5;font-size:.78rem;cursor:pointer;transition:.2s}
.tx-chips button:hover{border-color:#FFC857;color:#fff}
.tx-chips button[aria-pressed=true]{background:#FFC857;border-color:#FFC857;color:#14173A;font-weight:600}
.tx-card{display:inline-flex;align-items:center;gap:1.6rem;margin-top:.9rem;padding:.8rem 1.2rem;border-radius:1.1rem;border:1px solid rgba(251,246,234,.18);background:rgba(255,255,255,.06);color:#FBF6EA;text-decoration:none;animation:tx-in .45s both;transition:background .2s}
.tx-card:hover{background:rgba(255,255,255,.13)}
.tx-card b{display:block;white-space:nowrap;font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:1.9rem;line-height:1}.tx-card small{font:600 .6rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#A9ACD8}
@keyframes tx-in{from{opacity:0;transform:translateY(8px)}}
.tx-acts{display:flex;flex-wrap:wrap;gap:.7rem;margin-top:1.3rem}
.tx-go,.tx-ghost{display:inline-flex;align-items:center;gap:.5rem;padding:.75rem 1.25rem;border-radius:999px;font-weight:600;font-size:.9rem;text-decoration:none}
.tx-go{background:#FBF6EA;color:#14173A}.tx-ghost{border:1px solid rgba(251,246,234,.3);color:#FBF6EA}.tx-ghost:hover{background:rgba(251,246,234,.1)}
html[data-theme="dark"] .tx-go{background:#FBF6EA;color:#14173A}
html[data-theme="dark"] .tx-chips button[aria-pressed=true]{background:#FFC857;color:#14173A}
.tx-3d{position:relative;height:29rem;min-width:0}
.tx-hint{position:absolute;left:0;right:0;bottom:.8rem;text-align:center;font:600 .6rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#8D91C4;pointer-events:none}
.tx-steps{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;margin:0;padding:0;list-style:none;border-top:1px solid rgba(251,246,234,.14)}
.tx-steps li{display:flex;align-items:center;gap:.6rem;padding:.9rem 1.2rem;font-size:.82rem}
.tx-steps li span{display:grid;place-items:center;flex:none;width:1.5rem;height:1.5rem;border-radius:50%;border:1px solid rgba(251,246,234,.4);font-size:.72rem}
.tx-steps li.done{color:#8D91C4}.tx-steps li.done span{background:#2EC4B6;border-color:#2EC4B6;color:#0F1236}
@media(max-width:860px){.tx-card{gap:1rem}.tx-stage{grid-template-columns:1fr}.tx-copy{padding:1.6rem 1.4rem 0}.tx-3d{height:22rem}.tx-steps{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.tx-card{animation:none}}
`;
