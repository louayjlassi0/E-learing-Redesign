import { useRef, useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Empty, Field, Stars } from '@/Components/UI';

function CoverControl({ course }) {
    const ref = useRef(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const pick = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setError('');
        router.post(route('teacher.cover.update', course.id), { cover: file }, {
            forceFormData: true,
            preserveScroll: true,
            onStart: () => setBusy(true),
            onError: (errs) => setError(errs.cover || 'Upload failed.'),
            onFinish: () => { setBusy(false); if (ref.current) ref.current.value = ''; },
        });
    };

    return (
        <div className="flex items-center gap-3">
            {course.cover
                ? <img src={course.cover} alt="" className="h-14 w-24 flex-none rounded-xl object-cover" />
                : <span className="grid h-14 w-24 flex-none place-items-center rounded-xl border border-dashed border-graphite-300 text-xs text-graphite-400">No cover</span>}
            <div className="flex flex-col items-start gap-1">
                <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label={`Cover image for ${course.title}`} onChange={pick} />
                <button type="button" className="btn btn-sm" disabled={busy} onClick={() => ref.current?.click()}>
                    {busy ? 'Uploading...' : course.cover ? 'Change cover' : 'Add cover'}
                </button>
                {course.cover && (
                    <button type="button" className="text-xs font-semibold text-rose-700 hover:underline"
                        onClick={() => router.delete(route('teacher.cover.destroy', course.id), { preserveScroll: true })}>Remove</button>
                )}
                {error && <span className="text-xs text-rose-700" role="alert">{error}</span>}
            </div>
        </div>
    );
}

export default function Courses({ courses, categories, levels }) {
    const [fileKey, setFileKey] = useState(0);
    const { data, setData, post, processing, errors } = useForm({ title: '', category: categories[0], level: levels[0], description: '', cover: null });

    const submit = (e) => {
        e.preventDefault();
        post(route('teacher.courses.store'), { forceFormData: true, onSuccess: () => setFileKey((k) => k + 1) });
    };

    const remove = (c) => {
        if (confirm('Delete this course and its lessons?')) router.delete(route('teacher.courses.destroy', c.id), { preserveScroll: true });
    };

    return (
        <AppLayout title="My courses" subtitle="Create a course, add its lessons, then an admin reviews it before students can see it.">
            <details className="panel mb-6" open={Object.keys(errors).length > 0}>
                <summary className="cursor-pointer px-5 py-4 font-semibold">New course</summary>
                <form onSubmit={submit} className="grid gap-x-4 border-t border-graphite-100 p-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <Field id="title" label="Title" error={errors.title}>
                            <input id="title" className="input" value={data.title} required onChange={(e) => setData('title', e.target.value)} />
                        </Field>
                    </div>
                    <Field id="category" label="Category" error={errors.category}>
                        <select id="category" className="input" value={data.category} onChange={(e) => setData('category', e.target.value)}>
                            {categories.map((c) => <option key={c}>{c}</option>)}
                        </select>
                    </Field>
                    <Field id="level" label="Level" error={errors.level}>
                        <select id="level" className="input" value={data.level} onChange={(e) => setData('level', e.target.value)}>
                            {levels.map((l) => <option key={l}>{l}</option>)}
                        </select>
                    </Field>
                    <div className="sm:col-span-2">
                        <Field id="description" label="Description" error={errors.description}>
                            <textarea id="description" className="input" rows="3" value={data.description} required onChange={(e) => setData('description', e.target.value)} />
                        </Field>
                    </div>
                    <div className="sm:col-span-2">
                        <Field id="cover" label="Cover image (optional, JPG, PNG or WebP, max 3 MB)" error={errors.cover}>
                            <input key={fileKey} id="cover" type="file" accept="image/png,image/jpeg,image/webp" className="input" onChange={(e) => setData('cover', e.target.files[0] || null)} />
                        </Field>
                    </div>
                    <div className="sm:col-span-2"><button className="btn btn-primary" disabled={processing}>Create course and add lessons</button></div>
                </form>
            </details>

            <div className="panel">
                {courses.length ? courses.map((c) => (
                    <div key={c.id} className="row">
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold">{c.title}</h3>
                            <p className="text-sm text-graphite-500">{c.category} · {c.level} · {c.lessons} lessons · {c.students} students</p>
                            <div className="mt-1"><Stars value={c.rating} count={c.reviews} /></div>
                        </div>
                        <CoverControl course={c} />
                        <Badge value={c.status} />
                        <Link href={route('teacher.lessons', c.id)} className="btn btn-sm">Lessons</Link>
                        <button className="btn btn-sm btn-danger" onClick={() => remove(c)}>Delete</button>
                    </div>
                )) : <Empty title="No course yet" text="Create your first course and add lessons to it." />}
            </div>
        </AppLayout>
    );
}
