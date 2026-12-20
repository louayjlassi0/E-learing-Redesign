import { Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Avatar, Badge, cx } from '@/Components/UI';

export default function Show({ application, student, internship, messages, canDecide, canMessage, backUrl }) {
    const { data, setData, post, processing, errors, reset } = useForm({ body: '' });

    const send = (e) => {
        e.preventDefault();
        post(route('applications.message', application.id), { preserveScroll: true, onSuccess: () => reset('body') });
    };

    const decide = (status) =>
        router.patch(route('teacher.applications.decide', application.id), { status }, { preserveScroll: true });

    return (
        <AppLayout title={internship.title} subtitle={`${internship.company} · ${internship.location}`}>
            <p className="mb-4"><Link href={backUrl} className="text-sm font-semibold text-coral-700 hover:underline">Back to the applications</Link></p>

            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                <div>
                    <div className="panel mb-6 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-4">
                                <Avatar name={student.name} src={student.avatar} size="h-14 w-14" className="text-lg" />
                                <div>
                                    <h2 className="text-2xl font-semibold">{student.name}</h2>
                                    <p className="text-sm text-graphite-500">{student.email} · applied {application.date}</p>
                                </div>
                            </div>
                            <Badge value={application.status} />
                        </div>

                        <h3 className="mt-5 text-lg font-semibold">Cover message</h3>
                        <p className="mt-1 whitespace-pre-line text-graphite-700">{application.message || 'No message was written.'}</p>

                        {application.cv && <a href={application.cv} target="_blank" rel="noopener noreferrer" className="btn mt-5">Open the CV (PDF)</a>}

                        {canDecide && (
                            <div className="mt-5 flex gap-2 border-t border-graphite-100 pt-5">
                                <button className="btn btn-primary" onClick={() => decide('accepted')}>Accept this applicant</button>
                                <button className="btn btn-danger" onClick={() => decide('rejected')}>Decline</button>
                            </div>
                        )}
                    </div>

                    <h2 className="mb-3 text-2xl font-semibold">Conversation</h2>
                    <div className="panel p-5">
                        {messages.length ? (
                            <ul className="grid gap-4">
                                {messages.map((m) => (
                                    <li key={m.id} className={cx('flex items-end gap-2', m.mine && 'flex-row-reverse')}>
                                        <Avatar name={m.author} src={m.avatar} size="h-8 w-8" />
                                        <div className={cx('max-w-[80%] rounded-2xl px-4 py-3', m.mine ? 'bg-graphite-900 text-white' : 'bg-graphite-100 text-graphite-800')}>
                                            <p className="whitespace-pre-line">{m.body}</p>
                                            <p className={cx('mt-1 text-xs', m.mine ? 'text-graphite-300' : 'text-graphite-500')}>{m.author} · {m.time}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="text-graphite-500">No messages yet.</p>}

                        {canMessage && (
                            <form onSubmit={send} className="mt-5 border-t border-graphite-100 pt-5">
                                <label className="label" htmlFor="body">Write a message</label>
                                <textarea id="body" className="input" rows="3" value={data.body} onChange={(e) => setData('body', e.target.value)} />
                                {errors.body && <p className="mt-1 text-sm text-rose-700">{errors.body}</p>}
                                <button className="btn btn-primary mt-3" disabled={processing || !data.body.trim()}>Send</button>
                            </form>
                        )}
                    </div>
                </div>

                <aside>
                    <div className="panel p-5">
                        <h3 className="text-lg font-semibold">Offer</h3>
                        <p className="mt-1 text-graphite-700">{internship.title}</p>
                        <p className="text-sm text-graphite-500">{internship.company}</p>
                        <Link href={route('catalog.internship', internship.id)} className="btn btn-sm mt-4">View the offer</Link>
                    </div>
                </aside>
            </div>
        </AppLayout>
    );
}
