import { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AuthLayout, { PasswordInput } from '@/Layouts/AuthLayout';
import { Field, cx } from '@/Components/UI';

export default function ResetPassword({ token, email }) {
    const [secret, setSecret] = useState(true);
    const { data, setData, post, processing, errors, reset } = useForm({ token, email, password: '', password_confirmation: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.store'), { onFinish: () => reset('password', 'password_confirmation') });
    };

    const card = {
        placeholder: 'Nearly there', email: data.email, back: secret, password: data.password, showStrength: true, busy: processing, backTitle: 'New password',
        match: data.password_confirmation ? data.password === data.password_confirmation : undefined,
    };

    return (
        <AuthLayout card={card} caption="The back of your pass rates the new password.">
            <Head title="Reset password" />
            <h2>A fresh <em>password.</em></h2>
            <p className="au-sub">Pick something long and hard to guess.</p>

            <form onSubmit={submit}>
                <Field id="email" label="Email" error={errors.email}>
                    <input id="email" type="email" value={data.email} required autoComplete="username"
                        className={cx('input', errors.email && 'bad')} onFocus={() => setSecret(false)} onChange={(e) => setData('email', e.target.value)} />
                </Field>

                <Field id="password" label="New password" error={errors.password} hint="At least 8 characters.">
                    <PasswordInput id="password" value={data.password} autoFocus autoComplete="new-password" invalid={errors.password}
                        onActive={(on) => on && setSecret(true)} onChange={(v) => setData('password', v)} />
                </Field>

                <Field id="password_confirmation" label="Confirm new password" error={errors.password_confirmation}>
                    <PasswordInput id="password_confirmation" value={data.password_confirmation} autoComplete="new-password"
                        onActive={(on) => on && setSecret(true)} onChange={(v) => setData('password_confirmation', v)} />
                </Field>

                <button className="au-go" disabled={processing}>Save new password <i aria-hidden="true">→</i></button>
            </form>
        </AuthLayout>
    );
}
