import { useMemo } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Avatar, cx } from '@/Components/UI';
import { Arrow, Backdrop, CountUp, FONTS, Quote, Ring, Rv, SK_CSS, Stack3D, tint } from '@/Components/StudentKit';

const MIN_PER_LESSON = 10; // rough estimate, always shown with "about"
const hours = (m) => (m >= 60 ? `${Math.round(m / 6) / 10} h` : `${m} min`);

function AskForm({ course }) {
    const { data, setData, post, processing, errors, reset } = useForm({ body: '' });
    const submit = (e) => {
        e.preventDefault();
        post(route('student.questions.store', course.id), { preserveScroll: true, onSuccess: () => reset() });
    };
    return (
        <form onSubmit={submit} className="mc-panel sc-ask">
            <h3>Ask {course.teacher.split(' ')[0]}</h3>
            <p className="hint">A question about this course. Your teacher answers here, so others can learn from it too.</p>
            <label className="sr-only" htmlFor="question">Ask {course.teacher} a question about this course</label>
            <textarea id="question" className="sc-in" rows="4" placeholder="What are you stuck on?" value={data.body} onChange={(e) => setData('body', e.target.value)} />
            {errors.body && <p className="sc-err">{errors.body}</p>}
            <button className="mc-btn" disabled={processing || !data.body.trim()}>Send my question <Arrow /></button>
        </form>
    );
}

function Step({ l, i, course, next, total }) {
    const state = l.done ? 'done' : l.id === next ? 'next' : 'todo';
    return (
        <Rv delay={Math.min(i, 6) * 50} className={cx('sc-step', i % 2 && 'r')}>
            <Link href={route('student.lesson', [course.id, l.id])} className={cx('sc-lesson', state)}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <span className="t">
                    {state === 'next' && <em className="up">Up next</em>}
                    <b>{l.title}</b>
                    <small>{l.kind}</small>
                </span>
                <span className="s">{l.done ? 'Completed' : state === 'next' ? 'Start' : 'To do'}</span>
            </Link>
            <span className={cx('sc-node', state)} aria-hidden="true">{l.done ? '✓' : i + 1}</span>
            <span className="sc-gap" />
        </Rv>
    );
}

export default function Course({ course, lessons, progress, nextId, questions }) {
    const [bg, fg, ac] = tint(course.category);
    const done = lessons.filter((l) => l.done).length;
    const left = lessons.length - done;
    const fill = lessons.length ? (done / lessons.length) * 100 : 0;
    const words = course.title.trim().split(' ');
    const last = words.pop();
    const verb = progress >= 100 ? 'Review the course' : progress > 0 ? 'Continue' : 'Start the course';
    const target = nextId || lessons[0]?.id;

    const tiles = useMemo(() => [
        ['Progress', <><CountUp value={progress} />%</>, '#6A63F5', '#fff'],
        ['Lessons done', <><CountUp value={done} /><small>/{lessons.length}</small></>, '#2EC4B6', '#0B2F2B'],
        ['Still to do', <CountUp value={left} />, '#FFC857', '#3A2A05'],
        ['About', hours(left * MIN_PER_LESSON), '#14173A', '#FBF6EA'],
    ], [progress, done, left, lessons.length]);

    return (
        <AppLayout title={course.title} bare backdrop={<Backdrop />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{SK_CSS}{CSS}</style>

            <section className="sc-hero" style={{ '--bg': bg, '--fg': fg, '--ac': ac }}>
                <div className="sc-hero-t">
                    <Link href={route('student.courses')} className="sc-back">← My courses</Link>
                    <p className="mc-eyebrow"><i />{course.category} · {course.level}</p>
                    <h1 className="mc-h1">{words.join(' ')} <em>{last}</em></h1>
                    <p className="sc-by">Taught by {course.teacher}</p>
                    {course.description && <p className="mc-lead">{course.description}</p>}
                    <div className="sc-cta">
                        {target && <Link href={route('student.lesson', [course.id, target])} className="mc-btn">{verb} <Arrow /></Link>}
                        {progress >= 100 && <Link href={route('student.certificate', course.id)} className="mc-btn is-amber">Get my certificate</Link>}
                    </div>
                </div>
                <div className="sc-hero-v">
                    <Stack3D />
                    <div className="sc-ring"><Ring p={progress} size="5.2rem" color={ac} /><span>your progress</span></div>
                </div>
            </section>

            <div className="mc-tiles">
                {tiles.map(([l, v, b, c], i) => (
                    <Rv key={l} delay={i * 70}>
                        <div className="mc-tile" data-sw-keep="" style={{ background: b, color: c }}><span>{l}</span><b>{v}</b><i /></div>
                    </Rv>
                ))}
            </div>

            <Rv><div className="mc-gridhead"><h2>The lesson path</h2><span>{lessons.length} lessons</span></div></Rv>
            {lessons.length ? (
                <div className="sc-path" style={{ '--fill': `${fill}%` }}>
                    <span className="sc-line" aria-hidden="true"><i /></span>
                    {lessons.map((l, i) => <Step key={l.id} l={l} i={i} course={course} next={nextId} total={lessons.length} />)}
                </div>
            ) : (
                <div className="mc-empty small"><h2>No lessons <em>yet</em></h2><p>The teacher has not added lessons to this course yet.</p></div>
            )}

            <Rv><div className="mc-gridhead" style={{ marginTop: '2.6rem' }}><h2>Ask the teacher</h2><span>{questions.length} {questions.length === 1 ? 'question' : 'questions'}</span></div></Rv>
            <div className="sc-qa">
                <Rv><AskForm course={course} /></Rv>
                <div className="sc-thread">
                    {questions.length ? questions.map((q, i) => (
                        <Rv key={q.id} delay={Math.min(i, 4) * 60}>
                            <article className="sc-q">
                                <div className="sc-msg">
                                    <Avatar name={q.author} src={q.avatar} size="h-10 w-10" />
                                    <div className="sc-bub">
                                        <p className="who"><b>{q.mine ? 'You' : q.author}</b><span>{q.time}</span></p>
                                        <p className="bd">{q.body}</p>
                                    </div>
                                </div>
                                {q.answer ? (
                                    <div className="sc-msg ans">
                                        <div className="sc-bub t">
                                            <p className="who"><b>{course.teacher}</b><span>{q.answeredAt}</span></p>
                                            <p className="bd">{q.answer}</p>
                                        </div>
                                        <span className="sc-tmark" aria-hidden="true">T</span>
                                    </div>
                                ) : <p className="sc-wait"><i />Waiting for the teacher&apos;s answer</p>}
                            </article>
                        </Rv>
                    )) : (
                        <div className="mc-empty small"><h2>No questions <em>yet</em></h2><p>Be the first to ask the teacher something about this course.</p></div>
                    )}
                </div>
            </div>

            <Rv>
                <div className="mc-panel dark sc-quote"><Quote /></div>
            </Rv>
        </AppLayout>
    );
}

const CSS = `
.sc-hero{position:relative;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);align-items:center;gap:1rem;padding:.4rem 0 1.6rem}
.sc-back{display:inline-block;margin-bottom:1.1rem;font-size:.82rem;font-weight:700;color:#4B45E8;text-decoration:none}.sc-back:hover{text-decoration:underline}
.sc-by{margin:.8rem 0 0;font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-size:1.5rem;color:#5A5E80}
.sc-cta{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.5rem}
.sc-hero-v{position:relative}
.sc-ring{position:absolute;right:.5rem;top:.2rem;display:grid;justify-items:center;gap:.3rem;padding:.7rem .8rem;border-radius:1.4rem;background:rgba(255,255,255,.9);border:1px solid rgba(20,23,58,.08);box-shadow:0 18px 30px -22px rgba(20,23,58,.6);font:600 .6rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#5A5E80;animation:mc-bob 8s ease-in-out infinite}
.mc-tile b small{display:inline;font-size:1.6rem;opacity:.6}
.mc-gridhead{display:flex;align-items:baseline;justify-content:space-between;gap:1rem;margin:1.8rem 0 1rem}
.mc-gridhead h2{margin:0;font:400 clamp(1.9rem,3vw,2.6rem)/1 'Instrument Serif',Georgia,serif;color:#14173A}
.mc-gridhead span{font:600 .68rem 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#5A5E80}
.mc-panel{padding:1.3rem 1.4rem;border-radius:1.8rem;background:rgba(255,255,255,.9);border:1px solid rgba(20,23,58,.08)}
.mc-panel h3{font:400 1.7rem/1 'Instrument Serif',Georgia,serif;color:#14173A}
.mc-panel .hint{margin:0;font-size:.85rem;color:#5A5E80}
.mc-panel.dark{background:#0E1230;color:#FBF6EA;border-color:transparent}

.sc-path{position:relative;display:grid;gap:.9rem;padding:.6rem 0 .4rem}
.sc-line{position:absolute;left:50%;top:1.2rem;bottom:1.2rem;width:4px;margin-left:-2px;border-radius:4px;background:repeating-linear-gradient(180deg,rgba(20,23,58,.18) 0 8px,transparent 8px 16px)}
.sc-line i{position:absolute;left:0;top:0;width:100%;height:var(--fill);border-radius:4px;background:linear-gradient(180deg,#6A63F5,#2EC4B6);transition:height 1.4s cubic-bezier(.2,.8,.2,1)}
.sc-step{display:grid;grid-template-columns:minmax(0,1fr) 3.4rem minmax(0,1fr);align-items:center}
.sc-step .sc-lesson{grid-column:1;grid-row:1}.sc-step .sc-node{grid-column:2;grid-row:1}.sc-step .sc-gap{grid-column:3}
.sc-step.r .sc-lesson{grid-column:3}.sc-step.r .sc-gap{grid-column:1;grid-row:1}
.sc-node{position:relative;z-index:1;display:grid;place-items:center;width:3rem;height:3rem;margin:0 auto;border-radius:50%;background:#FBF6EA;border:3px solid rgba(20,23,58,.25);font:700 .9rem Inter,sans-serif;color:#3C4068}
.sc-node.done{background:#2EC4B6;border-color:#2EC4B6;color:#fff;font-size:1.1rem}
.sc-node.next{background:#6A63F5;border-color:#6A63F5;color:#fff;animation:sc-pulse 1.8s infinite}
@keyframes sc-pulse{0%{box-shadow:0 0 0 0 rgba(106,99,245,.5)}100%{box-shadow:0 0 0 16px rgba(106,99,245,0)}}
.sc-lesson{display:flex;align-items:center;gap:1rem;padding:1rem 1.2rem;border-radius:1.6rem;background:rgba(255,255,255,.9);border:1px solid rgba(20,23,58,.09);text-decoration:none;color:#14173A;transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s,border-color .35s}
.sc-lesson:hover{transform:translateY(-4px) rotate(-.4deg);box-shadow:0 26px 36px -26px rgba(20,23,58,.55)}
.sc-lesson .n{font:400 3.2rem/.8 'Instrument Serif',Georgia,serif;color:transparent;-webkit-text-stroke:1.5px rgba(20,23,58,.4);transition:.4s}
.sc-lesson:hover .n{color:#6A63F5;-webkit-text-stroke-color:#6A63F5}
.sc-lesson .t{flex:1;min-width:0}
.sc-lesson .t b{display:block;font:400 1.4rem/1.1 'Instrument Serif',Georgia,serif;overflow-wrap:anywhere}
.sc-lesson .t small{color:#5A5E80;text-transform:capitalize}
.sc-lesson .up{display:inline-block;margin-bottom:.25rem;font:700 .62rem 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;font-style:normal;color:#4B45E8}
.sc-lesson .s{flex:none;padding:.25rem .7rem;border-radius:999px;background:rgba(20,23,58,.07);font-size:.72rem;font-weight:700;color:#3C4068}
.sc-lesson.done{background:#E1F6F3;border-color:rgba(46,196,182,.5)}.sc-lesson.done .s{background:#2EC4B6;color:#0B2F2B}
.sc-lesson.next{background:#EEF0FF;border-color:#6A63F5;box-shadow:0 0 0 3px rgba(106,99,245,.18)}.sc-lesson.next .s{background:#14173A;color:#fff}

.sc-qa{display:grid;grid-template-columns:minmax(0,22rem) minmax(0,1fr);gap:1.4rem;align-items:start;margin-bottom:2.4rem}
.sc-ask{position:sticky;top:1rem;display:grid;gap:.7rem}.sc-ask h3{margin:0}
.sc-in{width:100%;border:1.5px solid rgba(20,23,58,.15);border-radius:1.2rem;background:#fff;padding:.8rem 1rem;font:500 .92rem Inter,sans-serif;color:#14173A;resize:vertical;transition:.2s}
.sc-in:focus{outline:none;border-color:#4B45E8;box-shadow:0 0 0 4px rgba(75,69,232,.16)}
.sc-err{margin:0;font-size:.8rem;color:#C23F5B}
.sc-ask .mc-btn{justify-self:start}.sc-ask .mc-btn:disabled{opacity:.5;cursor:not-allowed;transform:none;box-shadow:none}
.sc-thread{display:grid;gap:1rem}
.sc-q{display:grid;gap:.6rem;padding:1.1rem 1.2rem;border-radius:1.8rem;background:rgba(255,255,255,.88);border:1px solid rgba(20,23,58,.08)}
.sc-msg{display:flex;gap:.7rem;align-items:flex-end}.sc-msg.ans{justify-content:flex-end}
.sc-bub{max-width:38rem;padding:.8rem 1.05rem;border-radius:1.3rem 1.3rem 1.3rem .35rem;background:#F4F0E4}
.sc-bub.t{background:#FFF1D0;border-radius:1.3rem 1.3rem .35rem 1.3rem;border:1px solid rgba(255,184,56,.5)}
.sc-bub .who{display:flex;gap:.6rem;align-items:baseline;margin:0 0 .15rem;font-size:.78rem}.sc-bub .who span{color:#8B8DA8}
.sc-bub .bd{margin:0;white-space:pre-line;line-height:1.5;color:#14173A}
.sc-tmark{display:grid;place-items:center;width:2.5rem;height:2.5rem;border-radius:50%;background:#FFB938;font:700 .85rem Inter;color:#14173A;flex:none}
.sc-wait{display:flex;align-items:center;gap:.5rem;margin:0;font-size:.82rem;font-weight:700;color:#A8620A}.sc-wait i{width:.55rem;height:.55rem;border-radius:50%;background:#FFB938;animation:mc-pulse 1.8s infinite}
.sc-quote{margin-bottom:2rem;padding:1.6rem 2rem}

@media(max-width:1000px){.sc-hero{grid-template-columns:1fr}.sc-qa{grid-template-columns:1fr}.sc-ask{position:static}}
@media(max-width:700px){
 .sc-line{left:1.7rem;margin-left:-2px}
 .sc-step,.sc-step.r{grid-template-columns:3.4rem minmax(0,1fr)}
 .sc-step .sc-node,.sc-step.r .sc-node{grid-column:1;grid-row:1}.sc-step .sc-lesson,.sc-step.r .sc-lesson{grid-column:2;grid-row:1}.sc-gap{display:none}
 .sc-lesson .n{display:none}.sc-ring{display:none}
 .mc-tiles{grid-template-columns:1fr 1fr}
}
@media(prefers-reduced-motion:reduce){.sc-node.next,.sc-ring{animation:none}.sc-line i{transition:none}}
`;
