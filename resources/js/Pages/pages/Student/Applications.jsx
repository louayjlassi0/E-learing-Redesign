import { Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Empty } from '@/Components/UI';

export default function Applications({ applications }) {
    const withdraw = (a) => {
        if (confirm('Withdraw this application?')) router.delete(route('student.withdraw', a.id), { preserveScroll: true });
    };

    return (
        <AppLayout title="My applications" subtitle="Follow every application and talk with the teacher.">
            <div className="mb-6"><Link href={route('catalog.internships')} className="btn btn-primary">Find internships</Link></div>

            <div className="panel">
                {applications.length ? applications.map((a) => (
                    <div key={a.id} className="row">
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold">{a.title}</h3>
                            <p className="text-sm text-graphite-500">{a.company} · applied {a.date}{a.hasCv ? ' · CV attached' : ''}</p>
                        </div>
                        <Badge value={a.status} />
                        <Link href={route('applications.show', a.id)} className="btn btn-sm">Open</Link>
                        {a.status === 'pending' && <button className="btn btn-sm btn-danger" onClick={() => withdraw(a)}>Withdraw</button>}
                    </div>
                )) : <Empty title="No applications yet" text="Apply to an offer and it will show up here." />}
            </div>
        </AppLayout>
    );
}
