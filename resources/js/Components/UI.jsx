import { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { CardIcon } from '@/Components/Art';

export const cx = (...parts) => parts.filter(Boolean).join(' ');

export function Container({ children, className = '' }) {
    return <div className={cx('mx-auto max-w-6xl px-5', className)}>{children}</div>;
}

/* ---------- Motion helpers ---------- */

/** Fades and slides its content in when it enters the screen. */
export function Reveal({ children, delay = 0, className = '', as: Tag = 'div', variant }) {
    const ref = useRef(null);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === 'undefined') {
            setShown(true);
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setShown(true);
                    io.disconnect();
                }
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        <Tag ref={ref} style={{ '--d': `${delay}ms` }} className={cx('reveal', variant === 'tilt' && 'reveal-tilt', shown && 'is-visible', className)}>
            {children}
        </Tag>
    );
}

/** Counts a number up from 0 when it becomes visible. Keeps suffixes such as "%". */
export function CountUp({ value, duration = 1200 }) {
    const ref = useRef(null);
    const text = String(value);
    const match = text.match(/^(\d+)(.*)$/);
    const target = match ? parseInt(match[1], 10) : null;
    const suffix = match ? match[2] : '';
    const [n, setN] = useState(0);

    useEffect(() => {
        if (target === null) return undefined;

        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce || typeof IntersectionObserver === 'undefined') {
            setN(target);
            return undefined;
        }

        let frame;
        let started = false;
        const run = () => {
            if (started) return;
            started = true;
            const t0 = performance.now();
            const tick = (t) => {
                const p = Math.min(1, (t - t0) / duration);
                setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
                if (p < 1) frame = requestAnimationFrame(tick);
            };
            frame = requestAnimationFrame(tick);
        };

        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                run();
                io.disconnect();
            }
        }, { threshold: 0.3 });
        io.observe(ref.current);

        return () => {
            io.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [target, duration]);

    if (target === null) return <span ref={ref}>{text}</span>;
    return <span ref={ref}>{n}{suffix}</span>;
}

/** Endless horizontal strip of short words (decorative). */
export function Marquee({ items }) {
    const list = [...items, ...items];
    return (
        <div className="marquee" aria-hidden="true">
            <div className="marquee-track">
                {list.map((t, i) => (
                    <span key={i} className="flex items-center gap-10 whitespace-nowrap text-sm font-semibold">
                        <span>{t}</span>
                        <span className="text-coral-400">✦</span>
                    </span>
                ))}
            </div>
        </div>
    );
}

/* ---------- Small pieces ---------- */

const BADGE = {
    accepted: 'bg-emerald-100 text-emerald-800',
    published: 'bg-emerald-100 text-emerald-800',
    open: 'bg-emerald-100 text-emerald-800',
    active: 'bg-emerald-100 text-emerald-800',
    rejected: 'bg-rose-100 text-rose-800',
    suspended: 'bg-rose-100 text-rose-800',
    pending: 'bg-amber-100 text-amber-800',
    admin: 'bg-graphite-800 text-white',
    teacher: 'bg-mist-100 text-mist-800',
    student: 'bg-coral-100 text-coral-800',
};

export function Badge({ value }) {
    const label = value ? value.charAt(0).toUpperCase() + value.slice(1) : '';
    return (
        <span className={cx('inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold', BADGE[value] || 'bg-graphite-100 text-graphite-700')}>
            {label}
        </span>
    );
}

/** Profile photo, or the person's initials when there is no photo. */
export function Avatar({ name = '', src, size = 'h-10 w-10', className = '', alt = '' }) {
    const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

    if (src) {
        return <img src={src} alt={alt} className={cx('flex-none rounded-full object-cover', size, className)} />;
    }

    return (
        <span aria-hidden="true" className={cx('grid flex-none place-items-center rounded-full bg-coral-100 text-xs font-bold text-coral-800', size, className)}>
            {initials}
        </span>
    );
}

export function Progress({ value = 0 }) {
    return (
        <div className="h-2 min-w-24 overflow-hidden rounded-full bg-graphite-100" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
            <div className={cx('bar-fill h-full rounded-full', value >= 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-coral-400 to-coral-300')} style={{ width: `${value}%` }} />
        </div>
    );
}

export function Stars({ value, count }) {
    if (!value) return <span className="text-sm text-graphite-400">No reviews yet</span>;
    const full = Math.round(value);
    return (
        <span className="inline-flex items-center gap-1.5 text-sm" aria-label={`${value} out of 5`}>
            <span className="text-coral-500" aria-hidden="true">{'★'.repeat(full)}{'☆'.repeat(5 - full)}</span>
            <b>{value}</b>
            {count != null && <span className="text-graphite-500">({count})</span>}
        </span>
    );
}

export function StarInput({ value, onChange }) {
    return (
        <div className="flex gap-1" role="radiogroup" aria-label="Your rating">
            {[1, 2, 3, 4, 5].map((n) => (
                <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={value === n}
                    aria-label={`${n} star${n > 1 ? 's' : ''}`}
                    onClick={() => onChange(n)}
                    className={cx('text-3xl leading-none transition duration-200 hover:scale-125 active:scale-95', n <= value ? 'text-coral-500' : 'text-graphite-200 hover:text-coral-300')}
                >
                    ★
                </button>
            ))}
        </div>
    );
}

export function Empty({ title, text }) {
    return (
        <div className="px-5 py-10 text-center text-graphite-500">
            <b className="serif block text-xl text-graphite-900">{title}</b>
            {text}
        </div>
    );
}

export function Stats({ items }) {
    const accents = ['border-coral-400', 'border-mist-400', 'border-graphite-700', 'border-coral-200'];
    return (
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {items.map(([value, label], i) => (
                <Reveal key={label} delay={i * 80}>
                    <div className={cx('lift rounded-2xl border border-graphite-100 border-t-4 bg-white p-4 shadow-sm', accents[i % 4])}>
                        <b className="serif block text-4xl font-semibold leading-tight"><CountUp value={value} /></b>
                        <span className="text-sm text-graphite-500">{label}</span>
                    </div>
                </Reveal>
            ))}
        </div>
    );
}

export function SectionTitle({ title, children }) {
    return (
        <div className="mb-3 mt-10 flex flex-wrap items-center justify-between gap-3 first:mt-0">
            <h2 className="text-2xl font-semibold">{title}</h2>
            {children}
        </div>
    );
}

export function Field({ id, label, error, hint, children }) {
    return (
        <div className="mb-5">
            <label className="label" htmlFor={id}>{label}</label>
            {children}
            {hint && <p className="mt-1.5 text-xs text-graphite-500">{hint}</p>}
            {error && <p className="mt-1.5 text-sm text-rose-700">{error}</p>}
        </div>
    );
}

export function Flash({ contained = false }) {
    const { flash } = usePage().props;
    if (!flash?.status) return null;
    const box = (
        <div className="anim-fade-up mb-6 rounded-xl border border-mist-200 bg-mist-50 px-4 py-3 text-sm text-mist-900" role="status">
            {flash.status}
        </div>
    );
    return contained ? <div className="mx-auto max-w-6xl px-5 pt-6">{box}</div> : box;
}

/* ---------- Cards ---------- */

export const COVER = {
    Tech: 'from-mist-200 to-mist-50',
    Data: 'from-coral-200 to-coral-50',
    Design: 'from-graphite-200 to-graphite-50',
    Business: 'from-mist-300 to-coral-50',
};

export const DOT = {
    Tech: 'bg-mist-500',
    Data: 'bg-coral-400',
    Design: 'bg-graphite-500',
    Business: 'bg-mist-300',
};

/** Card that follows the pointer in 3D on hover. */
export function Tilt({ children, className = '', max = 7 }) {
    const ref = useRef(null);

    const move = (e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateY(-4px)`;
    };
    const leave = () => {
        if (ref.current) ref.current.style.transform = '';
    };

    return (
        <div ref={ref} onMouseMove={move} onMouseLeave={leave} className={cx('tilt', className)}>
            {children}
        </div>
    );
}

/** Pill button with a round olive icon, like "Submit an event +" in the reference. */
export function PillButton({ href, onClick, children, variant = 'cream', icon = 'plus', className = '', type = 'button' }) {
    const styles = {
        cream: 'bg-[#F1F3DF] text-graphite-900 shadow-sm hover:shadow-md',
        dark: 'bg-graphite-900 text-white hover:bg-graphite-800',
    };
    const glyph = icon === 'arrow'
        ? <path d="M5 12h14M13 6l6 6-6 6" />
        : <path d="M12 5v14M5 12h14" />;
    const inner = (
        <>
            {children}
            <span className="grid h-8 w-8 place-items-center rounded-full bg-coral-400 text-graphite-900 transition duration-300 group-hover:rotate-90">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">{glyph}</svg>
            </span>
        </>
    );
    const cls = cx('group inline-flex items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 active:scale-95', styles[variant], className);

    return href
        ? <Link href={href} className={cls}>{inner}</Link>
        : <button type={type} onClick={onClick} className={cls}>{inner}</button>;
}

/** Swaps a highlighted word every few seconds. */
export function WordRotator({ words, interval = 2400 }) {
    const [i, setI] = useState(0);

    useEffect(() => {
        if (words.length < 2) return undefined;
        const t = setInterval(() => setI((v) => (v + 1) % words.length), interval);
        return () => clearInterval(t);
    }, [words.length, interval]);

    return <span key={i} className="highlight anim-pop">{words[i]}</span>;
}

export function CourseCard({ course, delay = 0, featured = false }) {
    const popular = course.students >= 3;
    const top = course.rating >= 4.5 && course.reviews >= 1;
    const labels = (
        <span className="flex flex-wrap justify-end gap-1.5">
            {popular && <span className="rounded-full bg-graphite-900 px-2.5 py-0.5 text-xs font-bold text-coral-300">Popular</span>}
            {top && <span className="rounded-full bg-coral-400 px-2.5 py-0.5 text-xs font-bold text-graphite-900">Top rated</span>}
        </span>
    );
    const badge = (
        <span className="date-badge">
            <small>{course.category.slice(0, 4).toUpperCase()}</small>
            <b>{course.lessons}</b>
            <small>LESSONS</small>
        </span>
    );

    return (
        <Reveal delay={delay} variant="tilt" className={cx('h-full', featured && 'sm:col-span-2')}>
            <Tilt className="h-full">
                <Link href={route('catalog.course', course.id)} className={cx('card-flat group flex h-full flex-col overflow-hidden', !course.cover && 'p-5', !course.cover && featured && 'sm:p-7')}>
                    {course.cover ? (
                        <div className={cx('relative overflow-hidden', featured ? 'h-52 sm:h-64' : 'h-40')}>
                            <img src={course.cover} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                            <span className="absolute left-4 top-4 shadow-lg">{badge}</span>
                            <span className="absolute right-4 top-4">{labels}</span>
                        </div>
                    ) : (
                        <div className="flex items-start justify-between gap-3">
                            {badge}
                            <div className="flex flex-col items-end gap-2">
                                <CardIcon kind={course.category} className={cx('transition duration-300 group-hover:-rotate-12 group-hover:scale-110', featured ? 'h-16 w-16' : 'h-12 w-12')} />
                                {labels}
                            </div>
                        </div>
                    )}

                    <div className={cx('flex flex-1 flex-col gap-1.5', course.cover ? 'p-5' : cx('mt-auto pt-12', featured && 'sm:pt-20'))}>
                        <h3 className={cx('font-display font-semibold leading-tight', featured ? 'text-3xl sm:text-4xl' : 'text-2xl')}>{course.title}</h3>
                        <p className="text-sm text-graphite-500">by {course.teacher} · {course.level}</p>
                        <p className={cx('mt-1 text-sm text-graphite-600', featured ? 'line-clamp-3' : 'line-clamp-2')}>{course.description}</p>
                        <div className="mt-3 flex items-center justify-between gap-2">
                            <Stars value={course.rating} count={course.reviews} />
                            <span className="text-sm text-graphite-500">{course.students} {course.students === 1 ? 'student' : 'students'}</span>
                        </div>
                    </div>
                </Link>
            </Tilt>
        </Reveal>
    );
}

export function OfferRow({ offer }) {
    return (
        <Link href={route('catalog.internship', offer.id)} className="row group hover:bg-mist-50">
            <div className="min-w-0 flex-1">
                <h3 className="text-lg font-semibold transition group-hover:text-coral-700">{offer.title}</h3>
                <p className="text-sm text-graphite-500">{offer.company} · {offer.location} · {offer.mode} · {offer.duration}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {(offer.skills || []).map((s) => <span key={s} className="chip">{s}</span>)}
                </div>
            </div>
            <span className="btn btn-sm transition group-hover:translate-x-1">View offer</span>
        </Link>
    );
}
