import { Head, Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import { Field, cx } from '@/Components/UI';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <AuthLayout>
            <Head title="Forgot password" />
            <h2 className="text-4xl font-semibold">Forgot your password?</h2>
            <p className="mt-2 text-graphite-600">No problem. Enter your email and we will send you a link to choose a new one.</p>

            {status && <div className="mt-6 rounded-2xl border border-mist-200 bg-mist-50 px-4 py-3 text-sm text-mist-900" role="status">{status}</div>}

            <form onSubmit={submit} className="mt-8">
                <Field id="email" label="Email" error={errors.email}>
                    <input id="email" type="email" value={data.email} autoFocus required autoComplete="username"
                        className={cx('input', errors.email && 'border-rose-500')} onChange={(e) => setData('email', e.target.value)} />
                </Field>
                <button className="btn btn-primary w-full py-2.5" disabled={processing}>Email me a reset link</button>
            </form>

            <p className="mt-8 text-center text-graphite-600">
                Remembered it?{' '}
                <Link href={route('login')} className="font-semibold text-coral-700 hover:underline">Back to sign in</Link>
            </p>
        </AuthLayout>
    );
}
