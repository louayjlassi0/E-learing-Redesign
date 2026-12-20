import { Head, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Container, PillButton } from '@/Components/UI';
import { Cloud, Cup, Hill, Person, Squiggle } from '@/Components/Art';

const COPY = {
    404: { title: 'Page not found', text: 'The page you are looking for does not exist or has moved.', bubble: 'Where did it go?' },
    403: { title: 'No access', text: 'You do not have permission to open this page. Try your dashboard or sign in with another account.', bubble: 'Locked door!' },
    419: { title: 'Page expired', text: 'Your session expired. Refresh the page and try again.', bubble: 'Too slow!' },
    500: { title: 'Something went wrong', text: 'It is on our side. Please try again in a moment.', bubble: 'Oops, our bad.' },
    503: { title: 'Back in a moment', text: 'Stepwise is being updated. Please come back in a few minutes.', bubble: 'Be right back!' },
};

export default function Error({ status }) {
    const auth = usePage().props.auth ?? { user: null };
    const copy = COPY[status] || COPY[500];

    return (
        <PublicLayout footer={false}>
            <Head title={copy.title} />

            <section className="hero-blue relative flex min-h-[100svh] flex-col overflow-hidden text-graphite-900">
                <Cloud className="anim-float absolute left-[6%] top-40 w-24 sm:w-32" />
                <Cup className="anim-bob absolute right-[16%] top-[58%] hidden h-14 sm:block" />
                <Squiggle className="absolute right-[10%] top-44 hidden w-16 sm:block" />

                <Container className="relative z-10 flex flex-1 flex-col items-center justify-center pb-56 pt-32 text-center">
                    <p className="anim-fade-up font-display text-[8rem] font-extrabold leading-[0.85] tracking-tight sm:text-[14rem]">{status}</p>
                    <h1 className="anim-fade-up mt-3 font-display text-4xl font-bold sm:text-5xl" style={{ animationDelay: '120ms' }}>
                        <span className="highlight">{copy.title}</span>
                    </h1>
                    <p className="anim-fade-up mt-5 max-w-md text-lg text-graphite-900/80" style={{ animationDelay: '220ms' }}>{copy.text}</p>

                    <div className="anim-fade-up mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: '320ms' }}>
                        <PillButton href={route('home')} variant="dark" icon="arrow">Go home</PillButton>
                        {auth.user && <PillButton href={route('dashboard')}>My dashboard</PillButton>}
                        <PillButton onClick={() => window.history.back()} icon="arrow">Go back</PillButton>
                    </div>
                </Container>

                <Hill className="absolute inset-x-0 bottom-[-1px] h-40 w-full sm:h-56" fill="#E7EBD4" />

                <div className="absolute bottom-[4.5rem] left-[10%] z-10 hidden sm:block sm:bottom-[6.5rem]">
                    <div className="anim-float absolute -top-6 left-16 whitespace-nowrap rounded-2xl bg-[#F1F3DF] px-4 py-2 text-sm font-semibold shadow-lg">{copy.bubble}</div>
                    <Person pose="point" className="h-40 w-auto" shirt="#2F6FE0" pants="#A9B063" hairStyle="cap" hair="#1D2330" />
                </div>
                <div className="absolute bottom-[4.5rem] right-[12%] z-10 hidden sm:block sm:bottom-[6.5rem]">
                    <Person pose="stand" flip className="h-36 w-auto" shirt="#B9C750" pants="#2B3A55" skin="#9B6643" hairStyle="afro" />
                </div>
            </section>
        </PublicLayout>
    );
}
