import AppLayout from '@/Layouts/AppLayout';
import { Empty, SectionTitle, Stats } from '@/Components/UI';

export default function Dashboard({ stats, perCourse }) {
    const max = Math.max(1, ...perCourse.map((c) => c.count));

    return (
        <AppLayout title="Platform overview" subtitle="A quick read on activity across Atrium.">
            <Stats items={[
                [stats.users, 'Users'],
                [stats.courses, 'Live courses'],
                [stats.applications, 'Applications'],
                [stats.waiting, 'Waiting for approval'],
            ]} />

            <SectionTitle title="Enrollments per course" />
            <div className="panel py-2">
                {perCourse.length ? perCourse.map((c) => (
                    <div key={c.id} className="grid grid-cols-[minmax(110px,220px)_1fr_2rem] items-center gap-4 px-5 py-2.5">
                        <span className="truncate text-sm">{c.title}</span>
                        <div className="h-3 overflow-hidden rounded-full bg-graphite-200">
                            <div className="h-full rounded-full bg-coral-600" style={{ width: `${(c.count / max) * 100}%` }} />
                        </div>
                        <b>{c.count}</b>
                    </div>
                )) : <Empty title="No data" text="Published courses will appear here." />}
            </div>
        </AppLayout>
    );
}
