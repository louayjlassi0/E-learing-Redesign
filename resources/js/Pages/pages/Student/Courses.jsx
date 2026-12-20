import { Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Empty, Progress } from '@/Components/UI';

export default function Courses({ courses }) {
    return (
        <AppLayout title="My courses" subtitle="Everything you are following, with your progress.">
            <div className="mb-6"><Link href={route('catalog.courses')} className="btn btn-primary">Find more courses</Link></div>

            <div className="panel">
                {courses.length ? courses.map((c) => (
                    <div key={c.id} className="row">
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold">{c.title}</h3>
                            <p className="text-sm text-graphite-500">{c.category} · {c.teacher} · {c.lessons} lessons</p>
                        </div>
                        <div className="w-40"><Progress value={c.progress} /></div>
                        <span className="w-10 text-sm text-graphite-500">{c.progress}%</span>
                        <Link href={route('student.course', c.id)} className="btn btn-sm">
                            {c.progress >= 100 ? 'Review' : c.progress > 0 ? 'Continue' : 'Start'}
                        </Link>
                        {c.progress >= 100 && <Link href={route('student.certificate', c.id)} className="btn btn-sm btn-primary">Certificate</Link>}
                        <a href={`${route('catalog.course', c.id)}#reviews`} className="btn btn-sm">Rate</a>
                    </div>
                )) : <Empty title="No courses yet" text="Browse the catalog and enroll in your first course." />}
            </div>
        </AppLayout>
    );
}
