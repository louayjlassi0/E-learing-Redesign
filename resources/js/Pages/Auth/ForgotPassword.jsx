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
        <AuthLayout card={{ placeholder: 'It happens', email: data.email, busy: processing, stamp: status ? 'Link sent' : 'Locked out', backTitle: 'No worries', backText: 'A reset link gets you back in.' }}>
            <Head title="Forgot password" />
            <h2>Lost your <em>password?</em></h2>
            <p className="au-sub">Enter your email and we will send you a link to choose a new one.</p>

            {status && <div className="au-note" role="status">{status}</div>}

            <form onSubmit={submit}>
                <Field id="email" label="Email" error={errors.email}>
                    <input id="email" type="email" value={data.email} autoFocus required autoComplete="username"
                        className={cx('input', errors.email && 'bad')} onChange={(e) => setData('email', e.target.value)} />
                </Field>
                <button className="au-go" disabled={processing}>Email me a reset link <i aria-hidden="true">→</i></button>
            </form>

            <p className="au-alt">Remembered it? <Link href={route('login')} className="au-link">Back to sign in</Link></p>
        </AuthLayout>
    );
}
