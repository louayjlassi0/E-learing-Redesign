import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Hill } from '@/Components/Art';
import { Badge, Container } from '@/Components/UI';
import { postJson } from '@/Components/assistantApi';

function ApplyBox({ offer, viewer, application }) {
    const [fileKey, setFileKey] = useState(0);
    const { data, setData, post, processing, errors } = useForm({ message: '', cv: null });
    const { assistantReady } = usePage().props;
    const [drafting, setDrafting] = useState(false);
    const [aiError, setAiError] = useState('');

    const draft = async () => {
        setDrafting(true);
        setAiError('');
        const result = await postJson(route('student.assistant.cover', offer.id), { notes: data.message });
        setDrafting(false);
        if (result.ok) setData('message', result.data.reply);
        else setAiError(result.message);
    };

    if (offer.status !== 'open') {
        return <p className="text-sm text-graphite-600">This offer is not open. Only you and the admins can see this page.</p>;
    }
    if (viewer === 'guest') {
        return (
            <div className="grid gap-3">
                <p className="text-sm text-graphite-600">Sign in as a student to apply with your CV.</p>
                <Link href={route('login')} className="btn btn-primary">Sign in</Link>
                <Link href={route('register')} className="btn">Create an account</Link>
            </div>
        );
    }
    if (viewer !== 'student') {
        return <p className="text-sm text-graphite-600">Only student accounts can apply to an offer.</p>;
    }
    if (application) {
        return (
            <div className="grid gap-3">
                <div className="flex items-center justify-between"><span className="text-sm font-semibold text-graphite-600">Your application</span><Badge value={application.status} /></div>
                <Link href={route('applications.show', application.id)} className="btn btn-primary">Open the conversation</Link>
            </div>
        );
    }

    const submit = (e) => {
        e.preventDefault();
        post(route('student.apply', offer.id), { forceFormData: true, onSuccess: () => setFileKey((k) => k + 1) });
    };

    return (
        <form onSubmit={submit}>
            <h3 className="text-xl font-semibold">Apply to this offer</h3>
            <div className="mt-4 flex items-center justify-between gap-2">
                <label className="label !mb-0" htmlFor="message">Message to the teacher</label>
                {assistantReady && (
                    <button type="button" className="btn btn-sm" onClick={draft} disabled={drafting}>
                        {drafting ? 'Writing...' : 'Write with AI'}
                    </button>
                )}
            </div>
            <textarea id="message" className="input" rows="5" placeholder="Introduce yourself and say why you are a good fit"
                value={data.message} onChange={(e) => setData('message', e.target.value)} />
            {errors.message && <p className="mt-1 text-sm text-rose-700">{errors.message}</p>}
            {aiError && <p className="mt-1 text-sm text-rose-700" role="alert">{aiError}</p>}
            {assistantReady && <p className="mt-1 text-xs text-graphite-500">Tip: write a few notes first, then click Write with AI. Always read and edit the draft.</p>}

            <label className="label mt-4" htmlFor="cv">Your CV (PDF, max 5 MB)</label>
            <input key={fileKey} id="cv" type="file" accept="application/pdf" className="input"
                onChange={(e) => setData('cv', e.target.files[0] || null)} />
            {errors.cv && <p className="mt-1 text-sm text-rose-700">{errors.cv}</p>}

            <button className="btn btn-primary mt-5 w-full" disabled={processing}>Send my application</button>
        </form>
    );
}

export default function Internship({ offer, viewer, application }) {
    const details = [['Company', offer.company], ['Location', offer.location], ['Work mode', offer.mode], ['Duration', offer.duration], ['Posted by', offer.poster], ['Posted on', offer.date]];

    return (
        <PublicLayout>
            <Head title={offer.title} />

            <section className="hero-blue relative overflow-hidden text-graphite-900">
                <Container className="relative z-10 pb-24 pt-32">
                    <Link href={route('catalog.internships')} className="text-sm font-semibold text-graphite-800 hover:underline">All internship offers</Link>
                    <h1 className="serif mt-3 max-w-3xl text-4xl font-semibold sm:text-5xl">{offer.title}</h1>
                    <p className="mt-3 text-lg text-graphite-800">{offer.company} · {offer.location} · {offer.mode}</p>
                </Container>
                <Hill className="absolute inset-x-0 bottom-[-1px] h-16 w-full sm:h-24" fill="#E7EBD4" />
            </section>

            <Container className="grid gap-8 py-10 lg:grid-cols-[1fr_340px]">
                <div>
                    <h2 className="text-2xl font-semibold">About the internship</h2>
                    <p className="mt-3 whitespace-pre-line text-graphite-700">{offer.description}</p>

                    {offer.skills.length > 0 && (
                        <>
                            <h2 className="mb-3 mt-10 text-2xl font-semibold">Skills</h2>
                            <div className="flex flex-wrap gap-2">{offer.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                        </>
                    )}

                    <h2 className="mb-3 mt-10 text-2xl font-semibold">Details</h2>
                    <dl className="panel grid gap-px overflow-hidden bg-graphite-200 sm:grid-cols-2">
                        {details.map(([k, v]) => (
                            <div key={k} className="bg-white px-5 py-3"><dt className="text-sm text-graphite-500">{k}</dt><dd className="font-semibold">{v}</dd></div>
                        ))}
                    </dl>
                </div>

                <aside>
                    <div className="panel sticky top-24 p-5">
                        <ApplyBox offer={offer} viewer={viewer} application={application} />
                    </div>
                </aside>
            </Container>
        </PublicLayout>
    );
}
