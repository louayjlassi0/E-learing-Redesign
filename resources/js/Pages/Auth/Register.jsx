import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import { Field, cx } from '@/Components/UI';

const ROLES = [
    { value: 'student', label: 'Student', hint: 'Learn and apply to internships' },
    { value: 'teacher', label: 'Teacher', hint: 'Publish courses and offers' },
];

export default function Register() {
    const [show, setShow] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        role: 'student', name: '', email: '', password: '', password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('register'), { onFinish: () => reset('password', 'password_confirmation') });
    };

    return (
        <AuthLayout>
            <Head title="Create account" />
            <h2 className="text-4xl font-semibold">Create your account</h2>
            <p className="mt-2 text-graphite-600">It takes less than a minute.</p>

            <form onSubmit={submit} className="mt-8">
                <fieldset className="mb-5">
                    <legend className="label">I am a</legend>
                    <div className="grid grid-cols-2 gap-3">
                        {ROLES.map((r) => (
                            <label key={r.value} className="cursor-pointer">
                                <input type="radio" name="role" value={r.value} checked={data.role === r.value}
                                    onChange={() => setData('role', r.value)} className="peer sr-only" />
                                <span className="block rounded-lg border border-graphite-300 bg-white p-3 transition peer-checked:border-coral-600 peer-checked:bg-coral-50 peer-focus-visible:ring-2 peer-focus-visible:ring-coral-600">
                                    <b className="block text-sm">{r.label}</b>
                                    <span className="text-xs text-graphite-500">{r.hint}</span>
                                </span>
                            </label>
                        ))}
                    </div>
                    {errors.role && <p className="mt-1.5 text-sm text-rose-700">{errors.role}</p>}
                </fieldset>

                <Field id="name" label="Full name" error={errors.name}>
                    <input id="name" value={data.name} autoFocus required autoComplete="name"
                        className={cx('input', errors.name && 'border-rose-500')} onChange={(e) => setData('name', e.target.value)} />
                </Field>

                <Field id="email" label="Email" error={errors.email}>
                    <input id="email" type="email" value={data.email} required autoComplete="username"
                        className={cx('input', errors.email && 'border-rose-500')} onChange={(e) => setData('email', e.target.value)} />
                </Field>

                <Field id="password" label="Password" error={errors.password} hint="At least 8 characters.">
                    <div className="relative">
                        <input id="password" type={show ? 'text' : 'password'} value={data.password} required autoComplete="new-password"
                            className={cx('input pr-16', errors.password && 'border-rose-500')} onChange={(e) => setData('password', e.target.value)} />
                        <button type="button" onClick={() => setShow(!show)} aria-pressed={show}
                            className="absolute inset-y-0 right-3 text-sm font-semibold text-graphite-500 hover:text-graphite-800">
                            {show ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </Field>

                <Field id="password_confirmation" label="Confirm password" error={errors.password_confirmation}>
                    <input id="password_confirmation" type="password" value={data.password_confirmation} required autoComplete="new-password"
                        className="input" onChange={(e) => setData('password_confirmation', e.target.value)} />
                </Field>

                <button className="btn btn-primary mt-2 w-full py-2.5" disabled={processing}>Create account</button>
            </form>

            <p className="mt-8 text-center text-graphite-600">
                Already have an account?{' '}
                <Link href={route('login')} className="font-semibold text-coral-700 hover:underline">Sign in</Link>
            </p>
        </AuthLayout>
    );
}
