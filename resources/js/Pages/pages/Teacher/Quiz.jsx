import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Empty, Field, cx } from '@/Components/UI';

const EMPTY = { question: '', options: ['', '', '', ''], correct: 0, explanation: '' };

export default function Quiz({ course, lesson, passScore, questions }) {
    const score = useForm({ pass_score: passScore });
    const [draft, setDraft] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    const savePass = (e) => {
        e.preventDefault();
        score.patch(route('teacher.quiz.update', lesson.id), { preserveScroll: true });
    };

    const setOption = (i, value) => setDraft({ ...draft, options: draft.options.map((o, k) => (k === i ? value : o)) });

    const addQuestion = (e) => {
        e.preventDefault();

        // Keep only filled options and move the "correct" pointer to the same answer
        const kept = draft.options.map((text, index) => ({ text: text.trim(), index })).filter((o) => o.text !== '');
        const correct = kept.findIndex((o) => o.index === draft.correct);

        if (kept.length < 2) return setErrors({ options: 'Write at least two answers.' });
        if (correct === -1) return setErrors({ correct: 'The correct answer cannot be empty.' });

        router.post(route('teacher.quiz.questions.store', lesson.id), {
            question: draft.question,
            options: kept.map((o) => o.text),
            correct,
            explanation: draft.explanation,
        }, {
            preserveScroll: true,
            onStart: () => { setProcessing(true); setErrors({}); },
            onFinish: () => setProcessing(false),
            onSuccess: () => setDraft(EMPTY),
            onError: (errs) => setErrors(errs),
        });
    };

    const remove = (q) => {
        if (confirm('Delete this question?')) router.delete(route('teacher.quiz.questions.destroy', q.id), { preserveScroll: true });
    };

    return (
        <AppLayout title="Lesson quiz" subtitle={`${lesson.title} · ${course.title}`}>
            <p className="mb-4">
                <Link href={route('teacher.lessons', course.id)} className="text-sm font-semibold text-coral-700 hover:underline">Back to the lessons</Link>
            </p>

            <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
                <div>
                    <h2 className="mb-3 text-2xl font-semibold">Questions ({questions.length})</h2>
                    <div className="panel">
                        {questions.length ? questions.map((q, n) => (
                            <div key={q.id} className="row items-start">
                                <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-graphite-100 text-sm font-bold text-graphite-600">{n + 1}</span>
                                <div className="min-w-0 flex-1">
                                    <h3 className="text-lg font-semibold">{q.question}</h3>
                                    <ul className="mt-2 grid gap-1">
                                        {q.options.map((o, i) => (
                                            <li key={i} className={cx('rounded-lg px-3 py-1.5 text-sm', i === q.correct ? 'bg-emerald-100 font-semibold text-emerald-900' : 'text-graphite-600')}>
                                                {String.fromCharCode(65 + i)}. {o} {i === q.correct && <span aria-label="correct answer">✓</span>}
                                            </li>
                                        ))}
                                    </ul>
                                    {q.explanation && <p className="mt-2 text-sm text-graphite-500"><b>Why:</b> {q.explanation}</p>}
                                </div>
                                <button className="btn btn-sm btn-danger" onClick={() => remove(q)}>Delete</button>
                            </div>
                        )) : <Empty title="No question yet" text="Add the first question with the form. Students must pass the quiz to complete this lesson." />}
                    </div>
                </div>

                <div className="grid gap-6">
                    <form onSubmit={addQuestion} className="panel p-5">
                        <h2 className="text-xl font-semibold">Add a question</h2>

                        <div className="mt-4">
                            <Field id="question" label="Question" error={errors.question}>
                                <textarea id="question" className="input" rows="2" value={draft.question} required onChange={(e) => setDraft({ ...draft, question: e.target.value })} />
                            </Field>
                        </div>

                        <fieldset className="mb-5">
                            <legend className="label">Answers (choose the correct one)</legend>
                            <div className="grid gap-2">
                                {draft.options.map((o, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <input type="radio" name="correct" aria-label={`Answer ${String.fromCharCode(65 + i)} is correct`} checked={draft.correct === i}
                                            onChange={() => setDraft({ ...draft, correct: i })} className="h-4 w-4 border-graphite-300 text-coral-600 focus:ring-coral-500" />
                                        <input className="input" placeholder={`Answer ${String.fromCharCode(65 + i)}${i > 1 ? ' (optional)' : ''}`} value={o} onChange={(e) => setOption(i, e.target.value)} />
                                    </div>
                                ))}
                            </div>
                            {errors.options && <p className="mt-1.5 text-sm text-rose-700">{errors.options}</p>}
                            {errors.correct && <p className="mt-1.5 text-sm text-rose-700">{errors.correct}</p>}
                        </fieldset>

                        <Field id="explanation" label="Explanation shown after a pass (optional)" error={errors.explanation}>
                            <textarea id="explanation" className="input" rows="2" value={draft.explanation} onChange={(e) => setDraft({ ...draft, explanation: e.target.value })} />
                        </Field>

                        <button className="btn btn-primary" disabled={processing}>Add question</button>
                    </form>

                    <form onSubmit={savePass} className="panel p-5">
                        <h2 className="text-xl font-semibold">Passing score</h2>
                        <p className="mt-1 text-sm text-graphite-500">Percent of correct answers needed to complete the lesson.</p>
                        <div className="mt-4 flex items-end gap-3">
                            <div className="w-28">
                                <input type="number" min="1" max="100" className="input" aria-label="Passing score in percent" value={score.data.pass_score}
                                    onChange={(e) => score.setData('pass_score', e.target.value)} />
                            </div>
                            <button className="btn" disabled={score.processing}>Save</button>
                        </div>
                        {score.errors.pass_score && <p className="mt-1.5 text-sm text-rose-700">{score.errors.pass_score}</p>}
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
