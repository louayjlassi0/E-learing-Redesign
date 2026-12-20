import { useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Avatar, Badge, Empty } from '@/Components/UI';

function QuestionItem({ q }) {
    const { data, setData, patch, processing, errors, reset } = useForm({ answer: '' });

    const submit = (e) => {
        e.preventDefault();
        patch(route('teacher.questions.answer', q.id), { preserveScroll: true, onSuccess: () => reset() });
    };

    return (
        <li className="border-b border-graphite-100 p-5 last:border-0">
            <div className="flex gap-3">
                <Avatar name={q.author} src={q.avatar} size="h-10 w-10" />
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                        <b>{q.author}</b>
                        <span className="text-graphite-400">· {q.time} · {q.course}</span>
                        <Badge value={q.answer ? 'accepted' : 'pending'} />
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-graphite-800">{q.body}</p>

                    {q.answer ? (
                        <div className="mt-3 rounded-2xl border-l-4 border-coral-400 bg-coral-50 px-4 py-3">
                            <p className="text-sm text-graphite-500">Your answer · {q.answeredAt}</p>
                            <p className="mt-1 whitespace-pre-line text-graphite-800">{q.answer}</p>
                        </div>
                    ) : (
                        <form onSubmit={submit} className="mt-3">
                            <label className="label" htmlFor={`answer-${q.id}`}>Your answer</label>
                            <textarea id={`answer-${q.id}`} className="input" rows="3" value={data.answer} onChange={(e) => setData('answer', e.target.value)} />
                            {errors.answer && <p className="mt-1 text-sm text-rose-700">{errors.answer}</p>}
                            <button className="btn btn-primary btn-sm mt-3" disabled={processing || !data.answer.trim()}>Send answer</button>
                        </form>
                    )}
                </div>
            </div>
        </li>
    );
}

export default function Questions({ questions }) {
    const waiting = questions.filter((q) => !q.answer).length;

    return (
        <AppLayout title="Questions" subtitle={waiting ? `${waiting} question${waiting === 1 ? '' : 's'} waiting for your answer.` : 'Questions from the students of your courses.'}>
            <div className="panel overflow-hidden">
                {questions.length
                    ? <ul>{questions.map((q) => <QuestionItem key={q.id} q={q} />)}</ul>
                    : <Empty title="No question yet" text="When a student asks something about one of your courses, it will appear here." />}
            </div>
        </AppLayout>
    );
}
