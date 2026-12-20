import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Empty, Field } from '@/Components/UI';

export default function Lessons({ course, lessons }) {
    const [fileKey, setFileKey] = useState(0);
    const { data, setData, post, processing, errors, reset } = useForm({ title: '', content: '', video_url: '', pdf: null });

    const submit = (e) => {
        e.preventDefault();
        post(route('teacher.lessons.store', course.id), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => { reset(); setFileKey((k) => k + 1); },
        });
    };

    const remove = (l) => {
        if (confirm('Delete this lesson?')) router.delete(route('teacher.lessons.destroy', l.id), { preserveScroll: true });
    };

    return (
        <AppLayout title={course.title} subtitle="Lessons of this course. Students see them in this order.">
            <p className="mb-4 flex flex-wrap items-center gap-3">
                <Link href={route('teacher.courses')} className="text-sm font-semibold text-coral-700 hover:underline">Back to my courses</Link>
                <Badge value={course.status} />
            </p>

            <details className="panel mb-6" open>
                <summary className="cursor-pointer px-5 py-4 font-semibold">Add a lesson</summary>
                <form onSubmit={submit} className="border-t border-graphite-200 p-5">
                    <Field id="title" label="Lesson title" error={errors.title}>
                        <input id="title" className="input" value={data.title} required onChange={(e) => setData('title', e.target.value)} />
                    </Field>
                    <Field id="content" label="Text (optional)" error={errors.content}>
                        <textarea id="content" className="input" rows="6" placeholder="Write the lesson here" value={data.content} onChange={(e) => setData('content', e.target.value)} />
                    </Field>
                    <div className="grid gap-x-4 sm:grid-cols-2">
                        <Field id="video_url" label="Video link (optional)" error={errors.video_url}>
                            <input id="video_url" type="url" className="input" placeholder="https://www.youtube.com/watch?v=..." value={data.video_url} onChange={(e) => setData('video_url', e.target.value)} />
                        </Field>
                        <Field id="pdf" label="PDF file (optional, max 10 MB)" error={errors.pdf}>
                            <input key={fileKey} id="pdf" type="file" accept="application/pdf" className="input" onChange={(e) => setData('pdf', e.target.files[0] || null)} />
                        </Field>
                    </div>
                    <button className="btn btn-primary" disabled={processing}>Add lesson</button>
                </form>
            </details>

            <div className="panel">
                {lessons.length ? lessons.map((l, i) => (
                    <div key={l.id} className="row">
                        <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-graphite-100 text-sm font-bold text-graphite-600">{i + 1}</span>
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold">{l.title}</h3>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                                {l.hasText && <span className="chip">Text</span>}
                                {l.hasVideo && <span className="chip">Video</span>}
                                {l.hasPdf && <span className="chip">PDF</span>}
                                {l.quizQuestions > 0 && <span className="chip">Quiz · {l.quizQuestions}</span>}
                            </div>
                        </div>
                        <Link href={route('teacher.quiz', l.id)} className="btn btn-sm">{l.quizQuestions ? 'Edit quiz' : 'Add quiz'}</Link>
                        <button className="btn btn-sm btn-danger" onClick={() => remove(l)}>Delete</button>
                    </div>
                )) : <Empty title="No lessons yet" text="Add your first lesson with the form above." />}
            </div>
        </AppLayout>
    );
}
