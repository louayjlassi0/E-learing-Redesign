import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import { Field, cx } from '@/Components/UI';

export default function Login({ status, canResetPassword }) {
    const [show, setShow] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({ email: '', password: '', remember: false });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    };

    return (
        <AuthLayout>
            <Head title="Sign in" />
            <h2 className="text-4xl font-semibold">Welcome back</h2>
            <p className="mt-2 text-graphite-600">Sign in to continue to your account.</p>

            {status && <div className="mt-6 rounded-lg border border-coral-200 bg-coral-50 px-4 py-3 text-sm text-coral-900" role="status">{status}</div>}

            <form onSubmit={submit} className="mt-8">
                <Field id="email" label="Email" error={errors.email}>
                    <input id="email" type="email" value={data.email} autoFocus required autoComplete="username"
                        className={cx('input', errors.email && 'border-rose-500')}
                        onChange={(e) => setData('email', e.target.value)} />
                </Field>

                <Field id="password" label="Password" error={errors.password}>
                    <div className="relative">
                        <input id="password" type={show ? 'text' : 'password'} value={data.password} required autoComplete="current-password"
                            className={cx('input pr-16', errors.password && 'border-rose-500')}
                            onChange={(e) => setData('password', e.target.value)} />
                        <button type="button" onClick={() => setShow(!show)} aria-pressed={show}
                            className="absolute inset-y-0 right-3 text-sm font-semibold text-graphite-500 hover:text-graphite-800">
                            {show ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </Field>

                <div className="mb-6 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm text-graphite-600">
                        <input type="checkbox" checked={data.remember} onChange={(e) => setData('remember', e.target.checked)}
                            className="rounded border-graphite-300 text-coral-700 focus:ring-coral-600" />
                        Keep me signed in
                    </label>
                    {canResetPassword && <Link href={route('password.request')} className="text-sm font-semibold text-coral-700 hover:underline">Forgot password?</Link>}
                </div>

                <button className="btn btn-primary w-full py-2.5" disabled={processing}>Sign in</button>
            </form>

            <p className="mt-8 text-center text-graphite-600">
                Don&apos;t have an account?{' '}
                <Link href={route('register')} className="font-semibold text-coral-700 hover:underline">Create one</Link>
            </p>
        </AuthLayout>
    );
}
