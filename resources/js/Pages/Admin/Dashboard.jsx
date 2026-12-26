import { useEffect, useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { CountUp } from '@/Components/StudentKit';
import CourseCity from '@/Components/CourseCity';
import { Scenery, Ticker } from '@/Components/AdminScenery';
import { A3_CSS, BookStack, Cap, Diploma, PaperPlane } from '@/Components/Art3D';
import { ADM_CSS, Hero, ROLE } from '@/Components/AdminUI';
import { AX_CSS, Backdrop, FONTS, Fade, INK, Palette } from '@/Components/AdminKit';

/*  Required props: stats, perCourse.
    Optional (each block is left out when its data is missing):
      queue:    [{ id, kind: 'course'|'offer', title, by }]
      activity: [{ id, kind: 'user'|'course'|'offer'|'application', text, time }]
      signups:  [{ label, count }]     new users per week, oldest first
      roles:    { student, teacher, admin }                                        */
const greet = (h) => (h < 5 ? 'Late night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');
const DOT = { user: '#4B45E8', course: '#0F766E', offer: '#E09B12', application: '#B4335A' };

/** Smooth area chart for new users per week. */
function Growth({ data }) {
    const [hov, setHov] = useState(data.length - 1);
    const max = Math.max(1, ...data.map((d) => d.count));
    const pts = data.map((d, i) => [data.length > 1 ? 20 + (i * 560) / (data.length - 1) : 300, 160 - (d.count / max) * 125]);
    const line = pts.reduce((path, [x, y], i) => {
        if (!i) return `M${x} ${y}`;
        const [px, py] = pts[i - 1];
        const mx = (px + x) / 2;
        return `${path} C${mx} ${py} ${mx} ${y} ${x} ${y}`;
    }, '');
    return (
        <svg className="nd-growth" viewBox="0 0 600 190" role="img" aria-label={`New users per week: ${data.map((d) => `${d.label} ${d.count}`).join(', ')}`}>
            <defs><linearGradient id="nd-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4B45E8" stopOpacity=".35" /><stop offset="1" stopColor="#4B45E8" stopOpacity="0" /></linearGradient></defs>
            <path d={`${line} L${pts[pts.length - 1][0]} 165 L${pts[0][0]} 165 Z`} fill="url(#nd-fill)" />
            <path className="ln" d={line} fill="none" stroke="#6A63F5" strokeWidth="3.5" strokeLinecap="round" pathLength="1" />
            {data.map((d, i) => (
                <g key={d.label} onPointerEnter={() => setHov(i)}>
                    <rect x={pts[i][0] - 35} y="0" width="70" height="190" fill="transparent" />
                    {hov === i && <line x1={pts[i][0]} x2={pts[i][0]} y1={pts[i][1]} y2="165" stroke="#6A63F5" strokeDasharray="3 4" />}
                    <circle cx={pts[i][0]} cy={pts[i][1]} r={hov === i ? 7 : 4} fill="#FFC857" stroke="#4B45E8" strokeWidth="2.5" />
                    {hov === i && <text className="v" x={pts[i][0]} y={pts[i][1] - 14} textAnchor="middle">{d.count}</text>}
                    <text className="w" x={pts[i][0]} y="185" textAnchor="middle">{d.label}</text>
                </g>
            ))}
        </svg>
    );
}

export default function Dashboard({ stats, perCourse, queue = [], activity = [], signups = [], roles = null }) {
    const user = usePage().props?.auth?.user;
    const first = (user?.name || 'there').split(' ')[0];
    const now = new Date();
    const [palOpen, setPalOpen] = useState(false);
    const [all, setAll] = useState(false);

    const ranked = useMemo(() => [...perCourse].sort((a, b) => b.count - a.count), [perCourse]);
    const max = Math.max(1, ...ranked.map((c) => c.count));
    const enrolled = ranked.reduce((a, c) => a + c.count, 0);
    const shown = all ? ranked : ranked.slice(0, 5);
    const waiting = stats.waiting;
    const rTotal = roles ? roles.student + roles.teacher + roles.admin : 0;
    const open = (c) => router.get(route('catalog.course', c.id));

    useEffect(() => {
        const key = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalOpen((o) => !o); return; }
            if (e.target.closest?.('input,textarea,select') || e.metaKey || e.ctrlKey) return;
            if (e.key === '/') { e.preventDefault(); setPalOpen(true); return; }
            if (e.key === '1') router.get(route('admin.moderation'));
            if (e.key === '2') router.get(route('admin.users'));
        };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, []);

    const go = (name) => () => router.get(route(name));
    const cmds = [
        { group: 'Go to', label: 'Review queue', hint: `${waiting} waiting`, run: go('admin.moderation') },
        { group: 'Go to', label: 'User directory', hint: `${stats.users} users`, run: go('admin.users') },
        { group: 'Go to', label: 'Public course catalog', run: go('catalog.courses') },
        { group: 'Go to', label: 'Public internship catalog', run: go('catalog.internships') },
        ...ranked.map((c) => ({ group: 'Course', label: c.title, hint: `${c.count} enrolled`, run: () => open(c) })),
    ];

    // Short facts, all worked out from the data this page already has
    const per = (a, b) => (b ? (a / b).toFixed(1).replace(/\.0$/, '') : '0');
    const best = signups.length ? signups.reduce((a, s) => (s.count > a.count ? s : a)) : null;
    const facts = [
        ...activity.slice(0, 4).map((a) => a.text),
        ...ranked.slice(0, 5).map((c) => `${c.title}: ${c.count} enrolled`),
        `${stats.users} accounts`,
        `${stats.applications} applications sent`,
    ];
    const tiles = [
        ranked[0] && ['Most popular course', ranked[0].title, `${ranked[0].count} students enrolled`, BookStack],
        roles && roles.teacher > 0 && ['Students per teacher', per(roles.student, roles.teacher), `${roles.student} students, ${roles.teacher} teachers`, Cap],
        best && best.count > 0 && ['Busiest sign-up week', best.label, `${best.count} new accounts`, PaperPlane],
        ranked.length > 0 && ['Average per course', per(enrolled, ranked.length), 'students in each live course', Diploma],
    ].filter(Boolean);
    const TONES = ['#4B45E8', '#1FA396', '#E09B12', '#B4335A', '#8F8BFF'];
    let turn = 0;
    const slices = ranked.slice(0, 4).map((c) => ({ name: c.title, n: c.count }));
    const rest = ranked.slice(4).reduce((a, c) => a + c.count, 0);
    if (rest > 0) slices.push({ name: 'All other courses', n: rest });

    const figures = [
        ['Users', stats.users, '#4B45E8', route('admin.users')],
        ['Live courses', stats.courses, '#0F766E', route('catalog.courses')],
        ['Enrollments', enrolled, '#E09B12'],
        ['Applications', stats.applications, '#B4335A'],
    ];

    return (
        <AppLayout title="Platform overview" bare backdrop={<><Backdrop /><Scenery /></>}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{AX_CSS}{ADM_CSS}{A3_CSS}{CSS}</style>

            <div className="ax nd">
                <Fade>
                    <Hero eyebrow={now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
                        title={`${greet(now.getHours())},`} accent={`${first}.`}
                        text={waiting > 0 ? `${waiting} ${waiting === 1 ? 'item is' : 'items are'} waiting for your decision.` : 'Nothing is waiting for review. Everything is up to date.'}
                        side={ranked.length ? <CourseCity courses={ranked} onOpen={open} /> : <p className="nd-nocity">Your course city appears once a course is published.</p>}>
                        <div className="nd-act">
                            {waiting > 0
                                ? <Link href={route('admin.moderation')} className="adm-btn gold">Review them →</Link>
                                : <Link href={route('admin.users')} className="adm-btn gold">Manage users →</Link>}
                            <button type="button" className="adm-btn onDark" onClick={() => setPalOpen(true)}>Jump to… <kbd>Ctrl K</kbd></button>
                        </div>
                        {ranked.length > 0 && <p className="nd-legend">Each building is a course. The taller it is, the more students.</p>}
                    </Hero>
                </Fade>

                <Fade delay={60}>
                    <div className="nd-figs">
                        {figures.map(([label, value, tone, href]) => {
                            const inner = (<><small>{label}</small><b><CountUp value={value} /></b>{href && <i aria-hidden="true">↗</i>}</>);
                            return href
                                ? <Link key={label} href={href} style={{ '--t': tone }}>{inner}</Link>
                                : <div key={label} style={{ '--t': tone }}>{inner}</div>;
                        })}
                    </div>
                </Fade>

                {facts.length > 2 && <Fade delay={70}><Ticker items={facts} /></Fade>}

                {tiles.length > 0 && (
                    <Fade delay={80}>
                        <div className="adm-tiles nd-tiles">
                            {tiles.map(([label, value, note, Art]) => (
                                <div key={label} className="adm-tile">
                                    <div><small>{label}</small><strong>{value}</strong><p>{note}</p></div>
                                    <div className="art" aria-hidden="true"><Art /></div>
                                </div>
                            ))}
                        </div>
                    </Fade>
                )}

                <div className="nd-two">
                    <Fade delay={90}>
                        <section className="adm-card nd-fill">
                            <h2>Waiting for review</h2>
                            <p className="sub">{waiting > 0 ? 'Hidden from students until you decide.' : 'New submissions show up here.'}</p>
                            {queue.length > 0 ? (
                                <ul className="nd-queue">
                                    {queue.slice(0, 3).map((q) => (
                                        <li key={`${q.kind}${q.id}`}>
                                            <Link href={route('admin.moderation')}>
                                                <span className={q.kind}>{q.kind}</span>
                                                <b>{q.title}</b><small>{q.by}</small><i aria-hidden="true">→</i>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            ) : waiting > 0
                                ? <Link href={route('admin.moderation')} className="adm-btn solid">Open the review queue</Link>
                                : <div className="adm-empty"><b>All clear</b>Nothing to approve right now.</div>}
                        </section>
                    </Fade>

                    <Fade delay={130}>
                        <section className="adm-card nd-fill">
                            <h2>Most followed</h2>
                            <p className="sub">Courses ranked by enrolled students.</p>
                            {ranked.length ? (
                                <>
                                    <ol className="nd-rank">
                                        {shown.map((c, i) => (
                                            <li key={c.id}>
                                                <Link href={route('catalog.course', c.id)}>
                                                    <em>{i + 1}</em><span>{c.title}</span><b>{c.count}</b>
                                                    <u style={{ width: `${(c.count / max) * 100}%`, animationDelay: `${i * 90}ms` }} />
                                                </Link>
                                            </li>
                                        ))}
                                    </ol>
                                    {ranked.length > 5 && <button type="button" className="nd-more" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${ranked.length}`}</button>}
                                </>
                            ) : <div className="adm-empty"><b>No courses yet</b>Approved courses are listed here.</div>}
                        </section>
                    </Fade>
                </div>

                {(signups.length > 0 || rTotal > 0) && (
                    <div className={`nd-two wide${signups.length > 0 && rTotal > 0 ? '' : ' one'}`}>
                        {signups.length > 0 && (
                            <Fade delay={60}>
                                <section className="adm-card nd-fill">
                                    <h2>New users per week</h2>
                                    <p className="sub">{signups.reduce((a, s) => a + s.count, 0)} new in the last {signups.length} weeks. Point at a week to read it.</p>
                                    <Growth data={signups} />
                                </section>
                            </Fade>
                        )}
                        {rTotal > 0 && (
                            <Fade delay={100}>
                                <section className="adm-card nd-fill">
                                    <h2>Who is on Stepwise</h2>
                                    <p className="sub">{rTotal} accounts by role.</p>
                                    <div className="nd-roles">
                                        {Object.entries(ROLE).map(([k, r]) => (
                                            <div key={k} data-sw-keep="1" style={{ background: `linear-gradient(160deg,${r.c1},${r.c2})`, flexGrow: Math.max(roles[k] / rTotal, 0.2) }}>
                                                <b><CountUp value={roles[k]} /></b><span>{r.many}</span>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </Fade>
                        )}
                    </div>
                )}

                <div className={`nd-two wide${activity.length > 0 && enrolled > 0 ? '' : ' one'}`}>
                {activity.length > 0 && (
                    <Fade delay={60}>
                        <section className="adm-card nd-fill">
                            <h2>Latest activity</h2>
                            <p className="sub">Newest first.</p>
                            <ul className="nd-feed">
                                {activity.slice(0, 6).map((a) => (
                                    <li key={a.id}><i style={{ background: DOT[a.kind] || DOT.user }} /><p>{a.text}</p><small>{a.time}</small></li>
                                ))}
                            </ul>
                        </section>
                    </Fade>
                )}
                {enrolled > 0 && (
                    <Fade delay={100}>
                        <section className="adm-card nd-fill">
                            <h2>Where students are</h2>
                            <p className="sub">Share of all enrollments.</p>
                            <div className="nd-pie">
                                <svg viewBox="0 0 120 120" role="img" aria-label={slices.map((s) => `${s.name} ${s.n}`).join(', ')}>
                                    {slices.map((s, i) => {
                                        const share = (s.n / enrolled) * 100;
                                        const at = turn;
                                        turn += share;
                                        return <circle key={s.name} cx="60" cy="60" r="46" fill="none" stroke={TONES[i]} strokeWidth="17" pathLength="100" strokeDasharray={`${Math.max(share - 0.8, 0)} 100`} strokeDashoffset={-at} />;
                                    })}
                                    <text x="60" y="62" textAnchor="middle" className="n">{enrolled}</text>
                                    <text x="60" y="76" textAnchor="middle" className="l">enrolled</text>
                                </svg>
                                <ul>{slices.map((s, i) => <li key={s.name}><i style={{ background: TONES[i] }} /><span>{s.name}</span><b>{Math.round((s.n / enrolled) * 100)}%</b></li>)}</ul>
                            </div>
                        </section>
                    </Fade>
                )}
                </div>
            </div>

            <Palette open={palOpen} onClose={() => setPalOpen(false)} items={cmds} />
        </AppLayout>
    );
}

const CSS = `
.nd{display:grid;gap:1.2rem}.nd>*{min-width:0}
.nd .adm-hero .side{flex:1 1 20rem;max-width:30rem;min-width:0}
.nd-nocity{margin:0;padding:2rem;border-radius:1.2rem;border:2px dashed rgba(255,255,255,.25);text-align:center;color:#D3D6F0}
.nd-act{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.4rem}.ax .nd-act kbd{background:transparent !important;color:#fff;padding:0 .35rem;border-radius:.3rem;border:1px solid rgba(255,255,255,.4);font:500 .66rem 'JetBrains Mono',monospace}
.nd-legend{margin:1.3rem 0 0;font:400 .72rem 'JetBrains Mono',ui-monospace,monospace;color:#B9BEE0}
.nd-figs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-radius:1.5rem;background:#fff;border:1px solid rgba(20,23,58,.1);overflow:hidden}
.nd-figs>*{position:relative;padding:1.3rem 1.5rem;color:${INK};text-decoration:none;border-left:1px solid rgba(20,23,58,.1)}.nd-figs>*:first-child{border-left:0}
.nd-figs>*::after{content:'';position:absolute;left:1.5rem;bottom:0;width:2.4rem;height:5px;border-radius:5px 5px 0 0;background:var(--t);transition:width .35s}
.nd-figs a:hover::after{width:calc(100% - 3rem)}
.nd-figs small{font:600 .66rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#5A5E80}
.nd-figs b{display:block;margin-top:.2rem;font:400 3.4rem/1 'Instrument Serif',Georgia,serif}
.nd-figs i{position:absolute;right:1rem;top:1rem;font-style:normal;color:#5A5E80}
.nd-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.2rem}.nd-two>*{min-width:0}.nd-two.wide{grid-template-columns:1.6fr 1fr}.nd-two.one{grid-template-columns:1fr}
.nd-two>.ax-fade{display:flex;flex-direction:column}.nd-fill{flex:1}
.nd-queue,.nd-rank,.nd-feed{list-style:none;margin:0;padding:0}
.nd-queue{display:grid;gap:.6rem}
.nd-queue a{display:grid;grid-template-columns:auto minmax(0,1fr) auto;column-gap:.9rem;align-items:center;padding:.8rem 1rem;border-radius:1rem;border:1.5px solid rgba(20,23,58,.1);color:${INK};text-decoration:none;transition:transform .25s,border-color .25s}
.nd-queue a:hover{transform:translateX(5px);border-color:#4B45E8}
.nd-queue span{grid-row:span 2;width:4.4rem;padding:.3rem 0;border-radius:.6rem;text-align:center;font:600 .64rem 'JetBrains Mono',monospace;text-transform:uppercase;color:#fff;background:#0F766E}.nd-queue span.offer{background:#B4335A}
.nd-queue b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nd-queue small{grid-column:2;color:#5A5E80;font-size:.78rem}.nd-queue i{grid-column:3;grid-row:1/span 2;font-style:normal;color:#4B45E8}
.nd-rank{display:grid;gap:.35rem}
.nd-rank a{position:relative;display:grid;grid-template-columns:1.6rem minmax(0,1fr) auto;align-items:baseline;gap:.6rem;padding:.45rem .2rem .7rem;color:${INK};text-decoration:none}
.nd-rank em{font:400 1.3rem 'Instrument Serif',Georgia,serif;color:#5A5E80}.nd-rank span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;font-size:.92rem}.nd-rank b{font:700 .85rem 'JetBrains Mono',monospace}
.nd-rank u{position:absolute;left:2.4rem;bottom:.15rem;height:5px;max-width:calc(100% - 2.4rem);border-radius:5px;background:linear-gradient(90deg,#4B45E8,#2EC4B6);transform-origin:left;animation:nd-grow .9s cubic-bezier(.2,.8,.2,1) both;transition:height .2s}
.nd-rank a:hover u{height:8px}
@keyframes nd-grow{from{transform:scaleX(0)}}
.nd-more{margin-top:.6rem;border:0;background:none;padding:0;font-weight:700;color:#4B45E8;cursor:pointer}
.nd-growth{display:block;width:100%;height:auto;overflow:visible}
.nd-growth .ln{stroke-dasharray:1;animation:nd-draw 1.6s .2s ease both}
@keyframes nd-draw{from{stroke-dashoffset:1}}
.nd-growth .w{font:500 12px 'JetBrains Mono',monospace;fill:#8489AE}.nd-growth .v{font:700 15px 'JetBrains Mono',monospace;fill:#6A63F5}
.nd-roles{display:flex;flex-direction:column;gap:.5rem;min-height:14rem;height:calc(100% - 4.4rem)}
.nd-roles div{display:flex;flex-basis:0;align-items:center;justify-content:space-between;gap:1rem;min-height:3.4rem;padding:.4rem 1.2rem;border-radius:1rem;color:#fff}
.nd-roles b{font:400 2.4rem/1 'Instrument Serif',Georgia,serif}.nd-roles div>span:last-child{font:600 .7rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase}
.nd .nd-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}
@media(max-width:800px){.nd .nd-tiles{grid-template-columns:1fr}}
.nd-feed{display:grid;grid-template-columns:1fr}
.nd-pie{display:grid;justify-items:center;gap:1rem}.nd-pie svg{width:11rem;transform:rotate(-90deg);animation:nd-spin 1.200s cubic-bezier(.2,.8,.2,1) both}
.nd-pie text{transform:rotate(90deg);transform-origin:60px 60px}.nd-pie .n{font:400 30px 'Instrument Serif',Georgia,serif;fill:#8489AE}.nd-pie .l{font:600 8px 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;fill:#8489AE}
@keyframes nd-spin{from{transform:rotate(-270deg) scale(.6);opacity:0}}
.nd-pie ul{width:100%;margin:0;padding:0;list-style:none}.nd-pie li{display:flex;align-items:center;gap:.6rem;padding:.3rem 0;font-size:.82rem}.nd-pie li i{width:.7rem;height:.7rem;flex:none;border-radius:.2rem}.nd-pie li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nd-pie li b{font:700 .75rem 'JetBrains Mono',monospace}
.nd-feed li{display:flex;align-items:center;gap:.8rem;padding:.75rem 0;border-bottom:1px solid rgba(20,23,58,.09)}
.nd-feed i{width:.6rem;height:.6rem;flex:none;border-radius:50%}.nd-feed p{flex:1;min-width:0;margin:0;font-size:.9rem}.nd-feed small{font:500 .72rem 'JetBrains Mono',monospace;color:#5A5E80;white-space:nowrap}
@media(max-width:1000px){.nd-two,.nd-two.wide,.nd-feed{grid-template-columns:1fr}.nd-figs{grid-template-columns:repeat(2,minmax(0,1fr))}.nd-figs>*:nth-child(3){border-left:0}.nd-figs>*:nth-child(n+3){border-top:1px solid rgba(20,23,58,.1)}}
@media(prefers-reduced-motion:reduce){.nd-rank u,.nd-growth .ln,.nd-pie svg{animation:none}}
`;
