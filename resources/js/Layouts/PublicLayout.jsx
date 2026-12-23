import { useEffect, useRef, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Logo from '@/Components/Logo';
import { cx } from '@/Components/UI';
import GlassFooter from '@/Components/GlassFooter';
import { PERF_CSS, usePerf } from '@/Components/perf';
import { THEME_CSS, ThemeToggle } from '@/Components/theme';

function NavLink({ href, active, children }) {
    return (
        <Link
            href={href}
            className={cx(
                'group relative rounded-full px-3.5 py-1.5 text-[0.92rem] font-medium tracking-tight transition-colors duration-300',
                active ? 'text-white' : 'text-white/70 hover:text-white'
            )}
        >
            {children}
            <span
                className={cx(
                    'absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-coral-400 transition duration-300',
                    active ? 'scale-100 opacity-100' : 'scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-60'
                )}
            />
        </Link>
    );
}

function Arrow({ className = 'h-3.5 w-3.5' }) {
    return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
    );
}

function Toast() {
    const { flash } = usePage().props;
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (!flash?.status) return undefined;
        setVisible(true);
        const t = setTimeout(() => setVisible(false), 4500);
        return () => clearTimeout(t);
    }, [flash?.status]);

    if (!flash?.status || !visible) return null;

    return (
        <div className="anim-pop fixed bottom-6 left-1/2 z-50 max-w-[92vw] -translate-x-1/2 rounded-full bg-graphite-900 px-5 py-3 text-sm font-semibold text-white shadow-xl" role="status">
            {flash.status}
        </div>
    );
}

const PIN_CSS = `
.pl-pinned{position:sticky;z-index:1}
.pl-foot{position:relative;z-index:5}
`;

export default function PublicLayout({ children, footer = true, brand = true }) {
    const auth = usePage().props.auth ?? { user: null };
    const [open, setOpen] = useState(false);
    usePerf();
    const [hidden, setHidden] = useState(false);
    const mainRef = useRef(null);

    // The page stays pinned at its end while the footer slides up over it (the frosted pane blurs what is beneath).
    useEffect(() => {
        const el = mainRef.current;
        if (!el || !footer) return undefined;
        const fit = () => {
            const over = el.offsetHeight - window.innerHeight;
            el.style.top = over > 0 ? `${-over}px` : '0px';
        };
        fit();
        const ro = new ResizeObserver(fit);
        ro.observe(el);
        window.addEventListener('resize', fit);
        return () => { ro.disconnect(); window.removeEventListener('resize', fit); el.style.top = ''; };
    }, [footer]);

    // The floating bar tucks away while you scroll down and comes back when you scroll up.
    useEffect(() => {
        let last = window.scrollY;
        let ticking = false;
        const onScroll = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                const y = window.scrollY;
                if (y > last + 6 && y > 140) setHidden(true);
                else if (y < last - 6 || y < 140) setHidden(false);
                last = y;
                ticking = false;
            });
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const links = [
        [route('catalog.courses'), 'Courses', route().current('catalog.course*')],
        [route('catalog.internships'), 'Internships', route().current('catalog.internship*')],
    ];
    const cta = auth.user ? [route('dashboard'), 'My dashboard'] : [route('register'), 'Get started'];

    return (
        <div className="flex min-h-screen flex-col">
            <style>{PIN_CSS}</style>
            <Head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap" />
            </Head>

            <header
                className={cx(
                    'fixed inset-x-0 top-0 z-40 px-3 pt-2.5 transition-transform duration-500 ease-out sm:px-5',
                    hidden && !open && '-translate-y-[130%]'
                )}
            >
                <div data-keep className="mx-auto flex max-w-[960px] items-center justify-between gap-3 rounded-full border border-white/10 bg-[#14173A]/90 py-1.5 pl-5 pr-1.5 shadow-[0_14px_30px_-16px_rgba(8,11,34,.7)] backdrop-blur-xl">
                    {brand ? (
                        <Link href={route('home')} aria-label="Stepwise home" className="flex-none">
                            <Logo tone="light" compact />
                        </Link>
                    ) : <span className="w-3 flex-none" aria-hidden="true" />}

                    <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex" aria-label="Main">
                        {links.map(([href, label, active]) => <NavLink key={label} href={href} active={active}>{label}</NavLink>)}
                    </nav>

                    <div className="flex items-center gap-2">
                        <ThemeToggle className="tg-nav" />
                        {!auth.user && (
                            <Link
                                href={route('login')}
                                className="hidden rounded-full px-3.5 py-1.5 text-[0.9rem] font-medium text-white/85 transition duration-300 hover:bg-white/10 hover:text-white sm:inline-flex"
                            >
                                Sign in
                            </Link>
                        )}
                        <Link
                            href={cta[0]}
                            className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white py-1.5 pl-4 pr-1.5 text-[0.9rem] font-semibold text-graphite-900 transition duration-300 hover:bg-coral-300"
                        >
                            {cta[1]}
                            <span className="grid h-6 w-6 place-items-center rounded-full bg-graphite-900 text-white transition duration-300 group-hover:translate-x-0.5"><Arrow /></span>
                        </Link>

                        <button
                            type="button"
                            aria-label="Menu"
                            aria-expanded={open}
                            onClick={() => setOpen(!open)}
                            className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 md:hidden"
                        >
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                                {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M5 8h14M5 16h14" />}
                            </svg>
                        </button>
                    </div>
                </div>

                {open && (
                    <div className="anim-pop mx-auto mt-2 max-w-[960px] rounded-2xl border border-white/10 bg-[#14173A]/95 p-2 text-white shadow-xl backdrop-blur-xl md:hidden">
                        {links.map(([href, label]) => (
                            <Link key={label} href={href} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-semibold transition hover:bg-white/10">{label}</Link>
                        ))}
                        {!auth.user && <Link href={route('login')} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-semibold transition hover:bg-white/10">Sign in</Link>}
                    </div>
                )}
            </header>

            <style>{PERF_CSS + THEME_CSS}</style>
            <Toast />

            <main ref={mainRef} className={`page-enter flex-1 ${footer ? 'pl-pinned' : ''}`}>{children}</main>

            {footer && <div className="pl-foot"><GlassFooter /></div>}
        </div>
    );
}
