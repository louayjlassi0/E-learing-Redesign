import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthLayout, { PasswordInput } from '@/Layouts/AuthLayout';
import { Field, cx } from '@/Components/UI';

const ROLES = [
    { value: 'student', label: 'Student', hint: 'Learn and apply to internships' },
    { value: 'teacher', label: 'Teacher', hint: 'Publish courses and offers' },
];

export default function Register() {
    const [secret, setSecret] = useState(false);
    const [bump, setBump] = useState(0);
    const { data, setData, post, processing, errors, reset } = useForm({
        role: 'student', name: '', email: '', password: '', password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('register'), { onError: () => setBump((b) => b + 1), onFinish: () => reset('password', 'password_confirmation') });
    };

    const card = {
        role: data.role, name: data.name, email: data.email, back: secret, password: data.password, showStrength: true,
        match: data.password_confirmation ? data.password === data.password_confirmation : undefined,
        busy: processing, bump,
    };

    return (
        <AuthLayout card={card} caption="Your pass fills in as you type.">
            <Head title="Create account" />
            <h2>Get your <em>pass.</em></h2>
            <p className="au-sub">It takes less than a minute.</p>

            <form onSubmit={submit}>
                <fieldset className="mb-5">
                    <legend className="label">I am a</legend>
                    <div className="rg-roles">
                        {ROLES.map((r) => (
                            <label key={r.value} className={`rg-role ${r.value}${data.role === r.value ? ' on' : ''}`}>
                                <input type="radio" name="role" value={r.value} checked={data.role === r.value}
                                    onChange={() => setData('role', r.value)} className="sr-only" />
                                <b>{r.label}</b>
                                <span>{r.hint}</span>
                            </label>
                        ))}
                    </div>
                    {errors.role && <p className="mt-1.5 text-sm text-rose-700">{errors.role}</p>}
                </fieldset>
                <style>{CSS}</style>

                <Field id="name" label="Full name" error={errors.name}>
                    <input id="name" value={data.name} autoFocus required autoComplete="name"
                        className={cx('input', errors.name && 'bad')} onChange={(e) => setData('name', e.target.value)} />
                </Field>

                <Field id="email" label="Email" error={errors.email}>
                    <input id="email" type="email" value={data.email} required autoComplete="username"
                        className={cx('input', errors.email && 'bad')} onChange={(e) => setData('email', e.target.value)} />
                </Field>

                <Field id="password" label="Password" error={errors.password} hint="At least 8 characters.">
                    <PasswordInput id="password" value={data.password} autoComplete="new-password" invalid={errors.password}
                        onActive={setSecret} onChange={(v) => setData('password', v)} />
                </Field>

                <Field id="password_confirmation" label="Confirm password" error={errors.password_confirmation}>
                    <PasswordInput id="password_confirmation" value={data.password_confirmation} autoComplete="new-password"
                        onActive={setSecret} onChange={(v) => setData('password_confirmation', v)} />
                </Field>

                <button className="au-go" disabled={processing}>Create account <i aria-hidden="true">→</i></button>
            </form>

            <p className="au-alt">Already have one? <Link href={route('login')} className="au-link">Sign in</Link></p>
        </AuthLayout>
    );
}

const CSS = `
.rg-roles{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin-top:.2rem}
.rg-role{display:block;padding:.85rem .95rem;border-radius:1rem;background:#fff;border:2px solid rgba(20,23,58,.12);cursor:pointer;transition:border-color .25s,transform .25s,box-shadow .25s}
.rg-role:hover{transform:translateY(-2px)}
.rg-role b{display:block;font-size:.95rem;color:#14173A}.rg-role span{font-size:.75rem;line-height:1.3;color:#5A5E80}
.rg-role.student.on{border-color:#4B45E8;box-shadow:inset 0 -5px 0 #4B45E8}
.rg-role.teacher.on{border-color:#0F766E;box-shadow:inset 0 -5px 0 #0F766E}
.rg-role:focus-within{outline:3px solid #FFC857;outline-offset:2px}
`;
