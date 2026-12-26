import { useEffect, useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { ADM_CSS, Hero } from '@/Components/AdminUI';
import { Scenery, Ticker } from '@/Components/AdminScenery';
import { A3_CSS, Magnifier, OpenBook, PaperPlane } from '@/Components/Art3D';
import { AX_CSS, Backdrop, FONTS, Fade, INK } from '@/Components/AdminKit';

export default function Moderation({ courses, offers }) {
    const [gone, setGone] = useState({});
    const [leaving, setLeaving] = useState({});
    const [tab, setTab] = useState('all');
    const [done, setDone] = useState(0);
    const [sel, setSel] = useState(null);

    const all = useMemo(() => [
        ...courses.map((c) => ({ key: `c${c.id}`, id: c.id, kind: 'course', title: c.title, letter: (c.category || c.title || '?').charAt(0),
            meta: `by ${c.teacher}`, facts: [['Teacher', c.teacher], ['Category', c.category || 'Not set'], ['Lessons', c.lessons]], chips: [c.category, `${c.lessons} lessons`].filter(Boolean), preview: route('catalog.course', c.id), route: 'admin.courses.review' })),
        ...offers.map((o) => ({ key: `o${o.id}`, id: o.id, kind: 'offer', title: o.title, letter: (o.company || o.title || '?').charAt(0),
            meta: `${o.company}`, facts: [['Company', o.company], ['Posted by', o.poster]], chips: [`posted by ${o.poster}`], preview: route('catalog.internship', o.id), route: 'admin.internships.review' })),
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
        }, 750);
    };

    const tabs = [['all', 'All', total], ['courses', 'Courses', nc], ['offers', 'Offers', no]];
    const current = inTab.find((i) => i.key === sel) || inTab[0];
    const dec = current ? leaving[current.key] : null;

    // A approves, R rejects, arrows move through the pile
    useEffect(() => {
        const key = (e) => {
            if (!current || e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.target.closest?.('input,textarea,select')) return;
            const k = e.key.toLowerCase();
            if (k === 'a') decide(current, 'approve');
            if (k === 'r') decide(current, 'reject');
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                const at = inTab.indexOf(current) + (e.key === 'ArrowDown' ? 1 : -1);
                if (inTab[at]) setSel(inTab[at].key);
            }
        };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    });

    return (
        <AppLayout title="Moderation" bare backdrop={<><Backdrop /><Scenery /></>}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{AX_CSS}{ADM_CSS}{A3_CSS}{CSS}</style>

            <div className="ax">
                <Fade>
                    <Hero eyebrow="Admin · Review queue" title="The review" accent="desk."
                        text={<>Pick a file, preview it, then stamp it.{done > 0 && <> <b>{done} decided this session.</b></>}</>}
                        side={<div className={`md-tray${total ? '' : ' ok'}`}><span><i /><i /><i /><b>{total || '✓'}</b></span><small>{total ? 'waiting for you' : 'all clear'}</small></div>} />
                </Fade>

                {total > 0 && <div className="md-tkr"><Ticker items={pending.map((i) => `${i.title} · ${i.kind === 'course' ? 'course' : 'internship'} ${i.meta}`)} /></div>}

                {total > 0 ? (
                    <>
                        <div className="md-tabs" role="tablist" aria-label="Filter queue">
                            {tabs.map(([k, label, c]) => (
                                <button type="button" key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{label}<b>{c}</b></button>
                            ))}
                        </div>

                        {current ? (
                            <div className="md-desk">
                                <ul className="md-pile" aria-label="Waiting items">
                                    {inTab.map((it) => (
                                        <li key={it.key}>
                                            <button type="button" className={`${it.kind}${it.key === current.key ? ' on' : ''}`} aria-current={it.key === current.key} onClick={() => setSel(it.key)}>
                                                <span>{it.letter}</span>
                                                <b>{it.title}</b>
                                                <small>{it.kind === 'course' ? 'Course' : 'Internship'} · {it.meta}</small>
                                            </button>
                                        </li>
                                    ))}
                                </ul>

                                <div className="md-table">
                                    <svg className="md-mug" viewBox="0 0 90 110" aria-hidden="true">
                                        {[24, 42, 60].map((x, i) => <path key={x} className="steam" style={{ animationDelay: `${i * -0.9}s` }} d={`M${x} 42c-8-9 8-14 0-24`} fill="none" stroke="#8A84FF" strokeWidth="4" strokeLinecap="round" />)}
                                        <path d="M14 52h58v34a20 20 0 0 1-20 20H34a20 20 0 0 1-20-20Z" fill="#4B45E8" />
                                        <path d="M72 62h4a12 12 0 0 1 0 26h-6" fill="none" stroke="#4B45E8" strokeWidth="8" />
                                        <path d="M43 68l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1Z" fill="#FFC857" />
                                    </svg>
                                    <div key={current.key} className={`md-folder ${current.kind}${dec ? ` out ${dec}` : ''}`}>
                                        <span className="tab">{current.kind === 'course' ? 'Course file' : 'Internship file'}</span>
                                        <article className="md-sheet">
                                            <i className="clip" aria-hidden="true" />
                                            <p className="file">File {inTab.indexOf(current) + 1} of {inTab.length}</p>
                                            <h2>{current.title}</h2>
                                            <dl>
                                                {current.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                                                <div><dt>Status</dt><dd>Waiting for review</dd></div>
                                            </dl>
                                            <Link href={current.preview} className="md-peek">Read the full {current.kind === 'course' ? 'course' : 'offer'} page →</Link>
                                            {dec && <span className={`md-stamp ${dec}`}>{dec === 'approve' ? 'Approved' : 'Rejected'}</span>}
                                        </article>
                                    </div>

                                    <div className="md-act">
                                        <button type="button" className="md-seal no" disabled={!!dec} onClick={() => decide(current, 'reject')}><i>✕</i><span>Reject<kbd>R</kbd></span></button>
                                        <p>The {current.kind === 'course' ? 'teacher' : 'poster'} is notified either way.</p>
                                        <button type="button" className="md-seal yes" disabled={!!dec} onClick={() => decide(current, 'approve')}><i>✓</i><span>Approve<kbd>A</kbd></span></button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="adm-empty"><b>Nothing here</b>This pile is empty. Try another tab.</div>
                        )}
                    </>
                ) : (
                    <Fade>
                        <div className="md-done">
                            <span>All clear</span>
                            <p>Every course and offer has been reviewed. New submissions will show up here.</p>
                            <Link href={route('admin.dashboard')} className="adm-btn solid">Back to overview</Link>
                        </div>
                    </Fade>
                )}

                <Fade delay={60}>
                    <section className="md-after">
                        <h2>What happens <em>next</em></h2>
                        <div className="adm-tiles">
                            {[
                                ['1 · You read', 'Check the file', 'Open the full page to see what students would see.', Magnifier],
                                ['2 · You approve', 'It goes live', 'A course joins the public catalog. An offer opens for applications.', OpenBook],
                                ['3 · Either way', 'They hear back', 'The teacher or poster gets a notification with your decision.', PaperPlane],
                            ].map(([step, title, note, Art]) => (
                                <div key={step} className="adm-tile">
                                    <div><small>{step}</small><strong>{title}</strong><p>{note}</p></div>
                                    <div className="art" aria-hidden="true"><Art /></div>
                                </div>
                            ))}
                        </div>
                    </section>
                </Fade>
            </div>
        </AppLayout>
    );
}

const CSS = `
.adm-hero .lead b{color:#FFC857}
.md-tkr{margin-top:1.2rem}
.md-table{position:relative}.md-mug{position:absolute;right:-.4rem;bottom:4.2rem;z-index:2;width:4.800rem;filter:drop-shadow(0 12px 10px rgba(20,23,58,.3));pointer-events:none}
.md-mug .steam{stroke-dasharray:30;animation:md-steam 2.700s ease-in-out infinite}@keyframes md-steam{0%{stroke-dashoffset:30;opacity:0}45%{opacity:.9}100%{stroke-dashoffset:-30;opacity:0}}
.md-after .adm-tiles{grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr))}
.md-after h2{margin:.4rem 0 1rem;font:400 2.2rem/1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}.md-after h2 em{color:#4B45E8}
.md-tray{display:grid;justify-items:center;gap:.5rem;padding:0 1.5rem}
.md-tray span{position:relative;display:block;width:9rem;height:7rem}
.md-tray i{position:absolute;inset:0;border-radius:.8rem;background:#FFC857;transform:rotate(-9deg);transform-origin:50% 100%;transition:transform .4s cubic-bezier(.3,1.5,.4,1)}.md-tray i:nth-child(2){background:#FF8FA3;transform:rotate(7deg)}.md-tray i:nth-child(3){background:#FBF6EA;transform:none}
.md-tray:hover i:nth-child(1){transform:rotate(-18deg)}.md-tray:hover i:nth-child(2){transform:rotate(16deg)}
.md-tray b{position:absolute;inset:0;display:grid;place-items:center;font:400 4.6rem/1 'Instrument Serif',Georgia,serif;color:#14173A}
.md-tray small{font:600 .66rem 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#D3D6F0}
.md-tabs{display:inline-flex;margin:1.3rem 0 1rem;padding:.25rem;border-radius:99px;background:rgba(20,23,58,.08)}
.md-tabs button{display:inline-flex;align-items:center;gap:.5rem;border:0;background:transparent;padding:.5rem 1rem;border-radius:99px;font:600 .86rem Inter,sans-serif;color:#484E76;cursor:pointer}
.md-tabs button b{min-width:1.3rem;border-radius:99px;background:rgba(20,23,58,.12);font:600 .7rem 'JetBrains Mono',monospace}.md-tabs button.on{background:#4B45E8;color:#fff}.md-tabs button.on b{background:rgba(255,255,255,.25)}
.md-desk{display:grid;grid-template-columns:minmax(0,19rem) minmax(0,1fr);gap:1.4rem;align-items:start;padding-bottom:2rem}.md-desk>*{min-width:0}
.md-pile{list-style:none;margin:0;padding:0 .3rem 0 0;display:grid;gap:.7rem;max-height:36rem;overflow:auto}
.md-pile button{--c:#0F766E;display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:.8rem;align-items:center;width:100%;padding:.8rem;border-radius:1.1rem;border:2px solid transparent;background:#fff;color:${INK};text-align:left;cursor:pointer;box-shadow:0 0 0 1px rgba(20,23,58,.1) inset;transition:transform .25s,border-color .25s}
.md-pile button.offer{--c:#B4335A}.md-pile button:hover{transform:translateX(3px)}.md-pile button.on{border-color:var(--c)}
.md-pile span{grid-row:span 2;display:grid;place-items:center;width:2.7rem;height:2.7rem;border-radius:.8rem;background:var(--c);color:#fff;font:400 1.5rem 'Instrument Serif',Georgia,serif;text-transform:uppercase}
.md-pile b,.md-pile small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.md-pile b{font-size:.92rem}.md-pile small{font-size:.74rem;color:#5A5E80}
.md-table{perspective:1600px}
.md-folder{--c:#0F766E;position:relative;margin-top:2rem;padding:1.1rem 1.1rem 1.3rem;border-radius:0 1.4rem 1.4rem 1.4rem;background:var(--c);animation:md-in .55s cubic-bezier(.2,.9,.25,1) both;transition:transform .5s cubic-bezier(.5,0,.8,.3),opacity .4s .12s}
.md-folder.offer{--c:#B4335A}
.md-folder .tab{position:absolute;left:0;bottom:100%;padding:.45rem 1.2rem .35rem;border-radius:.9rem .9rem 0 0;background:var(--c);color:#fff;font:600 .66rem 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase}
@keyframes md-in{from{opacity:0;transform:translateY(30px) rotateX(-12deg)}}
.md-folder.out{animation:md-out .42s .32s cubic-bezier(.5,0,.8,.3) both}.md-folder.out.approve{--x:55%;--r:8deg}.md-folder.out.reject{--x:-55%;--r:-8deg}
@keyframes md-out{to{opacity:0;transform:translateX(var(--x)) rotate(var(--r))}}
.md-sheet{position:relative;padding:2rem 2.2rem 1.6rem;border-radius:.8rem;background:#fff;background-image:repeating-linear-gradient(transparent 0 31px,rgba(75,69,232,.08) 31px 32px);color:${INK}}
.md-sheet .clip{position:absolute;right:2rem;top:-1.6rem;width:1.4rem;height:4rem;border:4px solid #8D93B5;border-radius:99px}
.md-sheet .file{margin:0;font:600 .66rem 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#5A5E80}
.md-sheet h2{margin:.5rem 0 1.4rem;font:400 clamp(2.2rem,4.4vw,3.6rem)/1 'Instrument Serif',Georgia,serif;letter-spacing:-.025em;overflow-wrap:anywhere}
.md-sheet dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem 1.5rem;margin:0 0 1.5rem}.md-sheet dt{font:600 .62rem 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#5A5E80}.md-sheet dd{margin:.2rem 0 0;font-weight:700;overflow-wrap:anywhere}
.md-peek{font-weight:700;color:#4B45E8;text-decoration:none}.md-peek:hover{text-decoration:underline}
.md-stamp{position:absolute;right:8%;bottom:14%;padding:.3rem 1.1rem;border:5px double currentColor;border-radius:.7rem;font:400 clamp(2rem,5vw,3.6rem) 'Instrument Serif',Georgia,serif;text-transform:uppercase;letter-spacing:.06em;animation:md-slam .3s cubic-bezier(.3,1.5,.4,1) both}
.md-stamp.approve{color:#0F766E}.md-stamp.reject{color:#B4335A}
@keyframes md-slam{from{opacity:0;transform:scale(2.6) rotate(-20deg)}to{opacity:1;transform:scale(1) rotate(-11deg)}}
.md-act{display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-top:1.2rem}.md-act p{margin:0;text-align:center;font-size:.8rem;color:#5A5E80}
.md-seal{display:inline-flex;align-items:center;gap:.7rem;padding:.45rem 1.3rem .45rem .45rem;border:0;border-radius:99px;color:#fff;font:700 .95rem Inter,sans-serif;cursor:pointer;transition:transform .2s,box-shadow .2s}
.md-seal.yes{background:#0F766E}.md-seal.no{background:#B4335A}
.md-seal i{display:grid;place-items:center;width:2.6rem;height:2.6rem;border-radius:50%;background:rgba(255,255,255,.2);font-style:normal;font-size:1.1rem}
.ax .md-seal kbd{background:transparent !important;color:#fff;margin-left:.6rem;padding:0 .35rem;border-radius:.3rem;border:1px solid rgba(255,255,255,.5);font:500 .66rem 'JetBrains Mono',monospace}
.md-seal:hover:not(:disabled){transform:translateY(-3px);box-shadow:0 16px 22px -14px rgba(20,23,58,.8)}.md-seal:active:not(:disabled){transform:scale(.95)}.md-seal:disabled{opacity:.6}
.md-done{display:grid;justify-items:center;gap:1rem;padding:3.5rem 1rem;text-align:center}
.md-done span{padding:.3rem 2rem;border:6px double #0F766E;border-radius:1rem;color:#0F766E;font:400 clamp(3rem,8vw,5.5rem)/1.1 'Instrument Serif',Georgia,serif;text-transform:uppercase;transform:rotate(-6deg);animation:md-slam2 .5s .2s cubic-bezier(.3,1.5,.4,1) both}
@keyframes md-slam2{from{opacity:0;transform:scale(2.2) rotate(-18deg)}}
.md-done p{max-width:24rem;margin:.6rem 0 0;color:#5A5E80}
@media(max-width:900px){.md-mug{display:none}.md-desk{grid-template-columns:1fr}.md-pile{max-height:15rem}.md-sheet{padding:1.5rem 1.2rem}.md-act{flex-wrap:wrap}.md-act p{order:3;width:100%}.ax .md-seal kbd{display:none}}
@media(prefers-reduced-motion:reduce){.md-folder,.md-folder.out,.md-stamp,.md-done span,.md-mug .steam{animation:none}}
`;
