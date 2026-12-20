import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Avatar } from '@/Components/UI';
import { CourseArt, DT_CSS, DT_FONTS, IC, Icon, Reveal, Wave, kindIcon, toneOf, useTilt } from '@/Components/DetailKit';

const stars = (n) => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));

function Ring({ value }) {
    return (
        <span className="cs-ring" style={{ '--p': value }} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
            <b>{value}<small>%</small></b>
        </span>
    );
}

function EnrollBox({ course, viewer, enrollment }) {
    if (course.status !== 'published') {
        return <p className="dt-note">This course is not published yet. Only you and the admins can see this page.</p>;
    }
    if (viewer === 'guest') {
        return (
            <>
                <p className="dt-note">Create a free account to follow this course.</p>
                <Link href={route('register')} className="dt-btn amber">Create an account <Icon d={IC.arrow} /></Link>
                <Link href={route('login')} className="dt-btn ghost">Sign in</Link>
            </>
        );
    }
    if (viewer !== 'student') return <p className="dt-note">Only student accounts can enroll in a course.</p>;
    if (enrollment) {
        const done = enrollment.progress >= 100;
        return (
            <>
                <div className="cs-prog"><Ring value={enrollment.progress} /><p>{done ? 'You finished this course.' : enrollment.progress > 0 ? 'Keep going, you are on your way.' : 'You are enrolled. Start whenever you like.'}</p></div>
                <Link href={route('student.course', course.id)} className="dt-btn amber">
                    {done ? 'Review the course' : enrollment.progress > 0 ? 'Continue' : 'Start the course'} <Icon d={IC.arrow} />
                </Link>
                {done && <Link href={route('student.certificate', course.id)} className="dt-btn ghost">Get my certificate</Link>}
            </>
        );
    }
    return <button type="button" className="dt-btn amber" onClick={() => router.post(route('student.enroll', course.id))}>Enroll for free <Icon d={IC.arrow} /></button>;
}

function StarPick({ value, onChange }) {
    const [hover, setHover] = useState(0);
    const shown = hover || value;
    return (
        <div className="cs-pick" role="radiogroup" aria-label="Your rating" onPointerLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} className={n <= shown ? 'on' : ''} onPointerEnter={() => setHover(n)} onClick={() => onChange(n)}>★</button>
            ))}
            <span className="mono">{['Pick a rating', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][shown]}</span>
        </div>
    );
}

function ReviewForm({ course, myReview }) {
    const { data, setData, post, processing, errors } = useForm({ rating: myReview?.rating || 0, comment: myReview?.comment || '' });
    const submit = (e) => { e.preventDefault(); post(route('student.review', course.id), { preserveScroll: true }); };
    return (
        <form onSubmit={submit} className="cs-form">
            <h3>{myReview ? 'Update your review' : 'Rate this course'}</h3>
            <StarPick value={data.rating} onChange={(n) => setData('rating', n)} />
            {errors.rating && <p className="dt-err">{errors.rating}</p>}
            <textarea className="dt-in" rows="3" placeholder="What did you think? (optional)" value={data.comment} aria-label="Your comment" onChange={(e) => setData('comment', e.target.value)} />
            {errors.comment && <p className="dt-err">{errors.comment}</p>}
            <button className="dt-btn sm" disabled={processing || !data.rating}>{myReview ? 'Update review' : 'Post review'}</button>
        </form>
    );
}

export default function Course({ course, lessons, reviews, enrollment, myReview, viewer }) {
    const [bg, fg, accent] = toneOf(course.category);
    const tilt = useTilt(10);
    const side = useTilt(4);
    const dist = [5, 4, 3, 2, 1].map((n) => [n, reviews.filter((r) => Math.round(r.rating) === n).length]);
    const top = Math.max(1, ...dist.map((d) => d[1]));

    return (
        <PublicLayout>
            <Head title={course.title}><link rel="stylesheet" href={DT_FONTS} /></Head>
            <style>{DT_CSS}{CSS}</style>

            <div className="dt">
                <section className="dt-hero">
                    <i className="orb o1" /><i className="orb o2" />
                    <div className="dt-wrap">
                        <div>
                            <Link href={route('catalog.courses')} className="dt-crumb"><Icon d={IC.back} className="dt-ic" /> All courses</Link>
                            <div><span className="dt-tag" style={{ background: bg, color: fg }}>{course.category}</span> <span className="dt-tag" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }}>{course.level}</span>
                                {course.status !== 'published' && <span className="dt-tag" style={{ background: '#FFC857', color: '#14173A', marginLeft: '.4rem' }}>{course.status}</span>}</div>
                            <h1>{course.title}</h1>
                            <div className="dt-meta">
                                <span><Icon d={IC.user} />by {course.teacher}</span>
                                <span><Icon d={IC.reading} />{course.lessons} lessons</span>
                                <span><Icon d={IC.desk} />{course.students} students</span>
                                <span>{course.rating ? <><b className="stars">{stars(course.rating)}</b> <b>{course.rating}</b> ({course.reviews})</> : 'No reviews yet'}</span>
                            </div>
                        </div>
                        <div {...tilt} className="dt-3d" style={{ '--c': accent }} aria-hidden="true">
                            <i className="s" style={{ '--k': 2, '--c': '#6A63F5' }} /><i className="s" style={{ '--k': 1, '--c': '#FFC857' }} />
                            <div className="face">{course.cover ? <img src={course.cover} alt="" /> : <CourseArt category={course.category} />}</div>
                        </div>
                    </div>
                    <Wave />
                </section>

                <div className="dt-body">
                    <div className="dt-wrap">
                        <div>
                            <Reveal className="dt-sec">
                                <h2 className="dt-h2">About this <em>course</em></h2>
                                <p className="dt-prose">{course.description}</p>
                            </Reveal>

                            <section className="dt-sec">
                                <Reveal><h2 className="dt-h2">The <em>lessons</em></h2></Reveal>
                                {lessons.length ? (
                                    <ol className="cs-path">
                                        {lessons.map((l, i) => (
                                            <Reveal as="li" key={l.id} delay={Math.min(i, 6) * 50}>
                                                <span className="n mono">{String(i + 1).padStart(2, '0')}</span>
                                                <div className="t"><b>{l.title}</b><small className="mono"><Icon d={kindIcon(l.kind)} className="dt-ic" /> {l.kind}</small></div>
                                            </Reveal>
                                        ))}
                                    </ol>
                                ) : <div className="dt-empty"><b>No lessons yet</b><p>The teacher is still preparing this course.</p></div>}
                            </section>

                            <section id="reviews" className="dt-sec">
                                <Reveal><h2 className="dt-h2">What students <em>say</em></h2></Reveal>
                                <Reveal>
                                    <div className="cs-sum">
                                        <div className="big"><b className="serif">{course.rating || '–'}</b><span className="stars">{course.rating ? stars(course.rating) : ''}</span><small className="mono">{course.reviews} review{course.reviews === 1 ? '' : 's'}</small></div>
                                        <div className="bars">{dist.map(([n, c]) => (
                                            <div key={n}><span className="mono">{n}★</span><i><u style={{ width: `${(c / top) * 100}%` }} /></i><span className="mono">{c}</span></div>
                                        ))}</div>
                                    </div>
                                </Reveal>
                                {enrollment && <Reveal><ReviewForm course={course} myReview={myReview} /></Reveal>}
                                {reviews.length ? (
                                    <div className="cs-reviews">
                                        {reviews.map((r, i) => (
                                            <Reveal key={r.id} delay={Math.min(i, 4) * 60}>
                                                <article className="cs-rv">
                                                    <div className="who"><Avatar name={r.author} src={r.avatar} size="h-11 w-11" /><div><b>{r.author}</b><small className="mono">{r.date}</small></div><span className="stars">{stars(r.rating)}</span></div>
                                                    {r.comment && <p>{r.comment}</p>}
                                                </article>
                                            </Reveal>
                                        ))}
                                    </div>
                                ) : <div className="dt-empty"><b>No reviews yet</b><p>Be the first to rate this course after you enroll.</p></div>}
                            </section>
                        </div>

                        <aside className="dt-side">
                            <div {...side} className="dt-card">
                                <h3>{enrollment ? 'Your progress' : 'Join this course'}</h3>
                                <p className="dt-note">{course.lessons} lessons · {course.level} · free</p>
                                <EnrollBox course={course} viewer={viewer} enrollment={enrollment} />
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}

const CSS = `
.cs-prog{display:flex;align-items:center;gap:1rem;margin-bottom:1rem}.cs-prog p{margin:0;font-size:.9rem;line-height:1.45;color:#3C4068}
.cs-ring{--p:0;display:grid;place-items:center;flex:none;width:4.6rem;height:4.6rem;border-radius:50%;background:radial-gradient(closest-side,#fff 76%,transparent 78%),conic-gradient(#4B45E8 calc(var(--p) * 1%),#E0E3FF 0)}
.cs-ring b{font:400 1.5rem 'Instrument Serif',serif}.cs-ring small{font-size:.6em}
.cs-path{position:relative;display:grid;gap:.7rem;margin:0;padding:0;list-style:none}
.cs-path::before{content:'';position:absolute;left:1.55rem;top:1rem;bottom:1rem;width:2px;background:repeating-linear-gradient(#14173A 0 6px,transparent 6px 12px);opacity:.25}
.cs-path li>div:first-child,.cs-path>div{display:contents}
.cs-path li{position:relative;display:flex;align-items:center;gap:1rem;padding:.85rem 1.1rem .85rem .8rem;border-radius:1.1rem;background:#fff;border:2px solid transparent;box-shadow:0 0 0 1px rgba(20,23,58,.12);transition:transform .3s cubic-bezier(.2,.8,.2,1),border-color .25s,box-shadow .25s}
.cs-path li:hover{transform:translateX(8px);border-color:#14173A;box-shadow:5px 5px 0 #14173A}
.cs-path .n{display:grid;place-items:center;flex:none;width:2.1rem;height:2.1rem;border-radius:50%;background:#14173A;color:#FFC857;font-size:.72rem;font-weight:600;position:relative;z-index:1}
.cs-path li:nth-child(4n+2) .n{background:#4B45E8;color:#fff}.cs-path li:nth-child(4n+3) .n{background:#2EC4B6;color:#14173A}.cs-path li:nth-child(4n) .n{background:#FF8FA3;color:#14173A}
.cs-path .t{display:grid;gap:.15rem;min-width:0}.cs-path .t b{font-size:1.05rem;overflow-wrap:anywhere}.cs-path .t small{display:inline-flex;align-items:center;gap:.35rem;font-size:.74rem;text-transform:uppercase;letter-spacing:.06em;color:#5A5E80}
.cs-sum{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2rem;align-items:center;padding:1.4rem 1.6rem;border-radius:1.4rem;background:#14173A;color:#FBF6EA;margin-bottom:1.2rem}
.cs-sum .big{display:grid;gap:.1rem;justify-items:start}.cs-sum .big b{font-size:4.6rem;line-height:.9}.cs-sum .big small{font-size:.74rem;color:#C4C9E6}
.stars{color:#FFC857;letter-spacing:.08em}
.cs-sum .bars{display:grid;gap:.4rem}.cs-sum .bars>div{display:grid;grid-template-columns:2rem 1fr 1.6rem;align-items:center;gap:.6rem;font-size:.74rem;color:#C4C9E6}
.cs-sum .bars i{height:.55rem;border-radius:9px;background:rgba(255,255,255,.14);overflow:hidden}.cs-sum .bars u{display:block;height:100%;border-radius:9px;background:#FFC857;transition:width 1s cubic-bezier(.2,.8,.2,1)}
.cs-form{display:grid;gap:.8rem;justify-items:start;margin-bottom:1.2rem;padding:1.4rem;border-radius:1.4rem;background:#fff;border:2px solid #14173A;box-shadow:6px 6px 0 #14173A}.cs-form h3{margin:0;font:400 1.8rem 'Instrument Serif',serif}.cs-form .dt-in{max-width:none}
.cs-pick{display:flex;align-items:center;gap:.15rem}.cs-pick button{border:0;background:none;padding:0 .1rem;font-size:2.2rem;line-height:1;color:#DDE0F2;cursor:pointer;transition:transform .2s cubic-bezier(.2,1.6,.4,1),color .15s}
.cs-pick button.on{color:#FFC857;text-shadow:0 2px 0 #14173A}.cs-pick button:hover{transform:scale(1.35) rotate(-10deg)}.cs-pick span{margin-left:.7rem;font-size:.78rem;color:#5A5E80}
.cs-reviews{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.9rem}
.cs-rv{height:100%;padding:1.2rem;border-radius:1.2rem;background:#fff;box-shadow:0 0 0 1px rgba(20,23,58,.12);transition:transform .3s,box-shadow .3s}.cs-rv:hover{transform:translateY(-4px) rotate(-.6deg);box-shadow:0 0 0 2px #14173A,6px 6px 0 #FFC857}
.cs-rv .who{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.8rem}.cs-rv .who b{display:block}.cs-rv .who small{display:block;font-size:.7rem;color:#5A5E80}
.cs-rv p{margin:.8rem 0 0;line-height:1.55;color:#3C4068;overflow-wrap:anywhere}
@media(max-width:700px){.cs-sum{grid-template-columns:1fr}.cs-reviews{grid-template-columns:1fr}}
`;
