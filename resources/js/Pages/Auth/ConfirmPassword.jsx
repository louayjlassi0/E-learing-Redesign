import { useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import AuthLayout, { PasswordInput } from '@/Layouts/AuthLayout';
import { Field } from '@/Components/UI';

export default function ConfirmPassword() {
    const user = usePage().props.auth?.user;
    const [secret, setSecret] = useState(false);
    const [bump, setBump] = useState(0);
    const { data, setData, post, processing, errors, reset } = useForm({ password: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.confirm'), { onError: () => setBump((b) => b + 1), onFinish: () => reset('password') });
    };

    return (
        <AuthLayout card={{ name: user?.name, email: user?.email, role: user?.role, photo: user?.avatar, back: secret, password: data.password, busy: processing, bump, stamp: 'Secure area' }}>
            <Head title="Confirm password" />
            <h2>Just <em>checking.</em></h2>
            <p className="au-sub">This is a secure area. Confirm your password before you continue.</p>

            <form onSubmit={submit}>
                <Field id="password" label="Password" error={errors.password}>
                    <PasswordInput id="password" value={data.password} autoFocus autoComplete="current-password" invalid={errors.password}
                        onActive={setSecret} onChange={(v) => setData('password', v)} />
                </Field>
                <button className="au-go" disabled={processing}>Confirm <i aria-hidden="true">→</i></button>
            </form>
        </AuthLayout>
    );
}
