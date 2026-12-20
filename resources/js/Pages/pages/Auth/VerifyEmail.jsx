import { Head, Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <AuthLayout>
            <Head title="Verify your email" />
            <h2 className="text-4xl font-semibold">Check your inbox</h2>
            <p className="mt-2 text-graphite-600">
                Thanks for joining Atrium! Click the link we just emailed you to confirm your address. Did not get it? We can send another one.
            </p>

            {status === 'verification-link-sent' && (
                <div className="mt-6 rounded-2xl border border-mist-200 bg-mist-50 px-4 py-3 text-sm text-mist-900" role="status">
                    A new verification link was sent to the email you used to register.
                </div>
            )}

            <form onSubmit={submit} className="mt-8">
                <button className="btn btn-primary w-full py-2.5" disabled={processing}>Resend the verification email</button>
            </form>

            <p className="mt-8 text-center text-graphite-600">
                Wrong account?{' '}
                <Link href={route('logout')} method="post" as="button" className="font-semibold text-coral-700 hover:underline">Sign out</Link>
            </p>
        </AuthLayout>
    );
}
