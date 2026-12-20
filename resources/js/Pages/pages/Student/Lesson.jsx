import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, cx } from '@/Components/UI';
import StudyAssistant from '@/Components/StudyAssistant';

function QuizForm({ lesson, quiz, onDone }) {
    const [answers, setAnswers] = useState({});
    const [sending, setSending] = useState(false);
    const answered = Object.keys(answers).length;

    const submit = (e) => {
        e.preventDefault();
        router.post(route('student.quiz.submit', lesson.id), { answers }, {
            preserveScroll: true,
            onStart: () => setSending(true),
            onFinish: () => setSending(false),
            onSuccess: onDone,
        });
    };

    return (
        <form onSubmit={submit}>
            <ol className="grid gap-6">
                {quiz.questions.map((q, n) => (
                    <li key={q.id}>
                        <fieldset>
                            <legend className="font-display text-xl font-semibold">{n + 1}. {q.question}</legend>
                            <div className="mt-3 grid gap-2">
                                {q.options.map((opt, i) => (
                                    <label key={i} className="cursor-pointer">
                                        <input type="radio" name={`q-${q.id}`} className="peer sr-only"
                                            checked={answers[q.id] === i} onChange={() => setAnswers({ ...answers, [q.id]: i })} />
                                        <span className="flex items-center gap-3 rounded-2xl border border-graphite-200 bg-white px-4 py-3 text-sm font-semibold transition hover:border-graphite-400 peer-checked:border-coral-500 peer-checked:bg-coral-100 peer-focus-visible:ring-2 peer-focus-visible:ring-coral-500">
                                            <span className="grid h-6 w-6 flex-none place-items-center rounded-full border border-graphite-300 text-xs">{String.fromCharCode(65 + i)}</span>
                                            {opt}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    </li>
                ))}
            </ol>

            <div className="mt-6 flex flex-wrap items-center gap-4">
                <button className="btn btn-primary" disabled={sending || answered < quiz.questions.length}>Submit my answers</button>
                <span className="text-sm text-graphite-500">{answered} of {quiz.questions.length} answered</span>
            </div>
        </form>
    );
}

function QuizResult({ quiz, attempt, onRetake }) {
    return (
        <div>
            <div className="flex flex-wrap items-center gap-4">
                <b className="font-display text-6xl font-bold">{attempt.score}%</b>
                <div>
                    <Badge value={attempt.passed ? 'accepted' : 'rejected'} />
                    <p className="mt-1 text-sm text-graphite-600">
                        {attempt.passed ? 'Quiz passed. This lesson is complete.' : `You need ${quiz.passScore}% to pass.`}
                    </p>
                </div>
            </div>

            <ol className="mt-6 grid gap-5">
                {quiz.questions.map((q, n) => {
                    const r = attempt.results.find((x) => x.id === q.id);
                    return (
                        <li key={q.id} className="rounded-2xl border border-graphite-100 p-4">
                            <p className="font-semibold">
                                <span className={cx('mr-2', r.right ? 'text-emerald-700' : 'text-rose-700')}>{r.right ? '✓' : '✗'}</span>
                                {n + 1}. {q.question}
                            </p>
                            <ul className="mt-3 grid gap-1.5">
                                {q.options.map((opt, i) => {
                                    const chosen = r.chosen === i;
                                    const isCorrect = r.correct === i;
                                    return (
                                        <li key={i} className={cx(
                                            'rounded-xl px-3 py-2 text-sm',
                                            isCorrect ? 'bg-emerald-100 font-semibold text-emerald-900'
                                                : chosen ? 'bg-rose-100 text-rose-900' : 'text-graphite-600'
                                        )}>
                                            {String.fromCharCode(65 + i)}. {opt}
                                            {chosen && <span className="ml-2 text-xs font-bold">your answer</span>}
                                        </li>
                                    );
                                })}
                            </ul>
                            {r.explanation && <p className="mt-3 text-sm text-graphite-600"><b>Why:</b> {r.explanation}</p>}
                        </li>
                    );
                })}
            </ol>

            <button className="btn mt-6" onClick={onRetake}>{attempt.passed ? 'Retake the quiz' : 'Try again'}</button>
        </div>
    );
}

export default function Lesson({ course, lesson, prev, next, isDone, position, total, quiz, attempt }) {
    const [retake, setRetake] = useState(false);
    const [assistantOpen, setAssistantOpen] = useState(false);

    const openAssistant = () => {
        setAssistantOpen(true);
        setTimeout(() => document.getElementById('assistant')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
    };
    const toggle = () => router.post(route('student.lesson.complete', lesson.id), {}, { preserveScroll: true });
    const hasMedia = lesson.embed || lesson.video_url;
    const showForm = quiz && (!attempt || retake);

    return (
        <AppLayout title={lesson.title} subtitle={`${course.title} · lesson ${position} of ${total}`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <Link href={route('student.course', course.id)} className="text-sm font-semibold text-coral-700 hover:underline">Back to the course</Link>
                <button type="button" className="btn btn-sm" onClick={openAssistant}>
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-coral-600" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L21 10l-6.8 1.7L12 18l-2.2-6.3L3 10l6.8-1.7Z" /></svg>
                    Ask the assistant
                </button>
            </div>

            <article className="panel p-6">
                {lesson.embed ? (
                    <div className="aspect-video overflow-hidden rounded-2xl bg-graphite-900">
                        <iframe src={lesson.embed} className="h-full w-full" title={lesson.title} loading="lazy" allowFullScreen />
                    </div>
                ) : lesson.video_url ? (
                    <a href={lesson.video_url} target="_blank" rel="noopener noreferrer" className="btn">Watch the video</a>
                ) : null}

                {lesson.content && (
                    <div className={`${hasMedia ? 'mt-6 ' : ''}whitespace-pre-line leading-relaxed text-graphite-700`}>{lesson.content}</div>
                )}

                {lesson.pdf && <a href={lesson.pdf} target="_blank" rel="noopener noreferrer" className="btn mt-6">Open the PDF</a>}

                {!lesson.content && !hasMedia && !lesson.pdf && !quiz && <p className="text-graphite-500">This lesson has no content yet.</p>}
            </article>

            <StudyAssistant lessonId={lesson.id} lessonTitle={lesson.title} open={assistantOpen} onOpenChange={setAssistantOpen} />

            {quiz && (
                <section className="panel mt-6 p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-2xl font-semibold">Quiz</h2>
                        <span className="chip">Pass at {quiz.passScore}%</span>
                    </div>
                    {showForm
                        ? <QuizForm lesson={lesson} quiz={quiz} onDone={() => setRetake(false)} />
                        : <QuizResult quiz={quiz} attempt={attempt} onRetake={() => setRetake(true)} />}
                </section>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-28">
                    {prev && <Link href={route('student.lesson', [course.id, prev.id])} className="btn">Previous</Link>}
                </div>

                {quiz ? (
                    <span className={cx('text-sm font-semibold', isDone ? 'text-emerald-700' : 'text-graphite-500')}>
                        {isDone ? '✓ Lesson completed' : 'Pass the quiz to complete this lesson'}
                    </span>
                ) : (
                    <button className={isDone ? 'btn' : 'btn btn-primary'} onClick={toggle}>
                        {isDone ? 'Completed (click to undo)' : 'Mark as done'}
                    </button>
                )}

                <div className="min-w-28 text-right">
                    {next && <Link href={route('student.lesson', [course.id, next.id])} className="btn">Next lesson</Link>}
                </div>
            </div>
        </AppLayout>
    );
}
