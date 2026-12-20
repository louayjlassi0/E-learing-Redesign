import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { AX_CSS, Backdrop, Board, FONTS, Fade, INK, useTilt } from '@/Components/AdminKit';

const TONES = ['#C9F0EA', '#FFE29A', '#FFD3DC', '#E0E3FF'];
const toneOf = (s = '') => TONES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];

function Row({ n, i }) {
    const tilt = useTilt(3);
    return (
        <Fade delay={Math.min(i, 8) * 45}>
            <Link href={route('notifications.open', n.id)} method="post" as="button" {...tilt} className={`nt-row${n.read ? '' : ' new'}`} style={{ '--tone': toneOf(n.title) }}>
                <span className="glow" aria-hidden="true" />
                <span className="ico" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 1 1 12 0v6l1.5 2h-15zM10 21h4" /></svg>
                    {!n.read && <i />}
                </span>
                <span className="nb">
                    <b>{n.title}</b>
                    <span>{n.body}</span>
                </span>
                <small>{n.time}</small>
            </Link>
        </Fade>
    );
}

export default function Index({ items }) {
    const [tab, setTab] = useState('all');
    const unread = items.filter((n) => !n.read).length;
    const shown = tab === 'unread' ? items.filter((n) => !n.read) : items;

    return (
        <AppLayout title="Notifications" bare backdrop={<Backdrop />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{AX_CSS}{CSS}</style>

            <div className="ax">
                <Fade><p className="ax-eye"><span>Inbox</span>Messages, answers and decisions</p></Fade>

                <Fade delay={60}>
                    <section className={`nt-hero${unread ? '' : ' ok'}`}>
                        <div className="txt">
                            <h1>Notifications</h1>
                            <p>{unread ? `You have ${unread} unread. Open one to jump straight to it.` : 'You are all caught up.'}</p>
                            {unread > 0 && (
                                <button type="button" className="ax-btn hot" onClick={() => router.post(route('notifications.readAll'), {}, { preserveScroll: true })}>
                                    Mark all {unread} as read <i>✓</i>
                                </button>
                            )}
                        </div>
                        <div className="bell" aria-hidden="true"><div><svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 1 1 12 0v6l1.5 2h-15zM10 21h4" /></svg></div></div>
                        <div className="fl-wrap"><small>{unread ? 'Unread' : 'Status'}</small>{unread ? <Board text={String(unread)} label={`${unread} unread`} /> : <Board text="clear" label="All clear" />}</div>
                    </section>
                </Fade>

                {items.length > 0 && (
                    <Fade delay={40}>
                        <div className="nt-tabs" role="tablist" aria-label="Filter notifications">
                            {[['all', 'All', items.length], ['unread', 'Unread', unread]].map(([k, label, c]) => (
                                <button type="button" key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{label}<b>{c}</b></button>
                            ))}
                        </div>
                    </Fade>
                )}

                {shown.length ? (
                    <div className="nt-list">{shown.map((n, i) => <Row key={n.id} n={n} i={i} />)}</div>
                ) : (
                    <Fade>
                        <div className="nt-empty">
                            <div className="coin" aria-hidden="true"><div><svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 1 1 12 0v6l1.5 2h-15zM10 21h4" /></svg></div></div>
                            <h3>{items.length ? 'Nothing unread' : 'Nothing here yet'}</h3>
                            <p>{items.length ? 'Switch to All to see older messages.' : 'New messages, answers and decisions will show up here.'}</p>
                        </div>
                    </Fade>
                )}
            </div>
        </AppLayout>
    );
}

const CSS = `
.nt-hero{position:relative;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1.4rem;margin:.4rem 0 1.4rem;padding:1.6rem 1.8rem;border-radius:1.4rem;background:${INK};color:#FBF6EA;overflow:hidden}
.nt-hero.ok{background:#C9F0EA;color:${INK}}
.nt-hero .txt{flex:1 1 20rem;position:relative;z-index:2}
.nt-hero h1{margin:0;font:400 clamp(3.3rem,8.85vw,6.61rem)/.88 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}
.nt-hero p{margin:.9rem 0 1.1rem;max-width:26rem;line-height:1.5;color:#DDE0F2}.nt-hero.ok p{color:#0B524C}
.nt-hero .fl-wrap small{display:block;margin-bottom:.4rem;font:500 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#C4C9E6}.nt-hero.ok small{color:#0B524C}
.nt-hero .board{font-size:5rem}.nt-hero.ok .board{font-size:3rem}
.nt-hero .bell{width:8rem;height:8rem;perspective:600px;flex:none}
.nt-hero .bell>div{width:100%;height:100%;display:grid;place-items:center;border-radius:2rem;background:#FFC857;border:3px solid #FBF6EA;box-shadow:0 10px 0 -2px #4B45E8;animation:nt-sway 4s ease-in-out infinite}
.nt-hero.ok .bell>div{border-color:${INK};background:#fff;box-shadow:0 10px 0 -2px ${INK}}
.nt-hero .bell svg,.nt-empty svg{width:55%;height:55%;fill:none;stroke:${INK};stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;transform-origin:50% 8%;animation:nt-ring 4s ease-in-out infinite}
@keyframes nt-sway{0%,100%{transform:rotateY(-22deg) rotateX(8deg)}50%{transform:rotateY(22deg) rotateX(-6deg) translateY(-6px)}}
@keyframes nt-ring{0%,60%,100%{transform:rotate(0)}66%{transform:rotate(16deg)}72%{transform:rotate(-14deg)}78%{transform:rotate(10deg)}84%{transform:rotate(-6deg)}90%{transform:rotate(0)}}
.nt-tabs{display:inline-flex;padding:.25rem;border-radius:.9rem;background:rgba(20,23,58,.08);margin-bottom:1rem}
.nt-tabs button{display:inline-flex;align-items:center;gap:.5rem;border:0;background:transparent;padding:.55rem 1rem;border-radius:.65rem;font:600 .88rem Inter,ui-sans-serif,system-ui,sans-serif;color:#484E76;cursor:pointer;transition:.2s}
.nt-tabs button b{padding:.05rem .45rem;border-radius:.5rem;background:rgba(20,23,58,.12);font:500 .72rem 'JetBrains Mono',ui-monospace,monospace}
.nt-tabs button.on{background:${INK};color:#FBF6EA}.nt-tabs button.on b{background:#4B45E8;color:#fff}
.nt-list{display:grid;gap:.6rem;padding-bottom:2rem}
.nt-row{--rx:0deg;--ry:0deg;--mx:50%;--my:50%;position:relative;overflow:hidden;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:1rem;width:100%;padding:.95rem 1.2rem .95rem 1.4rem;border-radius:1.1rem;background:#fff;border:1px solid rgba(20,23,58,.12);text-align:left;font:inherit;color:${INK};cursor:pointer;transform:perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .2s ease-out,box-shadow .3s,background .3s}
.nt-row:hover{box-shadow:0 18px 28px -22px rgba(20,23,58,.6);background:#FFFDF6}
.nt-row:focus-visible{outline:3px solid #6A63F5;outline-offset:2px}
.nt-row::before{content:'';position:absolute;left:0;top:0;bottom:0;width:.4rem;background:var(--tone)}
.nt-row.new::before{background:#4B45E8}
.nt-row .glow{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(12rem circle at var(--mx) var(--my),rgba(255,200,87,.35),transparent 60%)}.nt-row:hover .glow{opacity:1}
.nt-row .ico{position:relative;display:grid;place-items:center;width:2.9rem;height:2.9rem;border-radius:.85rem;background:var(--tone)}
.nt-row .ico svg{width:1.4rem;height:1.4rem;fill:none;stroke:${INK};stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.nt-row .ico i{position:absolute;right:-.25rem;top:-.25rem;width:.8rem;height:.8rem;border-radius:50%;background:#4B45E8;border:2px solid #fff}
.nt-row.new .ico i::after{content:'';position:absolute;inset:-2px;border-radius:50%;border:2px solid #4B45E8;animation:nt-ping 1.8s ease-out infinite}
@keyframes nt-ping{to{transform:scale(2.6);opacity:0}}
.nt-row .nb{display:grid;gap:.1rem;min-width:0}.nt-row .nb b{font-size:1.02rem;font-weight:600;overflow-wrap:anywhere}.nt-row.new .bd b{font-weight:800}
.nt-row .nb span{font-size:.88rem;color:#484E76;overflow-wrap:anywhere}
.nt-row small{font:500 .72rem 'JetBrains Mono',ui-monospace,monospace;color:#5A5E80;white-space:nowrap}
.nt-empty{display:grid;justify-items:center;text-align:center;gap:.4rem;padding:2.4rem 1rem 3rem}
.nt-empty .coin{width:8rem;height:8rem;perspective:600px;margin-bottom:.8rem}
.nt-empty .coin>div{width:100%;height:100%;display:grid;place-items:center;border-radius:50%;background:#C9F0EA;border:3px solid ${INK};box-shadow:0 12px 0 -2px ${INK};animation:nt-sway 5s ease-in-out infinite}
.nt-empty h3{margin:0;font:400 clamp(2.36rem,5.9vw,3.54rem)/1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}.nt-empty p{margin:0;max-width:24rem;color:#484E76}
@media(max-width:700px){.nt-hero .bell{display:none}.nt-row{grid-template-columns:auto minmax(0,1fr)}.nt-row small{grid-column:2}}
@media(prefers-reduced-motion:reduce){.nt-hero .bell>div,.nt-hero .bell svg,.nt-empty svg,.nt-empty .coin>div,.nt-row .ico i::after{animation:none}}
`;
