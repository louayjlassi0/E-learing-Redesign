import { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import { Field, cx } from '@/Components/UI';

export default function ResetPassword({ token, email }) {
    const [show, setShow] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({ token, email, password: '', password_confirmation: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.store'), { onFinish: () => reset('password', 'password_confirmation') });
    };

    return (
        <AuthLayout>
            <Head title="Reset password" />
            <h2 className="text-4xl font-semibold">Choose a new password</h2>
            <p className="mt-2 text-graphite-600">Pick something long and hard to guess.</p>

            <form onSubmit={submit} className="mt-8">
                <Field id="email" label="Email" error={errors.email}>
                    <input id="email" type="email" value={data.email} required autoComplete="username"
                        className={cx('input', errors.email && 'border-rose-500')} onChange={(e) => setData('email', e.target.value)} />
                </Field>

                <Field id="password" label="New password" error={errors.password} hint="At least 8 characters.">
                    <div className="relative">
                        <input id="password" type={show ? 'text' : 'password'} value={data.password} autoFocus required autoComplete="new-password"
                            className={cx('input pr-16', errors.password && 'border-rose-500')} onChange={(e) => setData('password', e.target.value)} />
                        <button type="button" onClick={() => setShow(!show)} aria-pressed={show}
                            className="absolute inset-y-0 right-3 text-sm font-semibold text-graphite-500 hover:text-graphite-800">
                            {show ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </Field>

                <Field id="password_confirmation" label="Confirm new password" error={errors.password_confirmation}>
                    <input id="password_confirmation" type="password" value={data.password_confirmation} required autoComplete="new-password"
                        className="input" onChange={(e) => setData('password_confirmation', e.target.value)} />
                </Field>

                <button className="btn btn-primary mt-2 w-full py-2.5" disabled={processing}>Save new password</button>
            </form>
        </AuthLayout>
    );
}
