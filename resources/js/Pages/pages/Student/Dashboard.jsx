import { Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, CourseCard, Empty, OfferRow, Progress, SectionTitle, Stats } from '@/Components/UI';

export default function Dashboard({ stats, enrolled, courses, offers, applications }) {
    return (
        <AppLayout title="Your dashboard" subtitle="Pick up where you left off and see what is open to you.">
            <Stats items={[
                [stats.courses, 'Courses in progress'],
                [`${stats.progress}%`, 'Average progress'],
                [stats.applications, 'Applications sent'],
                [stats.accepted, 'Offers accepted'],
            ]} />

            <SectionTitle title="Continue learning">
                <Link href={route('catalog.courses')} className="btn btn-sm">Browse courses</Link>
            </SectionTitle>
            <div className="panel">
                {enrolled.length ? enrolled.map((c) => (
                    <div key={c.id} className="row">
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold">{c.title}</h3>
                            <p className="text-sm text-graphite-500">{c.teacher}</p>
                        </div>
                        <div className="w-40"><Progress value={c.progress} /></div>
                        <span className="w-10 text-sm text-graphite-500">{c.progress}%</span>
                        <Link href={route('student.course', c.id)} className="btn btn-sm">
                            {c.progress >= 100 ? 'Review' : c.progress > 0 ? 'Continue' : 'Start'}
                        </Link>
                    </div>
                )) : <Empty title="No courses yet" text="Enroll in a course to start tracking your progress." />}
            </div>

            {courses.length > 0 && (
                <>
                    <SectionTitle title="Courses you may like" />
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {courses.map((c, i) => <CourseCard key={c.id} course={c} delay={i * 70} />)}
                    </div>
                </>
            )}

            <SectionTitle title="Your applications">
                <Link href={route('student.applications')} className="btn btn-sm">See all</Link>
            </SectionTitle>
            <div className="panel">
                {applications.length ? applications.map((a) => (
                    <Link key={a.id} href={route('applications.show', a.id)} className="row hover:bg-graphite-50">
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold">{a.title}</h3>
                            <p className="text-sm text-graphite-500">{a.company}</p>
                        </div>
                        <Badge value={a.status} />
                    </Link>
                )) : <Empty title="No applications yet" text="Apply to an internship and follow it here." />}
            </div>

            <SectionTitle title="Internships for you">
                <Link href={route('catalog.internships')} className="btn btn-sm">See all offers</Link>
            </SectionTitle>
            <div className="panel">
                {offers.length ? offers.map((o) => <OfferRow key={o.id} offer={o} />) : <Empty title="Nothing new right now" text="You have applied to every open offer." />}
            </div>
        </AppLayout>
    );
}
