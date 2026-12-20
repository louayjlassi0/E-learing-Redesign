import { Head, Link, router, useForm } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Hill } from '@/Components/Art';
import { Avatar, Badge, Container, Empty, Progress, StarInput, Stars } from '@/Components/UI';

function EnrollBox({ course, viewer, enrollment }) {
    if (course.status !== 'published') {
        return <p className="text-sm text-graphite-600">This course is not published yet. Only you and the admins can see this page.</p>;
    }
    if (viewer === 'guest') {
        return (
            <div className="grid gap-3">
                <p className="text-sm text-graphite-600">Create a free account to follow this course.</p>
                <Link href={route('register')} className="btn btn-primary">Create an account</Link>
                <Link href={route('login')} className="btn">Sign in</Link>
            </div>
        );
    }
    if (viewer !== 'student') {
        return <p className="text-sm text-graphite-600">Only student accounts can enroll in a course.</p>;
    }
    if (enrollment) {
        return (
            <div className="grid gap-3">
                <div className="flex items-center gap-3"><div className="flex-1"><Progress value={enrollment.progress} /></div><b>{enrollment.progress}%</b></div>
                <Link href={route('student.course', course.id)} className="btn btn-primary">
                    {enrollment.progress >= 100 ? 'Review the course' : enrollment.progress > 0 ? 'Continue' : 'Start the course'}
                </Link>
                {enrollment.progress >= 100 && <Link href={route('student.certificate', course.id)} className="btn">Get my certificate</Link>}
            </div>
        );
    }
    return <button className="btn btn-primary w-full" onClick={() => router.post(route('student.enroll', course.id))}>Enroll for free</button>;
}

function ReviewForm({ course, myReview }) {
    const { data, setData, post, processing, errors } = useForm({ rating: myReview?.rating || 0, comment: myReview?.comment || '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('student.review', course.id), { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} className="panel mb-6 p-5">
            <h3 className="text-xl font-semibold">{myReview ? 'Update your review' : 'Rate this course'}</h3>
            <div className="mt-3"><StarInput value={data.rating} onChange={(n) => setData('rating', n)} /></div>
            {errors.rating && <p className="mt-1 text-sm text-rose-700">{errors.rating}</p>}
            <textarea className="input mt-3" rows="3" placeholder="What did you think? (optional)" value={data.comment}
                aria-label="Your comment" onChange={(e) => setData('comment', e.target.value)} />
            {errors.comment && <p className="mt-1 text-sm text-rose-700">{errors.comment}</p>}
            <button className="btn btn-primary mt-3" disabled={processing || !data.rating}>{myReview ? 'Update review' : 'Post review'}</button>
        </form>
    );
}

export default function Course({ course, lessons, reviews, enrollment, myReview, viewer }) {
    return (
        <PublicLayout>
            <Head title={course.title} />

            <section className="hero-blue relative overflow-hidden text-graphite-900">
                <Container className="relative z-10 pb-24 pt-32">
                    <p className="text-sm font-semibold text-graphite-800">{course.category} · {course.level}</p>
                    <h1 className="serif mt-2 max-w-3xl text-4xl font-semibold sm:text-5xl">{course.title}</h1>
                    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-graphite-800">
                        <span>by {course.teacher}</span>
                        <span>{course.lessons} lessons</span>
                        <span>{course.students} students</span>
                        <span className="rounded bg-white px-2 py-0.5 text-graphite-900"><Stars value={course.rating} count={course.reviews} /></span>
                        {course.status !== 'published' && <Badge value={course.status} />}
                    </div>
                </Container>
                <Hill className="absolute inset-x-0 bottom-[-1px] h-16 w-full sm:h-24" fill="#E7EBD4" />
            </section>

            <Container className="grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
                <div>
                    <h2 className="text-2xl font-semibold">About this course</h2>
                    <p className="mt-3 whitespace-pre-line text-graphite-700">{course.description}</p>

                    <h2 className="mb-3 mt-10 text-2xl font-semibold">Lessons</h2>
                    <div className="panel">
                        {lessons.length ? lessons.map((l, i) => (
                            <div key={l.id} className="row">
                                <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-graphite-100 text-sm font-bold text-graphite-600">{i + 1}</span>
                                <div className="min-w-0 flex-1">
                                    <h3 className="text-lg font-semibold">{l.title}</h3>
                                    <p className="text-sm text-graphite-500">{l.kind}</p>
                                </div>
                            </div>
                        )) : <Empty title="No lessons yet" text="The teacher is still preparing this course." />}
                    </div>

                    <h2 id="reviews" className="mb-3 mt-10 text-2xl font-semibold">Reviews</h2>
                    {enrollment && <ReviewForm course={course} myReview={myReview} />}
                    <div className="panel">
                        {reviews.length ? reviews.map((r) => (
                            <div key={r.id} className="flex gap-3 border-b border-graphite-100 px-5 py-4 last:border-0">
                                <Avatar name={r.author} src={r.avatar} size="h-10 w-10" />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <b>{r.author}</b>
                                        <span className="text-sm text-graphite-500">{r.date}</span>
                                    </div>
                                    <Stars value={r.rating} />
                                    {r.comment && <p className="mt-1.5 text-graphite-700">{r.comment}</p>}
                                </div>
                            </div>
                        )) : <Empty title="No reviews yet" text="Be the first to rate this course after you enroll." />}
                    </div>
                </div>

                <aside>
                    <div className="panel sticky top-24 overflow-hidden">
                        {course.cover && <img src={course.cover} alt="" className="aspect-video w-full object-cover" />}
                        <div className="p-5">
                            <EnrollBox course={course} viewer={viewer} enrollment={enrollment} />
                        </div>
                    </div>
                </aside>
            </Container>
        </PublicLayout>
    );
}
