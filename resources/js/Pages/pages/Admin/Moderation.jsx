import { Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Empty, SectionTitle } from '@/Components/UI';

export default function Moderation({ courses, offers }) {
    const review = (routeName, id, decision) => router.patch(route(routeName, id), { decision }, { preserveScroll: true });

    return (
        <AppLayout title="Moderation" subtitle="Review what teachers submit before it goes live.">
            <SectionTitle title="Courses" />
            <div className="panel">
                {courses.length ? courses.map((c) => (
                    <div key={c.id} className="row">
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold">{c.title}</h3>
                            <p className="text-sm text-graphite-500">{c.teacher} · {c.category} · {c.lessons} lessons</p>
                        </div>
                        <Link href={route('catalog.course', c.id)} className="btn btn-sm">Preview</Link>
                        <button className="btn btn-sm btn-primary" onClick={() => review('admin.courses.review', c.id, 'approve')}>Approve</button>
                        <button className="btn btn-sm btn-danger" onClick={() => review('admin.courses.review', c.id, 'reject')}>Reject</button>
                    </div>
                )) : <Empty title="Nothing to review" text="Submitted courses will appear here." />}
            </div>

            <SectionTitle title="Internship offers" />
            <div className="panel">
                {offers.length ? offers.map((o) => (
                    <div key={o.id} className="row">
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold">{o.title}</h3>
                            <p className="text-sm text-graphite-500">{o.company} · posted by {o.poster}</p>
                        </div>
                        <Link href={route('catalog.internship', o.id)} className="btn btn-sm">Preview</Link>
                        <button className="btn btn-sm btn-primary" onClick={() => review('admin.internships.review', o.id, 'approve')}>Approve</button>
                        <button className="btn btn-sm btn-danger" onClick={() => review('admin.internships.review', o.id, 'reject')}>Reject</button>
                    </div>
                )) : <Empty title="Nothing to review" text="Submitted offers will appear here." />}
            </div>
        </AppLayout>
    );
}
