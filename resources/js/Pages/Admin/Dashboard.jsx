import { useEffect, useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { CountUp } from '@/Components/StudentKit';
import { PlatformGlobe } from '@/Components/Worlds3D';
import { AX_CSS, Backdrop, Board, FONTS, Fade, INK, Palette, useTilt } from '@/Components/AdminKit';

/*  Bento layout. Required props: stats, perCourse.
    Optional props that fill the extra widgets (each one is skipped or replaced by a derived widget when absent):
      queue:    [{ id, kind: 'course'|'offer', title, by }]          what is waiting for review
      activity: [{ id, kind: 'user'|'course'|'offer'|'application', text, time }]
      signups:  [{ label, count }]                                    new users per week, oldest first
      roles:    { student, teacher, admin }                           */
const greet = (h) => (h < 5 ? 'Late night' : h < 12 ? 'Morning' : h < 18 ? 'Afternoon' : 'Evening');
const COLORS = ['#4B45E8', '#FFC857', '#2EC4B6', '#FF8FA3', '#14173A', '#8F8BFF'];
const PATHS = {
    review: 'M5 12l5 5 9-10',
    users: 'M16 19v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1M10 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 19v-1a3 3 0 0 0-2-2.8M16 5.2a3 3 0 0 1 0 5.6',
    book: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 0 2 2h12',
    brief: 'M4 8h16v11H4zM9 8V5h6v3',
    file: 'M7 3h7l5 5v13H7zM14 3v5h5',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-7 8-7s8 3 8 7',
};
const Ico = ({ k }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[k]} /></svg>;
const KIND_ICON = { user: 'user', course: 'book', offer: 'brief', application: 'file' };

function Tile({ href, icon, title, note, badge, hot, tone }) {
    const tilt = useTilt(9);
    return (
        <Link href={href} {...tilt} className={`bn-act${hot ? ' hot' : ''}`} style={{ '--tone': tone }}>
            <span className="glow" aria-hidden="true" />
            <span className="ic"><Ico k={icon} /></span>
            <span className="tx"><b>{title}</b><small>{note}</small></span>
            {badge > 0 && <em className="bdg">{badge}</em>}
            <i className="go" aria-hidden="true">→</i>
        </Link>
    );
}

function Kpi({ icon, label, value, note, fill, tone, grown }) {
    const tilt = useTilt(6);
    return (
        <div {...tilt} className="bn-kpi" style={{ '--tone': tone }}>
            <span className="glow" aria-hidden="true" />
            <div className="hd"><span className="ic"><Ico k={icon} /></span><small>{label}</small></div>
            <b><CountUp value={value} /></b>
            <p>{note}</p>
            <span className="bar"><i style={{ width: grown ? `${Math.max(4, Math.min(100, fill))}%` : 0 }} /></span>
        </div>
    );
}

/** Donut of enrollment share, in sync with the ranked bars. */
function Donut({ items, total, hov, setHov, grown }) {
    const R = 38, C = 2 * Math.PI * R;
    let off = 0;
    return (
        <svg viewBox="0 0 100 100" className="bn-donut" role="img" aria-label="Share of enrollments per course">
            <circle cx="50" cy="50" r={R} className="base" />
            {items.map((c, i) => {
                const len = total ? (c.count / total) * C : 0;
                const seg = (
                    <circle key={c.id} cx="50" cy="50" r={R} className={`seg${hov === c.id ? ' on' : hov ? ' dim' : ''}`} stroke={COLORS[i % COLORS.length]}
                        strokeDasharray={`${grown ? Math.max(len - 1.4, 0) : 0} ${C}`} strokeDashoffset={-off}
                        onPointerEnter={() => setHov(c.id)} onPointerLeave={() => setHov(null)} />
                );
                off += len;
                return seg;
            })}
            <text x="50" y="48" textAnchor="middle" className="n">{total}</text>
            <text x="50" y="60" textAnchor="middle" className="l">enrolled</text>
        </svg>
    );
}

export default function Dashboard({ stats, perCourse, queue = [], activity = [], signups = [], roles = null }) {
    const user = usePage().props?.auth?.user;
    const first = (user?.name || 'there').split(' ')[0];
    const now = new Date();
    const [grown, setGrown] = useState(false);
    const [palOpen, setPalOpen] = useState(false);
    const [hov, setHov] = useState(null);
    const [all, setAll] = useState(false);

    useEffect(() => { const t = setTimeout(() => setGrown(true), 300); return () => clearTimeout(t); }, []);

    const ranked = useMemo(() => [...perCourse].sort((a, b) => b.count - a.count), [perCourse]);
    const max = Math.max(1, ...ranked.map((c) => c.count));
    const total = ranked.reduce((a, c) => a + c.count, 0);
    const shown = all ? ranked : ranked.slice(0, 6);
    const urgent = stats.waiting > 0;
    const per = (a, b) => (b ? (a / b).toFixed(1).replace(/\.0$/, '') : '0');
    const top = ranked[0];
    const low = ranked.length > 1 ? ranked[ranked.length - 1] : null;
    const sMax = Math.max(1, ...signups.map((s) => s.count));
    const rTotal = roles ? roles.student + roles.teacher + roles.admin : 0;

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
        { group: 'Go to', label: 'Review queue', hint: `${stats.waiting} waiting`, run: go('admin.moderation') },
        { group: 'Go to', label: 'User directory', hint: `${stats.users} users`, run: go('admin.users') },
        { group: 'Go to', label: 'Public course catalog', run: go('catalog.courses') },
        { group: 'Go to', label: 'Public internship catalog', run: go('catalog.internships') },
        ...ranked.map((c) => ({ group: 'Course', label: c.title, hint: `${c.count} enrolled`, run: () => router.get(route('catalog.course', c.id)) })),
    ];
    const dock = [
        { label: 'Review queue', badge: urgent ? stats.waiting : null, href: route('admin.moderation'), hot: urgent, d: PATHS.review },
        { label: 'Users', href: route('admin.users'), d: PATHS.users },
        { label: 'Course catalog', href: route('catalog.courses'), d: PATHS.book },
        { label: 'Internships', href: route('catalog.internships'), d: PATHS.brief },
        { label: 'Jump to (Ctrl K)', run: () => setPalOpen(true), d: PATHS.search },
    ];

    const pulse = [
        top && ['Most popular', `${top.title}`, `${top.count} enrolled`],
        low && ['Least popular', `${low.title}`, `${low.count} enrolled`],
        ['Average per course', `${per(total, ranked.length)} enrollments`, `${ranked.length} courses with students`],
        ['Applications', `${per(stats.applications, stats.courses)} per course`, `${stats.applications} in total`],
        top && total > 0 && ['Top course share', `${Math.round((top.count / total) * 100)}% of all enrollments`, 'concentration'],
    ].filter(Boolean);

    return (
        <AppLayout title="Platform overview" bare backdrop={<Backdrop />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{AX_CSS}{CSS}</style>

            <div className="ax">
                <Fade><p className="ax-eye"><span>Admin</span>{now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}<span className="hint">Press <kbd>Ctrl K</kbd> to jump anywhere</span></p></Fade>

                {/* Row 1: the verdict and the shortcuts */}
                <div className="bn-grid">
                    <Fade delay={50} className="c12">
                        <section className={`ad-stage${urgent ? '' : ' ok'}`} data-sw-keep="" aria-live="polite">
                            <div className="ad-copy">
                                <p className="k">{greet(now.getHours())}, {first}.{urgent ? ' You have' : ''}</p>
                                {urgent ? <Board text={String(stats.waiting)} label={`${stats.waiting} waiting`} /> : <Board text="all clear" label="All clear" />}
                                <p className="s">{urgent
                                    ? <>{stats.waiting === 1 ? 'item' : 'items'} waiting for your approval. Courses and offers stay hidden from students until you decide.</>
                                    : 'Nothing is waiting for you. Everything submitted has been reviewed.'}</p>
                                {queue.length > 0 && (
                                    <ul className="q" aria-label="Waiting for review">
                                        {queue.slice(0, 3).map((q) => (
                                            <li key={`${q.kind}${q.id}`}>
                                                <Link href={route('admin.moderation')}>
                                                    <span className="kd">{q.kind === 'course' ? 'Course' : 'Offer'}</span>
                                                    <b>{q.title}</b><small>{q.by}</small><i aria-hidden="true">→</i>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                {urgent
                                    ? <Link href={route('admin.moderation')} className="ad-go hot">Open the review queue <i>→</i></Link>
                                    : <Link href={route('admin.users')} className="ad-go">Manage users <i>→</i></Link>}
                            </div>
                            <div className="ad-3d">
                                <PlatformGlobe roles={roles} users={stats.users} />
                                <ul className="ad-legend">
                                    {(roles ? [['Students', roles.student, '#2EC4B6'], ['Teachers', roles.teacher, '#FFC857'], ['Admins', roles.admin, '#FF8FA3']] : [['Accounts', stats.users, '#2EC4B6']])
                                        .map(([l, v, c]) => <li key={l}><i style={{ background: c }} /><b>{v}</b>{l}</li>)}
                                </ul>
                            </div>
                        </section>
                    </Fade>

                    <div className="bn-acts c12">
                        <Fade delay={90}><Tile href={route('admin.moderation')} icon="review" title="Review queue" note={urgent ? `${stats.waiting} waiting` : 'Nothing waiting'} badge={stats.waiting} hot={urgent} tone="#FFC857" /></Fade>
                        <Fade delay={130}><Tile href={route('admin.users')} icon="users" title="Users" note={`${stats.users} accounts`} tone="#C9F0EA" /></Fade>
                        <Fade delay={170}><Tile href={route('catalog.courses')} icon="book" title="Courses" note={`${stats.courses} live`} tone="#E0E3FF" /></Fade>
                        <Fade delay={210}><Tile href={route('catalog.internships')} icon="brief" title="Internships" note="Browse offers" tone="#FFD3DC" /></Fade>
                    </div>
                </div>

                {/* Row 2: numbers */}
                <div className="bn-kpis">
                    <Fade delay={60}><Kpi icon="users" label="Users" value={stats.users} note={roles ? `${roles.student} students · ${roles.teacher} teachers` : 'Registered accounts'} fill={100} tone="#4B45E8" grown={grown} /></Fade>
                    <Fade delay={110}><Kpi icon="book" label="Live courses" value={stats.courses} note={`${per(total, stats.courses)} enrollments each on average`} fill={Math.min(100, stats.courses * 8)} tone="#2EC4B6" grown={grown} /></Fade>
                    <Fade delay={160}><Kpi icon="file" label="Applications" value={stats.applications} note={`${per(stats.applications, stats.users)} per user`} fill={Math.min(100, stats.applications)} tone="#FF8FA3" grown={grown} /></Fade>
                    <Fade delay={210}><Kpi icon="review" label="Enrollments" value={total} note={`across ${ranked.length} ${ranked.length === 1 ? 'course' : 'courses'}`} fill={Math.min(100, total)} tone="#FFC857" grown={grown} /></Fade>
                </div>

                {/* Row 3: courses and pulse */}
                <div className="bn-grid">
                    <Fade delay={60} className="c7">
                        <section className="bn-card">
                            <header className="hd"><h2>Where students are</h2><p>{total} enrollments</p></header>
                            {ranked.length ? (
                                <div className="bn-share">
                                    <Donut items={ranked} total={total} hov={hov} setHov={setHov} grown={grown} />
                                    <ol className="bars">
                                        {shown.map((c, i) => (
                                            <li key={c.id} className={hov === c.id ? 'on' : hov ? 'dim' : ''} onPointerEnter={() => setHov(c.id)} onPointerLeave={() => setHov(null)}>
                                                <Link href={route('catalog.course', c.id)}>
                                                    <i className="dot" style={{ background: COLORS[ranked.indexOf(c) % COLORS.length] }} />
                                                    <span className="nm">{c.title}</span>
                                                    <span className="tr"><u style={{ width: grown ? `${(c.count / max) * 100}%` : 0, background: COLORS[ranked.indexOf(c) % COLORS.length], transitionDelay: `${i * 70}ms` }} /></span>
                                                    <b>{c.count}</b>
                                                </Link>
                                            </li>
                                        ))}
                                    </ol>
                                    {ranked.length > 6 && <button type="button" className="ax-more" onClick={() => setAll((a) => !a)}>{all ? 'Show fewer' : `Show all ${ranked.length}`}</button>}
                                </div>
                            ) : <div className="ax-none"><h3>No enrollments yet</h3><p>When students join a published course, it shows up here.</p></div>}
                        </section>
                    </Fade>

                    <Fade delay={110} className="c5">
                        <section className="bn-card">
                            <header className="hd"><h2>{activity.length ? 'Recent activity' : 'Platform pulse'}</h2><p>{activity.length ? 'latest events' : 'at a glance'}</p></header>
                            {activity.length ? (
                                <ul className="bn-feed">
                                    {activity.slice(0, 6).map((a, i) => (
                                        <li key={a.id} style={{ '--i': i }}>
                                            <span className="ic" style={{ background: ['#E0E3FF', '#C9F0EA', '#FFE29A', '#FFD3DC'][i % 4] }}><Ico k={KIND_ICON[a.kind] || 'user'} /></span>
                                            <p>{a.text}</p><small>{a.time}</small>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <ul className="bn-pulse">
                                    {pulse.map(([k, v, n], i) => (
                                        <li key={k} style={{ '--i': i }}><small>{k}</small><b>{v}</b><span>{n}</span></li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </Fade>
                </div>

                {/* Row 4: growth and people */}
                <div className="bn-grid">
                    {signups.length > 0 && <Fade delay={60} className="c7">
                        <section className="bn-card">
                            <header className="hd"><h2>{signups.length ? 'New users per week' : 'Everything connected'}</h2><p>{signups.length ? `${signups.reduce((a, s) => a + s.count, 0)} in ${signups.length} weeks` : 'live numbers'}</p></header>
                            {signups.length ? (
                                <div className="bn-chart" role="img" aria-label="New users per week">
                                    {signups.map((s, i) => (
                                        <div key={s.label} className="col" title={`${s.label}: ${s.count}`}>
                                            <b>{s.count}</b>
                                            <span className="b"><i style={{ height: grown ? `${Math.max(6, (s.count / sMax) * 100)}%` : '0%', transitionDelay: `${i * 70}ms`, background: i === signups.length - 1 ? '#4B45E8' : '#C9CCF6' }} /></span>
                                            <small>{s.label}</small>
                                        </div>
                                    ))}
                                </div>
                            ) : null}
                        </section>
                    </Fade>}

                    <Fade delay={110} className={signups.length ? 'c5' : 'c12'}>
                        <section className="bn-card">
                            <header className="hd"><h2>{roles ? 'Who is here' : 'Shortcuts'}</h2><p>{roles ? `${rTotal} accounts` : 'keyboard'}</p></header>
                            {roles ? (
                                <>
                                    <div className="bn-roles" role="img" aria-label="Accounts by role">
                                        {[['Students', roles.student, '#2EC4B6'], ['Teachers', roles.teacher, '#FFC857'], ['Admins', roles.admin, '#FF8FA3']].map(([l, v, c]) => (
                                            <i key={l} style={{ flexGrow: Math.max(v, 0.2), background: c, width: grown ? undefined : 0 }} title={`${l}: ${v}`} />
                                        ))}
                                    </div>
                                    <dl className="bn-legend">
                                        {[['Students', roles.student, '#2EC4B6'], ['Teachers', roles.teacher, '#FFC857'], ['Admins', roles.admin, '#FF8FA3']].map(([l, v, c]) => (
                                            <div key={l}><dt><i style={{ background: c }} />{l}</dt><dd>{v}</dd></div>
                                        ))}
                                    </dl>
                                </>
                            ) : null}
                            <ul className="bn-keys">
                                {[['Ctrl K', 'Jump anywhere'], ['/', 'Open the palette'], ['1', 'Review queue'], ['2', 'Users']].map(([k, d]) => <li key={k}><kbd>{k}</kbd><span>{d}</span></li>)}
                            </ul>
                        </section>
                    </Fade>
                </div>

            </div>
            <Palette open={palOpen} onClose={() => setPalOpen(false)} items={cmds} />
        </AppLayout>
    );
}

const CSS = `
.ax-verdict{--rx:0deg;--ry:0deg;--mx:50%;--my:50%;position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:1.6rem;min-height:27rem;padding:1.8rem 2rem;border-radius:1.4rem;background:${INK};color:#FBF6EA;overflow:hidden;transform:perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .25s ease-out}
.ax-verdict::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:2px;background:conic-gradient(from var(--ang),transparent 0 62%,#FFC857 82%,#4B45E8 100%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:ax-spin 6s linear infinite;pointer-events:none}
@keyframes ax-spin{to{--ang:360deg}}
.glow{position:absolute;inset:0;pointer-events:none;border-radius:inherit;opacity:0;transition:opacity .3s;background:radial-gradient(18rem circle at var(--mx) var(--my),rgba(255,200,87,.22),transparent 60%)}
.ax-verdict:hover .glow,.ax-ring:hover .glow{opacity:1}
.ax-verdict .k{margin:0;font:500 .85rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.05em;color:#C4C9E6}
.ax-verdict .s{margin:0;max-width:30rem;font-size:1.05rem;line-height:1.5;color:#DDE0F2}.ax-verdict .act{margin-top:1.2rem}
.ax-verdict.ok{background:#C9F0EA;color:${INK}}.ax-verdict.ok::before{display:none}.ax-verdict.ok .k,.ax-verdict.ok .s{color:#0B524C}.ax-verdict.ok .glow{background:radial-gradient(18rem circle at var(--mx) var(--my),rgba(255,255,255,.5),transparent 60%)}
.ax-more{margin-top:.9rem;border:0;border-bottom:2px solid ${INK};background:transparent;padding:0 0 .1rem;font:600 .88rem Inter,ui-sans-serif,system-ui,sans-serif;color:${INK};cursor:pointer}
.ax-marq{margin-top:2.2rem;overflow:hidden;border-block:1px solid rgba(20,23,58,.2);padding:.8rem 0;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.ax-marq>div{display:flex;width:max-content;animation:ax-mq 38s linear infinite}.ax-marq:hover>div{animation-play-state:paused}
.ax-marq span{display:flex}.ax-marq em{display:flex;align-items:baseline;gap:.6rem;margin-right:2.6rem;font:600 1.4rem Inter,ui-sans-serif,system-ui,sans-serif;font-style:normal;white-space:nowrap}.ax-marq em b{font:500 .8rem 'JetBrains Mono',ui-monospace,monospace;color:#4B45E8}
@keyframes ax-mq{to{transform:translateX(-50%)}}
.ax-none{padding:2.4rem;border-radius:1.2rem;border:2px dashed rgba(20,23,58,.3);background:rgba(255,255,255,.6)}.ax-none h3{margin:0;font:400 2.12rem 'Instrument Serif',Georgia,serif}.ax-none p{margin:.4rem 0 0;color:#5A5E80}
.glow{position:absolute;inset:0;pointer-events:none;border-radius:inherit;opacity:0;transition:opacity .3s;background:radial-gradient(18rem circle at var(--mx) var(--my),rgba(255,200,87,.22),transparent 60%)}
.bn-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:1rem;margin-bottom:1rem}.bn-grid>.c7{grid-column:span 7}.bn-grid>.c5{grid-column:span 5}.bn-grid>.c12{grid-column:1/-1}.bn-grid>*{min-width:0}
.bn-grid>.c7>*,.bn-grid>.c5>*,.bn-grid>.c12>.bn-verdict{height:100%}.bn-grid>.c7,.bn-grid>.c5,.bn-grid>.c12.ax-fade{display:grid}
.ax-fade.c7,.ax-fade.c5,.ax-fade.c12{display:grid}
.glow{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s}
.bn-verdict{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:center;column-gap:3rem;row-gap:1rem;min-height:0}
.bn-verdict .row{border:0;padding:0;margin:0;display:flex;align-items:center;justify-content:flex-start;flex-wrap:nowrap;gap:2rem}
.bn-verdict .side{max-width:19rem;display:grid;gap:.9rem}.bn-verdict .side .s{margin:0}
.bn-verdict .q{position:relative;z-index:2;display:grid;gap:.45rem;margin:0;padding:0 0 0 2.2rem;list-style:none;border-left:1px dashed rgba(251,246,234,.25)}
.bn-verdict .q a{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:.8rem;padding:.55rem .8rem;border-radius:.8rem;background:rgba(255,255,255,.07);color:#FBF6EA;text-decoration:none;transition:background .2s,transform .25s}
.bn-verdict .q a:hover{background:rgba(255,255,255,.15);transform:translateX(5px)}
.bn-verdict .q .kd{padding:.12rem .5rem;border-radius:.35rem;background:#FFC857;color:#14173A;font:600 .64rem 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase}
.bn-verdict .q b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bn-verdict .q small{font:400 .72rem 'JetBrains Mono',monospace;color:#C4C9E6}.bn-verdict .q i{font-style:normal;color:#FFC857}
.bn-acts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.9rem}.bn-acts>*{display:grid}
.bn-act{--rx:0deg;--ry:0deg;--mx:50%;--my:50%;position:relative;overflow:hidden;display:flex;align-items:center;gap:1rem;padding:.9rem 1.1rem;border-radius:1.2rem;background:#fff;border:2px solid ${INK};color:${INK};text-decoration:none;box-shadow:4px 4px 0 var(--tone);transform:perspective(800px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .2s ease-out,box-shadow .25s,background .25s}
.bn-act:hover{box-shadow:7px 7px 0 var(--tone);background:color-mix(in srgb,var(--tone) 22%,#fff)}.bn-act:hover .glow{opacity:1}.bn-act .glow{background:radial-gradient(10rem circle at var(--mx) var(--my),rgba(255,255,255,.7),transparent 60%)}
.bn-act .ic,.bn-kpi .ic{display:grid;place-items:center;width:2.6rem;height:2.6rem;border-radius:.8rem;background:rgba(255,255,255,.65);border:2px solid ${INK}}
.bn-act .ic{flex:none;width:3rem;height:3rem;background:var(--tone);position:relative}
.bn-act .tx{display:grid;gap:.15rem;min-width:0;flex:1;position:relative}
.bn-act b{font:400 1.45rem/1.05 'Instrument Serif',Georgia,serif}
.bn-act .go{font-style:normal;font-size:1.3rem;transition:transform .3s;position:relative}.bn-act:hover .go{transform:translateX(5px)}
.bn-act .bdg{position:relative;min-width:1.7rem;padding:.12rem .5rem;border-radius:999px;background:${INK};color:#FFC857;font:600 .8rem 'JetBrains Mono',monospace;text-align:center;font-style:normal}
.bn-act svg,.bn-kpi svg,.bn-feed svg{width:1.25rem;height:1.25rem;fill:none;stroke:${INK};stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.bn-act.hot .bdg{animation:bn-pulse 1.8s ease-in-out infinite}@keyframes bn-pulse{50%{transform:scale(1.18)}}
.bn-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem;margin-bottom:1rem}.bn-kpis>*{display:grid}.bn-kpis>*>*{height:100%}
.bn-kpi{--rx:0deg;--ry:0deg;--mx:50%;--my:50%;position:relative;overflow:hidden;display:grid;gap:.5rem;align-content:start;padding:1.2rem 1.3rem;border-radius:1.3rem;background:#fff;border:1px solid rgba(20,23,58,.12);transform:perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .2s ease-out,box-shadow .3s}
.bn-kpi:hover{box-shadow:0 20px 30px -24px rgba(20,23,58,.6)}.bn-kpi:hover .glow{opacity:1}.bn-kpi .glow{background:radial-gradient(11rem circle at var(--mx) var(--my),color-mix(in srgb,var(--tone) 35%,transparent),transparent 60%)}
.bn-kpi .hd{display:flex;align-items:center;gap:.7rem}.bn-kpi .ic{background:var(--tone);width:2.3rem;height:2.3rem}.bn-kpi .hd small{font:500 .72rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#5A5E80}
.bn-kpi>b{font:400 4rem/.95 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}.bn-kpi p{margin:0;font-size:.85rem;color:#484E76}
.bn-kpi .bar{height:.4rem;border-radius:9px;background:rgba(20,23,58,.1);overflow:hidden}.bn-kpi .bar i{display:block;height:100%;border-radius:9px;background:var(--tone);transition:width 1.1s cubic-bezier(.2,.8,.2,1)}
.bn-card{position:relative;padding:1.4rem 1.5rem;border-radius:1.4rem;background:rgba(255,255,255,.86);border:1px solid rgba(20,23,58,.12)}
.bn-card .hd{display:flex;align-items:baseline;justify-content:space-between;gap:1rem;margin-bottom:1.1rem}.bn-card .hd h2{margin:0;font:400 clamp(1.9rem,3.2vw,2.5rem)/1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}.bn-card .hd p{margin:0;font:400 .76rem 'JetBrains Mono',monospace;color:#5A5E80}
.bn-card{display:flex;flex-direction:column}.bn-share{flex:1;align-content:center;display:grid;grid-template-columns:11rem minmax(0,1fr);gap:1.6rem;align-items:center}.bn-share .ax-more{grid-column:1/-1;justify-self:start}
.bn-donut{width:100%;transform:rotate(-90deg)}.bn-donut .base{fill:none;stroke:rgba(20,23,58,.08);stroke-width:14}
.bn-donut .seg{fill:none;stroke-width:14;transition:stroke-dasharray 1.1s cubic-bezier(.2,.8,.2,1),opacity .25s,stroke-width .25s;cursor:pointer}.bn-donut .seg.on{stroke-width:17}.bn-donut .seg.dim{opacity:.3}
.bn-donut text{transform:rotate(90deg);transform-origin:50% 50%;fill:${INK}}.bn-donut .n{font:400 22px 'Instrument Serif',serif}.bn-donut .l{font:500 6px 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;fill:#5A5E80}
.bars{display:grid;gap:.35rem;margin:0;padding:0;list-style:none}
.bars li{transition:opacity .25s,transform .25s}.bars li.dim{opacity:.4}.bars li.on{transform:translateX(5px)}
.bars a{display:grid;grid-template-columns:.7rem minmax(6rem,11rem) minmax(0,1fr) 2rem;align-items:center;gap:.7rem;padding:.4rem 0;color:${INK};text-decoration:none}
.bars .dot{width:.7rem;height:.7rem;border-radius:3px}.bars .nm{font-size:.92rem;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bars .tr{height:.7rem;border-radius:9px;background:rgba(20,23,58,.08);overflow:hidden}.bars .tr u{display:block;height:100%;border-radius:9px;transition:width 1s cubic-bezier(.2,.8,.2,1)}.bars b{font:500 .85rem 'JetBrains Mono',monospace;text-align:right}
.bn-feed,.bn-pulse{display:grid;gap:.2rem;margin:0;padding:0;list-style:none}
.bn-feed li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:.8rem;padding:.65rem 0;border-bottom:1px dashed rgba(20,23,58,.15);animation:bn-in .5s calc(var(--i) * 70ms) cubic-bezier(.2,.9,.25,1) both}
.bn-feed li:last-child{border:0}.bn-feed .ic{display:grid;place-items:center;width:2.3rem;height:2.3rem;border-radius:50%}.bn-feed p{margin:0;font-size:.92rem;line-height:1.35;overflow-wrap:anywhere}.bn-feed small{font:400 .7rem 'JetBrains Mono',monospace;color:#5A5E80;white-space:nowrap}
.bn-pulse li{display:grid;gap:.05rem;padding:.7rem 0 .7rem 1rem;border-left:4px solid var(--c,#4B45E8);animation:bn-in .5s calc(var(--i) * 70ms) cubic-bezier(.2,.9,.25,1) both}
.bn-pulse li:nth-child(4n+2){--c:#FFC857}.bn-pulse li:nth-child(4n+3){--c:#2EC4B6}.bn-pulse li:nth-child(4n){--c:#FF8FA3}
.bn-pulse small{font:500 .7rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#5A5E80}.bn-pulse b{font:400 1.45rem/1.1 'Instrument Serif',serif;overflow-wrap:anywhere}.bn-pulse span{font-size:.82rem;color:#484E76}
@keyframes bn-in{from{opacity:0;transform:translateY(10px)}}
.bn-chart{display:flex;align-items:flex-end;gap:.7rem;height:14rem}.bn-chart .col{display:grid;grid-template-rows:auto 1fr auto;flex:1;gap:.3rem;height:100%;text-align:center}
.bn-chart .col b{font:500 .75rem 'JetBrains Mono',monospace}.bn-chart .b{display:flex;align-items:flex-end;border-radius:.6rem;background:rgba(20,23,58,.05)}.bn-chart .b i{width:100%;border-radius:.6rem;transition:height 1s cubic-bezier(.2,.8,.2,1)}
.bn-chart small{font:400 .66rem 'JetBrains Mono',monospace;color:#5A5E80}
.bn-conn{display:grid;grid-template-columns:repeat(4,1fr);gap:.7rem}.bn-conn .n{display:grid;gap:.2rem;justify-items:center;padding:1.2rem .5rem;border-radius:1rem;background:#FBF6EA;border:1px solid rgba(20,23,58,.12);color:${INK};text-decoration:none;animation:bn-in .5s calc(var(--i) * 80ms) both;transition:transform .25s,box-shadow .25s}.bn-conn a.n:hover{transform:translateY(-4px);box-shadow:4px 4px 0 ${INK}}
.bn-conn b{font:400 2.6rem/1 'Instrument Serif',serif}.bn-conn span{font:500 .7rem 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#5A5E80}
.bn-roles{display:flex;gap:4px;height:2.2rem;margin-bottom:.9rem}.bn-roles i{min-width:.6rem;border-radius:.7rem;flex-basis:0;transition:flex-grow 1s cubic-bezier(.2,.8,.2,1)}
.bn-legend{display:grid;gap:.3rem;margin:0 0 1rem}.bn-legend>div{display:flex;justify-content:space-between;font-size:.9rem}.bn-legend dt{display:flex;align-items:center;gap:.5rem}.bn-legend dt i{width:.7rem;height:.7rem;border-radius:3px}.bn-legend dd{margin:0;font:500 .85rem 'JetBrains Mono',monospace}
.bn-keys{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin:0;padding:0;list-style:none}.bn-keys li{display:flex;align-items:center;gap:.6rem;font-size:.82rem;color:#484E76}
.bn-keys kbd{padding:.15rem .5rem;border-radius:.4rem;border:1.5px solid ${INK};background:#fff;box-shadow:0 2px 0 ${INK};font:600 .72rem 'JetBrains Mono',monospace;color:${INK}}
.ax-more{margin-top:.2rem}
@media(max-width:1100px){.bn-verdict .row{flex-wrap:wrap}.bn-grid>.c7,.bn-grid>.c5{grid-column:1/-1}.bn-acts{grid-template-columns:1fr 1fr}.bn-verdict{grid-template-columns:1fr}.bn-verdict .q{padding:1rem 0 0;border-left:0;border-top:1px dashed rgba(251,246,234,.25)}.bn-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:700px){.bn-share{grid-template-columns:1fr}.bn-donut{max-width:10rem;margin:0 auto}.bn-acts{grid-template-columns:1fr}.bn-verdict{grid-template-columns:1fr}.bn-verdict .q{padding:1rem 0 0;border-left:0;border-top:1px dashed rgba(251,246,234,.25)}.bars a{grid-template-columns:.7rem minmax(0,1fr) 2rem}.bars .tr{display:none}.bn-conn{grid-template-columns:1fr 1fr}.bn-kpi>b{font-size:3.2rem}.bn-verdict .q a{grid-template-columns:auto minmax(0,1fr) auto}.bn-verdict .q small{display:none}.ax-eye .hint{display:none}}
@media(prefers-reduced-motion:reduce){.bn-feed li,.bn-pulse li,.bn-conn .n,.bn-act.hot .bdg{animation:none}}
.ad-stage{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);border-radius:2.2rem;background:radial-gradient(55% 80% at 76% 45%,#2D2A78 0,transparent 70%),radial-gradient(40% 60% at 0% 0%,#3A2350 0,transparent 70%),#0F1236;color:#FBF6EA;box-shadow:0 40px 60px -45px rgba(20,23,58,.8)}
.ad-copy{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:.9rem;min-width:0;padding:2rem 0 2rem 2.4rem}
.ad-copy .k{margin:0;font:600 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#FFC857}
.ad-stage .board{font-size:clamp(5rem,9vw,7.5rem)}.ad-stage.ok .board{font-size:clamp(2.2rem,4vw,3.4rem)}
.ad-stage .fl{background:#1E2350;color:#A9A4FF}.ad-stage.ok .fl{background:#1E2350;color:#6FE0D4}
.ad-copy .s{max-width:27rem;margin:0;line-height:1.55;color:#C9CBE6}
.ad-copy .q{align-self:stretch;display:grid;gap:.45rem;margin:0;padding:0;list-style:none}
.ad-copy .q a{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:.8rem;padding:.55rem .8rem;border-radius:.8rem;background:rgba(255,255,255,.07);color:#FBF6EA;text-decoration:none;transition:background .2s,transform .2s}
.ad-copy .q a:hover{background:rgba(255,255,255,.15);transform:translateX(5px)}
.ad-copy .q .kd{padding:.12rem .5rem;border-radius:.35rem;background:#FFC857;color:#14173A;font:600 .64rem 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase}
.ad-copy .q b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ad-copy .q small{font:400 .72rem 'JetBrains Mono',monospace;color:#C4C9E6}.ad-copy .q i{font-style:normal;color:#FFC857}
.ad-go{display:inline-flex;align-items:center;gap:.6rem;margin-top:.2rem;padding:.75rem 1.25rem;border-radius:999px;background:#FBF6EA;color:#14173A;font-weight:600;font-size:.9rem;text-decoration:none}
.ad-go i{font-style:normal}.ad-go.hot{background:#FFC857}
html[data-theme="dark"] .ad-go{background:#FBF6EA;color:#14173A}html[data-theme="dark"] .ad-go.hot{background:#FFC857}
html[data-theme="dark"] .ad-stage .fl{background:#1E2350;color:#A9A4FF}
.ad-3d{position:relative;height:30rem;min-width:0}
.ad-legend{position:absolute;left:0;right:0;bottom:.8rem;display:flex;justify-content:center;flex-wrap:wrap;gap:1.2rem;margin:0;padding:0;list-style:none;font-size:.78rem;color:#C9CBE6;pointer-events:none}
.ad-legend li{display:flex;align-items:center;gap:.4rem}.ad-legend i{width:.55rem;height:.55rem;border-radius:50%}.ad-legend b{color:#fff}
@media(max-width:860px){.ad-copy .q small{display:none}.ad-copy .q a{grid-template-columns:auto minmax(0,1fr) auto}.ad-stage{grid-template-columns:1fr}.ad-copy{padding:1.6rem 1.4rem 0}.ad-3d{height:22rem}}
`;
