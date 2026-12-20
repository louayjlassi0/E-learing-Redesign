import { router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Empty, Field } from '@/Components/UI';

export default function Offers({ offers, modes }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        title: '', company: '', location: '', mode: modes[0], duration: '', skills: '', description: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('teacher.offers.store'), { preserveScroll: true, onSuccess: () => reset() });
    };

    const remove = (o) => {
        if (confirm('Delete this offer and its applications?')) router.delete(route('teacher.offers.destroy', o.id), { preserveScroll: true });
    };

    const text = (id, label, extra = {}) => (
        <Field id={id} label={label} error={errors[id]}>
            <input id={id} className="input" value={data[id]} onChange={(e) => setData(id, e.target.value)} {...extra} />
        </Field>
    );

    return (
        <AppLayout title="Internship offers" subtitle="Post an offer. After an admin approves it, students can apply with their CV.">
            <details className="panel mb-6" open={Object.keys(errors).length > 0}>
                <summary className="cursor-pointer px-5 py-4 font-semibold">New offer</summary>
                <form onSubmit={submit} className="grid gap-x-4 border-t border-graphite-200 p-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">{text('title', 'Job title', { required: true })}</div>
                    {text('company', 'Company', { required: true })}
                    {text('location', 'Location', { required: true })}
                    <Field id="mode" label="Work mode" error={errors.mode}>
                        <select id="mode" className="input" value={data.mode} onChange={(e) => setData('mode', e.target.value)}>
                            {modes.map((m) => <option key={m}>{m}</option>)}
                        </select>
                    </Field>
                    {text('duration', 'Duration', { required: true, placeholder: '3 months' })}
                    <div className="sm:col-span-2">{text('skills', 'Skills (comma separated)')}</div>
                    <div className="sm:col-span-2">
                        <Field id="description" label="Description" error={errors.description}>
                            <textarea id="description" className="input" rows="3" value={data.description} required onChange={(e) => setData('description', e.target.value)} />
                        </Field>
                    </div>
                    <div className="sm:col-span-2"><button className="btn btn-primary" disabled={processing}>Submit for review</button></div>
                </form>
            </details>

            <div className="panel">
                {offers.length ? offers.map((o) => (
                    <div key={o.id} className="row">
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold">{o.title}</h3>
                            <p className="text-sm text-graphite-500">{o.company} · {o.location} · {o.mode} · {o.duration} · {o.applicants} applicants</p>
                        </div>
                        <Badge value={o.status} />
                        <button className="btn btn-sm btn-danger" onClick={() => remove(o)}>Delete</button>
                    </div>
                )) : <Empty title="No offer yet" text="Post an internship and students can apply once it is approved." />}
            </div>
        </AppLayout>
    );
}
