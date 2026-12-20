import { useEffect, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';

const COOLDOWN = 45;

export default function VerifyEmail({ status }) {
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
        <AuthLayout>
            <Head title="Verify your email" />
            <style>{CSS}</style>

            <div className={`ve-mail${sent ? ' sent' : ''}`} aria-hidden="true">
                <svg viewBox="0 0 220 170">
                    <rect className="shadow" x="30" y="148" width="160" height="10" rx="5" />
                    <g className="letter">
                        <rect x="50" y="40" width="120" height="86" rx="8" fill="#fff" stroke="#14173A" strokeWidth="4" />
                        <path d="M66 62h60M66 78h88M66 94h44" stroke="#4B45E8" strokeWidth="5" strokeLinecap="round" />
                        <circle cx="150" cy="104" r="11" fill="#FFC857" stroke="#14173A" strokeWidth="4" />
                        <path className="tick" d="M145 104l4 4 7-8" fill="none" stroke="#14173A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                    <path d="M24 70 L110 128 L196 70 V138 a10 10 0 0 1 -10 10 H34 a10 10 0 0 1 -10 -10 Z" fill="#6A63F5" stroke="#14173A" strokeWidth="4" strokeLinejoin="round" />
                    <path d="M24 138 L88 98 M196 138 L132 98" stroke="#14173A" strokeWidth="4" strokeLinecap="round" opacity=".35" />
                    <g className="flap"><path d="M24 70 L110 128 L196 70 a10 10 0 0 0 -8 -16 H32 a10 10 0 0 0 -8 16 Z" fill="#8F8BFF" stroke="#14173A" strokeWidth="4" strokeLinejoin="round" /></g>
                    <path className="spark a" d="M186 22v16M178 30h16" stroke="#FFC857" strokeWidth="5" strokeLinecap="round" />
                    <path className="spark b" d="M30 30v10M25 35h10" stroke="#FF8FA3" strokeWidth="4" strokeLinecap="round" />
                </svg>
            </div>

            <h2>Check your inbox</h2>
            <p className="mt-2 text-graphite-600">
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
                <button className="btn btn-primary w-full py-2.5" disabled={processing || wait > 0}>
                    {wait > 0 ? `Send again in ${wait}s` : 'Resend the verification email'}
                </button>
            </form>
            <p className="ve-tip">Check your spam folder too. It can take a minute to arrive.</p>

            <p className="mt-6 text-center text-graphite-600">
                Wrong account?{' '}
                <Link href={route('logout')} method="post" as="button" className="font-semibold text-coral-700 hover:underline">Sign out</Link>
            </p>
        </AuthLayout>
    );
}

const CSS = `
.ve-mail{width:11rem;margin:0 0 1.2rem;animation:ve-bob 4s ease-in-out infinite}.ve-mail svg{display:block;width:100%;overflow:visible}
.ve-mail .shadow{fill:rgba(20,23,58,.14);animation:ve-sh 4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.ve-mail .flap{transform-box:view-box;transform-origin:110px 62px;animation:ve-flap 4.5s ease-in-out infinite}
.ve-mail .letter{animation:ve-letter 4.5s ease-in-out infinite}
.ve-mail .spark{transform-box:fill-box;transform-origin:center;animation:ve-spark 2.4s ease-in-out infinite}.ve-mail .spark.b{animation-delay:1s}
.ve-mail.sent .tick{stroke-dasharray:20;animation:ve-tick .6s ease-out both}
@keyframes ve-bob{50%{transform:translateY(-6px)}}
@keyframes ve-sh{50%{transform:scaleX(.82);opacity:.6}}
@keyframes ve-flap{0%,12%{transform:scaleY(1)}30%,70%{transform:scaleY(-1)}88%,100%{transform:scaleY(1)}}
@keyframes ve-letter{0%,12%{transform:translateY(0)}30%,70%{transform:translateY(-34px)}88%,100%{transform:translateY(0)}}
@keyframes ve-spark{50%{transform:scale(.4) rotate(45deg);opacity:.4}}
@keyframes ve-tick{from{stroke-dashoffset:20}}
.ve-steps{display:grid;gap:.55rem;margin:1.4rem 0 0;padding:0;list-style:none}
.ve-steps li{display:flex;align-items:center;gap:.8rem;padding:.65rem .9rem;border-radius:.9rem;background:#fff;box-shadow:0 0 0 1px rgba(20,23,58,.12);font-size:.92rem;color:#3C4068;animation:ve-in .55s calc(var(--i) * 110ms + 200ms) cubic-bezier(.2,.9,.25,1) both;transition:transform .25s,box-shadow .25s}
.ve-steps li:hover{transform:translateX(6px);box-shadow:0 0 0 2px #14173A,4px 4px 0 #FFC857}
.ve-steps i{display:grid;place-items:center;flex:none;width:1.7rem;height:1.7rem;border-radius:50%;background:#14173A;color:#FFC857;font:normal 700 .78rem Inter,sans-serif}
.ve-steps li:nth-child(2) i{background:#4B45E8;color:#fff}.ve-steps li:nth-child(3) i{background:#2EC4B6;color:#14173A}
@keyframes ve-in{from{opacity:0;transform:translateY(12px)}}
.ve-ok{display:flex;gap:.6rem;align-items:flex-start;margin-top:1.2rem;padding:.8rem 1rem;border-radius:.9rem;border:2px solid #14173A;background:#C9F0EA;font-size:.9rem;font-weight:600;color:#14173A;animation:ve-pop .5s cubic-bezier(.2,1.4,.4,1) both}
.ve-ok svg{flex:none;width:1.25rem;height:1.25rem;margin-top:.05rem;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
@keyframes ve-pop{from{opacity:0;transform:scale(.92) translateY(8px)}}
.ve-tip{margin:.7rem 0 0;text-align:center;font-size:.8rem;color:#5A5E80}
@media(prefers-reduced-motion:reduce){.ve-mail,.ve-mail *,.ve-steps li,.ve-ok{animation:none!important}}
`;
