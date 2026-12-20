import { Link, router } from '@inertiajs/react';
import { Avatar, Badge } from '@/Components/UI';

/** Used by the teacher pages: one received application with quick decision buttons. */
export default function ApplicationRow({ application }) {
    const decide = (status) =>
        router.patch(route('teacher.applications.decide', application.id), { status }, { preserveScroll: true });

    return (
        <div className="row">
            <Avatar name={application.student} src={application.avatar} size="h-10 w-10" />
            <div className="min-w-0 flex-1">
                <h3 className="text-lg font-semibold">{application.student}</h3>
                <p className="text-sm text-graphite-500">
                    {application.offer} · applied {application.date}{application.hasCv ? ' · CV attached' : ''}
                </p>
            </div>
            <Link href={route('applications.show', application.id)} className="btn btn-sm">Open</Link>
            {application.status === 'pending' ? (
                <>
                    <button className="btn btn-sm btn-primary" onClick={() => decide('accepted')}>Accept</button>
                    <button className="btn btn-sm btn-danger" onClick={() => decide('rejected')}>Decline</button>
                </>
            ) : (
                <Badge value={application.status} />
            )}
        </div>
    );
}
