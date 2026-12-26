import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthLayout, { PasswordInput } from '@/Layouts/AuthLayout';
import { Field, cx } from '@/Components/UI';

export default function Login({ status, canResetPassword }) {
    const [secret, setSecret] = useState(false);
    const [bump, setBump] = useState(0);
    const { data, setData, post, processing, errors, reset } = useForm({ email: '', password: '', remember: false });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), { onError: () => setBump((b) => b + 1), onFinish: () => reset('password') });
    };

    return (
        <AuthLayout card={{ placeholder: 'Welcome back', email: data.email, back: secret, password: data.password, busy: processing, bump, stamp: errors.email ? 'Try again' : null }}>
            <Head title="Sign in" />
            <h2>Welcome <em>back.</em></h2>
            <p className="au-sub">Sign in and pick up where you stopped.</p>

            {status && <div className="au-note" role="status">{status}</div>}

            <form onSubmit={submit}>
                <Field id="email" label="Email" error={errors.email}>
                    <input id="email" type="email" value={data.email} autoFocus required autoComplete="username"
                        className={cx('input', errors.email && 'bad')} onChange={(e) => setData('email', e.target.value)} />
                </Field>

                <Field id="password" label="Password" error={errors.password}>
                    <PasswordInput id="password" value={data.password} autoComplete="current-password" invalid={errors.password}
                        onActive={setSecret} onChange={(v) => setData('password', v)} />
                </Field>

                <div className="au-row">
                    <label className="au-check">
                        <input type="checkbox" checked={data.remember} onChange={(e) => setData('remember', e.target.checked)} />
                        Keep me signed in
                    </label>
                    {canResetPassword && <Link href={route('password.request')} className="au-link">Forgot password?</Link>}
                </div>

                <button className="au-go" disabled={processing}>Sign in <i aria-hidden="true">→</i></button>
            </form>

            <p className="au-alt">New here? <Link href={route('register')} className="au-link">Create your pass</Link></p>
        </AuthLayout>
    );
}
