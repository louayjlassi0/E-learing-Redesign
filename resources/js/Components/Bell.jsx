import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { cx } from '@/Components/UI';

const TONES = ['#C9F0EA', '#FFE29A', '#FFD3DC', '#E0E3FF'];
const tone = (t = '') => [...t].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length;

/** Bell icon with an unread counter. Refreshes itself every 30 seconds without reloading the page. */
export default function Bell() {
    const shared = usePage().props.notifications;
    const [data, setData] = useState(shared || { unread: 0, items: [] });
    const [open, setOpen] = useState(false);
    const box = useRef(null);

    // New data from a page visit
    useEffect(() => {
        if (shared) setData(shared);
    }, [shared]);

    // Quiet refresh while the tab is visible
    useEffect(() => {
        const poll = () => {
            if (document.visibilityState !== 'visible') return;
            fetch(route('notifications.summary'), {
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'same-origin',
            })
                .then((r) => (r.ok ? r.json() : null))
                .then((json) => json && setData(json))
                .catch(() => {});
        };
        const timer = setInterval(poll, 30000);
        return () => clearInterval(timer);
    }, []);

    // Close on outside click or Escape
    useEffect(() => {
        const onDown = (e) => {
            if (box.current && !box.current.contains(e.target)) setOpen(false);
        };
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('mousedown', onDown);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, []);

    const readAll = () => router.post(route('notifications.readAll'), {}, { preserveScroll: true });

    return (
        <div ref={box} className="relative">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-label={data.unread ? `Notifications, ${data.unread} unread` : 'Notifications'}
                className="relative grid h-10 w-10 place-items-center rounded-full border border-graphite-200 bg-white transition hover:-translate-y-0.5 hover:border-graphite-900 active:scale-95"
            >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z" />
                    <path d="M10 20a2 2 0 0 0 4 0" />
                </svg>
                {data.unread > 0 && (
                    <span className="anim-pop absolute -right-1 -top-1 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-coral-400 px-1 text-[11px] font-bold text-graphite-900">
                        {data.unread > 9 ? '9+' : data.unread}
                    </span>
                )}
            </button>

            {open && (
                <div className="anim-pop absolute right-0 top-full z-40 mt-3 w-[22rem] max-w-[92vw] overflow-hidden rounded-3xl border-2 border-graphite-900 bg-[#FFFDF6] shadow-[6px_6px_0_#14173A]">
                    <div className="flex items-center justify-between bg-graphite-900 px-4 py-3 text-white">
                        <span className="flex items-center gap-2">
                            <b className="text-base font-extrabold tracking-tight">Notifications</b>
                            {data.unread > 0 && <span className="rounded-full bg-coral-400 px-2 py-0.5 text-[11px] font-bold text-graphite-900">{data.unread} new</span>}
                        </span>
                        {data.unread > 0 && <button type="button" onClick={readAll} className="text-xs font-semibold text-coral-300 hover:text-white hover:underline">Mark all read</button>}
                    </div>

                    {data.items.length ? (
                        <ul className="max-h-96 divide-y divide-graphite-900/10 overflow-y-auto">
                            {data.items.map((n) => (
                                <li key={n.id}>
                                    <Link
                                        href={route('notifications.open', n.id)}
                                        method="post"
                                        as="button"
                                        className={cx('group relative flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-mist-50', !n.read && 'bg-coral-50')}
                                    >
                                        {!n.read && <span className="absolute inset-y-0 left-0 w-1 bg-mist-500" />}
                                        <span className="relative flex-none">
                                            {n.avatar ? (
                                                <img src={n.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />
                                            ) : (
                                                <span className="grid h-9 w-9 place-items-center rounded-full text-graphite-900 transition group-hover:scale-110" style={{ background: TONES[tone(n.title)] }} aria-hidden="true">
                                                    <svg viewBox="0 0 24 24" className="h-[1.15rem] w-[1.15rem]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                                        <circle cx="9" cy="8.5" r="3" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><path d="M16 6.2a3 3 0 0 1 0 5.6M17.5 14a5.2 5.2 0 0 1 3 5" />
                                                    </svg>
                                                </span>
                                            )}
                                            {!n.read && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-mist-500" />}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <b className={cx('block text-sm leading-snug', n.read ? 'font-semibold' : 'font-extrabold')}>{n.title}</b>
                                            <span className="line-clamp-2 text-[0.82rem] leading-snug text-graphite-600">{n.body}</span>
                                            <small className="mt-0.5 block font-mono text-[11px] text-graphite-400">{n.time}</small>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="px-4 py-9 text-center text-sm text-graphite-500">You are all caught up.</p>
                    )}

                    <Link href={route('notifications.index')} className="block border-t-2 border-graphite-900 bg-coral-300 px-4 py-2.5 text-center text-sm font-bold text-graphite-900 transition hover:bg-coral-400">
                        See all notifications
                    </Link>
                </div>
            )}
        </div>
    );
}
