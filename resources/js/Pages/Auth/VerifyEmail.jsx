import { useEffect, useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';

const COOLDOWN = 45;

export default function VerifyEmail({ status }) {
    const user = usePage().props.auth?.user;
    const { post, processing } = useForm({});
    const sent = status === 'verification-link-sent';
    const [wait, setWait] = useState(0);

    // After a resend, the button rests for a moment so nobody floods their own inbox
    useEffect(() => { if (sent) setWait(COOLDOWN); }, [sent]);
    useEffect(() => {
        if (wait <= 0) return undefined;
        const t = setTimeout(() => setWait((w) => w - 1), 1000);
        return () => clearTimeout(t);
    }, [wait]);

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <AuthLayout card={{ name: user?.name, email: user?.email, role: user?.role, photo: user?.avatar, busy: processing, stamp: sent ? 'Sent again' : 'Not verified', backTitle: 'One step left', backText: 'Confirm your email to start.' }}
            caption="Your pass is ready once your email is confirmed.">
            <Head title="Verify your email" />
            <style>{CSS}</style>

            <h2>Check your <em>inbox.</em></h2>
            <p className="au-sub">
                Thanks for joining Stepwise! We just emailed you a link to confirm your address. Did not get it? We can send another one.
            </p>

            <ol className="ve-steps">
                {['Open the email from Stepwise', 'Click the confirm button', 'Come back here and start learning'].map((s, i) => (
                    <li key={s} style={{ '--i': i }}><i>{i + 1}</i><span>{s}</span></li>
                ))}
            </ol>

            {sent && (
                <div className="ve-ok" role="status">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
                    A new verification link was sent to the email you used to register.
                </div>
            )}

            <form onSubmit={submit} className="mt-6">
                <button className="au-go" disabled={processing || wait > 0}>
                    {wait > 0 ? `Send again in ${wait}s` : 'Resend the verification email'} <i aria-hidden="true">→</i>
                </button>
            </form>
            <p className="ve-tip">Check your spam folder too. It can take a minute to arrive.</p>

            <p className="au-alt">
                Wrong account?{' '}
                <Link href={route('logout')} method="post" as="button" className="au-link">Sign out</Link>
            </p>
        </AuthLayout>
    );
}

const CSS = `
.ve-steps{display:grid;gap:.55rem;margin:1.4rem 0 0;padding:0;list-style:none}
.ve-steps li{display:flex;align-items:center;gap:.8rem;padding:.65rem .9rem;border-radius:.9rem;background:#fff;box-shadow:0 0 0 1px rgba(20,23,58,.12);font-size:.92rem;color:#3C4068;animation:ve-in .55s calc(var(--i) * 110ms + 200ms) cubic-bezier(.2,.9,.25,1) both;transition:transform .25s,box-shadow .25s}
.ve-steps li:hover{transform:translateX(6px);box-shadow:0 0 0 2px #14173A,4px 4px 0 #FFC857}
.ve-steps i{display:grid;place-items:center;flex:none;width:1.7rem;height:1.7rem;border-radius:50%;background:#14173A;color:#FFC857;font:normal 700 .78rem Inter,sans-serif}
.ve-steps li:nth-child(2) i{background:#4B45E8;color:#fff}.ve-steps li:nth-child(3) i{background:#2EC4B6;color:#14173A}
@keyframes ve-in{from{opacity:0;transform:translateY(12px)}}
.au-form form{margin-top:1.4rem}
.ve-ok{display:flex;gap:.6rem;align-items:flex-start;margin-top:1.2rem;padding:.8rem 1rem;border-radius:.9rem;border:2px solid #14173A;background:#C9F0EA;font-size:.9rem;font-weight:600;color:#14173A;animation:ve-pop .5s cubic-bezier(.2,1.4,.4,1) both}
.ve-ok svg{flex:none;width:1.25rem;height:1.25rem;margin-top:.05rem;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
@keyframes ve-pop{from{opacity:0;transform:scale(.92) translateY(8px)}}
.ve-tip{margin:.7rem 0 0;text-align:center;font-size:.8rem;color:#5A5E80}
@media(prefers-reduced-motion:reduce){.ve-steps li,.ve-ok{animation:none!important}}
`;
