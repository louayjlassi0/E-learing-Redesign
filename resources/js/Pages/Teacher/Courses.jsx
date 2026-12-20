import { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Stars, cx } from '@/Components/UI';
import { Backdrop, CountUp, FONTS, ICONS, Icon, KIT_CSS, PageHero, Rv, StatusPill, fine, reduced } from '@/Components/TeacherKit';

const TONES = [
    ['#4B45E8', '#6A63F5', '#EEEDFF'], ['#14958A', '#2EC4B6', '#E1F4F1'], ['#E9A12B', '#FFC857', '#FFF3D6'], ['#E0566F', '#FF8FA3', '#FFE9EE'],
];
const toneOf = (s = '') => TONES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 4];

function Cover({ course, tone, className = '' }) {
    const [a, b] = tone;
    return (
        <div className={cx('tc-cover', className)} style={{ background: course.cover ? `center/cover url(${course.cover})` : `linear-gradient(135deg,${a},${b})` }}>
            {!course.cover && <span className="tc-initial">{(course.title || '?').charAt(0)}</span>}
        </div>
    );
}

function CoverControl({ course }) {
    const ref = useRef(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const pick = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setError('');
        router.post(route('teacher.cover.update', course.id), { cover: file }, {
            forceFormData: true, preserveScroll: true,
            onStart: () => setBusy(true),
            onError: (errs) => setError(errs.cover || 'Upload failed.'),
            onFinish: () => { setBusy(false); if (ref.current) ref.current.value = ''; },
        });
    };
    return (
        <div className="tc-cc">
            <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label={`Cover image for ${course.title}`} onChange={pick} />
            <button type="button" className="tk-btn sm" disabled={busy} onClick={() => ref.current?.click()}><Icon d={ICONS.image} className="h-4 w-4" />{busy ? 'Uploading...' : course.cover ? 'Change cover' : 'Add cover'}</button>
            {course.cover && <button type="button" className="tc-link" onClick={() => router.delete(route('teacher.cover.destroy', course.id), { preserveScroll: true })}>Remove</button>}
            {error && <span className="tk-err" role="alert">{error}</span>}
        </div>
    );
}

/** Spiral gallery: courses sit on a helix; drag, use the arrows or press the arrow keys to bring one to the front. */
function Helix({ courses, sel, setSel }) {
    const n = courses.length;
    const step = n < 2 ? 0 : Math.min(40, 360 / n);
    const R = step ? Math.max(260, 118 / Math.tan((step * Math.PI) / 360)) : 0;
    const drag = useRef(null);
    const go = (d) => setSel((s) => (s + d + n) % n);

    const down = (e) => { drag.current = { x: e.clientX, s: sel, moved: false }; };
    const move = (e) => {
        if (!drag.current) return;
        const dx = e.clientX - drag.current.x;
        if (Math.abs(dx) > 8) drag.current.moved = true;
        const d = Math.round(-dx / 90);
        setSel((drag.current.s + d + n * 50) % n);
    };
    const up = () => { setTimeout(() => { drag.current = null; }, 0); };

    return (
        <div className="tc-helix" tabIndex={0} role="listbox" aria-label="Your courses"
            onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}>
            <div className="tc-floor" />
            <div className="tc-ring" style={{ transform: `translateZ(${-R}px) translateY(${-(sel - (n - 1) / 2) * 16}px) rotateY(${-sel * step}deg)` }}>
                {courses.map((c, i) => {
                    let d = Math.abs(i - sel); d = Math.min(d, n - d);
                    const tone = toneOf(c.category);
                    const on = i === sel;
                    return (
                        <div key={c.id} role="option" aria-selected={on}
                            className={cx('tc-slot', on && 'on')}
                            style={{ transform: `rotateY(${i * step}deg) translateY(${(i - (n - 1) / 2) * 16}px) translateZ(${R}px)`, opacity: d > 4 ? 0 : 1 - d * 0.2 }}
                            onClick={() => { if (!drag.current?.moved) setSel(i); }}>
                            <div className="tc-tile" style={{ '--a': tone[0], '--s': tone[2] }}>
                                <Cover course={c} tone={tone} />
                                <div className="tc-tile-b">
                                    <StatusPill value={c.status} />
                                    <b>{c.title}</b>
                                    <small>{c.category} · {c.level}</small>
                                    <div className="tc-tile-f"><span>{c.lessons} lessons</span><span>{c.students} students</span></div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
            {n > 1 && (
                <div className="tc-nav">
                    <button className="tk-btn sm" onClick={() => go(-1)} aria-label="Previous course"><Icon d={ICONS.left} className="h-4 w-4" /></button>
                    <span>{String(sel + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
                    <button className="tk-btn sm" onClick={() => go(1)} aria-label="Next course"><Icon d={ICONS.right} className="h-4 w-4" /></button>
                </div>
            )}
        </div>
    );
}

function Detail({ c, onDelete }) {
    const tone = toneOf(c.category);
    return (
        <div className="tc-detail tk-card" key={c.id} style={{ '--a': tone[0], '--s': tone[2] }}>
            <div className="tc-d-top"><StatusPill value={c.status} /><span>{c.category} · {c.level}</span></div>
            <h2>{c.title}</h2>
            <Stars value={c.rating} count={c.reviews} />
            <div className="tc-d-stats">
                <div><b><CountUp value={c.lessons} /></b><span>lessons</span></div>
                <div><b><CountUp value={c.students} /></b><span>students</span></div>
                <div><b><CountUp value={c.reviews || 0} /></b><span>reviews</span></div>
            </div>
            <ol className="tc-track" aria-label="Review status">
                {['Created', 'In review', 'Live'].map((t, i) => {
                    const done = i === 0 || (i === 1 && (c.status === 'approved' || c.status === 'rejected')) || (i === 2 && c.status === 'approved');
                    const now = (i === 1 && c.status === 'pending') ;
                    return <li key={t} className={cx(done && 'done', now && 'now', i === 1 && c.status === 'rejected' && 'bad')}><i />{i === 1 && c.status === 'rejected' ? 'Rejected' : t}</li>;
                })}
            </ol>
            <div className="tc-d-cover"><Cover course={c} tone={tone} className="mini" /><CoverControl course={c} /></div>
            <div className="tc-d-act">
                <Link href={route('teacher.lessons', c.id)} className="tk-btn p">Manage lessons <Icon d={ICONS.arrow} className="h-4 w-4" /></Link>
                <button className="tk-btn sm d" onClick={() => onDelete(c)}><Icon d={ICONS.trash} className="h-4 w-4" />Delete</button>
            </div>
            {c.status !== 'approved' && <p className="tc-note">An admin reviews this course before students can see it.</p>}
        </div>
    );
}

function Builder({ categories, levels }) {
    const [fileKey, setFileKey] = useState(0);
    const [preview, setPreview] = useState(null);
    const { data, setData, post, processing, errors } = useForm({ title: '', category: categories[0], level: levels[0], description: '', cover: null });
    useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

    const submit = (e) => {
        e.preventDefault();
        post(route('teacher.courses.store'), { forceFormData: true, onSuccess: () => { setFileKey((k) => k + 1); setPreview(null); } });
    };
    const tone = toneOf(data.category);
    const f = (id, label, input, err) => (<div className="tc-f"><label className="tk-label" htmlFor={id}>{label}</label>{input}{err && <p className="tk-err">{err}</p>}</div>);

    return (
        <div className="tc-build">
            <form onSubmit={submit} className="tk-card tc-form" id="builder">
                {f('title', 'Title', <input id="title" className="tk-in" value={data.title} required placeholder="e.g. Modern CSS layouts" onChange={(e) => setData('title', e.target.value)} />, errors.title)}
                <div className="tc-two">
                    {f('category', 'Category', <select id="category" className="tk-in" value={data.category} onChange={(e) => setData('category', e.target.value)}>{categories.map((c) => <option key={c}>{c}</option>)}</select>, errors.category)}
                    {f('level', 'Level', <select id="level" className="tk-in" value={data.level} onChange={(e) => setData('level', e.target.value)}>{levels.map((l) => <option key={l}>{l}</option>)}</select>, errors.level)}
                </div>
                {f('description', 'Description', <textarea id="description" className="tk-in" rows="3" value={data.description} required onChange={(e) => setData('description', e.target.value)} />, errors.description)}
                {f('cover', 'Cover image (optional · JPG, PNG or WebP · max 3 MB)', <input key={fileKey} id="cover" type="file" accept="image/png,image/jpeg,image/webp" className="tk-in" onChange={(e) => { const file = e.target.files[0] || null; setData('cover', file); setPreview(file ? URL.createObjectURL(file) : null); }} />, errors.cover)}
                <button className="tk-btn p" disabled={processing}>Create course and add lessons <Icon d={ICONS.arrow} className="h-4 w-4" /></button>
            </form>
            <div className="tc-live" aria-hidden="true">
                <p className="tc-live-l">Live preview</p>
                <div className="tc-tile big" style={{ '--a': tone[0], '--s': tone[2] }}>
                    <Cover course={{ title: data.title || 'Your course', cover: preview }} tone={tone} />
                    <div className="tc-tile-b">
                        <StatusPill value="pending" />
                        <b>{data.title || 'Your course title'}</b>
                        <small>{data.category} · {data.level}</small>
                        <p>{data.description || 'Your description will appear here as you type.'}</p>
                        <div className="tc-tile-f"><span>0 lessons</span><span>0 students</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Courses({ courses, categories, levels }) {
    const [sel, setSel] = useState(0);
    const totals = useMemo(() => ({
        students: courses.reduce((a, c) => a + (c.students || 0), 0),
        lessons: courses.reduce((a, c) => a + (c.lessons || 0), 0),
        live: courses.filter((c) => c.status === 'approved').length,
    }), [courses]);
    const cur = courses[Math.min(sel, courses.length - 1)];
    const remove = (c) => { if (confirm('Delete this course and its lessons?')) router.delete(route('teacher.courses.destroy', c.id), { preserveScroll: true }); };

    return (
        <AppLayout title="My courses" bare backdrop={<Backdrop chalk={['E = mc²', 'A+']} />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{KIT_CSS}{CSS}</style>

            <PageHero eyebrow="Course studio" title="Your" em="courses." dot="20,149,138"
                lead="Create a course, add its lessons, then an admin reviews it before students can see it."
                aside={[[courses.length, 'courses'], [totals.students, 'students'], [totals.lessons, 'lessons'], [totals.live, 'live']].map(([v, l]) => (
                    <div className="tk-stat" key={l}><b><CountUp value={v} /></b><span>{l}</span></div>
                ))}>
                <a href="#builder" className="tk-btn p"><Icon d={ICONS.plus} className="h-4 w-4" />New course</a>
            </PageHero>

            <Rv><h2 className="tk-sec"><span>01</span>Course library</h2></Rv>
            {courses.length ? (
                <Rv>
                    <div className="tc-stage">
                        <Helix courses={courses} sel={Math.min(sel, courses.length - 1)} setSel={setSel} />
                        <Detail c={cur} onDelete={remove} />
                    </div>
                    <p className="tc-hint">Drag the spiral, use the arrows, or click a card.</p>
                </Rv>
            ) : (
                <div className="tk-card tk-empty"><h3>No course yet</h3><p>Create your first course and add lessons to it.</p><a href="#builder" className="tk-btn p">Start below</a></div>
            )}

            <Rv><h2 className="tk-sec" id="new"><span>02</span>Create a course</h2></Rv>
            <Rv><Builder categories={categories} levels={levels} /></Rv>
        </AppLayout>
    );
}

const CSS = `
.tc-stage{display:grid;grid-template-columns:1.5fr 1fr;gap:1.2rem;align-items:stretch}
.tc-helix{position:relative;height:31rem;perspective:1500px;perspective-origin:50% 40%;cursor:grab;outline:none;border-radius:2rem;overflow:hidden;background:radial-gradient(90% 70% at 50% 100%,rgba(20,149,138,.12),transparent),rgba(255,255,255,.55);border:1px solid rgba(20,23,58,.08);touch-action:pan-y;user-select:none}
.tc-helix:active{cursor:grabbing}.tc-helix:focus-visible{box-shadow:0 0 0 3px rgba(20,149,138,.5)}
.tc-floor{position:absolute;left:50%;bottom:3.4rem;width:24rem;height:24rem;margin-left:-12rem;border-radius:50%;transform:rotateX(78deg);border:2px dashed rgba(20,149,138,.35);background:radial-gradient(closest-side,rgba(20,149,138,.12),transparent)}
.tc-ring{position:absolute;left:50%;top:2.2rem;width:0;height:0;transform-style:preserve-3d;transition:transform .8s cubic-bezier(.2,.8,.2,1)}
.tc-slot{position:absolute;left:-7.5rem;top:0;width:15rem;transform-style:preserve-3d;transition:opacity .6s,transform .8s cubic-bezier(.2,.8,.2,1)}
.tc-tile{overflow:hidden;border-radius:1.5rem;background:#fff;border:1px solid rgba(20,23,58,.1);box-shadow:0 30px 40px -28px rgba(20,23,58,.55);transition:box-shadow .4s,transform .4s}
.tc-slot.on .tc-tile{box-shadow:0 0 0 2px var(--a),0 34px 46px -26px var(--a);transform:translateY(-8px)}
.tc-cover{position:relative;height:8.2rem;display:grid;place-items:center;overflow:hidden}
.tc-cover::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,transparent 2px 12px)}
.tc-initial{position:relative;font:400 5.4rem/1 'Instrument Serif',Georgia,serif;color:transparent;-webkit-text-stroke:2px rgba(255,255,255,.85);z-index:1}
.tc-cover.mini{width:6rem;height:4rem;border-radius:.9rem;flex:none}.tc-cover.mini .tc-initial{font-size:2.6rem;-webkit-text-stroke-width:1.5px}
.tc-tile-b{display:grid;gap:.25rem;padding:.9rem 1rem 1rem}
.tc-tile-b b{font:400 1.45rem/1.08 'Instrument Serif',Georgia,serif;color:#14173A;margin-top:.25rem;overflow-wrap:anywhere}
.tc-tile-b small{color:#5F6385}.tc-tile-b p{margin:.3rem 0 0;font-size:.82rem;color:#5F6385;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.tc-tile-f{display:flex;justify-content:space-between;gap:.5rem;margin-top:.5rem;padding-top:.55rem;border-top:1px dashed rgba(20,23,58,.15);font:600 .7rem 'JetBrains Mono',monospace;color:var(--a)}
.tc-nav{position:absolute;left:0;right:0;bottom:.8rem;display:flex;align-items:center;justify-content:center;gap:.9rem;font:600 .78rem 'JetBrains Mono',monospace;color:#5F6385}
.tc-hint{margin:.6rem 0 0;text-align:center;font-size:.8rem;color:#8B8DA8}
.tc-detail{padding:1.6rem 1.6rem 1.4rem;display:flex;flex-direction:column;gap:.7rem;animation:tc-in .5s cubic-bezier(.2,.8,.2,1) both;border-top:4px solid var(--a)}
@keyframes tc-in{from{opacity:0;transform:translateX(14px)}}
.tc-d-top{display:flex;align-items:center;justify-content:space-between;gap:.6rem;font-size:.8rem;color:#5F6385}
.tc-detail h2{margin:0;font:400 2.3rem/1.02 'Instrument Serif',Georgia,serif;color:#14173A;overflow-wrap:anywhere}
.tc-d-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem;margin-top:.4rem}
.tc-d-stats div{padding:.65rem .5rem;border-radius:1rem;background:var(--s);text-align:center}
.tc-d-stats b{display:block;font:400 1.9rem/1 'Instrument Serif',serif;color:#14173A}.tc-d-stats>div>span{font-size:.72rem;font-weight:600;color:#5F6385}
.tc-track{display:flex;list-style:none;margin:.2rem 0 0;padding:0;gap:0}
.tc-track li{position:relative;flex:1;display:flex;align-items:center;gap:.45rem;font-size:.76rem;font-weight:600;color:#8B8DA8}
.tc-track li i{width:.9rem;height:.9rem;border-radius:50%;border:2px solid #CFCBBB;background:#fff;flex:none}
.tc-track li:not(:last-child)::after{content:'';flex:1;height:2px;margin:0 .5rem;background:#E3DFD0}
.tc-track li.done{color:#14173A}.tc-track li.done i{background:var(--a);border-color:var(--a)}
.tc-track li.done:not(:last-child)::after{background:var(--a)}
.tc-track li.now i{border-color:var(--a);animation:tc-pulse 1.6s infinite}
.tc-track li.bad{color:#C2415A}.tc-track li.bad i{background:#C2415A;border-color:#C2415A}
@keyframes tc-pulse{0%{box-shadow:0 0 0 0 rgba(233,161,43,.6)}100%{box-shadow:0 0 0 8px rgba(233,161,43,0)}}
.tc-d-cover{display:flex;align-items:center;gap:.9rem;margin-top:.3rem}
.tc-cc{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem}
.tc-link{border:0;background:none;color:#C2415A;font:600 .76rem Inter;cursor:pointer}.tc-link:hover{text-decoration:underline}
.tc-d-act{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-top:auto;flex-wrap:wrap}
.tc-note{margin:0;font-size:.8rem;color:#9A6612;background:#FFF3D6;border-radius:.9rem;padding:.5rem .8rem}
.tc-build{display:grid;grid-template-columns:1.2fr 1fr;gap:1.2rem;align-items:start}
.tc-form{padding:1.6rem;display:grid;gap:1rem}
.tc-two{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
.tc-live{position:sticky;top:1.5rem}
.tc-live-l{margin:0 0 .6rem;font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#14958A}
.tc-tile.big{max-width:22rem;transform:rotate(-2deg);transition:transform .4s}.tc-tile.big:hover{transform:rotate(0) translateY(-4px)}
.tc-tile.big .tc-cover{height:10rem}
@media(max-width:1000px){.tc-stage,.tc-build{grid-template-columns:1fr}.tc-live{position:static}.tc-helix{height:28rem}}
@media(max-width:560px){.tc-two{grid-template-columns:1fr}.tc-floor{width:16rem;height:16rem;margin-left:-8rem}}
@media(prefers-reduced-motion:reduce){.tc-ring,.tc-slot{transition:none}.tc-detail{animation:none}}
`;
