import { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { AX_CSS, Backdrop, Board, Dock, FONTS, Fade, INK, useTilt } from '@/Components/AdminKit';

const TONE = { course: '#C9F0EA', offer: '#FFC857' };

function Slab() {
    return (
        <div className="mo-3d" aria-hidden="true">
            <div className="spin">
                {[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ '--i': i }} />)}
            </div>
        </div>
    );
}

function Face({ it, busy, onDecide }) {
    const tilt = useTilt(7);
    return (
        <article {...tilt} className="dk-card" style={{ '--tone': TONE[it.kind] }}>
            <span className="glow" aria-hidden="true" />
            <div className="top">
                <span className="ltr">{it.letter}</span>
                <span className="kind">{it.kind === 'course' ? 'Course' : 'Internship offer'}</span>
            </div>
            <h3>{it.title}</h3>
            <p className="meta">{it.meta}</p>
            <div className="chips">{it.chips.map((c) => <span key={c}>{c}</span>)}</div>
            <div className="act">
                <button type="button" className="ax-btn sm danger" disabled={busy} onClick={() => onDecide('reject')}>Reject</button>
                <Link href={it.preview} className="ax-btn sm ghost">Preview</Link>
                <button type="button" className="ax-btn sm ok" disabled={busy} onClick={() => onDecide('approve')}>Approve</button>
            </div>
        </article>
    );
}

export default function Moderation({ courses, offers }) {
    const [gone, setGone] = useState({});
    const [leaving, setLeaving] = useState({});
    const [tab, setTab] = useState('all');
        const [done, setDone] = useState(0);

    const all = useMemo(() => [
        ...courses.map((c) => ({ key: `c${c.id}`, id: c.id, kind: 'course', title: c.title, letter: (c.category || c.title || '?').charAt(0),
            meta: `by ${c.teacher}`, chips: [c.category, `${c.lessons} lessons`].filter(Boolean), preview: route('catalog.course', c.id), route: 'admin.courses.review' })),
        ...offers.map((o) => ({ key: `o${o.id}`, id: o.id, kind: 'offer', title: o.title, letter: (o.company || o.title || '?').charAt(0),
            meta: `${o.company}`, chips: [`posted by ${o.poster}`], preview: route('catalog.internship', o.id), route: 'admin.internships.review' })),
    ], [courses, offers]);

    const pending = all.filter((i) => !gone[i.key]);
    const inTab = pending.filter((i) => tab === 'all' || i.kind === (tab === 'courses' ? 'course' : 'offer'));
    const n = inTab.length;
    const total = pending.length;
    const nc = pending.filter((i) => i.kind === 'course').length;
    const no = total - nc;

    const decide = (it, decision) => {
        if (leaving[it.key]) return;
        setLeaving((l) => ({ ...l, [it.key]: decision }));
        setTimeout(() => {
            setGone((g) => ({ ...g, [it.key]: true }));
            setDone((d) => d + 1);
            router.patch(route(it.route, it.id), { decision }, {
                preserveScroll: true,
                onError: () => { setGone((g) => ({ ...g, [it.key]: false })); setLeaving((l) => ({ ...l, [it.key]: null })); },
            });
        }, 520);
    };

    const dock = [
        { label: 'Overview', href: route('admin.dashboard'), d: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
        { label: 'Users', href: route('admin.users'), d: 'M16 19v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1M10 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z' },
        { label: 'Course catalog', href: route('catalog.courses'), d: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 0 2 2h12' },
        { label: 'Internships', href: route('catalog.internships'), d: 'M4 8h16v11H4zM9 8V5h6v3' },
    ];
    const tabs = [['all', 'All', total], ['courses', 'Courses', nc], ['offers', 'Offers', no]];

    return (
        <AppLayout title="Moderation" bare backdrop={<Backdrop />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{AX_CSS}{CSS}</style>

            <div className="ax">
                <Fade><p className="ax-eye"><span>Admin</span>Review queue</p></Fade>

                <Fade delay={60}>
                    <section className={`mo-hero${total ? '' : ' ok'}`}>
                        <div className="txt">
                            <h1>Moderation</h1>
                            <p>Read each card, preview it, then decide.{done > 0 && <> <b>{done} decided this session.</b></>}</p>
                        </div>
                        <Slab />
                        <div className="fl-wrap"><small>{total ? 'Waiting for you' : 'Status'}</small>{total ? <Board text={String(total)} label={`${total} waiting`} /> : <Board text="clear" label="All clear" />}</div>
                    </section>
                </Fade>

                {total > 0 ? (
                    <>
                        <Fade delay={40}>
                            <div className="mo-tabs" role="tablist" aria-label="Filter queue">
                                {tabs.map(([k, label, c]) => (
                                    <button type="button" key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{label}<b>{c}</b></button>
                                ))}
                            </div>
                        </Fade>

                        {n > 0 ? (
                            <div className="mo-spread">
                                {inTab.map((it, i) => {
                                    const dec = leaving[it.key];
                                    return (
                                        <div key={it.key} className={`cell${dec ? ` out ${dec}` : ''}`} style={{ '--i': i }}>
                                            <Face it={it} busy={!!dec} onDecide={(d) => decide(it, d)} />
                                            <span className="stamp ok" aria-hidden="true">Approved</span>
                                            <span className="stamp no" aria-hidden="true">Rejected</span>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <Fade><div className="mo-clear"><h3>Nothing here</h3><p>This queue is empty. Try another tab.</p></div></Fade>
                        )}
                    </>
                ) : (
                    <Fade>
                        <div className="mo-done">
                            <div className="coin" aria-hidden="true"><div><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" /><path d="M17 31l9 9 17-20" /></svg></div></div>
                            <h3>All clear</h3>
                            <p>Every course and offer has been reviewed. New submissions will show up here.</p>
                        </div>
                    </Fade>
                )}
            </div>
            <Dock items={dock} />
        </AppLayout>
    );
}

const CSS = `
.ax-btn.sm{padding:.55rem .95rem;font-size:.85rem;border-radius:.65rem}
.ax-btn.ghost{background:transparent;color:${INK};box-shadow:inset 0 0 0 1.5px rgba(20,23,58,.35)}.ax-btn.ghost:hover{background:${INK};color:#FBF6EA}
.ax-btn.ok{background:#14958A;color:#fff}.ax-btn.ok:hover{background:#0F7A71}
.ax-btn.danger{background:transparent;color:#C2415A;box-shadow:inset 0 0 0 1.5px rgba(194,65,90,.7)}.ax-btn.danger:hover{background:#C2415A;color:#fff}
.ax-btn:disabled{opacity:.5;cursor:not-allowed;transform:none}
.ax-btn kbd,.ax-eye kbd{color:inherit;background:transparent;margin-left:.35rem;padding:0 .3rem;border-radius:.25rem;border:1px solid currentColor;font:500 .66rem 'JetBrains Mono',ui-monospace,monospace;opacity:.7}
.ax-eye .hint{margin-left:auto}

.mo-hero{position:relative;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1.4rem;margin:.4rem 0 1.4rem;padding:1.6rem 1.8rem;border-radius:1.4rem;background:${INK};color:#FBF6EA;overflow:hidden}
.mo-hero.ok{background:#C9F0EA;color:${INK}}
.mo-hero .txt{flex:1 1 20rem;position:relative;z-index:2}
.mo-hero h1{margin:0;font:400 clamp(3.54rem,9.44vw,7.08rem)/.85 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}.mo-hero p{margin:.9rem 0 0;max-width:27rem;line-height:1.5;color:#DDE0F2}.mo-hero p b{color:#FFC857}.mo-hero.ok p{color:#0B524C}.mo-hero.ok p b{color:#0F7A71}
.mo-hero .fl-wrap{position:relative;z-index:2}.mo-hero .fl-wrap small{display:block;margin-bottom:.4rem;font:500 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#C4C9E6}.mo-hero.ok small{color:#0B524C}
.mo-hero .board{font-size:5rem}.mo-hero.ok .board{font-size:3rem}

.mo-3d{width:11rem;height:9rem;perspective:700px;flex:none}
.mo-3d .spin{position:relative;width:100%;height:100%;transform-style:preserve-3d;transform:rotateX(62deg) rotateZ(-30deg);animation:mo-spin 14s linear infinite}
.mo-3d i{position:absolute;left:50%;top:50%;width:6.4rem;height:8rem;margin:-4rem 0 0 -3.2rem;border-radius:.7rem;border:2px solid ${INK};transform:translateZ(calc(var(--i) * 22px - 44px));animation:mo-bob 3.2s ease-in-out calc(var(--i) * -.4s) infinite}
.mo-3d i:nth-child(3n+1){background:#4B45E8}.mo-3d i:nth-child(3n+2){background:#FFC857}.mo-3d i:nth-child(3n){background:#C9F0EA}
.mo-hero.ok .mo-3d i{border-color:${INK}}
@keyframes mo-spin{to{transform:rotateX(62deg) rotateZ(330deg)}}
@keyframes mo-bob{50%{translate:0 0 16px}}

.mo-tabs{display:inline-flex;padding:.25rem;border-radius:.9rem;background:rgba(20,23,58,.08);margin-bottom:1rem}
.mo-tabs button{display:inline-flex;align-items:center;gap:.5rem;border:0;background:transparent;padding:.55rem 1rem;border-radius:.65rem;font:600 .88rem Inter,ui-sans-serif,system-ui,sans-serif;color:#484E76;cursor:pointer;transition:.2s}
.mo-tabs button b{padding:.05rem .45rem;border-radius:.5rem;background:rgba(20,23,58,.12);font:500 .72rem 'JetBrains Mono',ui-monospace,monospace}
.mo-tabs button.on{background:${INK};color:#FBF6EA}.mo-tabs button.on b{background:#4B45E8;color:#fff}

.mo-spread{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2.2rem 2rem;padding:.6rem 0 6rem;perspective:1600px}
.cell{position:relative;min-height:19rem;display:grid;transform-origin:50% 100%;animation:mo-in .7s cubic-bezier(.2,.9,.25,1) both;animation-delay:calc(var(--i) * 90ms);transition:transform .55s cubic-bezier(.5,0,.8,.4),opacity .55s .1s}
@keyframes mo-in{from{opacity:0;transform:translateY(40px) rotateX(-18deg)}}
.cell.out.approve{transform:translate3d(60%,-40px,120px) rotateZ(10deg) rotateY(-28deg);opacity:0}
.cell.out.reject{transform:translate3d(-60%,-40px,120px) rotateZ(-10deg) rotateY(28deg);opacity:0}
.dk-card{--rx:0deg;--ry:0deg;--mx:50%;--my:50%;position:relative;display:flex;flex-direction:column;gap:.7rem;padding:1.6rem 1.7rem;border-radius:1.6rem;background:#FFFDF6;border:2px solid ${INK};box-shadow:10px 10px 0 ${INK};overflow:hidden;transform:rotateX(var(--rx)) rotateY(var(--ry));transition:transform .2s ease-out}
.dk-card .glow{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(14rem circle at var(--mx) var(--my),rgba(255,200,87,.6),transparent 60%)}.dk-card:hover .glow{opacity:1}
.dk-card .top{display:flex;align-items:center;justify-content:space-between}
.dk-card .ltr{display:grid;place-items:center;width:4.2rem;height:4.2rem;border-radius:1rem;background:var(--tone);border:2px solid ${INK};font:400 2.6rem 'Instrument Serif',Georgia,serif;text-transform:uppercase}
.dk-card .kind{padding:.25rem .65rem;border-radius:.4rem;background:${INK};color:#FBF6EA;font:500 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase}
.dk-card h3{margin:.3rem 0 0;font:400 clamp(2.12rem,4.96vw,3.3rem)/1 'Instrument Serif',Georgia,serif;letter-spacing:-.035em;overflow-wrap:anywhere}
.dk-card .meta{margin:0;font:400 .95rem 'JetBrains Mono',ui-monospace,monospace;color:#5A5E80}
.dk-card .chips{display:flex;flex-wrap:wrap;gap:.4rem}.dk-card .chips span{padding:.25rem .65rem;border-radius:.4rem;background:var(--tone);font:500 .76rem 'JetBrains Mono',ui-monospace,monospace}
.dk-card .act{margin-top:auto;display:flex;flex-wrap:wrap;gap:.5rem;padding-top:1rem;border-top:2px dashed rgba(20,23,58,.2)}.dk-card .act .ok{margin-left:auto}
.stamp{position:absolute;left:50%;top:42%;z-index:5;padding:.3rem 1rem;border:4px solid;border-radius:.6rem;font:400 3.07rem 'Instrument Serif',Georgia,serif;letter-spacing:.04em;text-transform:uppercase;opacity:0;pointer-events:none;transform:translate(-50%,-50%) rotate(-12deg) scale(2)}
.stamp.ok{color:#0F7A71;border-color:#0F7A71}.stamp.no{color:#4B45E8;border-color:#4B45E8}
.cell.out.approve .stamp.ok,.cell.out.reject .stamp.no{animation:mo-stamp .35s cubic-bezier(.2,1.4,.4,1) forwards}
@keyframes mo-stamp{to{opacity:1;transform:translate(-50%,-50%) rotate(-12deg) scale(1)}}

.mo-clear{padding:1.6rem;border-radius:1.2rem;background:rgba(255,255,255,.6);border:2px dashed rgba(20,23,58,.3)}.mo-clear h3{margin:0;font:400 1.89rem 'Instrument Serif',Georgia,serif}.mo-clear p{margin:.3rem 0 0;color:#5A5E80}
.mo-done{display:grid;justify-items:center;text-align:center;gap:.4rem;padding:2.4rem 1rem 3rem}
.mo-done .coin{width:9rem;height:9rem;perspective:600px;margin-bottom:.8rem}
.mo-done .coin>div{width:100%;height:100%;display:grid;place-items:center;border-radius:50%;background:#C9F0EA;border:3px solid ${INK};box-shadow:0 12px 0 -2px ${INK};animation:mo-coin 5s ease-in-out infinite}
.mo-done svg{width:5rem;height:5rem;fill:none;stroke:${INK};stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}.mo-done circle{display:none}
.mo-done path{stroke-dasharray:50;stroke-dashoffset:50;animation:mo-dr .7s .4s ease-out forwards}
@keyframes mo-coin{0%,100%{transform:rotateY(-25deg) rotateX(8deg)}50%{transform:rotateY(25deg) rotateX(-6deg) translateY(-8px)}}
@keyframes mo-dr{to{stroke-dashoffset:0}}
.mo-done h3{margin:0;font:400 clamp(2.83rem,7.08vw,4.72rem)/1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}.mo-done p{margin:0;max-width:24rem;color:#484E76}

@media(max-width:900px){.mo-spread{grid-template-columns:1fr}}
@media(max-width:700px){.mo-3d{display:none}.dk-card .act .ok{margin-left:0}.ax-eye .hint{display:none}}
@media(prefers-reduced-motion:reduce){.mo-3d .spin,.mo-3d i,.mo-done .coin>div{animation:none}.cell,.cell.out{animation:none;transition:opacity .2s}.cell.out.approve,.cell.out.reject{transform:none}}
`;
