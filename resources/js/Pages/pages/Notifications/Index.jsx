import { Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Empty, cx } from '@/Components/UI';

export default function Index({ items }) {
    const unread = items.filter((n) => !n.read).length;

    return (
        <AppLayout title="Notifications" subtitle="Messages, answers, decisions and reviews, all in one place.">
            {unread > 0 && (
                <div className="mb-6">
                    <button className="btn btn-sm" onClick={() => router.post(route('notifications.readAll'), {}, { preserveScroll: true })}>
                        Mark all {unread} as read
                    </button>
                </div>
            )}

            <div className="panel overflow-hidden">
                {items.length ? items.map((n) => (
                    <Link
                        key={n.id}
                        href={route('notifications.open', n.id)}
                        method="post"
                        as="button"
                        className={cx('row w-full text-left hover:bg-graphite-50', !n.read && 'bg-coral-50')}
                    >
                        <span className={cx('h-2.5 w-2.5 flex-none rounded-full', n.read ? 'bg-graphite-200' : 'bg-coral-500')} />
                        <span className="min-w-0 flex-1">
                            <b className="block">{n.title}</b>
                            <span className="text-sm text-graphite-600">{n.body}</span>
                        </span>
                        <small className="text-xs text-graphite-500">{n.time}</small>
                    </Link>
                )) : <Empty title="Nothing here yet" text="You will see new messages, answers and decisions here." />}
            </div>
        </AppLayout>
    );
}
