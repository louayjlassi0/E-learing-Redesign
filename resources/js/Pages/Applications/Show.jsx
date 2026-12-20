import { useEffect, useRef } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Avatar } from '@/Components/UI';
import { AX_CSS, Backdrop, FONTS, Fade, INK, useTilt } from '@/Components/AdminKit';

const STATE = { pending: ['In review', '#FFE29A'], accepted: ['Accepted', '#C9F0EA'], rejected: ['Declined', '#FFD3DC'] };

export default function Show({ application, student, internship, messages, canDecide, canMessage, backUrl }) {
    const { data, setData, post, processing, errors, reset } = useForm({ body: '' });
    const tilt = useTilt(4);
    const end = useRef(null);
    useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [messages.length]);

    const send = (e) => { e.preventDefault(); post(route('applications.message', application.id), { preserveScroll: true, onSuccess: () => reset('body') }); };
    const decide = (status) => router.patch(route('teacher.applications.decide', application.id), { status }, { preserveScroll: true });
    const [label, bg] = STATE[application.status] || STATE.pending;

    return (
        <AppLayout title={internship.title} bare backdrop={<Backdrop />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{AX_CSS}{CSS}</style>

            <div className="ax">
                <Fade><p className="ax-eye"><span>Application</span>{internship.company} · {internship.location}</p></Fade>

                <Fade delay={50}>
                    <header className="ap-hero">
                        <div className="txt">
                            <Link href={backUrl} className="back">← Back to the applications</Link>
                            <h1>{internship.title}</h1>
                        </div>
                        <span className="state" style={{ background: bg }}>{label}</span>
                    </header>
                </Fade>

                <div className="ap-grid">
                    <div className="ap-main">
                        <Fade delay={90}>
                            <section className="ap-cand">
                                <div className="who">
                                    <Avatar name={student.name} src={student.avatar} size="h-16 w-16" className="text-xl" />
                                    <div><h2>{student.name}</h2><p>{student.email} · applied {application.date}</p></div>
                                </div>
                                <h3>Cover message</h3>
                                <p className="msg">{application.message || 'No message was written.'}</p>
                                <div className="acts">
                                    {application.cv && <a href={application.cv} target="_blank" rel="noopener noreferrer" className="ax-btn ghost sm">Open the CV (PDF) ↗</a>}
                                    {canDecide && (<>
                                        <button type="button" className="ax-btn ok sm" onClick={() => decide('accepted')}>Accept this applicant ✓</button>
                                        <button type="button" className="ax-btn dng sm" onClick={() => decide('rejected')}>Decline</button>
                                    </>)}
                                </div>
                            </section>
                        </Fade>

                        <Fade delay={130}>
                            <section className="ap-chat">
                                <h2>Conversation</h2>
                                {messages.length ? (
                                    <ul>
                                        {messages.map((m, i) => (
                                            <li key={m.id} className={m.mine ? 'mine' : ''} style={{ '--i': Math.min(i, 8) }}>
                                                <Avatar name={m.author} src={m.avatar} size="h-9 w-9" />
                                                <div className="bub"><p>{m.body}</p><small>{m.author} · {m.time}</small></div>
                                            </li>
                                        ))}
                                        <li ref={end} className="end" aria-hidden="true" />
                                    </ul>
                                ) : <p className="none">No messages yet. Say hello.</p>}

                                {canMessage && (
                                    <form onSubmit={send} className="composer">
                                        <label htmlFor="body" className="sr-only">Write a message</label>
                                        <textarea id="body" rows="2" placeholder="Write a message…" value={data.body} onChange={(e) => setData('body', e.target.value)}
                                            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && data.body.trim()) send(e); }} />
                                        <button className="ax-btn hot" disabled={processing || !data.body.trim()}>Send <i>→</i></button>
                                        {errors.body && <p className="err">{errors.body}</p>}
                                    </form>
                                )}
                            </section>
                        </Fade>
                    </div>

                    <aside>
                        <Fade delay={170}>
                            <div {...tilt} className="ap-offer">
                                <small>The offer</small>
                                <h3>{internship.title}</h3>
                                <p>{internship.company}</p>
                                <Link href={route('catalog.internship', internship.id)} className="ax-btn ghost sm light">View the offer ↗</Link>
                            </div>
                        </Fade>
                    </aside>
                </div>
            </div>
        </AppLayout>
    );
}

const CSS = `
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
.ax-btn.sm{padding:.55rem .95rem;font-size:.85rem;border-radius:.65rem}
.ax-btn.ghost{background:transparent;color:${INK};box-shadow:inset 0 0 0 1.5px rgba(20,23,58,.35)}.ax-btn.ghost:hover{background:${INK};color:#FBF6EA}
.ax-btn.ghost.light{color:#FBF6EA;box-shadow:inset 0 0 0 1.5px rgba(251,246,234,.5)}.ax-btn.ghost.light:hover{background:#FBF6EA;color:${INK}}
.ax-btn.ok{background:#14958A;color:#fff}.ax-btn.ok:hover{background:#0F7A71}
.ax-btn.dng{background:transparent;color:#C2415A;box-shadow:inset 0 0 0 1.5px rgba(194,65,90,.7)}.ax-btn.dng:hover{background:#C2415A;color:#fff}
.ax-btn:disabled{opacity:.5;cursor:not-allowed;transform:none}
.ap-hero{display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin:.4rem 0 1.4rem;padding:1.6rem 1.8rem;border-radius:1.4rem;background:${INK};color:#FBF6EA}
.ap-hero .back{display:inline-block;margin-bottom:.8rem;font:500 .78rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:#C4C9E6;text-decoration:none}.ap-hero .back:hover{color:#fff}
.ap-hero h1{margin:0;font:400 clamp(2.6rem,6.37vw,4.96rem)/.92 'Instrument Serif',Georgia,serif;letter-spacing:-.045em;overflow-wrap:anywhere}
.ap-hero .state{padding:.4rem 1rem;border-radius:.5rem;color:${INK};font:500 .78rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;animation:ap-pop .6s cubic-bezier(.2,1.4,.4,1) both}
@keyframes ap-pop{from{opacity:0;transform:scale(.6) rotate(-8deg)}}
.ap-grid{display:grid;grid-template-columns:minmax(0,1fr) 19rem;gap:1.4rem;align-items:start;padding-bottom:2rem}.ap-grid>*{min-width:0}
.ap-main{display:grid;gap:1.4rem}
.ap-cand{padding:1.6rem;border-radius:1.4rem;background:#fff;border:1px solid rgba(20,23,58,.12)}
.ap-cand .who{display:flex;align-items:center;gap:1rem}.ap-cand h2{margin:0;font:400 2.24rem/1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}.ap-cand .who p{margin:.25rem 0 0;font:400 .8rem 'JetBrains Mono',ui-monospace,monospace;color:#5A5E80;overflow-wrap:anywhere}
.ap-cand h3{margin:1.4rem 0 .4rem;font:500 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#5A5E80}
.ap-cand .msg{margin:0;padding:1rem 1.2rem;border-radius:1rem;background:#FFFDF6;border-left:4px solid #FFC857;line-height:1.6;white-space:pre-line;color:#3C4068;overflow-wrap:anywhere}
.ap-cand .acts{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.2rem;padding-top:1.2rem;border-top:2px dashed rgba(20,23,58,.18)}
.ap-chat{padding:1.6rem;border-radius:1.4rem;background:#fff;border:1px solid rgba(20,23,58,.12)}
.ap-chat h2{margin:0 0 1.2rem;font:400 clamp(2.12rem,4.13vw,2.83rem)/1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}
.ap-chat ul{display:grid;gap:1rem;max-height:30rem;overflow-y:auto;margin:0;padding:.2rem .3rem .4rem 0;list-style:none}
.ap-chat li{display:flex;align-items:flex-end;gap:.6rem;animation:ap-in .5s calc(var(--i) * 60ms) cubic-bezier(.2,.9,.25,1) both}.ap-chat li.mine{flex-direction:row-reverse}
@keyframes ap-in{from{opacity:0;transform:translateY(14px) scale(.97)}}
.ap-chat .bub{max-width:80%;padding:.8rem 1.05rem;border-radius:1.2rem 1.2rem 1.2rem .3rem;background:#E0E3FF;color:${INK}}.ap-chat .mine .bub{border-radius:1.2rem 1.2rem .3rem 1.2rem;background:${INK};color:#fff}
.ap-chat .bub p{margin:0;white-space:pre-line;line-height:1.5;overflow-wrap:anywhere}.ap-chat .bub small{display:block;margin-top:.35rem;font:400 .68rem 'JetBrains Mono',ui-monospace,monospace;opacity:.65}
.ap-chat .none{margin:0;padding:1.4rem;border-radius:1rem;border:2px dashed rgba(20,23,58,.25);color:#5A5E80}
.ap-chat .composer{display:grid;grid-template-columns:1fr auto;gap:.6rem;align-items:end;margin-top:1.2rem;padding-top:1.2rem;border-top:2px dashed rgba(20,23,58,.18)}
.ap-chat textarea{width:100%;border:1.5px solid rgba(20,23,58,.2);border-radius:.9rem;background:#FFFDF6;padding:.75rem 1rem;font:500 .95rem Inter,ui-sans-serif,system-ui,sans-serif;color:${INK};resize:vertical;transition:.2s}.ap-chat textarea:focus{outline:none;border-color:${INK};box-shadow:0 0 0 4px rgba(255,200,87,.55)}
.ap-chat .err{grid-column:1/-1;margin:0;color:#C2415A;font-size:.85rem}
.ap-offer{--rx:0deg;--ry:0deg;position:sticky;top:1.2rem;padding:1.4rem;border-radius:1.4rem;background:${INK};color:#FBF6EA;transform:perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .2s ease-out}
.ap-offer small{font:500 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#C4C9E6}.ap-offer h3{margin:.4rem 0 .2rem;font:400 1.89rem/1.05 'Instrument Serif',Georgia,serif;letter-spacing:-.02em;overflow-wrap:anywhere}.ap-offer p{margin:0 0 1rem;color:#C4C9E6}
@media(max-width:900px){.ap-grid{grid-template-columns:1fr}.ap-offer{position:static}}
@media(max-width:560px){.ap-chat .composer{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.ap-chat li,.ap-hero .state{animation:none}}
`;
