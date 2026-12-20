import { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Avatar, cx } from '@/Components/UI';
import { Backdrop, CountUp, FONTS, ICONS, Icon, KIT_CSS, PageHero, Rv } from '@/Components/TeacherKit';

const COLS = [
    ['pending', 'To decide', 'tone-a', 'Nothing waiting. Nice.'],
    ['accepted', 'Accepted', 'tone-t', 'No accepted candidate yet.'],
    ['rejected', 'Declined', 'tone-r', 'No declined application.'],
];

function Card({ a, i }) {
    const decide = (status) => router.patch(route('teacher.applications.decide', a.id), { status }, { preserveScroll: true });
    return (
        <Rv delay={i * 50}>
            <article className="ta-card">
                <div className="ta-who">
                    <Avatar name={a.student} src={a.avatar} size="h-11 w-11" />
                    <div><b>{a.student}</b><small>{a.offer}</small></div>
                </div>
                <div className="ta-meta">
                    <span><Icon d={ICONS.clock} className="h-3.5 w-3.5" />{a.date}</span>
                    <span className={a.hasCv ? 'cv' : ''}><Icon d={ICONS.file} className="h-3.5 w-3.5" />{a.hasCv ? 'CV attached' : 'No CV'}</span>
                </div>
                <div className="ta-act">
                    <Link href={route('applications.show', a.id)} className="tk-btn sm">Open</Link>
                    {a.status === 'pending' && (<>
                        <button className="tk-btn sm y" onClick={() => decide('accepted')}>Accept</button>
                        <button className="tk-btn sm d" onClick={() => decide('rejected')}>Decline</button>
                    </>)}
                </div>
            </article>
        </Rv>
    );
}

export default function Applications({ applications }) {
    const [q, setQ] = useState('');
    const [offer, setOffer] = useState('all');
    const offers = useMemo(() => [...new Set(applications.map((a) => a.offer))], [applications]);
    const shown = applications.filter((a) => (offer === 'all' || a.offer === offer) && (a.student + a.offer).toLowerCase().includes(q.toLowerCase()));
    const count = (s) => applications.filter((a) => a.status === s).length;

    return (
        <AppLayout title="Applications" bare backdrop={<Backdrop chalk={['hire = trust + talent', 'A+']} />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{KIT_CSS}{CSS}</style>

            <PageHero eyebrow="Candidate board" title="Your" em="applicants." dot="75,69,232"
                lead="Read each CV and message, talk with the student, then decide."
                aside={COLS.map(([k, l]) => (<div className="tk-stat" key={k}><b><CountUp value={count(k)} /></b><span>{l.toLowerCase()}</span></div>))} />

            {applications.length > 0 && (
                <Rv>
                    <div className="ta-bar">
                        <input className="tk-in" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search student or offer" aria-label="Search applications" />
                        <div className="ta-chips" role="group" aria-label="Filter by offer">
                            {['all', ...offers].map((o) => <button key={o} className={cx(offer === o && 'on')} onClick={() => setOffer(o)}>{o === 'all' ? 'All offers' : o}</button>)}
                        </div>
                    </div>
                </Rv>
            )}

            {applications.length ? (
                <div className="ta-board">
                    {COLS.map(([k, label, tone, empty]) => {
                        const items = shown.filter((a) => a.status === k);
                        return (
                            <section key={k} className={cx('ta-col', tone)}>
                                <h2><i />{label}<span>{items.length}</span></h2>
                                <div className="ta-stack">
                                    {items.length ? items.map((a, i) => <Card key={a.id} a={a} i={i} />) : <p className="ta-none">{empty}</p>}
                                </div>
                            </section>
                        );
                    })}
                </div>
            ) : (
                <div className="tk-card tk-empty" style={{ marginTop: '1.4rem' }}><h3>No applications yet</h3><p>Applications to your offers will be listed here.</p><Link href={route('teacher.offers')} className="tk-btn p">Post an offer</Link></div>
            )}
        </AppLayout>
    );
}

const CSS = `
.ta-bar{display:grid;gap:.8rem;margin-top:1.2rem}
.ta-bar .tk-in{max-width:24rem}
.ta-chips{display:flex;gap:.4rem;flex-wrap:wrap}
.ta-chips button{padding:.4rem .9rem;border-radius:999px;border:1px solid rgba(20,23,58,.14);background:#fff;font:600 .78rem Inter;color:#3C4068;cursor:pointer;transition:.18s}
.ta-chips button:hover{border-color:#14173A}.ta-chips button.on{background:#14173A;border-color:#14173A;color:#FBF6EA}
.ta-board{display:grid;grid-template-columns:repeat(3,1fr);gap:1.1rem;margin-top:1.2rem;align-items:start}
.ta-col{padding:1rem;border-radius:1.8rem;background:rgba(255,255,255,.55);border:1px solid rgba(20,23,58,.07);backdrop-filter:blur(6px)}
.ta-col h2{display:flex;align-items:center;gap:.6rem;margin:.2rem .4rem 1rem;font:400 1.6rem 'Instrument Serif',Georgia,serif;color:#14173A}
.ta-col h2 i{width:.7rem;height:.7rem;border-radius:50%;background:var(--c)}
.ta-col h2 span{margin-left:auto;font:600 .75rem 'JetBrains Mono',monospace;padding:.15rem .6rem;border-radius:999px;background:var(--s);color:#14173A}
.ta-stack{display:grid;gap:.8rem}
.ta-card{padding:1rem 1.1rem;border-radius:1.3rem;background:#fff;border:1px solid rgba(20,23,58,.08);border-left:4px solid var(--c);box-shadow:0 16px 26px -22px rgba(20,23,58,.55);transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
.ta-card:hover{transform:translateY(-3px);box-shadow:0 24px 30px -22px var(--c)}
.ta-who{display:flex;align-items:center;gap:.7rem}.ta-who b{display:block;font-weight:600;color:#14173A}.ta-who small{color:#5F6385}
.ta-meta{display:flex;gap:1rem;margin:.7rem 0;font-size:.76rem;color:#8B8DA8}.ta-meta span{display:inline-flex;align-items:center;gap:.3rem}.ta-meta .cv{color:#0F7A71;font-weight:600}
.ta-act{display:flex;gap:.4rem;flex-wrap:wrap}
.ta-none{margin:0;padding:1.4rem 1rem;text-align:center;font-size:.85rem;color:#8B8DA8;border:2px dashed rgba(20,23,58,.12);border-radius:1.2rem}
@media(max-width:1000px){.ta-board{grid-template-columns:1fr}}
`;
