import { useRef, useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { postJson } from '@/Components/assistantApi';
import { DT_CSS, OfferArt, DT_FONTS, IC, Icon, Reveal, Wave, useTilt } from '@/Components/DetailKit';

const STEPS = ['Sent', 'In review', 'Decision'];
const STATE = { pending: [1, 'In review', '#FFE29A'], accepted: [2, 'Accepted', '#C9F0EA'], rejected: [2, 'Declined', '#FFD3DC'] };

function Dropzone({ file, onFile, error, fileKey }) {
    const input = useRef(null);
    const [drag, setDrag] = useState(false);
    const take = (f) => { if (f) onFile(f); };
    return (
        <>
            <div
                className={`in-drop${drag ? ' drag' : ''}${file ? ' has' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files[0]); }}
                onClick={() => input.current?.click()}
                role="button" tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), input.current?.click())}
            >
                <Icon d={file ? IC.check : IC.pdf} className="dt-ic big" />
                <span>{file ? <><b>{file.name}</b><small className="mono">{(file.size / 1024 / 1024).toFixed(2)} MB · click to replace</small></> : <><b>Drop your CV here</b><small className="mono">or click to browse · PDF, max 5 MB</small></>}</span>
            </div>
            <input key={fileKey} id="cv" ref={input} type="file" accept="application/pdf" className="sr-only" aria-label="Your CV (PDF, max 5 MB)" onChange={(e) => take(e.target.files[0] || null)} />
            {error && <p className="dt-err">{error}</p>}
        </>
    );
}

function ApplyBox({ offer, viewer, application }) {
    const [fileKey, setFileKey] = useState(0);
    const { data, setData, post, processing, errors } = useForm({ message: '', cv: null });
    const { assistantReady } = usePage().props;
    const [drafting, setDrafting] = useState(false);
    const [aiError, setAiError] = useState('');

    const draft = async () => {
        setDrafting(true);
        setAiError('');
        const result = await postJson(route('student.assistant.cover', offer.id), { notes: data.message });
        setDrafting(false);
        if (result.ok) setData('message', result.data.reply);
        else setAiError(result.message);
    };

    if (offer.status !== 'open') return <p className="dt-note">This offer is not open. Only you and the admins can see this page.</p>;
    if (viewer === 'guest') {
        return (
            <>
                <p className="dt-note">Sign in as a student to apply with your CV.</p>
                <Link href={route('login')} className="dt-btn amber">Sign in <Icon d={IC.arrow} /></Link>
                <Link href={route('register')} className="dt-btn ghost">Create an account</Link>
            </>
        );
    }
    if (viewer !== 'student') return <p className="dt-note">Only student accounts can apply to an offer.</p>;
    if (application) {
        const [at, label, bg] = STATE[application.status] || STATE.pending;
        return (
            <>
                <ol className="in-steps" aria-label="Application progress">
                    {STEPS.map((s, i) => <li key={s} className={i < at ? 'done' : i === at ? 'now' : ''}><i>{i < at ? '✓' : i + 1}</i><span className="mono">{i === 2 && at === 2 ? label : s}</span></li>)}
                </ol>
                <div className="in-status" style={{ background: bg }}><span className="mono">Your application</span><b>{label}</b></div>
                <Link href={route('applications.show', application.id)} className="dt-btn amber">Open the conversation <Icon d={IC.arrow} /></Link>
            </>
        );
    }

    const submit = (e) => {
        e.preventDefault();
        post(route('student.apply', offer.id), { forceFormData: true, onSuccess: () => { setFileKey((k) => k + 1); } });
    };

    return (
        <form onSubmit={submit}>
            <div className="in-lab">
                <label className="dt-lab" htmlFor="message">Message to the teacher</label>
                {assistantReady && <button type="button" className="dt-btn sm ghost in-ai" onClick={draft} disabled={drafting}>{drafting ? 'Writing…' : '✦ Write with AI'}</button>}
            </div>
            <textarea id="message" className="dt-in" rows="5" placeholder="Introduce yourself and say why you are a good fit" value={data.message} onChange={(e) => setData('message', e.target.value)} />
            {errors.message && <p className="dt-err">{errors.message}</p>}
            {aiError && <p className="dt-err" role="alert">{aiError}</p>}
            {assistantReady && <p className="in-tip">Tip: write a few notes first, then click Write with AI. Always read and edit the draft.</p>}

            <span className="dt-lab">Your CV</span>
            <Dropzone file={data.cv} fileKey={fileKey} onFile={(f) => setData('cv', f)} error={errors.cv} />

            <button className="dt-btn amber in-send" disabled={processing}>{processing ? 'Sending…' : 'Send my application'} <Icon d={IC.arrow} /></button>
        </form>
    );
}

export default function Internship({ offer, viewer, application }) {
    const tilt = useTilt(10);
    const side = useTilt(3);
    const details = [
        [IC.building, 'Company', offer.company], [IC.pin, 'Location', offer.location], [IC.desk, 'Work mode', offer.mode],
        [IC.clock, 'Duration', offer.duration], [IC.user, 'Posted by', offer.poster], [IC.cal, 'Posted on', offer.date],
    ];
    const palette = ['#E0E3FF', '#C9F0EA', '#FFE29A', '#FFD3DC'];

    return (
        <PublicLayout>
            <Head title={offer.title}><link rel="stylesheet" href={DT_FONTS} /></Head>
            <style>{DT_CSS}{CSS}</style>

            <div className="dt">
                <section className="dt-hero">
                    <i className="orb o1" /><i className="orb o2" />
                    <div className="dt-wrap">
                        <div>
                            <Link href={route('catalog.internships')} className="dt-crumb"><Icon d={IC.back} /> All internship offers</Link>
                            <div><span className="dt-tag" style={{ background: '#FFC857', color: '#14173A' }}>{offer.mode}</span> <span className="dt-tag" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }}>{offer.duration}</span></div>
                            <h1>{offer.title}</h1>
                            <div className="dt-meta">
                                <span><Icon d={IC.building} />{offer.company}</span>
                                <span><Icon d={IC.pin} />{offer.location}</span>
                                <span><Icon d={IC.cal} />Posted {offer.date}</span>
                            </div>
                        </div>
                        <div {...tilt} className="dt-3d" aria-hidden="true">
                            <i className="s" style={{ '--k': 2, '--c': '#6A63F5' }} /><i className="s" style={{ '--k': 1, '--c': '#2EC4B6' }} />
                            <div className="face" style={{ '--c': '#FFC857' }}><OfferArt /></div>
                        </div>
                    </div>
                    <Wave />
                </section>

                <div className="dt-body">
                    <div className="dt-wrap wide">
                        <div>
                            <Reveal className="dt-sec">
                                <h2 className="dt-h2">About the <em>internship</em></h2>
                                <p className="dt-prose">{offer.description}</p>
                            </Reveal>

                            {offer.skills.length > 0 && (
                                <Reveal className="dt-sec">
                                    <h2 className="dt-h2">Skills you <em>need</em></h2>
                                    <div className="in-skills">{offer.skills.map((s, i) => <span key={s} className="dt-chip" style={{ background: palette[i % 4] }}>{s}</span>)}</div>
                                </Reveal>
                            )}

                            <section className="dt-sec">
                                <Reveal><h2 className="dt-h2">The <em>details</em></h2></Reveal>
                                <div className="in-tiles">
                                    {details.map(([ic, k, v], i) => (
                                        <Reveal key={k} delay={i * 50}>
                                            <div className="in-tile"><span style={{ background: palette[i % 4] }}><Icon d={ic} /></span><div><small className="mono">{k}</small><b>{v}</b></div></div>
                                        </Reveal>
                                    ))}
                                </div>
                            </section>
                        </div>

                        <aside className="dt-side">
                            <div {...side} className="dt-card">
                                <h3>{application ? 'Your application' : 'Apply to this offer'}</h3>
                                <p className="dt-note">{application ? 'Follow it here and chat with the teacher.' : 'A short message and your CV is all it takes.'}</p>
                                <ApplyBox offer={offer} viewer={viewer} application={application} />
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}

const CSS = `
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
.in-skills{display:flex;flex-wrap:wrap;gap:.6rem}
.in-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem}
.in-tile{display:flex;align-items:center;gap:.9rem;height:100%;padding:1rem 1.1rem;border-radius:1.1rem;background:#fff;box-shadow:0 0 0 1px rgba(20,23,58,.12);transition:transform .3s,box-shadow .3s}
.in-tile:hover{transform:translateY(-4px);box-shadow:0 0 0 2px #14173A,5px 5px 0 #14173A}
.in-tile>span{display:grid;place-items:center;flex:none;width:2.8rem;height:2.8rem;border-radius:.8rem}.in-tile .dt-ic{width:1.3rem;height:1.3rem}
.in-tile small{display:block;font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;color:#5A5E80}.in-tile b{display:block;overflow-wrap:anywhere}
.in-lab{display:flex;align-items:flex-end;justify-content:space-between;gap:.5rem}.in-lab .dt-lab{margin-bottom:.4rem}.in-ai{margin-bottom:.35rem}
.in-tip{margin:.4rem 0 0;font-size:.76rem;line-height:1.4;color:#5A5E80}
.in-drop{display:flex;align-items:center;gap:.9rem;padding:1.1rem;border-radius:1rem;border:2px dashed rgba(20,23,58,.4);background:#FFFDF6;cursor:pointer;transition:.25s}
.in-drop:hover,.in-drop.drag{border-color:#4B45E8;background:#EEF0FF;transform:scale(1.015)}
.in-drop.has{border-style:solid;border-color:#14173A;background:#C9F0EA}
.in-drop .big{width:2rem;height:2rem}.in-drop b{display:block;font-size:.92rem;overflow-wrap:anywhere}.in-drop small{display:block;margin-top:.15rem;font-size:.68rem;color:#5A5E80}
.in-send{margin-top:1.2rem}
.in-steps{display:grid;grid-template-columns:repeat(3,1fr);margin:0 0 1rem;padding:0;list-style:none;counter-reset:s}
.in-steps li{position:relative;display:grid;justify-items:center;gap:.35rem;text-align:center}
.in-steps li+li::before{content:'';position:absolute;right:50%;left:-50%;top:.9rem;height:2px;background:rgba(20,23,58,.2)}.in-steps li.done+li::before,.in-steps li.now::before{background:#14173A}
.in-steps i{position:relative;z-index:1;display:grid;place-items:center;width:1.8rem;height:1.8rem;border-radius:50%;background:#fff;border:2px solid rgba(20,23,58,.25);font:normal 700 .75rem Inter,sans-serif;color:#5A5E80}
.in-steps li.done i{background:#14173A;border-color:#14173A;color:#FFC857}.in-steps li.now i{background:#FFC857;border-color:#14173A;color:#14173A;box-shadow:0 0 0 4px rgba(255,200,87,.4);animation:in-pulse 1.8s ease-in-out infinite}
@keyframes in-pulse{50%{box-shadow:0 0 0 8px rgba(255,200,87,0)}}
.in-steps span{font-size:.62rem;text-transform:uppercase;letter-spacing:.06em;color:#5A5E80}
.in-status{display:flex;align-items:center;justify-content:space-between;margin-bottom:.8rem;padding:.8rem 1rem;border-radius:.9rem;border:2px solid #14173A}.in-status span{font-size:.7rem;text-transform:uppercase;letter-spacing:.08em}.in-status b{font:400 1.5rem 'Instrument Serif',serif}
@media(max-width:600px){.in-tiles{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.in-steps li.now i{animation:none}}
`;
