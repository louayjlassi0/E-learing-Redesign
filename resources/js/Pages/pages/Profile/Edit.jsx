import { useRef, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Avatar, Badge, Field, cx } from '@/Components/UI';

function Card({ title, text, danger = false, children }) {
    return (
        <section className={cx('panel p-6', danger && 'border-rose-200')}>
            <h2 className="text-2xl font-semibold">{title}</h2>
            {text && <p className="mt-1 max-w-xl text-sm text-graphite-500">{text}</p>}
            <div className="mt-6">{children}</div>
        </section>
    );
}

function Saved({ show }) {
    return show ? <span className="anim-pop text-sm font-semibold text-emerald-700">Saved</span> : null;
}

export default function Edit({ memberSince }) {
    const { auth } = usePage().props;
    const user = auth.user;

    /* ----- Photo ----- */
    const fileRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [photoError, setPhotoError] = useState('');

    const pickPhoto = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setPhotoError('');
        router.post(route('profile.avatar.update'), { avatar: file }, {
            forceFormData: true,
            preserveScroll: true,
            onStart: () => setUploading(true),
            onError: (errs) => setPhotoError(errs.avatar || 'The photo could not be uploaded.'),
            onFinish: () => {
                setUploading(false);
                if (fileRef.current) fileRef.current.value = '';
            },
        });
    };

    const removePhoto = () => {
        setPhotoError('');
        router.delete(route('profile.avatar.destroy'), { preserveScroll: true });
    };

    /* ----- Information ----- */
    const info = useForm({ name: user.name, email: user.email });
    const saveInfo = (e) => {
        e.preventDefault();
        info.patch(route('profile.update'), { preserveScroll: true });
    };

    /* ----- Password ----- */
    const pwd = useForm({ current_password: '', password: '', password_confirmation: '' });
    const pwdError = (key) => pwd.errors[key] || pwd.errors.updatePassword?.[key];
    const savePassword = (e) => {
        e.preventDefault();
        pwd.put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => pwd.reset(),
            onError: () => pwd.reset('password', 'password_confirmation'),
        });
    };

    /* ----- Delete ----- */
    const [confirming, setConfirming] = useState(false);
    const del = useForm({ password: '' });
    const deleteAccount = (e) => {
        e.preventDefault();
        del.delete(route('profile.destroy'), { preserveScroll: true, onFinish: () => del.reset() });
    };

    return (
        <AppLayout title="Your profile" subtitle="Your photo, your details and your password.">
            <div className="grid items-start gap-6 lg:grid-cols-[320px_1fr]">
                {/* Photo card */}
                <section className="panel p-6 text-center lg:sticky lg:top-6">
                    <div className="relative mx-auto h-36 w-36">
                        <Avatar name={user.name} src={user.avatar} alt={user.name + ' profile photo'} size="h-36 w-36" className={cx('text-5xl shadow-lg ring-4 ring-coral-400', uploading && 'opacity-50')} />
                        <button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            aria-label="Change photo"
                            className="absolute bottom-1 right-1 grid h-10 w-10 place-items-center rounded-full bg-graphite-900 text-white shadow-lg transition hover:scale-110 active:scale-95"
                        >
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" />
                            </svg>
                        </button>
                    </div>

                    <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={pickPhoto} aria-label="Choose a photo" />

                    <h2 className="mt-5 text-2xl font-semibold">{user.name}</h2>
                    <p className="text-sm text-graphite-500">{user.email}</p>
                    <div className="mt-3 flex items-center justify-center gap-2">
                        <Badge value={user.role} />
                        {memberSince && <span className="text-xs text-graphite-500">Member since {memberSince}</span>}
                    </div>

                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                            {uploading ? 'Uploading...' : user.avatar ? 'Change photo' : 'Upload a photo'}
                        </button>
                        {user.avatar && <button type="button" className="btn btn-sm btn-danger" onClick={removePhoto}>Remove</button>}
                    </div>
                    <p className="mt-3 text-xs text-graphite-500">JPG, PNG or WebP, up to 2 MB.</p>
                    {photoError && <p className="mt-2 text-sm text-rose-700" role="alert">{photoError}</p>}
                </section>

                <div className="grid gap-6">
                    <Card title="Personal information" text="Your name appears on your courses, reviews and applications.">
                        <form onSubmit={saveInfo} className="max-w-xl">
                            <Field id="name" label="Name" error={info.errors.name}>
                                <input id="name" className="input" value={info.data.name} required autoComplete="name" onChange={(e) => info.setData('name', e.target.value)} />
                            </Field>
                            <Field id="email" label="Email" error={info.errors.email}>
                                <input id="email" type="email" className="input" value={info.data.email} required autoComplete="username" onChange={(e) => info.setData('email', e.target.value)} />
                            </Field>
                            <div className="flex items-center gap-4">
                                <button className="btn btn-primary" disabled={info.processing}>Save changes</button>
                                <Saved show={info.recentlySuccessful} />
                            </div>
                        </form>
                    </Card>

                    <Card title="Password" text="Use a long, random password to keep your account safe.">
                        <form onSubmit={savePassword} className="max-w-xl">
                            <Field id="current_password" label="Current password" error={pwdError('current_password')}>
                                <input id="current_password" type="password" className="input" value={pwd.data.current_password} autoComplete="current-password" onChange={(e) => pwd.setData('current_password', e.target.value)} />
                            </Field>
                            <Field id="new_password" label="New password" error={pwdError('password')}>
                                <input id="new_password" type="password" className="input" value={pwd.data.password} autoComplete="new-password" onChange={(e) => pwd.setData('password', e.target.value)} />
                            </Field>
                            <Field id="password_confirmation" label="Confirm new password" error={pwdError('password_confirmation')}>
                                <input id="password_confirmation" type="password" className="input" value={pwd.data.password_confirmation} autoComplete="new-password" onChange={(e) => pwd.setData('password_confirmation', e.target.value)} />
                            </Field>
                            <div className="flex items-center gap-4">
                                <button className="btn btn-primary" disabled={pwd.processing}>Update password</button>
                                <Saved show={pwd.recentlySuccessful} />
                            </div>
                        </form>
                    </Card>

                    <Card danger title="Delete account" text="This removes your account and your data for good. Download anything you need first.">
                        {!confirming ? (
                            <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>Delete my account</button>
                        ) : (
                            <form onSubmit={deleteAccount} className="max-w-xl">
                                <Field id="delete_password" label="Type your password to confirm" error={del.errors.password}>
                                    <input id="delete_password" type="password" className="input" value={del.data.password} autoFocus onChange={(e) => del.setData('password', e.target.value)} />
                                </Field>
                                <div className="flex gap-3">
                                    <button className="btn btn-danger" disabled={del.processing}>Yes, delete everything</button>
                                    <button type="button" className="btn" onClick={() => { setConfirming(false); del.reset(); del.clearErrors(); }}>Cancel</button>
                                </div>
                            </form>
                        )}
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
