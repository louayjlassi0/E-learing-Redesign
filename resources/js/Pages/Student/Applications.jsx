import { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Arrow, Backdrop, CountUp, FONTS, Plane, RK_CSS, Rv, cx } from '@/Components/RoomKit';

const ST = {
    pending: { label: 'In review', color: '#FFC857', at: 50, note: 'The teacher has it. Say hello in the conversation.' },
    accepted: { label: 'Accepted', color: '#2EC4B6', at: 100, note: 'You were accepted. Congratulations!' },
    rejected: { label: 'Declined', color: '#FF8FA3', at: 100, note: 'Not this time. Another flight is waiting.' },
};
const st = (s) => ST[s] || ST.pending;

const FILTERS = [['all', 'All flights', '#8F8BFF'], ['pending', 'In review', '#FFC857'], ['accepted', 'Accepted', '#2EC4B6'], ['rejected', 'Declined', '#FF8FA3']];

const TIPS = [
    ['Attach your CV', 'Applications with a CV get read first.'],
    ['Write to the teacher', 'A short message shows you care.'],
    ['Apply to several offers', 'Do not wait for one answer before the next.'],
    ['Finish a course first', 'A certificate backs up your skills.'],
];

/* One application, drawn as a ticket: the plane shows how far it has got. */
function Ticket({ a, i, onWithdraw }) {
    const s = st(a.status);
    const done = a.status !== 'pending';
    return (
        <Rv delay={Math.min(i, 5) * 80} as="li">
            <article className={cx('fl', a.status)}>
                <div className="fl-main">
                    <header>
                        <span className="logo">{(a.company || '?').charAt(0).toUpperCase()}</span>
                        <div><h3>{a.title}</h3><p>{a.company}</p></div>
                        <dl><div><dt>Applied</dt><dd>{a.date}</dd></div><div><dt>CV</dt><dd>{a.hasCv ? 'Attached' : 'None'}</dd></div></dl>
                    </header>

                    <div className="fl-path" style={{ '--at': `${s.at}%`, '--c': s.color }} role="img" aria-label={`Status: ${s.label}`}>
                        <span className="line"><i data-sw-keep="1" /></span>
                        <span className="plane"><Plane /></span>
                        {['Sent', 'Review', done ? s.label : 'Decision'].map((label, n) => (
                            <span key={label} className={cx('stop', (n * 50) <= s.at && 'hit')} style={{ left: `${n * 50}%` }}><i /><small>{label}</small></span>
                        ))}
                    </div>

                    <footer>
                        <p>{s.note}</p>
                        <Link href={route('applications.show', a.id)} className="rk-btn">Conversation <Arrow /></Link>
                        {a.status === 'pending' && <button type="button" className="rk-btn line" onClick={() => onWithdraw(a)}>Withdraw</button>}
                    </footer>
                </div>
                <div className="fl-stub" data-sw-keep="1" style={{ background: s.color }}>
                    <span className="stamp">{s.label}</span>
                    <small>Flight SW-{String(a.id).padStart(3, '0')}</small>
                </div>
            </article>
        </Rv>
    );
}

export default function Applications({ applications }) {
    const [filter, setFilter] = useState('all');
    const [q, setQ] = useState('');
    const [sort, setSort] = useState('newest');

    const withdraw = (a) => {
        if (confirm('Withdraw this application?')) router.delete(route('student.withdraw', a.id), { preserveScroll: true });
    };

    const count = useMemo(() => {
        const c = { all: applications.length, pending: 0, accepted: 0, rejected: 0 };
        applications.forEach((a) => { if (c[a.status] != null) c[a.status] += 1; });
        return c;
    }, [applications]);
    const decided = count.accepted + count.rejected;
    const rate = decided ? Math.round((count.accepted / decided) * 100) : 0;

    const list = useMemo(() => {
        const s = q.trim().toLowerCase();
        const r = applications.filter((a) => (filter === 'all' || a.status === filter) && (!s || `${a.title} ${a.company}`.toLowerCase().includes(s)));
        if (sort === 'oldest') return [...r].reverse();
        if (sort === 'company') return [...r].sort((a, b) => a.company.localeCompare(b.company));
        return r;
    }, [applications, filter, q, sort]);

    return (
        <AppLayout title="My applications" bare backdrop={<Backdrop />}>
            <Head title="My applications"><link rel="stylesheet" href={FONTS} /></Head>
            <style>{RK_CSS + CSS}</style>

            <div className="rk">
                <section className="sky" data-sw-keep="1">
                    <span className="deco" aria-hidden="true"><i className="c1" /><i className="c2" /><i className="c3" /><Plane className="p1" /></span>
                    <div className="sky-top">
                        <div>
                            <p>Flight tracker</p>
                            <h1>My <em>applications.</em></h1>
                        </div>
                        <Link href={route('catalog.internships')} className="rk-btn gold">Book a new flight <Arrow /></Link>
                    </div>

                    <div className="gates" role="group" aria-label="Filter by status">
                        {FILTERS.map(([key, label, color]) => (
                            <button key={key} type="button" aria-pressed={filter === key} className={cx(filter === key && 'on')} style={{ '--c': color }} onClick={() => setFilter(key)}>
                                <b><CountUp value={count[key]} /></b><span>{label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="rate">
                        <span>{decided ? `${count.accepted} of ${decided} answers were a yes` : 'No answers yet'}</span>
                        <i><b style={{ width: `${rate}%` }} /></i>
                        <span>{rate}%</span>
                    </div>
                </section>

                {applications.length > 0 && (
                    <div className="tools">
                        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search role or company" aria-label="Search applications" />
                        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
                            <option value="newest">Newest first</option>
                            <option value="oldest">Oldest first</option>
                            <option value="company">Company A to Z</option>
                        </select>
                    </div>
                )}

                {list.length ? (
                    <ul className="flights" key={`${filter}|${sort}`}>
                        {list.map((a, i) => <Ticket key={a.id} a={a} i={i} onWithdraw={withdraw} />)}
                    </ul>
                ) : (
                    <Rv className="none">
                        <Plane />
                        <h2>{applications.length ? 'No flight matches' : 'No flights booked yet'}</h2>
                        <p>{applications.length ? 'Try another word or another gate.' : 'Apply to an internship offer and follow it here, step by step.'}</p>
                        {applications.length
                            ? <button type="button" className="rk-btn" onClick={() => { setFilter('all'); setQ(''); }}>Show everything</button>
                            : <Link href={route('catalog.internships')} className="rk-btn">Find internships <Arrow /></Link>}
                    </Rv>
                )}

                <div className="rk-head"><h2>Before <em>take-off</em></h2></div>
                <ul className="tips">
                    {TIPS.map(([t, d], i) => <Rv as="li" key={t} delay={i * 80}><div><b>{i + 1}</b><h3>{t}</h3><p>{d}</p></div></Rv>)}
                </ul>
            </div>
        </AppLayout>
    );
}

const CSS = `
.sky{position:relative;overflow:clip;padding:2rem 2rem 1.6rem;border-radius:2rem;background:linear-gradient(175deg,#11153A 0%,#2D3288 75%,#5A55C8 100%);color:#FBF6EA}
.sky>div{position:relative}
.sky .deco{position:absolute;inset:0;pointer-events:none}
.sky .deco i{position:absolute;left:-16rem;width:13rem;height:3rem;border-radius:99px;background:rgba(255,255,255,.09);box-shadow:3rem -1.3rem 0 .3rem rgba(255,255,255,.07);animation:sky-cloud 46s linear infinite}
.sky .c1{top:16%}.sky .c2{top:56%;animation-delay:-22s!important;animation-duration:62s!important}.sky .c3{top:82%;animation-delay:-38s!important}
@keyframes sky-cloud{to{transform:translateX(110vw)}}
.sky .p1{position:absolute;left:-3rem;top:9%;width:2.2rem;color:#FFC857;animation:sky-fly 15s linear infinite}
@keyframes sky-fly{to{transform:translate(90vw,-6rem)}}
.sky-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:1rem}
.sky-top p{font:600 .68rem 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:#FFC857}
.rk .sky h1{margin-top:.4rem;font:400 clamp(2.6rem,4.8vw,4.4rem)/1 'Instrument Serif',serif;color:#FBF6EA}.rk .sky h1 em{color:#B9B5FF}
.gates{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.7rem;margin-top:1.6rem}
.gates button{display:flex;flex-direction:column;align-items:flex-start;gap:.2rem;padding:.9rem 1.1rem;border:0;border-bottom:5px solid var(--c);border-radius:.9rem;background:rgba(7,9,32,.62);color:#FBF6EA;cursor:pointer;transition:transform .2s,background .2s}
.gates button:hover{transform:translateY(-4px)}
.gates b{font:700 2.2rem/1 'JetBrains Mono',monospace;color:var(--c)}.gates button>span:last-child{font:600 .66rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase}
.gates button.on{background:#FBF6EA;color:#14173A}.gates button.on b{color:#14173A}
.rate{display:flex;align-items:center;gap:.9rem;margin-top:1.1rem;font:600 .7rem 'JetBrains Mono',monospace;color:#D3D6F0}
.rate i{flex:1;height:.5rem;border-radius:99px;background:rgba(255,255,255,.16);overflow:hidden}.rate b{display:block;height:100%;background:#2EC4B6;transition:width 1s ease}

.tools{display:flex;flex-wrap:wrap;gap:.7rem;margin-top:1.3rem}
.tools input,.tools select{padding:.65rem 1.1rem;border:1.5px solid rgba(20,23,58,.14);border-radius:999px;background:#fff;font-size:.86rem;color:#14173A}
.tools input{flex:1;min-width:12rem}.tools select{padding-right:2.4rem}

.flights{display:grid;gap:1.2rem;margin:1.3rem 0 0;padding:0;list-style:none}
.fl{display:grid;grid-template-columns:minmax(0,1fr) 9rem;filter:drop-shadow(0 12px 14px rgba(20,23,58,.14));transition:transform .25s}.fl:hover{transform:translateY(-4px)}
.fl-main{min-width:0;padding:1.3rem 1.5rem 1.2rem;border-radius:1.4rem 0 0 1.4rem;background:#fff}
.fl-main header{display:flex;align-items:center;gap:1rem;flex-wrap:wrap}
.fl .logo{display:grid;place-items:center;flex:none;width:3rem;height:3rem;border-radius:.9rem;background:#4B45E8;color:#fff;font:400 1.6rem 'Instrument Serif',serif}
.fl-main header>div{flex:1;min-width:8rem}.fl h3{font-size:1.7rem;line-height:1.1;overflow-wrap:anywhere}.fl header p{font-size:.85rem;color:#5A5E80}
.fl dl{display:flex;gap:1.4rem;margin:0}.fl dt{font:600 .56rem 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#5A5E80}.fl dd{margin:.15rem 0 0;font-size:.82rem;font-weight:700}
.fl-path{position:relative;height:3.6rem;margin:1.1rem 2rem .2rem}
.fl-path .line{position:absolute;left:0;right:0;top:.7rem;border-top:3px dashed rgba(20,23,58,.18)}
.fl-path .line i{position:absolute;left:0;top:-3px;height:3px;width:var(--at);background:var(--c);animation:fl-draw 1.6s cubic-bezier(.5,0,.2,1) both}
@keyframes fl-draw{from{width:0}}
.fl-path .stop{position:absolute;top:0;translate:-50% 0;display:flex;flex-direction:column;align-items:center;gap:.45rem}
.fl-path .stop i{width:1.1rem;height:1.1rem;margin-top:.2rem;border-radius:50%;background:#fff;border:3px solid rgba(20,23,58,.2)}
.fl-path .stop.hit i{border-color:var(--c);background:var(--c)}
.fl-path small{font:600 .62rem 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#5A5E80;white-space:nowrap}
.fl-path .plane{position:absolute;z-index:1;top:-.1rem;left:var(--at);width:1.9rem;margin-left:-.95rem;color:#14173A;animation:fl-go 1.6s cubic-bezier(.5,0,.2,1) both,fl-bob 2.4s 1.6s ease-in-out infinite}
.fl-path .plane svg{display:block;width:100%}
@keyframes fl-go{from{left:0}}@keyframes fl-bob{50%{translate:0 -4px}}
.fl footer{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem}.fl footer p{flex:1;min-width:12rem;font-size:.85rem;color:#3C4068}
.fl-stub{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.9rem;padding:1rem .6rem;border-radius:0 1.4rem 1.4rem 0;border-left:3px dashed rgba(20,23,58,.35);color:#14173A}
.fl-stub .stamp{padding:.35rem .6rem;border:3px double #14173A;border-radius:.4rem;font:700 .72rem 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase;rotate:-12deg;animation:fl-stamp .5s 1.4s cubic-bezier(.3,1.6,.5,1) both}
@keyframes fl-stamp{from{opacity:0;scale:2.2}}
.fl-stub small{font:600 .6rem 'JetBrains Mono',monospace;letter-spacing:.06em;text-align:center}

.none{display:grid;justify-items:center;gap:.6rem;margin-top:1.3rem;padding:2.6rem 1.5rem;border:2px dashed rgba(20,23,58,.2);border-radius:1.6rem;text-align:center}
.none>svg{width:3rem;color:#4B45E8;rotate:-20deg}.none h2{font-size:2rem}.none p{font-size:.9rem;color:#5A5E80}
.tips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem;margin:0;padding:0;list-style:none}
.tips li>div{height:100%;padding:1.1rem;border-radius:1.2rem;background:#fff;box-shadow:0 0 0 1px rgba(20,23,58,.1)}
.tips b{display:grid;place-items:center;width:2rem;height:2rem;border-radius:50%;background:#FFC857;color:#14173A;font:400 1.1rem 'Instrument Serif',serif}.tips h3{margin-top:.6rem;font-size:1.25rem;line-height:1.15}.tips p{margin-top:.25rem;font-size:.8rem;color:#5A5E80;line-height:1.5}

html[data-theme="dark"] .gates button.on{background:#FBF6EA !important;color:#14173A !important}
html[data-theme="dark"] .gates button.on b{color:#14173A !important}
html[data-theme="dark"] .fl-path .stop.hit i{background:var(--c) !important;border-color:var(--c) !important}
html[data-theme="dark"] .fl-stub{color:#14173A !important;border-left-color:rgba(20,23,58,.35) !important}
html[data-theme="dark"] .fl-stub .stamp{border-color:#14173A !important}
html[data-theme="dark"] .tips b{background:#FFC857 !important;color:#14173A !important}

@media(max-width:900px){.tips{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){.sky{padding:1.3rem}.gates{grid-template-columns:repeat(2,minmax(0,1fr))}.fl{grid-template-columns:1fr}.fl-main{border-radius:1.2rem 1.2rem 0 0;padding:1.1rem}.fl-stub{flex-direction:row;justify-content:space-between;padding:.8rem 1.1rem;border-radius:0 0 1.2rem 1.2rem;border-left:0;border-top:3px dashed rgba(20,23,58,.35)}.tips{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.sky .deco{display:none}.fl-path .plane,.fl-path .line i,.fl-stub .stamp{animation:none}}
`;
