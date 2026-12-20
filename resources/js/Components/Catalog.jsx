import { useEffect, useRef } from 'react';
import { Link } from '@inertiajs/react';
import { Container, CountUp, PillButton, Reveal, cx } from '@/Components/UI';
import { Cloud, Crowd, Hill, Squiggle } from '@/Components/Art';

/** Calls `callback` 300 ms (default) after `value` stops changing. Skips the first render. */
export function useLiveSearch(value, delay, callback) {
    const first = useRef(true);

    useEffect(() => {
        if (first.current) {
            first.current = false;
            return undefined;
        }
        const timer = setTimeout(callback, delay);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);
}

/** Blue banner with a cream hill at the bottom, like the reference site. */
export function CatalogHero({ title, highlight, text, figures, children }) {
    return (
        <section className="hero-blue relative overflow-hidden text-graphite-900">
            <Cloud className="anim-float absolute left-[3%] top-40 hidden w-24 sm:block" />
            <Squiggle className="absolute right-[9%] top-44 hidden w-16 sm:block" />

            <Container className="relative z-10 pb-32 pt-32 lg:pb-40 lg:pt-36">
                <h1 className="anim-fade-up font-display text-5xl font-bold leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
                    {title} <span className="highlight">{highlight}</span>
                </h1>
                <p className="anim-fade-up mt-5 max-w-2xl text-lg text-graphite-900/75" style={{ animationDelay: '120ms' }}>{text}</p>

                <div className="anim-fade-up mt-8" style={{ animationDelay: '240ms' }}>{children}</div>

                {figures && (
                    <div className="anim-fade-up mt-8 flex flex-wrap gap-3" style={{ animationDelay: '360ms' }}>
                        {figures.map(([n, label]) => (
                            <div key={label} className="flex items-baseline gap-2 rounded-full bg-[#F1F3DF]/90 px-4 py-2">
                                <b className="font-display text-xl font-bold"><CountUp value={n} /></b>
                                <span className="text-sm text-graphite-600">{label}</span>
                            </div>
                        ))}
                    </div>
                )}
            </Container>

            <Hill className="absolute inset-x-0 bottom-[-1px] h-24 w-full sm:h-32" fill="#E7EBD4" />
            <Crowd className="absolute bottom-[40px] right-[5%] hidden lg:flex" count={3} flip size="h-28 xl:h-32" />
        </section>
    );
}

export function SearchBox({ value, onChange, placeholder, label }) {
    return (
        <div className="relative max-w-2xl">
            <svg className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-graphite-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
            </svg>
            <input
                type="text"
                inputMode="search"
                className="input rounded-full py-4 pl-12 pr-12 text-base shadow-lg"
                placeholder={placeholder}
                aria-label={label}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
            {value && (
                <button type="button" onClick={() => onChange('')} aria-label="Clear search"
                    className="absolute right-4 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-graphite-400 transition hover:bg-graphite-100 hover:text-graphite-900">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
            )}
        </div>
    );
}

export function Pill({ active, onClick, dot, count, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={cx(
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 active:scale-95',
                active ? 'border-coral-400 bg-coral-400 text-graphite-900 shadow-md' : 'border-graphite-200 bg-white text-graphite-600 hover:border-graphite-400'
            )}
        >
            {dot && <span className={cx('h-2 w-2 rounded-full', dot)} />}
            {children}
            {count != null && (
                <span className={cx('rounded-full px-1.5 text-xs', active ? 'bg-white/50' : 'bg-graphite-100 text-graphite-500')}>{count}</span>
            )}
        </button>
    );
}

export function ResultsBar({ count, noun, onClear }) {
    return (
        <p className="mb-5 text-sm text-graphite-600">
            Showing{' '}
            <b key={count} className="anim-fade-up inline-block text-graphite-900">{count}</b>{' '}
            {noun}{count === 1 ? '' : 's'}
            {onClear && (
                <button type="button" onClick={onClear} className="ml-3 font-semibold text-coral-700 hover:underline">Clear filters</button>
            )}
        </p>
    );
}

export function NoResults({ title, text, onClear }) {
    return (
        <div className="panel grid place-items-center gap-2 px-6 py-16 text-center">
            <span className="serif text-6xl font-semibold text-coral-200">0</span>
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="max-w-md text-graphite-600">{text}</p>
            {onClear && <button type="button" onClick={onClear} className="btn btn-primary mt-3 rounded-full px-6">Clear filters</button>}
        </div>
    );
}

/** Dark call-to-action band shown to visitors who are not signed in. */
export function GuestBand({ title, text, button }) {
    return (
        <Reveal className="mt-14">
            <div className="relative overflow-hidden rounded-[2rem] bg-graphite-900 px-8 py-10 text-white sm:flex sm:items-center sm:justify-between sm:gap-6">
                <div className="relative z-10">
                    <h2 className="font-display text-3xl font-bold sm:text-4xl">{title}</h2>
                    <p className="mt-2 text-graphite-300">{text}</p>
                </div>
                <div className="relative z-10 mt-6 sm:mt-0"><PillButton href={route('register')}>{button}</PillButton></div>
                <Squiggle className="pointer-events-none absolute -right-2 -top-3 w-24 opacity-90" />
            </div>
        </Reveal>
    );
}

const AVATAR = [
    'bg-coral-100 text-coral-700',
    'bg-mist-100 text-mist-700',
    'bg-graphite-100 text-graphite-700',
    'bg-coral-200 text-coral-800',
];

const MODE_STYLE = {
    Remote: 'bg-mist-100 text-mist-800',
    Hybrid: 'bg-coral-100 text-coral-800',
    'On-site': 'bg-graphite-800 text-white',
};

export function OfferCard({ offer, delay = 0 }) {
    const hue = AVATAR[offer.company.length % AVATAR.length];

    return (
        <Reveal delay={delay} className="h-full">
            <Link href={route('catalog.internship', offer.id)} className="panel lift group flex h-full flex-col p-5">
                <div className="flex items-start gap-4">
                    <span className={cx('grid h-12 w-12 flex-none place-items-center rounded-xl text-xl font-bold transition duration-300 group-hover:rotate-6 group-hover:scale-110', hue)}>
                        {offer.company.charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                        <h3 className="text-xl font-semibold transition group-hover:text-coral-700">{offer.title}</h3>
                        <p className="text-sm text-graphite-500">{offer.company} · {offer.location}</p>
                    </div>
                    {offer.posted && <span className="whitespace-nowrap text-xs text-graphite-400">{offer.posted}</span>}
                </div>

                <p className="mt-3 line-clamp-2 text-sm text-graphite-600">{offer.description}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className={cx('rounded-full px-2.5 py-0.5 text-xs font-bold', MODE_STYLE[offer.mode] || 'bg-graphite-100 text-graphite-700')}>{offer.mode}</span>
                    <span className="rounded-full bg-graphite-100 px-2.5 py-0.5 text-xs font-bold text-graphite-700">{offer.duration}</span>
                    {(offer.skills || []).map((s) => <span key={s} className="chip">{s}</span>)}
                </div>

                <div className="mt-auto flex items-center justify-between pt-5 text-sm font-semibold text-coral-700">
                    <span>See details</span>
                    <svg viewBox="0 0 24 24" className="h-4 w-4 transition duration-300 group-hover:translate-x-1.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                </div>
            </Link>
        </Reveal>
    );
}
