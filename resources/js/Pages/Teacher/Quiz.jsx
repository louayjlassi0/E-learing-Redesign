import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Backdrop, CountUp, FONTS, ICONS, Icon, KIT_CSS, PageHero, Rv } from '@/Components/TeacherKit';
import { cx } from '@/Components/UI';

const EMPTY = { question: '', options: ['', '', '', ''], correct: 0, explanation: '' };
const L = (i) => String.fromCharCode(65 + i);

function QCard({ q, n, onDelete }) {
    return (
        <Rv delay={Math.min(n, 5) * 50}>
            <article className="tk-card qz-q">
                <span className="qz-num">{n + 1}</span>
                <div className="qz-qb">
                    <h3>{q.question}</h3>
                    <ul>
                        {q.options.map((o, i) => (
                            <li key={i} className={cx(i === q.correct && 'ok')}>
                                <b>{L(i)}</b><span>{o}</span>{i === q.correct && <em aria-label="correct answer"><Icon d={ICONS.check} className="h-4 w-4" /></em>}
                            </li>
                        ))}
                    </ul>
                    {q.explanation && <p className="qz-why"><b>Why</b>{q.explanation}</p>}
                </div>
                <button type="button" className="tk-btn sm d" onClick={() => onDelete(q)} aria-label={`Delete question ${n + 1}`}><Icon d={ICONS.trash} className="h-4 w-4" /></button>
            </article>
        </Rv>
    );
}

export default function Quiz({ course, lesson, passScore, questions }) {
    const score = useForm({ pass_score: passScore });
    const [draft, setDraft] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    const savePass = (e) => { e.preventDefault(); score.patch(route('teacher.quiz.update', lesson.id), { preserveScroll: true }); };
    const setOption = (i, value) => setDraft({ ...draft, options: draft.options.map((o, k) => (k === i ? value : o)) });

    const addQuestion = (e) => {
        e.preventDefault();
        // Keep only filled options and move the "correct" pointer to the same answer
        const kept = draft.options.map((text, index) => ({ text: text.trim(), index })).filter((o) => o.text !== '');
        const correct = kept.findIndex((o) => o.index === draft.correct);
        if (kept.length < 2) return setErrors({ options: 'Write at least two answers.' });
        if (correct === -1) return setErrors({ correct: 'The correct answer cannot be empty.' });
        router.post(route('teacher.quiz.questions.store', lesson.id), {
            question: draft.question, options: kept.map((o) => o.text), correct, explanation: draft.explanation,
        }, {
            preserveScroll: true,
            onStart: () => { setProcessing(true); setErrors({}); },
            onFinish: () => setProcessing(false),
            onSuccess: () => setDraft(EMPTY),
            onError: (errs) => setErrors(errs),
        });
    };
    const remove = (q) => { if (confirm('Delete this question?')) router.delete(route('teacher.quiz.questions.destroy', q.id), { preserveScroll: true }); };

    const pass = Math.min(100, Math.max(1, Number(score.data.pass_score) || 1));
    const need = questions.length ? Math.ceil((pass / 100) * questions.length) : 0;
    const filled = draft.options.filter((o) => o.trim()).length;

    return (
        <AppLayout title="Lesson quiz" bare backdrop={<Backdrop chalk={['A  B  C  D', 'pass ≥ 70%']} />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{KIT_CSS}{CSS}</style>

            <PageHero eyebrow={`${course.title} · ${lesson.title}`} title="Lesson" em="quiz." dot="106,99,245"
                lead="Students must pass this quiz to complete the lesson. Add questions, mark the right answer and set the bar."
                aside={[[questions.length, 'questions'], [pass, 'pass %']].map(([v, l]) => (
                    <div className="tk-stat" key={l}><b><CountUp value={v} /></b><span>{l}</span></div>
                ))}>
                <Link href={route('teacher.lessons', course.id)} className="tk-btn"><Icon d={ICONS.left} className="h-4 w-4" />Back to the lessons</Link>
            </PageHero>

            <div className="qz-grid">
                <section>
                    <Rv><h2 className="tk-sec">Questions <span>{questions.length}</span></h2></Rv>
                    {questions.length ? (
                        <div className="qz-list">{questions.map((q, n) => <QCard key={q.id} q={q} n={n} onDelete={remove} />)}</div>
                    ) : (
                        <Rv><div className="tk-card tk-empty"><h3 className="qz-et">No question <em>yet</em></h3><p>Add the first question with the form. Students must pass the quiz to complete this lesson.</p></div></Rv>
                    )}
                </section>

                <div className="qz-side">
                    <Rv>
                        <form onSubmit={addQuestion} className="tk-card qz-form">
                            <h2>Add a question</h2>
                            <label className="tk-label" htmlFor="question">Question</label>
                            <textarea id="question" className="tk-in qz-qin" rows="2" value={draft.question} required placeholder="What do you want to ask?" onChange={(e) => setDraft({ ...draft, question: e.target.value })} />
                            {errors.question && <p className="tk-err">{errors.question}</p>}

                            <fieldset className="qz-fs">
                                <legend className="tk-label">Answers · tap the letter for the right one</legend>
                                {draft.options.map((o, i) => (
                                    <div key={i} className={cx('qz-opt', draft.correct === i && 'on')}>
                                        <button type="button" role="radio" aria-checked={draft.correct === i} aria-label={`Answer ${L(i)} is correct`} onClick={() => setDraft({ ...draft, correct: i })}>
                                            {draft.correct === i ? <Icon d={ICONS.check} className="h-4 w-4" /> : L(i)}
                                        </button>
                                        <input className="tk-in" placeholder={`Answer ${L(i)}${i > 1 ? ' (optional)' : ''}`} value={o} onChange={(e) => setOption(i, e.target.value)} />
                                    </div>
                                ))}
                                <p className="qz-hint">{filled} of 4 answers filled</p>
                                {errors.options && <p className="tk-err">{errors.options}</p>}
                                {errors.correct && <p className="tk-err">{errors.correct}</p>}
                            </fieldset>

                            <label className="tk-label" htmlFor="explanation">Explanation shown after a pass (optional)</label>
                            <textarea id="explanation" className="tk-in" rows="2" value={draft.explanation} onChange={(e) => setDraft({ ...draft, explanation: e.target.value })} />
                            {errors.explanation && <p className="tk-err">{errors.explanation}</p>}

                            <button className="tk-btn y qz-go" disabled={processing}><Icon d={ICONS.plus} className="h-4 w-4" />{processing ? 'Adding…' : 'Add question'}</button>
                        </form>
                    </Rv>

                    <Rv delay={80}>
                        <form onSubmit={savePass} className="tk-card qz-pass">
                            <h2>Passing score</h2>
                            <p>Percent of correct answers needed to complete the lesson.</p>
                            <div className="qz-meter" aria-hidden="true"><i style={{ width: `${pass}%` }} /><b style={{ left: `${pass}%` }}>{pass}%</b></div>
                            <input type="range" min="1" max="100" aria-label="Passing score in percent" value={pass} onChange={(e) => score.setData('pass_score', e.target.value)} />
                            <div className="qz-prow">
                                <input type="number" min="1" max="100" className="tk-in" aria-label="Passing score number" value={score.data.pass_score} onChange={(e) => score.setData('pass_score', e.target.value)} />
                                <button className="tk-btn p" disabled={score.processing}>Save</button>
                            </div>
                            {need > 0 && <p className="qz-need">Students need {need} of {questions.length} right.</p>}
                            {score.errors.pass_score && <p className="tk-err">{score.errors.pass_score}</p>}
                        </form>
                    </Rv>
                </div>
            </div>
        </AppLayout>
    );
}

const CSS = `
.qz-grid{display:grid;grid-template-columns:minmax(0,1fr) 25rem;gap:1.6rem;align-items:start}
.qz-side{position:sticky;top:1rem;display:grid;gap:1rem;margin-top:2.2rem}
.qz-list{display:grid;gap:.9rem}
.qz-q{display:flex;gap:1rem;align-items:flex-start;padding:1.2rem 1.3rem;transition:.3s}.qz-q:hover{transform:translateY(-3px);box-shadow:0 22px 30px -24px rgba(20,23,58,.6)}
.qz-num{flex:none;font:400 3rem/.85 'Instrument Serif',Georgia,serif;color:transparent;-webkit-text-stroke:1.5px #4B45E8}
.qz-qb{flex:1;min-width:0}.qz-qb h3{margin:0;font:400 1.5rem/1.15 'Instrument Serif',Georgia,serif;overflow-wrap:anywhere}
.qz-qb ul{list-style:none;margin:.8rem 0 0;padding:0;display:grid;gap:.35rem}
.qz-qb li{display:flex;align-items:center;gap:.6rem;padding:.45rem .7rem;border-radius:.9rem;background:#F4F0E4;font-size:.88rem;color:#3C4068}
.qz-qb li b{display:grid;place-items:center;flex:none;width:1.5rem;height:1.5rem;border-radius:50%;background:#fff;font:700 .7rem 'JetBrains Mono',monospace}
.qz-qb li span{flex:1;overflow-wrap:anywhere}
.qz-qb li.ok{background:#E1F4F1;color:#0B2F2B;font-weight:600}.qz-qb li.ok b{background:#14958A;color:#fff}.qz-qb li em{color:#14958A;display:flex}
.qz-why{margin:.7rem 0 0;font-size:.84rem;color:#5A5E80}.qz-why b{margin-right:.4rem;font:600 .65rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#4B45E8}
.qz-et{margin:0;font:400 2rem 'Instrument Serif',serif}.qz-et em{color:#4B45E8}
.qz-form,.qz-pass{padding:1.4rem;display:grid;gap:.2rem}
.qz-form h2,.qz-pass h2{margin:0 0 .4rem;font:400 1.9rem/1 'Instrument Serif',Georgia,serif}
.qz-form .tk-label{margin-top:.7rem}
.qz-qin{font:400 1.2rem 'Instrument Serif',Georgia,serif}
.qz-fs{border:0;margin:.7rem 0 0;padding:0;display:grid;gap:.5rem}.qz-fs legend{padding:0;margin-bottom:.1rem}
.qz-opt{display:flex;gap:.5rem;align-items:center}
.qz-opt button{flex:none;display:grid;place-items:center;width:2.4rem;height:2.4rem;border-radius:50%;border:2px solid rgba(20,23,58,.2);background:#fff;font:700 .8rem 'JetBrains Mono',monospace;color:#5A5E80;cursor:pointer;transition:.25s}
.qz-opt button:hover{border-color:#14958A;color:#14958A}.qz-opt.on button{background:#14958A;border-color:#14958A;color:#fff;transform:scale(1.1) rotate(-6deg)}
.qz-opt.on .tk-in{border-color:#14958A;background:#F2FBF9}
.qz-opt button:focus-visible{outline:3px solid #4B45E8;outline-offset:2px}
.qz-hint{margin:0;font:600 .65rem 'JetBrains Mono',monospace;color:#8B8DA8}
.qz-go{margin-top:1rem;width:100%}
.qz-pass p{margin:0;font-size:.86rem;color:#5A5E80}
.qz-meter{position:relative;height:.7rem;margin:1.6rem 0 .4rem;border-radius:9px;background:rgba(20,23,58,.1)}
.qz-meter i{position:absolute;inset:0 auto 0 0;border-radius:9px;background:linear-gradient(90deg,#4B45E8,#14958A);transition:width .2s}
.qz-meter b{position:absolute;top:-1.5rem;transform:translateX(-50%);font:700 .7rem 'JetBrains Mono',monospace;color:#14958A}
.qz-pass input[type=range]{width:100%;accent-color:#14958A}
.qz-prow{display:flex;gap:.6rem;align-items:center;margin-top:.4rem}.qz-prow .tk-in{width:6rem}
.qz-need{margin-top:.6rem!important;font-weight:600;color:#0F7A71!important}
@media(max-width:1050px){.qz-grid{grid-template-columns:1fr}.qz-side{position:static}}
@media(max-width:520px){.qz-q{padding:1rem}.qz-num{font-size:2.2rem}}
`;
