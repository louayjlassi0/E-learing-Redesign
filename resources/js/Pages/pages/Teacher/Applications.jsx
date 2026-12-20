import AppLayout from '@/Layouts/AppLayout';
import ApplicationRow from '@/Components/ApplicationRow';
import { Empty } from '@/Components/UI';

export default function Applications({ applications }) {
    return (
        <AppLayout title="Applications" subtitle="Read each CV and message, talk with the student, then decide.">
            <div className="panel">
                {applications.length ? applications.map((a) => <ApplicationRow key={a.id} application={a} />) : <Empty title="No applications yet" text="Applications to your offers will be listed here." />}
            </div>
        </AppLayout>
    );
}
