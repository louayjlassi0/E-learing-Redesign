import { useMemo, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Avatar, cx } from '@/Components/UI';
import { Backdrop, CountUp, FONTS, ICONS, Icon, KIT_CSS, PageHero } from '@/Components/TeacherKit';

function Thread({ q }) {
    const { data, setData, patch, processing, errors, reset } = useForm({ answer: '' });
    const submit = (e) => { e.preventDefault(); patch(route('teacher.questions.answer', q.id), { preserveScroll: true, onSuccess: () => reset() }); };
    return (
        <div className="tq-thread" key={q.id}>
            <header>
                <span className="tq-course">{q.course}</span>
                <span className="tq-time">{q.time}</span>
            </header>
            <div className="tq-msg">
                <Avatar name={q.author} src={q.avatar} size="h-10 w-10" />
                <div className="tq-bubble"><b>{q.author}</b><p>{q.body}</p></div>
            </div>
            {q.answer ? (
                <div className="tq-msg me">
                    <div className="tq-bubble me"><b>You</b><p>{q.answer}</p><small>Answered {q.answeredAt}</small></div>
                </div>
            ) : (
                <form onSubmit={submit} className="tq-composer">
                    <label className="tk-label" htmlFor={`a-${q.id}`}>Your answer</label>
                    <textarea id={`a-${q.id}`} className="tk-in" rows="5" value={data.answer} placeholder={`Reply to ${q.author.split(' ')[0]}…`} onChange={(e) => setData('answer', e.target.value)} />
                    {errors.answer && <p className="tk-err">{errors.answer}</p>}
                    <div className="tq-send"><span>{data.answer.trim().length} characters</span>
                        <button className="tk-btn p" disabled={processing || !data.answer.trim()}>Send answer <Icon d={ICONS.send} className="h-4 w-4" /></button>
                    </div>
                </form>
            )}
        </div>
    );
}

export default function Questions({ questions }) {
    const waiting = questions.filter((q) => !q.answer).length;
    const [tab, setTab] = useState(waiting ? 'waiting' : 'all');
    const [id, setId] = useState(null);
    const list = useMemo(() => questions.filter((q) => tab === 'all' || (tab === 'waiting' ? !q.answer : !!q.answer)), [questions, tab]);
    const cur = questions.find((q) => q.id === id) || list[0];

    return (
        <AppLayout title="Questions" bare backdrop={<Backdrop chalk={['why? how? what if…', 'A+']} />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{KIT_CSS}{CSS}</style>

            <PageHero eyebrow="Student inbox" title="Your" em="questions." dot="224,86,111"
                lead={waiting ? `${waiting} question${waiting === 1 ? '' : 's'} waiting for your answer.` : 'Questions from the students of your courses.'}
                aside={[[waiting, 'waiting'], [questions.length - waiting, 'answered']].map(([v, l]) => (<div className="tk-stat" key={l}><b><CountUp value={v} /></b><span>{l}</span></div>))} />

            {questions.length ? (
                <div className="tq-split">
                    <aside className="tk-card tq-list">
                        <div className="tq-tabs" role="tablist">
                            {[['waiting', `Waiting ${waiting}`], ['answered', 'Answered'], ['all', 'All']].map(([k, l]) => (
                                <button key={k} role="tab" aria-selected={tab === k} className={cx(tab === k && 'on')} onClick={() => { setTab(k); setId(null); }}>{l}</button>
                            ))}
                        </div>
                        <ul>
                            {list.length ? list.map((q) => (
                                <li key={q.id}><button className={cx('tq-item', cur?.id === q.id && 'on')} onClick={() => setId(q.id)}>
                                    <Avatar name={q.author} src={q.avatar} size="h-10 w-10" />
                                    <span className="tq-t"><b>{q.author}</b><small>{q.body}</small></span>
                                    {!q.answer && <i className="tq-dot" aria-label="Waiting" />}
                                </button></li>
                            )) : <li className="tq-none">Nothing here.</li>}
                        </ul>
                    </aside>
                    <section className="tk-card tq-view">{cur ? <Thread q={cur} /> : <p className="tq-none">Pick a question.</p>}</section>
                </div>
            ) : (
                <div className="tk-card tk-empty" style={{ marginTop: '1.4rem' }}><h3>No question yet</h3><p>When a student asks something about one of your courses, it will appear here.</p></div>
            )}
        </AppLayout>
    );
}

const CSS = `
.tq-split{display:grid;grid-template-columns:22rem 1fr;gap:1.1rem;margin-top:1.4rem;align-items:start}
.tq-list{padding:.8rem;position:sticky;top:1rem}
.tq-tabs{display:flex;gap:.3rem;padding:.2rem;border-radius:999px;background:#F1EDE0;margin-bottom:.6rem}
.tq-tabs button{flex:1;padding:.45rem .6rem;border:0;border-radius:999px;background:transparent;font:600 .78rem Inter;color:#5F6385;cursor:pointer;transition:.2s}
.tq-tabs button.on{background:#fff;color:#14173A;box-shadow:0 2px 8px -3px rgba(20,23,58,.4)}
.tq-list ul{list-style:none;margin:0;padding:0;display:grid;gap:.2rem;max-height:32rem;overflow:auto}
.tq-item{display:flex;align-items:center;gap:.7rem;width:100%;padding:.7rem;border:0;border-radius:1.1rem;background:transparent;text-align:left;cursor:pointer;transition:.18s}
.tq-item:hover{background:rgba(20,149,138,.07)}.tq-item.on{background:#E1F4F1}
.tq-item .tq-t{flex:1;min-width:0}.tq-item b{display:block;font-weight:600;color:#14173A}
.tq-item small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#5F6385}
.tq-dot{width:.6rem;height:.6rem;border-radius:50%;background:#E0566F;flex:none;animation:tq-p 1.8s infinite}
@keyframes tq-p{0%{box-shadow:0 0 0 0 rgba(224,86,111,.5)}100%{box-shadow:0 0 0 8px rgba(224,86,111,0)}}
.tq-none{padding:1.4rem;text-align:center;color:#8B8DA8;font-size:.88rem}
.tq-view{padding:1.6rem;min-height:22rem}
.tq-thread{display:grid;gap:1rem;animation:tq-in .45s cubic-bezier(.2,.8,.2,1) both}
@keyframes tq-in{from{opacity:0;transform:translateY(10px)}}
.tq-thread header{display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap}
.tq-course{font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#14958A;border:1px solid rgba(20,149,138,.4);border-radius:999px;padding:.2rem .7rem}
.tq-time{font-size:.8rem;color:#8B8DA8}
.tq-msg{display:flex;gap:.7rem;align-items:flex-end}.tq-msg.me{justify-content:flex-end}
.tq-bubble{max-width:34rem;padding:.9rem 1.15rem;border-radius:1.4rem 1.4rem 1.4rem .4rem;background:#F4F0E4}
.tq-bubble b{display:block;margin-bottom:.15rem;font-size:.8rem;color:#5F6385}
.tq-bubble p{margin:0;white-space:pre-line;color:#14173A;line-height:1.5}
.tq-bubble.me{background:#14173A;border-radius:1.4rem 1.4rem .4rem 1.4rem}.tq-bubble.me b,.tq-bubble.me small{color:rgba(251,246,234,.65)}.tq-bubble.me p{color:#FBF6EA}
.tq-bubble small{display:block;margin-top:.4rem;font-size:.72rem}
.tq-composer{padding:1.1rem;border-radius:1.5rem;border:2px dashed rgba(20,149,138,.35);background:rgba(225,244,241,.4)}
.tq-send{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-top:.7rem;font-size:.78rem;color:#8B8DA8}
@media(max-width:1000px){.tq-split{grid-template-columns:1fr}.tq-list{position:static}.tq-list ul{max-height:16rem}}
`;
