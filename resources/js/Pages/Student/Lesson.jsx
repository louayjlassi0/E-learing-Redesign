import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import StudyAssistant from '@/Components/StudyAssistant';
import { Arrow, Backdrop, FONTS, Rv, SK_CSS, tint } from '@/Components/StudentKit';
import { cx } from '@/Components/UI';

const L = 'ABCDEFGH';

function QuizForm({ quiz, lesson, onDone }) {
    const [answers, setAnswers] = useState({});
    const [i, setI] = useState(0);
    const [sending, setSending] = useState(false);
    const qs = quiz.questions;
    const q = qs[i];
    const count = Object.keys(answers).length;
    const all = count === qs.length;
    const submit = () =>
        router.post(route('student.quiz.submit', lesson.id), { answers }, {
            preserveScroll: true,
            onStart: () => setSending(true),
            onFinish: () => setSending(false),
            onSuccess: onDone,
        });
    return (
        <div className="sl-quiz">
            <div className="sl-qbar"><i style={{ width: `${(count / qs.length) * 100}%` }} /></div>
            <p className="sl-qmeta">Question {i + 1} of {qs.length} · {count} answered</p>
            <h3 key={q.id} className="sl-qtext">{q.question ?? q.text}</h3>
            <div className="sl-opts" role="radiogroup" aria-label={q.question ?? q.text}>
                {q.options.map((o, k) => (
                    <button type="button" role="radio" aria-checked={answers[q.id] === k} key={k}
                        className={cx('sl-opt', answers[q.id] === k && 'on')}
                        onClick={() => setAnswers((a) => ({ ...a, [q.id]: k }))}>
                        <b>{L[k]}</b><span>{o}</span>
                    </button>
                ))}
            </div>
            <div className="sl-qnav">
                <button type="button" className="mc-btn is-ghost-d" disabled={i === 0} onClick={() => setI(i - 1)}>← Back</button>
                <span className="sl-dots">{qs.map((x, k) => <i key={x.id} className={cx(k === i && 'cur', answers[x.id] !== undefined && 'a')} onClick={() => setI(k)} />)}</span>
                {i < qs.length - 1
                    ? <button type="button" className="mc-btn" onClick={() => setI(i + 1)}>Next <Arrow /></button>
                    : <button type="button" className="mc-btn is-amber" disabled={!all || sending} onClick={submit}>{sending ? 'Checking…' : all ? 'Submit quiz' : `Answer all (${count}/${qs.length})`}</button>}
            </div>
        </div>
    );
}

function QuizResult({ quiz, attempt, onRetake }) {
    return (
        <div className="sl-result">
            <div className={cx('sl-score', attempt.passed ? 'ok' : 'no')}>
                <Ring p={attempt.score} size="7rem" color={attempt.passed ? '#2EC4B6' : '#FF8FA3'} />
                <div>
                    <em>{attempt.passed ? 'Passed' : 'Not yet'}</em>
                    <p>You scored {attempt.score}%. You need {quiz.passScore}% to pass.</p>
                    <button type="button" className="mc-btn" onClick={onRetake}>Retake the quiz</button>
                </div>
            </div>
            <ol className="sl-review">
                {quiz.questions.map((q, n) => {
                    const r = attempt.results.find((x) => x.id === q.id);
                    return (
                        <li key={q.id} className={r?.right ? 'ok' : 'no'}>
                            <span className="m">{r?.right ? '✓' : '✕'}</span>
                            <div>
                                <b>{n + 1}. {q.question ?? q.text}</b>
                                <p>Your answer: {q.options[r?.chosen] ?? '—'}</p>
                                {!r?.right && <p className="c">Correct: {q.options[r?.correct]}</p>}
                                {r?.explanation && <p className="x">{r.explanation}</p>}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}

export default function Lesson({ course, lesson, prev, next, isDone, position, total, quiz, attempt, lessons = [] }) {
    const [open, setOpen] = useState(false);
    const [retake, setRetake] = useState(false);
    const [busy, setBusy] = useState(false);
    const [, , ac] = tint(course.category);
    const showForm = quiz && (!attempt || retake);
    const [list, setList] = useState(false);
    const done = lessons.filter((l) => l.done).length;
    const pct = Math.round(((lessons.length ? done : position) / total) * 100);
    const toggle = () => router.post(route('student.lesson.complete', lesson.id), {}, { preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false) });
    const words = lesson.title.trim().split(' ');
    const last = words.pop();

    return (
        <AppLayout title={lesson.title} bare backdrop={<Backdrop />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{SK_CSS}{CSS}</style>

            <header className="sl-head">
                <Link href={route('student.course', course.id)} className="sc-back">← {course.title}</Link>
                <div className="sl-top">
                    <div>
                        <p className="mc-eyebrow"><i />Lesson {position} of {total}{lesson.kind ? ` · ${lesson.kind}` : ''}</p>
                        <h1 className="mc-h1 sl-h1">{words.join(' ')} <em>{last}</em></h1>
                    </div>
                    {next && <Link href={route('student.lesson', [course.id, next.id])} className="sl-next">Next lesson <Arrow /></Link>}
                </div>
                <div className="sl-prog">
                    <div className="sl-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Course progress"><i style={{ width: `${pct}%`, background: ac }} /></div>
                    <b>{lessons.length ? `${done} of ${total} done` : `${position} of ${total}`} · {pct}%</b>
                </div>
            </header>

            <div className={cx('sl-grid', !lessons.length && 'solo')}>
                {lessons.length > 0 && (
                <aside className="sl-rail">
                        <nav className={cx('mc-panel sl-list', list && 'open')} aria-label="Lessons in this course">
                            <button type="button" className="sl-toggle" aria-expanded={list} onClick={() => setList(!list)}>All lessons <span>{list ? '−' : '+'}</span></button>
                            <h3>In this course</h3>
                            <ol>
                                {lessons.map((l, i) => (
                                    <li key={l.id}>
                                        <Link href={route('student.lesson', [course.id, l.id])} className={cx(l.id === lesson.id && 'cur', l.done && 'done')} aria-current={l.id === lesson.id ? 'page' : undefined}>
                                            <i>{l.done ? '✓' : i + 1}</i><span>{l.title}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ol>
                        </nav>
                </aside>
                )}

                <main className="sl-main">
                    <Rv>
                        <article className="mc-panel sl-card">
                            {lesson.embed && <div className="sl-video"><iframe src={lesson.embed} title={lesson.title} allowFullScreen /></div>}
                            {lesson.video_url && !lesson.embed && <a href={lesson.video_url} target="_blank" rel="noreferrer" className="mc-btn">Watch the video <Arrow /></a>}
                            {lesson.content && <div className="sl-text">{lesson.content}</div>}
                            {lesson.pdf && <a href={lesson.pdf} target="_blank" rel="noreferrer" className="mc-btn is-amber sl-pdf">Open the PDF</a>}
                            {!lesson.embed && !lesson.video_url && !lesson.content && !lesson.pdf && (
                                <div className="mc-empty small"><h2>No content <em>yet</em></h2><p>The teacher has not added content to this lesson yet.</p></div>
                            )}
                        </article>
                    </Rv>

                    {quiz && (
                        <Rv>
                            <section className="sl-quizwrap">
                                <div className="mc-gridhead dk"><h2>Check yourself</h2><span>{quiz.questions.length} questions</span></div>
                                {showForm
                                    ? <QuizForm quiz={quiz} lesson={lesson} onDone={() => setRetake(false)} />
                                    : <QuizResult quiz={quiz} attempt={attempt} onRetake={() => setRetake(true)} />}
                            </section>
                        </Rv>
                    )}

                    <Rv>
                        <div className="sl-foot">
                            {prev ? <Link href={route('student.lesson', [course.id, prev.id])} className="sl-pn"><small>← Previous</small><b>{prev.title ?? 'Previous lesson'}</b></Link> : <span />}
                            {quiz ? (
                                <span className={cx('sl-done', isDone && 'on')}>{isDone ? '✓ Lesson completed' : 'Pass the quiz to complete this lesson'}</span>
                            ) : (
                                <button type="button" onClick={toggle} disabled={busy} aria-pressed={isDone} className={cx('sl-done btn', isDone && 'on')}>
                                    <i>{isDone ? '✓' : ''}</i>{isDone ? 'Completed' : 'Mark as done'}
                                </button>
                            )}
                            {next ? <Link href={route('student.lesson', [course.id, next.id])} className="sl-pn r"><small>Next lesson →</small><b>{next.title ?? 'Next lesson'}</b></Link> : <span />}
                        </div>
                    </Rv>
                </main>
            </div>

            <StudyAssistant lessonId={lesson.id} lessonTitle={lesson.title} open={open} onOpenChange={setOpen} />
        </AppLayout>
    );
}

const CSS = `
.sc-back{display:inline-block;margin-bottom:1rem;font-size:.82rem;font-weight:700;color:#4B45E8;text-decoration:none}.sc-back:hover{text-decoration:underline}
.mc-panel{padding:1.3rem 1.4rem;border-radius:1.8rem;background:rgba(255,255,255,.92);border:1px solid rgba(20,23,58,.08)}
.mc-panel h3{margin:0;font:400 1.7rem/1 'Instrument Serif',Georgia,serif}
.mc-panel.dark{background:#0E1230;color:#FBF6EA;border-color:transparent}
.mc-gridhead{display:flex;align-items:baseline;justify-content:space-between;gap:1rem;margin:0 0 1rem}
.mc-gridhead h2{margin:0;font:400 clamp(1.8rem,3vw,2.4rem)/1 'Instrument Serif',Georgia,serif}
.mc-gridhead span{font:600 .68rem 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;opacity:.7}
.sl-head{padding:.4rem 0 1.4rem}.sl-h1{font-size:clamp(2.4rem,4.6vw,4rem)}
.sl-top{display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;flex-wrap:wrap}
.sl-next{display:inline-flex;align-items:center;gap:.6rem;padding:.9rem 1.5rem;border-radius:999px;background:#14173A;color:#fff;font-weight:700;font-size:.9rem;text-decoration:none;transition:.3s}.sl-next:hover{background:#4B45E8;transform:translateY(-2px)}
.sl-next svg{transition:transform .3s}.sl-next:hover svg{transform:translateX(4px)}
.sl-prog{display:flex;align-items:center;gap:1rem;margin-top:1.3rem}
.sl-prog b{flex:none;font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#5A5E80}
.sl-track{flex:1;height:.6rem;border-radius:99px;background:rgba(20,23,58,.1);overflow:hidden}
.sl-track i{display:block;height:100%;border-radius:99px;animation:sl-fill 1s cubic-bezier(.2,.8,.2,1) both}
@keyframes sl-fill{from{width:0}}
.sl-grid{display:grid;grid-template-columns:18rem minmax(0,1fr);gap:1.4rem;align-items:start}
.sl-main{display:grid;gap:1.4rem;min-width:0;width:100%;max-width:52rem}
.sl-grid.solo{grid-template-columns:minmax(0,1fr)}
.sl-rail{position:sticky;top:1rem;display:grid;gap:1rem;min-width:0}
.sl-list{padding:1rem}.sl-list h3{margin:.2rem .5rem .8rem;font-size:1.4rem}
.sl-list ol{list-style:none;margin:0;padding:0;display:grid;gap:.2rem;max-height:min(58vh,30rem);overflow:auto}
.sl-list a{display:flex;align-items:center;gap:.7rem;padding:.55rem .6rem;border-radius:1rem;color:#3C4068;font-size:.85rem;font-weight:600;line-height:1.3;text-decoration:none;transition:background .2s}
.sl-list a:hover{background:rgba(20,23,58,.06)}
.sl-list a i{display:grid;place-items:center;flex:none;width:1.8rem;height:1.8rem;border-radius:50%;background:rgba(20,23,58,.08);font:700 .72rem 'JetBrains Mono',monospace;font-style:normal}
.sl-list a.done i{background:#2EC4B6;color:#0B2F2B}
.sl-list a.cur{background:#14173A;color:#fff}.sl-list a.cur i{background:#FFB938;color:#14173A}
.sl-list span{min-width:0;overflow-wrap:anywhere}
.sl-toggle{display:none}
.sl-card{display:grid;gap:1.1rem;padding:1.6rem}
.sl-video{aspect-ratio:16/9;border-radius:1.3rem;overflow:hidden;background:#0E1230}.sl-video iframe{width:100%;height:100%;border:0}
.sl-text{white-space:pre-line;line-height:1.75;font-size:1.02rem;color:#262A52;overflow-wrap:anywhere}
.sl-pdf,.sl-card .mc-btn{justify-self:start}
.sl-quizwrap{padding:1.6rem;border-radius:2rem;background:#0E1230;color:#FBF6EA}
.mc-btn.is-ghost-d{background:transparent;color:#FBF6EA;box-shadow:inset 0 0 0 1.5px rgba(251,246,234,.4)}.mc-btn.is-ghost-d:hover{background:rgba(251,246,234,.12)}
.sl-quizwrap .mc-btn:not(.is-amber):not(.is-ghost-d){background:#6A63F5}
.sl-quizwrap .mc-btn:disabled{opacity:.45;cursor:not-allowed;transform:none;box-shadow:none}
.sl-qbar{height:.4rem;border-radius:9px;background:rgba(251,246,234,.15);overflow:hidden}.sl-qbar i{display:block;height:100%;background:linear-gradient(90deg,#FFB938,#2EC4B6);transition:width .5s}
.sl-qmeta{margin:.9rem 0 0;font:600 .68rem 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;opacity:.7}
.sl-qtext{margin:.5rem 0 1.1rem;font:400 clamp(1.6rem,2.6vw,2.1rem)/1.15 'Instrument Serif',Georgia,serif;animation:sl-in .45s both}
@keyframes sl-in{from{opacity:0;transform:translateY(10px)}}
.sl-opts{display:grid;gap:.6rem}
.sl-opt{display:flex;align-items:center;gap:.9rem;width:100%;padding:.85rem 1rem;border-radius:1.2rem;border:1.5px solid rgba(251,246,234,.2);background:rgba(251,246,234,.05);color:inherit;text-align:left;font:500 .98rem Inter,sans-serif;cursor:pointer;transition:.25s}
.sl-opt:hover{transform:translateX(4px);border-color:rgba(251,246,234,.6)}
.sl-opt b{display:grid;place-items:center;flex:none;width:2rem;height:2rem;border-radius:50%;background:rgba(251,246,234,.12);font:700 .8rem 'JetBrains Mono',monospace}
.sl-opt.on{background:#FFB938;border-color:#FFB938;color:#14173A}.sl-opt.on b{background:#14173A;color:#FFB938}
.sl-opt:focus-visible{outline:3px solid #6A63F5;outline-offset:2px}
.sl-qnav{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-top:1.3rem;flex-wrap:wrap}
.sl-dots{display:flex;gap:.35rem}.sl-dots i{width:.6rem;height:.6rem;border-radius:50%;background:rgba(251,246,234,.2);cursor:pointer}.sl-dots i.a{background:#2EC4B6}.sl-dots i.cur{box-shadow:0 0 0 3px rgba(251,246,234,.45)}
.sl-score{display:flex;align-items:center;gap:1.4rem;flex-wrap:wrap;padding-bottom:1.2rem;border-bottom:1px solid rgba(251,246,234,.15)}
.sl-score .mc-ring b{color:#FBF6EA}.sl-score .mc-ring circle{stroke:rgba(251,246,234,.18)}.sl-score .mc-ring circle.v{stroke:var(--rc)}
.sl-score em{font:italic 400 2.6rem/1 'Instrument Serif',serif}.sl-score.ok em{color:#2EC4B6}.sl-score.no em{color:#FF8FA3}
.sl-score p{margin:.3rem 0 .8rem;opacity:.8}
.sl-review{list-style:none;margin:1.1rem 0 0;padding:0;display:grid;gap:.7rem}
.sl-review li{display:flex;gap:.8rem;padding:.9rem 1rem;border-radius:1.2rem;background:rgba(251,246,234,.06)}
.sl-review .m{display:grid;place-items:center;flex:none;width:1.8rem;height:1.8rem;border-radius:50%;font-weight:700;font-size:.8rem}
.sl-review .ok .m{background:#2EC4B6;color:#0B2F2B}.sl-review .no .m{background:#FF8FA3;color:#3A0B18}
.sl-review p{margin:.2rem 0 0;font-size:.88rem;opacity:.85}.sl-review .c{color:#2EC4B6;opacity:1}.sl-review .x{font-style:italic;opacity:.7}
.sl-foot{display:grid;grid-template-columns:1fr auto 1fr;align-items:stretch;gap:.8rem}
.sl-pn{display:grid;gap:.15rem;padding:1rem 1.2rem;border-radius:1.5rem;background:rgba(255,255,255,.92);border:1px solid rgba(20,23,58,.09);text-decoration:none;color:#14173A;transition:.3s}
.sl-pn:hover{transform:translateY(-3px);border-color:#6A63F5;box-shadow:0 18px 28px -22px rgba(20,23,58,.6)}
.sl-pn.r{text-align:right}.sl-pn small{font:600 .66rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#5A5E80}.sl-pn b{font:400 1.25rem/1.1 'Instrument Serif',serif}
.sl-done{display:flex;align-items:center;justify-content:center;gap:.6rem;padding:.9rem 1.3rem;border-radius:999px;background:rgba(20,23,58,.07);font-weight:700;font-size:.85rem;color:#3C4068;text-align:center}
.sl-done.btn{border:0;cursor:pointer;background:#14173A;color:#fff;transition:.3s}.sl-done.btn:hover{background:#4B45E8}
.sl-done.btn i{display:grid;place-items:center;width:1.4rem;height:1.4rem;border-radius:50%;border:2px solid currentColor;font-style:normal;font-size:.8rem}
.sl-done.on{background:#2EC4B6;color:#0B2F2B}.sl-done.btn.on i{background:#0B2F2B;color:#2EC4B6;border-color:#0B2F2B;animation:sl-pop .5s}
@keyframes sl-pop{40%{transform:scale(1.4)}}
@media(max-width:1000px){.sl-grid{grid-template-columns:minmax(0,1fr)}.sl-rail{position:static}.sl-list{padding:.5rem}
.sl-toggle{display:flex;justify-content:space-between;width:100%;padding:.6rem .8rem;border:0;background:none;font:700 .9rem Inter,sans-serif;color:#14173A;cursor:pointer}
.sl-list h3{display:none}.sl-list ol{display:none}.sl-list.open ol{display:grid}}
@media(max-width:640px){.sl-foot{grid-template-columns:1fr}.sl-pn.r{text-align:left}.sl-card,.sl-quizwrap{padding:1.1rem}.sl-next{width:100%;justify-content:center}}
@media(prefers-reduced-motion:reduce){.sl-track i,.sl-qtext,.sl-done.btn.on i{animation:none}}
html[data-theme="dark"] .sl-list a.cur{background:#FFB938;color:#14173A}
html[data-theme="dark"] .sl-list a.cur i{background:#14173A;color:#FFB938}
html[data-theme="dark"] .sl-next{background:#FFB938;color:#14173A}
`;
