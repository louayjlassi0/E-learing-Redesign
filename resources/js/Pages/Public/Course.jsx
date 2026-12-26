import { useRef, useState } from 'react';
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

/* The course as a hardback: drag to turn it, click to open the cover and read the contents. */
function Book({ course, lessons }) {
    const [, dark, light] = toneOf(course.category);
    const [open, setOpen] = useState(false);
    const box = useRef(null);
    const drag = useRef(null);
    const turn = (deg) => box.current?.style.setProperty('--turn', `${deg}deg`);
    const down = (e) => { drag.current = { x: e.clientX, moved: false }; e.currentTarget.setPointerCapture?.(e.pointerId); };
    const move = (e) => {
        if (!drag.current) return;
        const dx = e.clientX - drag.current.x;
        if (Math.abs(dx) > 5) drag.current.moved = true;
        if (drag.current.moved) turn(Math.max(-70, Math.min(50, -26 + dx * 0.4)));
    };
    const up = () => {
        if (drag.current && !drag.current.moved) { setOpen((o) => !o); }
        drag.current = null;
        turn(-26);
    };

    return (
        <div className="cb-stage">
            <button type="button" ref={box} className={`cb-book${open ? ' open' : ''}`} data-sw-keep="1" style={{ '--d': dark, '--l': light }}
                aria-pressed={open} aria-label={open ? 'Close the book' : 'Open the book to see the lessons'}
                onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; turn(-26); }}
                onClick={(e) => { if (e.detail === 0) setOpen((o) => !o); }}>
                <span className="cb-back" />
                <span className="cb-pages">
                    <span className="h">Inside</span>
                    {lessons.length ? lessons.slice(0, 6).map((l, i) => <span key={l.id} className="row"><i>{i + 1}</i>{l.title}</span>) : <span className="row">Lessons are on the way.</span>}
                    {lessons.length > 6 && <span className="more">+ {lessons.length - 6} more below</span>}
                </span>
                <span className="cb-edge" />
                <span className="cb-spine"><b>{course.title}</b></span>
                <span className="cb-cover">
                    <span className="front">
                        <small>{course.category}</small>
                        <span className="pic">{course.cover ? <img src={course.cover} alt="" draggable="false" /> : <CourseArt category={course.category} />}</span>
                        <b>{course.title}</b>
                        <em>{course.teacher}</em>
                    </span>
                    <span className="inside"><span>Step<i>wise</i></span><small>This course belongs to whoever opens it.</small></span>
                </span>
                <span className="cb-mark" />
            </button>
            <p className="cb-hint">Click to open · drag to turn</p>
        </div>
    );
}

export default function Course({ course, lessons, reviews, enrollment, myReview, viewer }) {
    const [bg, fg] = toneOf(course.category);
    const side = useTilt(4);
    const dist = [5, 4, 3, 2, 1].map((n) => [n, reviews.filter((r) => Math.round(r.rating) === n).length]);
    const top = Math.max(1, ...dist.map((d) => d[1]));
    const kinds = Object.entries(lessons.reduce((all, l) => ({ ...all, [l.kind]: (all[l.kind] || 0) + 1 }), {}));

    return (
        <PublicLayout>
            <Head title={course.title}><link rel="stylesheet" href={DT_FONTS} /></Head>
            <style>{DT_CSS}{CSS}</style>

            <div className="dt">
                <section className="dt-hero cb-hero">
                    <i className="orb o1" /><i className="orb o2" />
                    <span className="cb-dust" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${(i * 53) % 100}%`, animationDelay: `${-i * 1.3}s`, animationDuration: `${11 + (i % 5) * 3}s` }} />)}</span>
                    <div className="dt-wrap">
                        <div className="cb-intro">
                            <Link href={route('catalog.courses')} className="dt-crumb"><Icon d={IC.back} className="dt-ic" /> All courses</Link>
                            <div className="cb-tags"><span className="dt-tag" style={{ background: bg, color: fg }}>{course.category}</span><span className="dt-tag" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }}>{course.level}</span>
                                {course.status !== 'published' && <span className="dt-tag" style={{ background: '#FFC857', color: '#14173A' }}>{course.status}</span>}</div>
                            <h1>{course.title}</h1>
                            <p className="cb-by"><Avatar name={course.teacher} size="h-9 w-9" /> Taught by <b>{course.teacher}</b></p>
                            <dl className="cb-stats">
                                <div><dt>Lessons</dt><dd>{course.lessons}</dd></div>
                                <div><dt>Students</dt><dd>{course.students}</dd></div>
                                <div><dt>{course.rating ? `${course.reviews} review${course.reviews === 1 ? '' : 's'}` : 'No reviews yet'}</dt><dd>{course.rating || '–'}<small>★</small></dd></div>
                            </dl>
                        </div>
                        <Book course={course} lessons={lessons} />
                    </div>
                    <span className="cb-shelf" aria-hidden="true">{Array.from({ length: 46 }, (_, i) => <i key={i} style={{ height: 22 + ((i * 37) % 34), width: 12 + ((i * 11) % 14), background: ['#4B45E8', '#2EC4B6', '#FFC857', '#FF8FA3', '#6A63F5'][(i * 3) % 5] }} />)}</span>
                </section>

                <nav className="cb-nav" aria-label="On this page">
                    <div className="dt-wrap"><a href="#about">About</a><a href="#lessons">Lessons <b>{course.lessons}</b></a><a href="#reviews">Reviews <b>{course.reviews}</b></a></div>
                </nav>

                <div className="dt-body">
                    <div className="dt-wrap">
                        <div>
                            <Reveal className="dt-sec">
                                <div id="about" className="cb-anchor">
                                    <h2 className="dt-h2">About this <em>course</em></h2>
                                    <p className="dt-prose cb-drop">{course.description}</p>
                                    {kinds.length > 0 && <ul className="cb-kinds">{kinds.map(([k, n]) => <li key={k}><Icon d={kindIcon(k)} /><b>{n}</b><span>{k}</span></li>)}</ul>}
                                </div>
                            </Reveal>

                            <section id="lessons" className="dt-sec cb-anchor">
                                <Reveal><h2 className="dt-h2">Climb it <em>step by step</em></h2></Reveal>
                                {lessons.length ? (
                                    <ol className="cb-stairs">
                                        {lessons.map((l, i) => (
                                            <Reveal as="li" key={l.id} delay={Math.min(i, 6) * 60}>
                                                <div className="step" style={{ '--x': lessons.length > 1 ? i / (lessons.length - 1) : 0, '--c': ['#4B45E8', '#0F766E', '#A8620A', '#C2415A'][i % 4] }}>
                                                    <span className="n" data-sw-keep="1">{i + 1}</span>
                                                    <div><b>{l.title}</b><small><Icon d={kindIcon(l.kind)} /> {l.kind}</small></div>
                                                </div>
                                            </Reveal>
                                        ))}
                                        <li className="cb-top"><span aria-hidden="true">🎓</span> Finish every lesson to get your certificate.</li>
                                    </ol>
                                ) : <div className="dt-empty"><b>No lessons yet</b><p>The teacher is still preparing this course.</p></div>}
                            </section>

                            <section id="reviews" className="dt-sec cb-anchor">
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
                            <div {...side} className="dt-card cb-card">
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
.cb-hero.dt-hero{overflow:clip;padding:8rem 0 0;background:radial-gradient(90% 90% at 70% 10%,#2A2F80 0%,#11153A 70%)}
.cb-hero .dt-wrap{grid-template-columns:minmax(0,1fr) 25rem;padding-bottom:3rem}
.cb-intro{min-width:0}.cb-tags{display:flex;flex-wrap:wrap;gap:.4rem}
.cb-by{display:flex;align-items:center;gap:.6rem;margin:1.3rem 0 0;color:#D3D6F0}.cb-by b{color:#fff}
.cb-stats{display:flex;flex-wrap:wrap;gap:.8rem;margin:1.8rem 0 0}.cb-stats div{min-width:7rem;padding:.8rem 1.1rem;border-radius:1.1rem;background:rgba(255,255,255,.09);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
.cb-stats dt{font:600 .62rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#C4C9E6}.cb-stats dd{margin:.2rem 0 0;font:400 2.3rem/1 'Instrument Serif',serif;color:#fff}.cb-stats small{margin-left:.2rem;font-size:1.3rem;color:#FFC857}
.cb-dust i{position:absolute;bottom:-1rem;width:5px;height:5px;border-radius:50%;background:#FFC857;opacity:0;animation:cb-rise linear infinite;pointer-events:none}
@keyframes cb-rise{10%{opacity:.8}90%{opacity:.2}100%{transform:translate(3rem,-34rem);opacity:0}}
.cb-shelf{position:relative;z-index:2;display:flex;align-items:flex-end;justify-content:center;gap:4px;height:3.6rem;overflow:hidden;border-bottom:10px solid #6B4A2B}
.cb-shelf i{flex:none;border-radius:3px 3px 0 0;box-shadow:inset 0 5px 0 rgba(255,255,255,.25),inset -3px 0 0 rgba(0,0,0,.18);transition:translate .25s}.cb-shelf i:hover{translate:0 -6px}

.cb-stage{display:grid;justify-items:center;gap:1.4rem;perspective:1500px}
.cb-book{--turn:-26deg;position:relative;display:block;width:15rem;height:21rem;padding:0;border:0;background:none;cursor:pointer;touch-action:pan-y;transform-style:preserve-3d;transform:rotateX(6deg) rotateY(var(--turn));transition:transform .5s cubic-bezier(.2,.9,.25,1),translate .7s cubic-bezier(.2,.9,.25,1);animation:cb-float 6s ease-in-out infinite;text-align:left;font-family:Inter,sans-serif}
.cb-book.open{transform:rotateX(4deg) rotateY(-4deg);translate:4.5rem 0}
@keyframes cb-float{50%{margin-top:-12px;margin-bottom:12px}}
.cb-book>span{position:absolute;display:block}
.cb-back{inset:0;transform:translateZ(-22px);border-radius:4px 14px 14px 4px;background:var(--d);box-shadow:30px 34px 40px -18px rgba(0,0,0,.65)}
.cb-book>.cb-pages{top:8px;bottom:8px;left:4px;right:9px;display:flex;flex-direction:column;gap:.35rem;overflow:hidden;padding:1.1rem 1rem;transform:translateZ(14px);border-radius:2px 8px 8px 2px;background:linear-gradient(90deg,#E9E2D0,#FFFDF6 14%);color:#14173A}
.cb-pages .h{font:400 1.7rem 'Instrument Serif',serif}.cb-pages .row{display:flex;gap:.5rem;align-items:baseline;font-size:.72rem;font-weight:600;line-height:1.3;border-bottom:1px dashed rgba(20,23,58,.2);padding-bottom:.3rem}.cb-pages .row i{font:600 .66rem 'JetBrains Mono',monospace;font-style:normal;color:#4B45E8}.cb-pages .more{margin-top:auto;font-size:.68rem;color:#5A5E80}
.cb-book>.cb-edge{top:8px;bottom:8px;right:-10px;width:36px;transform:rotateY(90deg);background:repeating-linear-gradient(90deg,#FFFDF6 0 2px,#D9D0BA 2px 3px)}
.cb-book>.cb-spine{top:0;bottom:0;left:-22px;width:44px;display:grid;place-items:center;transform:rotateY(-90deg);background:var(--d);color:#fff;box-shadow:inset 0 0 18px rgba(0,0,0,.35)}
.cb-spine b{writing-mode:vertical-rl;max-height:90%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font:400 1.1rem 'Instrument Serif',serif}
.cb-book>.cb-cover{inset:0;transform-origin:0 50%;transform-style:preserve-3d;transform:translateZ(22px);transition:transform .9s cubic-bezier(.4,.1,.2,1)}
.cb-book.open>.cb-cover{transform:translateZ(22px) rotateY(-158deg)}
.cb-cover>span{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:4px 14px 14px 4px;overflow:hidden}
.cb-cover .front{display:flex;flex-direction:column;align-items:center;padding:1.1rem 1.1rem 1.2rem 1.5rem;text-align:center;color:#fff;background:linear-gradient(90deg,rgba(0,0,0,.35) 0 12px,rgba(255,255,255,.28) 14px,transparent 18px),linear-gradient(150deg,var(--l),var(--d) 75%)}
.cb-cover .front::after{content:'';position:absolute;inset:10px 10px 10px 22px;border:1.5px solid rgba(255,255,255,.5);border-radius:8px;pointer-events:none}
.cb-cover small{font:600 .64rem 'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase}
.cb-cover .pic{display:grid;place-items:center;width:100%;flex:1;min-height:0}.cb-cover .pic .dt-art{width:9.5rem}.cb-cover .pic img{width:100%;height:100%;object-fit:cover;border-radius:.6rem}
.cb-cover b{font:400 1.55rem/1.05 'Instrument Serif',serif;max-height:4.9rem;overflow:hidden}.cb-cover em{margin-top:.4rem;font-size:.7rem;font-style:normal;opacity:.85}
.cb-cover .inside{display:grid;place-content:center;justify-items:center;gap:.6rem;padding:1.4rem;text-align:center;transform:rotateY(180deg);background:#F3EAD6;color:#14173A;border-radius:14px 4px 4px 14px}
.cb-cover .inside>span{font:400 2rem 'Instrument Serif',serif}.cb-cover .inside i{color:#4B45E8}.cb-cover .inside small{letter-spacing:.06em;line-height:1.6;color:#5A5E80;text-transform:none}
.cb-book>.cb-mark{left:58%;bottom:-34px;width:18px;height:46px;transform:translateZ(4px);background:#FFC857;clip-path:polygon(0 0,100% 0,100% 100%,50% 75%,0 100%)}
.cb-book:focus-visible{outline:3px solid #FFC857;outline-offset:14px}
.cb-hint{margin:0;font:400 .7rem 'JetBrains Mono',monospace;color:#B9BEE0}

.cb-nav{position:sticky;top:0;z-index:20;background:#fff;border-bottom:1px solid rgba(20,23,58,.1)}
.cb-nav .dt-wrap{display:flex;gap:1.8rem}.cb-nav a{padding:.95rem 0;font-weight:700;font-size:.9rem;color:#14173A;text-decoration:none;border-bottom:3px solid transparent}.cb-nav a:hover{border-color:#FFC857}.cb-nav b{margin-left:.3rem;padding:.05rem .45rem;border-radius:99px;background:#E0E3FF;color:#3B35C4;font-size:.72rem}
.cb-anchor{scroll-margin-top:5rem}
.cb-drop::first-line{font-size:1.2em;font-weight:600}
.cb-kinds{display:flex;flex-wrap:wrap;gap:.7rem;margin:1.6rem 0 0;padding:0;list-style:none}.cb-kinds li{display:flex;align-items:center;gap:.5rem;padding:.6rem 1rem;border-radius:1rem;background:#fff;box-shadow:0 0 0 1px rgba(20,23,58,.12);transition:transform .25s}.cb-kinds li:hover{transform:translateY(-4px) rotate(-2deg)}.cb-kinds b{font:400 1.5rem 'Instrument Serif',serif}.cb-kinds span{font-size:.78rem;text-transform:capitalize;color:#5A5E80}

.cb-stairs{margin:0;padding:0;list-style:none;display:flex;flex-direction:column-reverse;gap:.55rem}
.cb-stairs .step{display:flex;align-items:center;gap:1rem;margin-left:calc(var(--x) * min(11rem,28%));padding:.85rem 1.1rem;border-radius:1rem;background:#fff;box-shadow:0 0 0 1px rgba(20,23,58,.12),0 7px 0 var(--c);transition:transform .3s cubic-bezier(.3,1.5,.4,1)}
.cb-stairs .step:hover{transform:translate(8px,-4px)}
.cb-stairs .n{display:grid;place-items:center;flex:none;width:2.5rem;height:2.5rem;border-radius:.8rem;background:var(--c);color:#fff;font:400 1.4rem 'Instrument Serif',serif}
.cb-stairs .step>div{min-width:0}.cb-stairs b{display:block;overflow-wrap:anywhere}.cb-stairs small{display:inline-flex;align-items:center;gap:.35rem;font-size:.72rem;text-transform:uppercase;letter-spacing:.07em;color:#5A5E80}
.cb-top{align-self:flex-end;display:flex;align-items:center;gap:.6rem;margin-bottom:.6rem;padding:.6rem 1.1rem;border-radius:99px;border:2px dashed #A8620A;font-size:.82rem;font-weight:700}.cb-top span{font-size:1.4rem}
.cb-card{border-radius:1.5rem}.cb-card::after{content:'';position:absolute;left:0;right:0;top:0;height:8px;background:repeating-linear-gradient(90deg,#4B45E8 0 22px,#FFC857 22px 44px,#2EC4B6 44px 66px)}
html[data-theme="dark"] .cb-shelf{border-bottom-color:#6B4A2B !important}
html[data-theme="dark"] .cb-pages{background:#FFFDF6 !important;color:#14173A !important}
html[data-theme="dark"] .cb-pages .row i{color:#4B45E8 !important}
html[data-theme="dark"] .cb-pages .more{color:#5A5E80 !important}
html[data-theme="dark"] .cb-cover .inside{background:#F3EAD6 !important;color:#14173A !important}
@media(max-width:960px){.cb-hero .dt-wrap{grid-template-columns:1fr}.cb-hero.dt-hero{padding-top:6.5rem}.cb-book{margin-top:1rem;zoom:.85}.cb-book.open{translate:4rem 0}}
@media(max-width:600px){.cb-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem}.cb-stats div{min-width:0;padding:.7rem}.cb-stats dt{font-size:.52rem}.cb-book.open{translate:6rem 0;zoom:.7}.cb-stairs .step{margin-left:calc(var(--x) * 2.2rem)}}
@media(prefers-reduced-motion:reduce){.cb-book,.cb-dust i{animation:none}.cb-book,.cb-cover{transition:none}.cb-dust{display:none}}
.cs-prog{display:flex;align-items:center;gap:1rem;margin-bottom:1rem}.cs-prog p{margin:0;font-size:.9rem;line-height:1.45;color:#3C4068}
.cs-ring{--p:0;display:grid;place-items:center;flex:none;width:4.6rem;height:4.6rem;border-radius:50%;background:radial-gradient(closest-side,#fff 76%,transparent 78%),conic-gradient(#4B45E8 calc(var(--p) * 1%),#E0E3FF 0)}
.cs-ring b{font:400 1.5rem 'Instrument Serif',serif}.cs-ring small{font-size:.6em}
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
