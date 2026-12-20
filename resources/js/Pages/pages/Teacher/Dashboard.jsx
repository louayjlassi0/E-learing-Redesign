import AppLayout from '@/Layouts/AppLayout';
import ApplicationRow from '@/Components/ApplicationRow';
import { Empty, SectionTitle, Stats } from '@/Components/UI';

export default function Dashboard({ stats, pending }) {
    return (
        <AppLayout title="Teacher overview" subtitle="Your courses, offers and the students behind them.">
            <Stats items={[
                [stats.courses, 'Courses'],
                [stats.students, 'Students enrolled'],
                [stats.offers, 'Offers posted'],
                [stats.pending, 'Applications to review'],
            ]} />

            <SectionTitle title="Applications waiting for you" />
            <div className="panel">
                {pending.length ? pending.map((a) => <ApplicationRow key={a.id} application={a} />) : <Empty title="You are all caught up" text="New applications to your offers will appear here." />}
            </div>
        </AppLayout>
    );
}
