import { Head, Link, usePage } from '@inertiajs/react';
import Bell from '@/Components/Bell';
import Logo from '@/Components/Logo';
import { Avatar, Flash, cx } from '@/Components/UI';
import { PERF_CSS, usePerf } from '@/Components/perf';
import { THEME_CSS, ThemeToggle } from '@/Components/theme';

const ICONS = {
    home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
    book: <><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>,
    file: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
    users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2.2.7 3.5 2.6 3.5 5.7" /></>,
    shield: <><path d="M12 3 4 6v6c0 4.5 3.2 7.8 8 9 4.8-1.2 8-4.5 8-9V6z" /><path d="m9 12 2 2 4-4" /></>,
    chart: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>,
    chat: <path d="M4 5h16v11H9l-5 4Z" />,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>,
};

function Icon({ name }) {
    return (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] flex-none" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {ICONS[name]}
        </svg>
    );
}

const WORKSPACE = {
    student: [
        { name: 'student.dashboard', label: 'Dashboard', icon: 'home', active: ['student.dashboard'] },
        { name: 'student.courses', label: 'My courses', icon: 'book', active: ['student.course*', 'student.lesson*', 'student.certificate'] },
        { name: 'student.applications', label: 'My applications', icon: 'file', active: ['student.applications', 'applications.show'] },
    ],
    teacher: [
        { name: 'teacher.dashboard', label: 'Overview', icon: 'home', active: ['teacher.dashboard'] },
        { name: 'teacher.courses', label: 'My courses', icon: 'book', active: ['teacher.courses*', 'teacher.lessons*'] },
        { name: 'teacher.offers', label: 'Internship offers', icon: 'briefcase', active: ['teacher.offers*'] },
        { name: 'teacher.applications', label: 'Applications', icon: 'file', active: ['teacher.applications*', 'applications.show'] },
        { name: 'teacher.questions', label: 'Questions', icon: 'chat', active: ['teacher.questions*'] },
    ],
    admin: [
        { name: 'admin.dashboard', label: 'Overview', icon: 'chart', active: ['admin.dashboard'] },
        { name: 'admin.users', label: 'Users', icon: 'users', active: ['admin.users*'] },
        { name: 'admin.moderation', label: 'Moderation', icon: 'shield', active: ['admin.moderation'] },
    ],
};

const EXPLORE = [
    { name: 'catalog.courses', label: 'Browse courses', icon: 'compass', active: [] },
    { name: 'catalog.internships', label: 'Browse internships', icon: 'briefcase', active: [] },
];

const ACCOUNT = [
    { name: 'profile.edit', label: 'Profile', icon: 'user', active: ['profile.*'] },
];

function SideLink({ item }) {
    const active = item.active.some((p) => route().current(p));
    return (
        <Link
            href={route(item.name)}
            className={cx(
                'relative flex items-center gap-3 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-200 hover:translate-x-0.5 hover:bg-white/5 hover:text-white',
                active && 'bg-white/10 text-white before:absolute before:bottom-2 before:left-0 before:top-2 before:w-1 before:rounded-full before:bg-coral-400'
            )}
        >
            <Icon name={item.icon} />
            {item.label}
        </Link>
    );
}

/** On large screens: a titled group. On small screens: the links simply flow in one horizontal row. */
function Group({ label, items }) {
    return (
        <div className="contents lg:mt-6 lg:block lg:first:mt-0">
            <p className="hidden px-4 pb-1.5 text-xs font-semibold text-graphite-400 lg:block">{label}</p>
            <div className="contents lg:grid lg:gap-0.5">
                {items.map((item) => <SideLink key={item.name} item={item} />)}
            </div>
        </div>
    );
}

export default function AppLayout({ title, subtitle, children, bare = false, backdrop = null }) {
    const { auth } = usePage().props;
    const user = auth.user;
    usePerf();

    return (
        <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
            <Head title={title} />
            <style>{PERF_CSS + THEME_CSS}</style>

            <aside className="bg-graphite-950 text-graphite-300 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto">
                <Link href={route('home')} className="group block px-5 py-5"><Logo tone="light" /></Link>

                <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:gap-0 lg:pb-6" aria-label="Main">
                    <Group label="Workspace" items={WORKSPACE[user.role]} />
                    <Group label="Explore" items={EXPLORE} />
                    <Group label="Account" items={ACCOUNT} />
                </nav>
            </aside>

            <main className={cx('min-w-0 px-5 py-7 lg:px-10', backdrop && 'relative isolate overflow-hidden')}>
                {backdrop}
                <header className={cx('anim-fade-up relative z-30 flex flex-wrap items-start gap-4', bare ? 'mb-2 justify-end' : 'mb-8 justify-between')}>
                    {!bare && (
                        <div>
                            <h1 className="text-3xl font-semibold lg:text-4xl">{title}</h1>
                            {subtitle && <p className="mt-1 max-w-xl text-graphite-600">{subtitle}</p>}
                        </div>
                    )}
                    <div className="flex items-center gap-3">
                        <ThemeToggle className="text-graphite-700" />
                        <Bell />
                        <Link href={route('profile.edit')} className="group flex items-center gap-3" title="Your profile">
                            <Avatar name={user.name} src={user.avatar} size="h-10 w-10" className="ring-2 ring-transparent transition group-hover:ring-coral-400" />
                            <span className="text-sm leading-tight">
                                <b className="block">{user.name}</b>
                                <small className="text-graphite-500">{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</small>
                            </span>
                        </Link>
                        <Link href={route('logout')} method="post" as="button" className="btn btn-sm">Sign out</Link>
                    </div>
                </header>

                <Flash />
                <div className="page-enter relative z-10">{children}</div>
            </main>
        </div>
    );
}
