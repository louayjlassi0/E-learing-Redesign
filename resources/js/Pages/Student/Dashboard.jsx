import { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { CourseArt, DT_CSS, toneOf } from '@/Components/DetailKit';
import { Arrow, Backdrop, CountUp, FONTS, Plane, RK_CSS, Rv, cx, useSeen } from '@/Components/RoomKit';
import { Badges, Methods, SC_CSS, StudyDesk } from '@/Components/StudyCorner';

const SPINES = [['#4B45E8', '#2F2AA8'], ['#0F9C8E', '#0A6E64'], ['#D9506B', '#A3344C'], ['#C07A12', '#8A5608'], ['#3A4178', '#242A55']];

const QUOTES = [
    ['A journey of a thousand miles begins with a single step.', 'Lao Tzu'],
    ['The expert in anything was once a beginner.', 'Helen Hayes'],
    ['It does not matter how slowly you go as long as you do not stop.', 'Confucius'],
    ['Well begun is half done.', 'Aristotle'],
    ['The beautiful thing about learning is that no one can take it away from you.', 'B. B. King'],
];

const STATUS = { pending: ['In review', '#FFC857'], accepted: ['Accepted', '#2EC4B6'], rejected: ['Declined', '#FF8FA3'] };

function greeting() {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/* The hero: every course you joined is a book on the shelf. Pick one to pull it out. */
function Shelf({ first, enrolled }) {
    const resume = enrolled.find((c) => c.progress < 100) || enrolled[0];
    const [id, setId] = useState(resume?.id);
    const cur = enrolled.find((c) => c.id === id) || resume;
    const pct = cur ? Math.max(0, Math.min(100, Number(cur.progress) || 0)) : 0;

    return (
        <section className="sh" data-sw-keep="1">
            <span className="sh-lamp" aria-hidden="true"><i /></span>
            <header>
                <p>{greeting()}</p>
                <h1>Welcome back, <em>{first}.</em></h1>
            </header>

            <div className="sh-room">
                <div className="sh-case">
                    <div className="sh-books" role="group" aria-label="Your courses">
                        {enrolled.map((c, i) => {
                            const [face, side] = SPINES[i % SPINES.length];
                            const height = 13 + ((c.title.length * 7 + i * 5) % 4) * 0.9;
                            return (
                                <button key={c.id} type="button" className={cx('sh-book', cur?.id === c.id && 'on')} aria-pressed={cur?.id === c.id}
                                    aria-label={`${c.title}, ${c.progress}% done`} onClick={() => setId(c.id)}
                                    style={{ height: `${height}rem`, '--f': face, '--s': side, animationDelay: `${i * 90}ms` }}>
                                    <span className="spine">
                                        <i className="fill" style={{ height: `${c.progress}%` }} />
                                        <b>{c.title}</b>
                                        <small>{c.progress >= 100 ? '✓' : `${c.progress}%`}</small>
                                    </span>
                                    <span className="top" /><span className="side" />
                                    {c.progress >= 100 && <span className="cap" aria-hidden="true">🎓</span>}
                                </button>
                            );
                        })}
                        <Link href={route('catalog.courses')} className="sh-add" aria-label="Find another course"><b>+</b><span>New book</span></Link>
                        <span className="sh-plant" aria-hidden="true"><i /><i /><i /><b /></span>
                    </div>
                    <div className="sh-plank" aria-hidden="true" />
                </div>

                <div className="sh-page">
                    {cur ? (
                        <div key={cur.id} className="in">
                            <small>{pct >= 100 ? 'Finished' : pct > 0 ? 'Bookmarked' : 'Not opened yet'}</small>
                            <h2>{cur.title}</h2>
                            <p>with {cur.teacher}</p>
                            <div className="sh-pct"><b>{pct}<i>%</i></b><span className="bar"><i style={{ width: `${pct}%` }} /></span></div>
                            <Link href={route('student.course', cur.id)} className="rk-btn gold">{pct >= 100 ? 'Review course' : pct > 0 ? 'Continue reading' : 'Start reading'} <Arrow /></Link>
                        </div>
                    ) : (
                        <div className="in">
                            <small>Empty shelf</small>
                            <h2>Put your first book here</h2>
                            <p>Join a course and it appears on your shelf, with a bookmark that moves as you learn.</p>
                            <Link href={route('catalog.courses')} className="rk-btn gold">Browse courses <Arrow /></Link>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

/* Week of lessons and a quote, written on a chalkboard. */
function Board({ activity }) {
    const [ref, seen] = useSeen(0.2);
    const [i, setI] = useState(Math.floor(Date.now() / 86400000) % QUOTES.length);
    useEffect(() => {
        const t = setInterval(() => setI((n) => (n + 1) % QUOTES.length), 9000);
        return () => clearInterval(t);
    }, []);
    const days = activity?.days || [];
    const max = Math.max(1, ...days.map((d) => d.count));
    const total = days.reduce((n, d) => n + d.count, 0);

    return (
        <Rv className={cx('bd', !activity && 'solo')}>
            {activity && (
                <div className="bd-week" ref={ref}>
                    <h3>This week <span>{total} lesson{total === 1 ? '' : 's'} · {activity.streak || 0} day streak</span></h3>
                    <div className="bd-days">
                        {days.map((d, n) => (
                            <div key={d.label + n} className={cx(n === days.length - 1 && 'now')}>
                                <span><i style={{ height: seen ? `${d.count ? Math.max(16, (d.count / max) * 100) : 4}%` : '0%', transitionDelay: `${n * 80}ms` }}><b>{d.count || ''}</b></i></span>
                                <small>{d.label}</small>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            <button type="button" className="bd-quote" onClick={() => setI((n) => (n + 1) % QUOTES.length)} title="Next quote">
                <span key={i}><b>“{QUOTES[i][0]}”</b><small>{QUOTES[i][1]}</small></span>
            </button>
            <span className="bd-chalk" aria-hidden="true"><i /><i /><i /></span>
        </Rv>
    );
}

export default function Dashboard({ stats, enrolled, courses, offers, applications, activity = null }) {
    const user = usePage().props.auth.user;
    const first = (user.name || '').split(' ')[0];
    const done = enrolled.filter((c) => c.progress >= 100).length;
    const notes = [
        ['Courses', stats.courses, '', `${done} finished`, '#FFE58F', -3],
        ['Average progress', stats.progress, '%', 'across your shelf', '#BFF0E8', 2],
        ['Applications', stats.applications, '', 'sent to companies', '#DCD9FF', -1.5],
        ['Accepted', stats.accepted, '', stats.accepted ? 'well done' : 'the first is coming', '#FFD3DD', 3],
    ];

    return (
        <AppLayout title="Your dashboard" bare backdrop={<Backdrop />}>
            <Head title="Your dashboard"><link rel="stylesheet" href={FONTS} /></Head>
            <style>{DT_CSS.replace(/\.dt\{[^}]*\}/, '')}{RK_CSS + CSS + SC_CSS}</style>

            <div className="rk">
                <Shelf first={first} enrolled={enrolled} />

                <ul className="nt">
                    {notes.map(([label, n, suffix, sub, color, tilt], i) => (
                        <Rv as="li" key={label} delay={i * 80}>
                            <div data-sw-keep="1" style={{ background: color, '--r': `${tilt}deg` }}>
                                <span>{label}</span><b><CountUp value={Number(n) || 0} suffix={suffix} /></b><small>{sub}</small>
                            </div>
                        </Rv>
                    ))}
                </ul>

                <StudyDesk owner={user.id || user.name} />

                <Board activity={activity} />

                <Badges enrolled={enrolled} stats={stats} />

                <div className="rk-head"><h2>Your <em>tickets</em></h2><Link href={route('student.applications')} className="rk-more">All applications <Arrow /></Link></div>
                {applications.length ? (
                    <div className="tk">
                        {applications.map((a, i) => {
                            const [label, color] = STATUS[a.status] || STATUS.pending;
                            return (
                                <Rv key={a.id} delay={i * 90}>
                                    <Link href={route('applications.show', a.id)} className="tk-one">
                                        <span className="main"><small>Application</small><b>{a.title}</b><em>{a.company}</em></span>
                                        <span className="stub" data-sw-keep="1" style={{ background: color }}><Plane /><b>{label}</b></span>
                                    </Link>
                                </Rv>
                            );
                        })}
                    </div>
                ) : (
                    <Rv className="rk-none"><b>No tickets yet</b><span>Apply to an internship and it shows up here.</span><Link href={route('catalog.internships')} className="rk-btn">See internships <Arrow /></Link></Rv>
                )}

                {courses.length > 0 && (
                    <>
                        <div className="rk-head"><h2>Add to your <em>shelf</em></h2><Link href={route('catalog.courses')} className="rk-more">All courses <Arrow /></Link></div>
                        <div className="nx">
                            {courses.map((c, i) => {
                                const [, dark, light] = toneOf(c.category);
                                return (
                                    <Rv key={c.id} delay={i * 100}>
                                        <Link href={route('catalog.course', c.id)} className="nx-one">
                                            <span className="nx-book" data-sw-keep="1" style={{ background: `linear-gradient(90deg,rgba(0,0,0,.3) 0 8px,transparent 12px),linear-gradient(150deg,${light},${dark} 75%)` }}>
                                                {c.cover ? <img src={c.cover} alt="" /> : <CourseArt category={c.category} />}
                                            </span>
                                            <b>{c.title}</b>
                                            <small>{c.teacher} · {c.lessons} lessons{c.rating ? ` · ★ ${c.rating}` : ''}</small>
                                        </Link>
                                    </Rv>
                                );
                            })}
                        </div>
                    </>
                )}

                <Methods />

                <div className="rk-head"><h2>Now <em>boarding</em></h2><Link href={route('catalog.internships')} className="rk-more">All offers <Arrow /></Link></div>
                <Rv className="dp">
                    <div className="dp-row head" aria-hidden="true"><span>Company</span><span>Role</span><span>Where</span><span>Mode</span></div>
                    {offers.length ? offers.map((o, i) => (
                        <Link key={o.id} href={route('catalog.internship', o.id)} className="dp-row" style={{ animationDelay: `${i * 120}ms` }}>
                            <span className="co">{o.company}</span><span className="role">{o.title}</span><span>{o.location}</span><span className="md">{o.mode}</span>
                        </Link>
                    )) : <p className="dp-empty">Nothing new right now. You have applied to every open offer.</p>}
                </Rv>
            </div>
        </AppLayout>
    );
}

const CSS = `
.sh{position:relative;overflow:clip;padding:2rem 2rem 1.8rem;border-radius:2rem;background:radial-gradient(120% 100% at 20% 0%,#2D3288,#11153A 70%);color:#FBF6EA}
.sh header p{font:600 .68rem 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#FFC857}
.rk .sh h1{margin:.4rem 0 0;font:400 clamp(2.4rem,4.4vw,4rem)/1 'Instrument Serif',serif;color:#FBF6EA}.rk .sh h1 em{color:#A9A4FF}
.sh-lamp{position:absolute;right:28%;top:0;width:2px;height:2.6rem;background:#8B90B8;transform-origin:top;animation:sh-swing 6s ease-in-out infinite}
.sh-lamp::after{content:'';position:absolute;left:-1.3rem;bottom:-1.1rem;width:2.7rem;height:1.3rem;border-radius:2.7rem 2.7rem 0 0;background:#FFC857}
.sh-lamp i{position:absolute;left:-9rem;top:3.6rem;width:18rem;height:20rem;background:linear-gradient(rgba(255,214,120,.22),transparent);clip-path:polygon(43% 0,57% 0,100% 100%,0 100%);pointer-events:none}
@keyframes sh-swing{0%,100%{rotate:3deg}50%{rotate:-3deg}}
.sh-room{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 18rem;gap:1.6rem;align-items:end;margin-top:1.4rem}
.sh-case{min-width:0}
.sh-books{display:flex;align-items:flex-end;gap:14px;height:19rem;padding:2.4rem 1rem 0;overflow-x:auto;overflow-y:hidden;perspective:900px;perspective-origin:50% 20%;scrollbar-width:thin}
.sh-book{--d:44px;position:relative;flex:none;width:3.6rem;padding:0;border:0;background:none;cursor:pointer;transform-style:preserve-3d;transform:rotateY(-16deg);transition:transform .45s cubic-bezier(.3,1.4,.4,1);animation:sh-drop .7s cubic-bezier(.3,1.3,.5,1) backwards}
@keyframes sh-drop{from{translate:0 -70px;opacity:0}}
.sh-book:hover{transform:translateY(-10px) rotateY(-24deg)}
.sh-book.on{transform:translateY(-22px) rotateY(-38deg);margin-right:1.2rem}
.sh-book>span{position:absolute;display:block}
.sh-book .spine{inset:0;overflow:hidden;border-radius:3px;background:var(--f);box-shadow:inset 0 0 14px rgba(0,0,0,.3)}
.sh-book .spine::before,.sh-book .spine::after{content:'';position:absolute;left:0;right:0;height:5px;background:rgba(255,233,170,.8)}.sh-book .spine::before{top:1.9rem}.sh-book .spine::after{bottom:.7rem}
.sh-book .fill{position:absolute;left:0;right:0;bottom:0;background:rgba(255,255,255,.2);border-top:2px solid #FFE9AA}
.sh-book b{position:absolute;left:50%;top:50%;translate:-50% -46%;writing-mode:vertical-rl;max-height:calc(100% - 4.2rem);overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font:400 1.15rem 'Instrument Serif',serif;color:#fff}
.sh-book small{position:absolute;left:0;right:0;top:.45rem;text-align:center;font:700 .66rem 'JetBrains Mono',monospace;color:#fff}
.sh-book .top{left:0;right:0;top:0;height:var(--d);transform-origin:top;transform:rotateX(-90deg);background:repeating-linear-gradient(0deg,#FFFDF6 0 2px,#D9D0BA 2px 3px)}
.sh-book .side{top:0;bottom:0;left:100%;width:var(--d);transform-origin:left;transform:rotateY(90deg);background:var(--s)}
.sh-book .cap{left:50%;top:-2.2rem;translate:-50% 0;font-size:1.6rem}
.sh-book:focus-visible .spine{outline:3px solid #FFC857}
.sh-add{flex:none;display:grid;place-content:center;justify-items:center;gap:.3rem;width:4.6rem;height:11rem;border:2px dashed rgba(251,246,234,.35);border-radius:.6rem;color:#C9CCEA;text-decoration:none;transition:border-color .2s,transform .2s}.sh-add:hover{border-color:#FFC857;transform:translateY(-6px)}.sh-add b{font:400 2rem 'Instrument Serif',serif}.sh-add span{font-size:.66rem;text-align:center}
.sh-plant{flex:none;position:relative;width:5rem;height:8rem;margin-left:auto}.sh-plant b{position:absolute;left:1rem;bottom:0;width:3rem;height:2.6rem;border-radius:.3rem .3rem 1.2rem 1.2rem;background:#D9775A}
.sh-plant i{position:absolute;left:2.1rem;bottom:2.2rem;width:1rem;height:4.6rem;border-radius:100% 0 100% 0;background:#2EC4B6;transform-origin:bottom;animation:sh-leaf 5s ease-in-out infinite}
.sh-plant i:nth-child(2){rotate:-36deg;height:3.6rem;background:#1FA396;animation-delay:-1.6s}.sh-plant i:nth-child(3){rotate:36deg;height:3.9rem;background:#4FD6C9;animation-delay:-3s}
@keyframes sh-leaf{50%{transform:rotate(6deg)}}
.sh-plank{height:16px;border-radius:4px;background:linear-gradient(#9A6B41,#6B4527);box-shadow:0 18px 22px -10px rgba(0,0,0,.6)}
.sh-page{min-height:17rem;padding:1.4rem 1.4rem 1.5rem;border-radius:.4rem 1.2rem 1.2rem .4rem;background:linear-gradient(90deg,#E6DEC9,#FFFDF6 9%);color:#14173A;box-shadow:6px 6px 0 #D9D0BA,12px 12px 0 rgba(0,0,0,.25)}
.sh-page .in{display:flex;flex-direction:column;align-items:flex-start;gap:.5rem;animation:sh-turn .45s ease both;transform-origin:left}
@keyframes sh-turn{from{opacity:0;transform:perspective(600px) rotateY(-35deg)}}
.sh-page small{font:600 .62rem 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#4B45E8}.rk .sh-page h2{font-size:2rem;line-height:1.05;overflow-wrap:anywhere;color:#14173A}.sh-page p{font-size:.85rem;color:#5A5E80;line-height:1.5}
.sh-pct{display:flex;align-items:center;gap:.8rem;width:100%;margin:.4rem 0 .6rem}.sh-pct b{font:400 2.8rem/1 'Instrument Serif',serif}.sh-pct b i{font-size:1.3rem}.sh-pct .bar{flex:1;height:.6rem;border-radius:99px;background:#E6DEC9;overflow:hidden}.sh-pct .bar i{display:block;height:100%;border-radius:99px;background:#4B45E8;animation:sh-grow .9s ease both}
@keyframes sh-grow{from{width:0}}

.nt{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.1rem;margin:1.8rem 0 0;padding:0;list-style:none}
.nt li>div{position:relative;height:100%;padding:1.5rem 1.1rem 1.1rem;color:#14173A;rotate:var(--r);box-shadow:0 14px 18px -12px rgba(20,23,58,.55);border-radius:3px 3px 1.4rem 3px;transition:rotate .25s,translate .25s}
.nt li>div:hover{rotate:0deg;translate:0 -6px}
.nt li>div::before{content:'';position:absolute;left:50%;top:-.45rem;width:1rem;height:1rem;margin-left:-.5rem;border-radius:50%;background:radial-gradient(circle at 35% 35%,#FF9AAE,#C2415A 70%);box-shadow:0 5px 5px -2px rgba(0,0,0,.4)}
.nt li>div>span{display:block;font:600 .62rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase}.nt b{display:block;margin:.3rem 0 .1rem;font:400 3.2rem/1 'Instrument Serif',serif}.nt small{font-size:.76rem;opacity:.75}

.bd{position:relative;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:2rem;margin-top:2rem;padding:1.5rem 1.8rem 2rem;border-radius:1rem;border:10px solid #8A5E39;background:radial-gradient(90% 120% at 30% 0%,#2F5D50,#1C3D34);color:#F3F1E4}
.bd.solo{grid-template-columns:1fr}
.bd h3{font-size:1.7rem;color:#F3F1E4}.bd h3 span{display:block;font:400 .7rem 'JetBrains Mono',monospace;color:#C3D8CF}
.bd-days{display:flex;gap:.7rem;height:8rem;margin-top:.9rem}.bd-days>div{flex:1;display:flex;flex-direction:column;align-items:center;gap:.4rem}.bd-days span{flex:1;display:flex;align-items:flex-end;width:100%;border-bottom:2px solid rgba(243,241,228,.5)}
.bd-days i{position:relative;display:block;width:100%;border:2px solid #F3F1E4;border-bottom:0;border-radius:6px 6px 0 0;background:repeating-linear-gradient(-45deg,rgba(243,241,228,.55) 0 2px,transparent 2px 7px);transition:height .9s cubic-bezier(.3,1.3,.5,1)}
.bd-days .now i{border-color:#FFE58F;background:repeating-linear-gradient(-45deg,rgba(255,229,143,.8) 0 2px,transparent 2px 6px)}
.bd-days b{position:absolute;left:0;right:0;top:-1.3rem;text-align:center;font:700 .72rem 'JetBrains Mono',monospace}.bd-days small{font:400 .68rem 'JetBrains Mono',monospace;color:#C3D8CF}
.bd-quote{align-self:center;padding:0;border:0;background:none;color:inherit;text-align:left;cursor:pointer}.bd-quote>span{display:block;animation:bd-write 1.4s ease both}
.bd-quote b{display:block;font:italic 400 1.7rem/1.25 'Instrument Serif',serif}.bd-quote small{display:block;margin-top:.6rem;font:600 .68rem 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#FFE58F}
@keyframes bd-write{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.bd-chalk{position:absolute;right:2rem;bottom:-9px;display:flex;gap:.4rem}.bd-chalk i{width:2.2rem;height:.55rem;border-radius:2px;background:#fff}.bd-chalk i:nth-child(2){background:#FFE58F}.bd-chalk i:nth-child(3){background:#FFB3C1;width:1.4rem}

.tk{display:grid;grid-template-columns:repeat(auto-fit,minmax(17rem,1fr));gap:1rem}
.tk-one{display:flex;min-height:6.5rem;color:#14173A;text-decoration:none;filter:drop-shadow(0 8px 10px rgba(20,23,58,.14));transition:transform .25s}.tk-one:hover{transform:translateY(-5px) rotate(-1deg)}
.tk-one .main{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;padding:1rem 1.2rem;background:#fff;border-radius:1rem 0 0 1rem;border-right:2px dashed rgba(20,23,58,.25)}
.tk-one small{font:600 .58rem 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#5A5E80}.tk-one .main b{font:400 1.45rem/1.15 'Instrument Serif',serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tk-one em{font-size:.8rem;font-style:normal;color:#5A5E80}
.tk-one .stub{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.4rem;width:6rem;border-radius:0 1rem 1rem 0;color:#14173A}.tk-one .stub svg{width:1.6rem}.tk-one .stub b{font:700 .62rem 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase}
.rk-none{display:grid;justify-items:center;gap:.5rem;padding:1.8rem;border:2px dashed rgba(20,23,58,.2);border-radius:1.2rem;text-align:center}.rk-none b{font:400 1.6rem 'Instrument Serif',serif}.rk-none span{font-size:.85rem;color:#5A5E80}

.nx{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.2rem}
.nx-one{display:flex;flex-direction:column;align-items:center;gap:.35rem;padding:.6rem;text-align:center;color:#14173A;text-decoration:none;perspective:700px}
.nx-book{display:grid;place-items:center;width:8.5rem;height:11rem;margin-bottom:.6rem;overflow:hidden;border-radius:4px 10px 10px 4px;box-shadow:7px 0 0 -1px #EFE8D6,9px 12px 20px -6px rgba(20,23,58,.5);transform:rotateY(-18deg);transition:transform .4s cubic-bezier(.3,1.4,.4,1)}
.nx-one:hover .nx-book{transform:rotateY(8deg) translateY(-8px)}.nx-book .dt-art{width:6.5rem}.nx-book img{width:100%;height:100%;object-fit:cover}
.nx-one b{font:400 1.3rem/1.15 'Instrument Serif',serif}.nx-one small{font-size:.75rem;color:#5A5E80}

.dp{overflow:hidden;padding:.6rem;border-radius:1.2rem;background:#0E1230;color:#F3F1E4}
.dp-row{display:grid;grid-template-columns:1.1fr 1.6fr 1fr .7fr;gap:.8rem;align-items:center;padding:.85rem .9rem;border-bottom:1px solid rgba(255,255,255,.09);font:600 .76rem 'JetBrains Mono',monospace;text-transform:uppercase;color:#F3F1E4;text-decoration:none;animation:dp-flip .6s both}
.dp-row span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dp-row .co{color:#FFC857}.dp-row .md{justify-self:start;padding:.15rem .5rem;border-radius:4px;background:rgba(46,196,182,.2);color:#6FE3D6}
.dp-row:not(.head):hover{background:rgba(255,255,255,.08)}.dp-row.head{color:#8F95C4;font-size:.6rem;letter-spacing:.14em}
@keyframes dp-flip{from{opacity:0;transform:rotateX(-80deg)}}
.dp-empty{padding:1.2rem;font-size:.85rem;color:#C4C9E6}

html[data-theme="dark"] .sh-page{background:linear-gradient(90deg,#E6DEC9,#FFFDF6 9%) !important;color:#14173A !important;box-shadow:6px 6px 0 #B9B19C !important}
html[data-theme="dark"] .rk .sh-page h2,html[data-theme="dark"] .sh-pct b{color:#14173A !important}
html[data-theme="dark"] .sh-page p{color:#5A5E80 !important}html[data-theme="dark"] .sh-page small{color:#4B45E8 !important}
html[data-theme="dark"] .sh-pct .bar{background:#E6DEC9 !important}
html[data-theme="dark"] .sh-plank{background:linear-gradient(#9A6B41,#6B4527) !important}
html[data-theme="dark"] .bd{border-color:#8A5E39 !important}
html[data-theme="dark"] .bd-days span{border-bottom-color:rgba(243,241,228,.5) !important}
html[data-theme="dark"] .bd-days i{border-color:#F3F1E4 !important;background:repeating-linear-gradient(-45deg,rgba(243,241,228,.55) 0 2px,transparent 2px 7px) !important}
html[data-theme="dark"] .bd-days .now i{border-color:#FFE58F !important;background:repeating-linear-gradient(-45deg,rgba(255,229,143,.8) 0 2px,transparent 2px 6px) !important}
html[data-theme="dark"] .bd-chalk i:nth-child(2){background:#FFE58F !important}
html[data-theme="dark"] .bd-chalk i:nth-child(3){background:#FFB3C1 !important}
html[data-theme="dark"] .nt li>div{color:#14173A !important}
html[data-theme="dark"] .bd-chalk i:nth-child(1){background:#F3F1E4 !important}

@media(max-width:1180px){.sh-room{grid-template-columns:1fr}.sh-page{min-height:0}}
@media(max-width:800px){.nt{grid-template-columns:repeat(2,minmax(0,1fr))}.bd{grid-template-columns:1fr}.nx{grid-template-columns:1fr}.sh{padding:1.3rem}.sh-lamp,.sh-plant{display:none}.dp-row{grid-template-columns:1fr 1.3fr}.dp-row span:nth-child(n+3){display:none}}
@media(prefers-reduced-motion:reduce){.sh-book,.sh-page .in,.sh-pct .bar i,.sh-lamp,.sh-plant i,.bd-quote>span,.dp-row{animation:none}}
`;
