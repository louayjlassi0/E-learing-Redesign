import { useRef, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Backdrop, CountUp, FONTS, ICONS, Icon, KIT_CSS, PageHero, Rv, StatusPill } from '@/Components/TeacherKit';
import { cx } from '@/Components/UI';

const kb = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const host = (u) => {
    try {
        const h = new URL(u).hostname.replace('www.', '');
        return /youtu/.test(h) ? 'YouTube' : /vimeo/.test(h) ? 'Vimeo' : h;
    } catch { return null; }
};

/** One stop on the curriculum track. */
function Stop({ l, i, last, onDelete }) {
    const parts = [[l.hasText, 'Text', ICONS.file], [l.hasVideo, 'Video', ICONS.right], [l.hasPdf, 'PDF', ICONS.book], [l.quizQuestions > 0, `Quiz · ${l.quizQuestions}`, ICONS.check]];
    return (
        <Rv delay={Math.min(i, 6) * 50}>
            <div className={cx('tl-stop', last && 'last')}>
                <span className="tl-n">{i + 1}</span>
                <article className="tk-card tl-card">
                    <div className="tl-body">
                        <h3>{l.title}</h3>
                        <div className="tl-chips">
                            {parts.filter((p) => p[0]).map(([, t, d]) => <i key={t}><Icon d={d} className="h-3.5 w-3.5" />{t}</i>)}
                            {!parts.some((p) => p[0]) && <i className="warn">Empty lesson</i>}
                        </div>
                    </div>
                    <div className="tl-act">
                        <Link href={route('teacher.quiz', l.id)} className="tk-btn sm">{l.quizQuestions ? 'Edit quiz' : 'Add quiz'}</Link>
                        <button type="button" className="tk-btn sm d" onClick={() => onDelete(l)} aria-label={`Delete ${l.title}`}><Icon d={ICONS.trash} className="h-4 w-4" />Delete</button>
                    </div>
                </article>
            </div>
        </Rv>
    );
}

export default function Lessons({ course, lessons }) {
    const [fileKey, setFileKey] = useState(0);
    const [drag, setDrag] = useState(false);
    const fileRef = useRef(null);
    const { data, setData, post, processing, errors, reset } = useForm({ title: '', content: '', video_url: '', pdf: null });

    const submit = (e) => {
        e.preventDefault();
        post(route('teacher.lessons.store', course.id), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => { reset(); setFileKey((k) => k + 1); },
        });
    };
    const remove = (l) => { if (confirm('Delete this lesson?')) router.delete(route('teacher.lessons.destroy', l.id), { preserveScroll: true }); };
    const pick = (f) => { if (f) setData('pdf', f); };
    const clearPdf = () => { setData('pdf', null); setFileKey((k) => k + 1); };

    const vHost = data.video_url ? host(data.video_url) : null;
    const has = [[data.content.trim(), 'Text'], [vHost, 'Video'], [data.pdf, 'PDF']];
    const withQuiz = lessons.filter((l) => l.quizQuestions > 0).length;
    const withVideo = lessons.filter((l) => l.hasVideo).length;

    return (
        <AppLayout title={course.title} bare backdrop={<Backdrop chalk={['lesson 1 → lesson 2', 'syllabus']} />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{KIT_CSS}{CSS}</style>

            <PageHero eyebrow={course.title} title="Build your" em="lessons." dot="46,196,182"
                lead="Students follow these in order. Mix text, a video and a PDF, then add a quiz to any lesson."
                aside={[[lessons.length, 'lessons'], [withVideo, 'with video'], [withQuiz, 'with quiz']].map(([v, l]) => (
                    <div className="tk-stat" key={l}><b><CountUp value={v} /></b><span>{l}</span></div>
                ))}>
                <Link href={route('teacher.courses')} className="tk-btn"><Icon d={ICONS.left} className="h-4 w-4" />My courses</Link>
                <StatusPill value={course.status} />
            </PageHero>

            <div className="tl-grid">
                <section>
                    <Rv><h2 className="tk-sec">Curriculum <span>{lessons.length}</span></h2></Rv>
                    {lessons.length ? (
                        <div className="tl-track">{lessons.map((l, i) => <Stop key={l.id} l={l} i={i} last={i === lessons.length - 1} onDelete={remove} />)}</div>
                    ) : (
                        <Rv><div className="tk-card tk-empty"><h3 className="tl-etitle">No lessons <em>yet</em></h3><p>Start with the form. Your first lesson shows up here.</p></div></Rv>
                    )}
                </section>

                <Rv>
                    <form id="lesson-form" onSubmit={submit} className="tk-card tl-form">
                        <h2>New lesson <small>#{lessons.length + 1}</small></h2>

                        <label className="tk-label" htmlFor="title">Lesson title</label>
                        <input id="title" className="tk-in tl-title" value={data.title} required placeholder="e.g. Why layout matters" onChange={(e) => setData('title', e.target.value)} />
                        {errors.title && <p className="tk-err">{errors.title}</p>}

                        <div className="tl-lab"><label className="tk-label" htmlFor="content">Text (optional)</label><span>{data.content.length} chars</span></div>
                        <textarea id="content" className="tk-in" rows="6" placeholder="Write the lesson here" value={data.content} onChange={(e) => setData('content', e.target.value)} />
                        {errors.content && <p className="tk-err">{errors.content}</p>}

                        <label className="tk-label" htmlFor="video_url">Video link (optional)</label>
                        <input id="video_url" type="url" className="tk-in" placeholder="https://www.youtube.com/watch?v=..." value={data.video_url} onChange={(e) => setData('video_url', e.target.value)} />
                        {vHost && <p className="tl-ok"><Icon d={ICONS.check} className="h-4 w-4" />{vHost} link recognised</p>}
                        {errors.video_url && <p className="tk-err">{errors.video_url}</p>}

                        <span className="tk-label">PDF file (optional, max 10 MB)</span>
                        <div className={cx('tl-drop', drag && 'on', data.pdf && 'has')}
                            onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
                            onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}>
                            <input key={fileKey} ref={fileRef} id="pdf" type="file" accept="application/pdf" className="sr-only" onChange={(e) => pick(e.target.files[0] || null)} />
                            {data.pdf ? (
                                <div className="tl-file"><Icon d={ICONS.file} className="h-6 w-6" /><span><b>{data.pdf.name}</b><small>{kb(data.pdf.size)}</small></span>
                                    <button type="button" className="tk-btn sm" onClick={clearPdf}>Remove</button></div>
                            ) : (
                                <label htmlFor="pdf"><Icon d={ICONS.file} className="h-6 w-6" /><b>Drop a PDF here</b><small>or click to browse</small></label>
                            )}
                        </div>
                        {errors.pdf && <p className="tk-err">{errors.pdf}</p>}

                        <div className="tl-prev" aria-live="polite">
                            <span>This lesson will have</span>
                            {has.map(([on, t]) => <i key={t} className={cx(on && 'on')}>{on ? '✓ ' : ''}{t}</i>)}
                        </div>
                        <button className="tk-btn y tl-go" disabled={processing || !data.title.trim()}><Icon d={ICONS.plus} className="h-4 w-4" />{processing ? 'Adding…' : 'Add lesson'}</button>
                    </form>
                </Rv>
            </div>
        </AppLayout>
    );
}

const CSS = `
.tl-grid{display:grid;grid-template-columns:minmax(0,1fr) 25rem;gap:1.6rem;align-items:start}
.tl-form{position:sticky;top:1rem;display:grid;gap:.15rem;padding:1.5rem;margin-top:2.2rem}
.tl-form h2{margin:0 0 .6rem;font:400 2rem/1 'Instrument Serif',Georgia,serif}.tl-form h2 small{font:600 .75rem 'JetBrains Mono',monospace;color:#14958A;margin-left:.4rem}
.tl-form .tk-label{margin-top:.8rem}
.tl-title{font:400 1.5rem 'Instrument Serif',Georgia,serif;padding:.6rem .9rem}
.tl-lab{display:flex;justify-content:space-between;align-items:baseline}.tl-lab span{margin-top:.8rem;font:600 .65rem 'JetBrains Mono',monospace;color:#8B8DA8}
.tl-ok{display:flex;align-items:center;gap:.35rem;margin:.35rem 0 0;font-size:.8rem;font-weight:600;color:#0F7A71}
.tl-drop{border:2px dashed rgba(20,23,58,.22);border-radius:1.2rem;background:rgba(255,255,255,.7);transition:.25s}
.tl-drop.on{border-color:#14958A;background:#E1F4F1;transform:scale(1.015)}.tl-drop.has{border-style:solid;border-color:#14958A;background:#F2FBF9}
.tl-drop label{display:grid;justify-items:center;gap:.15rem;padding:1.1rem;cursor:pointer;color:#14958A}.tl-drop label b{color:#14173A;font-size:.88rem}.tl-drop label small{color:#5A5E80}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.tl-drop:focus-within{box-shadow:0 0 0 4px rgba(20,149,138,.18)}
.tl-file{display:flex;align-items:center;gap:.7rem;padding:.8rem 1rem;color:#14958A}.tl-file span{flex:1;min-width:0}.tl-file b{display:block;color:#14173A;font-size:.85rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tl-file small{color:#5A5E80}
.tl-prev{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;margin-top:1rem;padding:.7rem .8rem;border-radius:1rem;background:#F4F0E4}
.tl-prev span{font-size:.72rem;font-weight:600;color:#5A5E80;margin-right:.2rem}
.tl-prev i{font-style:normal;padding:.15rem .6rem;border-radius:999px;font-size:.72rem;font-weight:600;background:rgba(20,23,58,.07);color:#8B8DA8;transition:.3s}.tl-prev i.on{background:#14958A;color:#fff;transform:scale(1.06)}
.tl-go{margin-top:1rem;width:100%}
.tl-track{position:relative;display:grid;gap:.9rem;padding-left:0}
.tl-stop{position:relative;display:grid;grid-template-columns:2.8rem minmax(0,1fr);gap:.9rem;align-items:center}
.tl-stop::before{content:'';position:absolute;left:1.4rem;top:50%;bottom:-1.1rem;width:2px;margin-left:-1px;background:repeating-linear-gradient(180deg,rgba(20,149,138,.5) 0 6px,transparent 6px 12px)}.tl-stop.last::before{display:none}
.tl-n{position:relative;z-index:1;display:grid;place-items:center;width:2.8rem;height:2.8rem;border-radius:50%;background:#fff;border:2px solid #14958A;font:400 1.5rem 'Instrument Serif',serif;color:#14958A;transition:.3s}
.tl-stop:hover .tl-n{background:#14958A;color:#fff;transform:rotate(-8deg) scale(1.08)}
.tl-card{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;padding:1rem 1.3rem;transition:transform .3s,box-shadow .3s}
.tl-card:hover{transform:translateX(4px);box-shadow:0 20px 30px -24px rgba(20,23,58,.6)}
.tl-body{min-width:0;flex:1 1 14rem}.tl-body h3{margin:0;font:400 1.5rem/1.1 'Instrument Serif',Georgia,serif;overflow-wrap:anywhere}
.tl-chips{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.5rem}
.tl-chips i{display:inline-flex;align-items:center;gap:.3rem;font-style:normal;padding:.15rem .6rem;border-radius:999px;background:#E1F4F1;color:#0F7A71;font-size:.72rem;font-weight:600}.tl-chips i.warn{background:#FFF3D6;color:#9A6612}
.tl-act{display:flex;gap:.4rem}
.tl-etitle{margin:0;font:400 2rem 'Instrument Serif',serif}.tl-etitle em{color:#14958A}
@media(max-width:1050px){.tl-grid{grid-template-columns:1fr}.tl-form{position:static;order:-1;margin-top:1.2rem}}
@media(max-width:520px){.tl-stop{grid-template-columns:2.2rem minmax(0,1fr);gap:.6rem}.tl-n{width:2.2rem;height:2.2rem;font-size:1.2rem}.tl-stop::before{left:1.1rem}.tl-card{padding:.9rem}}
`;
