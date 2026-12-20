import { Head, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import { Field, cx } from '@/Components/UI';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({ password: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.confirm'), { onFinish: () => reset('password') });
    };

    return (
        <AuthLayout>
            <Head title="Confirm password" />
            <h2 className="text-4xl font-semibold">Confirm your password</h2>
            <p className="mt-2 text-graphite-600">This is a secure area. Please confirm your password before you continue.</p>

            <form onSubmit={submit} className="mt-8">
                <Field id="password" label="Password" error={errors.password}>
                    <input id="password" type="password" value={data.password} autoFocus required autoComplete="current-password"
                        className={cx('input', errors.password && 'border-rose-500')} onChange={(e) => setData('password', e.target.value)} />
                </Field>
                <button className="btn btn-primary w-full py-2.5" disabled={processing}>Confirm</button>
            </form>
        </AuthLayout>
    );
}
