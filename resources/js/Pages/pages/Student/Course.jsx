import { Link, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Avatar, Empty, Progress, cx } from '@/Components/UI';

function AskForm({ course }) {
    const { data, setData, post, processing, errors, reset } = useForm({ body: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('student.questions.store', course.id), { preserveScroll: true, onSuccess: () => reset() });
    };

    return (
        <form onSubmit={submit} className="border-b border-graphite-100 p-5">
            <label className="label" htmlFor="question">Ask {course.teacher} a question about this course</label>
            <textarea id="question" className="input" rows="3" placeholder="What are you stuck on?" value={data.body} onChange={(e) => setData('body', e.target.value)} />
            {errors.body && <p className="mt-1 text-sm text-rose-700">{errors.body}</p>}
            <button className="btn btn-primary mt-3" disabled={processing || !data.body.trim()}>Send my question</button>
        </form>
    );
}

export default function Course({ course, lessons, progress, nextId, questions }) {
    return (
        <AppLayout title={course.title} subtitle={`${course.category} · ${course.level} · by ${course.teacher}`}>
            <div className="panel mb-6 p-5">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-graphite-500">Your progress</p>
                        <div className="mt-2"><Progress value={progress} /></div>
                    </div>
                    <b className="font-display text-3xl">{progress}%</b>
                    {nextId && (
                        <Link href={route('student.lesson', [course.id, nextId])} className="btn btn-primary">
                            {progress >= 100 ? 'Review the course' : progress > 0 ? 'Continue' : 'Start the course'}
                        </Link>
                    )}
                    {progress >= 100 && <Link href={route('student.certificate', course.id)} className="btn">Get my certificate</Link>}
                </div>
                <p className="mt-4 text-graphite-600">{course.description}</p>
            </div>

            <h2 className="mb-3 text-2xl font-semibold">Lessons</h2>
            <div className="panel">
                {lessons.length ? lessons.map((l, i) => (
                    <Link key={l.id} href={route('student.lesson', [course.id, l.id])} className="row hover:bg-graphite-50">
                        <span className={cx('grid h-9 w-9 flex-none place-items-center rounded-full text-sm font-bold',
                            l.done ? 'bg-emerald-100 text-emerald-800' : 'bg-graphite-100 text-graphite-600')}>
                            {l.done ? '✓' : i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold">{l.title}</h3>
                            <p className="text-sm text-graphite-500">{l.kind}</p>
                        </div>
                        <span className={cx('text-sm font-semibold', l.done ? 'text-emerald-700' : 'text-graphite-500')}>{l.done ? 'Completed' : 'To do'}</span>
                    </Link>
                )) : <Empty title="No lessons yet" text="The teacher has not added lessons to this course yet." />}
            </div>

            <h2 className="mb-3 mt-10 text-2xl font-semibold">Ask the teacher</h2>
            <div className="panel overflow-hidden">
                <AskForm course={course} />

                {questions.length ? (
                    <ul>
                        {questions.map((q) => (
                            <li key={q.id} className="border-b border-graphite-100 p-5 last:border-0">
                                <div className="flex gap-3">
                                    <Avatar name={q.author} src={q.avatar} size="h-10 w-10" />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm"><b>{q.mine ? 'You' : q.author}</b> <span className="text-graphite-400">· {q.time}</span></p>
                                        <p className="mt-1 whitespace-pre-line text-graphite-700">{q.body}</p>

                                        {q.answer ? (
                                            <div className="mt-3 rounded-2xl border-l-4 border-coral-400 bg-coral-50 px-4 py-3">
                                                <p className="text-sm"><b>{course.teacher}</b> <span className="text-graphite-400">· {q.answeredAt}</span></p>
                                                <p className="mt-1 whitespace-pre-line text-graphite-800">{q.answer}</p>
                                            </div>
                                        ) : (
                                            <p className="mt-2 text-sm font-semibold text-amber-700">Waiting for the teacher&apos;s answer</p>
                                        )}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : <Empty title="No questions yet" text="Be the first to ask the teacher something about this course." />}
            </div>
        </AppLayout>
    );
}
