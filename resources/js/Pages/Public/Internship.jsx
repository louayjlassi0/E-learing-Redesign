import { useRef, useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { postJson } from '@/Components/assistantApi';
import { DT_CSS, DT_FONTS, IC, Icon, Reveal, useTilt } from '@/Components/DetailKit';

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

/* Split-flap letters, like the departures board on the catalog */
function Flaps({ text }) {
    const chars = String(text || '').toUpperCase().slice(0, 14).split('');
    return <span className="bp-flaps" aria-label={text}>{chars.map((c, i) => <i key={i} aria-hidden="true" className={c === ' ' ? 'gap' : undefined} style={{ animationDelay: `${i * 70}ms` }}>{c === ' ' ? '\u00a0' : c}</i>)}</span>;
}

const Plane = ({ className }) => (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true"><path d="M44 24c0-2-2-3.500-5-3.500H29L18 4h-4l5 16.500h-9L6 15H3l3 9-3 9h3l4-5.500h9L14 44h4l11-16.500h10c3 0 5-1.500 5-3.500z" fill="currentColor" /></svg>
);

function Barcode({ seed }) {
    let x = 0;
    return (
        <svg className="bp-bars" viewBox="0 0 160 40" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({ length: 40 }, (_, i) => { const w = 1 + ((i * 7 + seed * 3) % 4); const r = <rect key={i} x={x} width={w} height="40" fill="#14173A" />; x += w + 1.600; return r; })}
        </svg>
    );
}

export default function Internship({ offer, viewer, application }) {
    const tilt = useTilt(5);
    const side = useTilt(3);
    const palette = ['#4B45E8', '#0F766E', '#A8620A', '#C2415A'];
    const state = application ? (STATE[application.status] || STATE.pending)[1] : null;
    const gate = offer.status !== 'open' ? 'Closed' : state || 'Now boarding';
    const jump = () => document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const journey = [
        ['Send', 'Write a short message and attach your CV.'],
        ['Review', `${offer.poster} reads it. You can chat in the conversation.`],
        ['Decision', 'You get a notification when it is accepted or declined.'],
    ];

    return (
        <PublicLayout>
            <Head title={offer.title}><link rel="stylesheet" href={DT_FONTS} /></Head>
            <style>{DT_CSS}{CSS}</style>

            <div className="dt">
                <section className="dt-hero bp-hero">
                    <span className="bp-sky" aria-hidden="true">
                        {[0, 1, 2].map((i) => <span key={i} className={`cl c${i}`} />)}
                        <span className="fly"><Plane /></span><span className="fly f2"><Plane /></span>
                    </span>
                    <div className="dt-wrap bp-wrap">
                        <Link href={route('catalog.internships')} className="dt-crumb"><Icon d={IC.back} /> All internship offers</Link>
                        <div className="bp-board"><Flaps text={gate} /><Flaps text={offer.mode} /></div>

                        <div {...tilt} className="bp-pass">
                            <div className="bp-main">
                                <header><b>Stepwise <em>boarding pass</em></b><span>Internship</span></header>
                                <h1>{offer.title}</h1>
                                <div className="bp-route">
                                    <div><small>From</small><strong>You</strong></div>
                                    <div className="line" aria-hidden="true"><Plane /></div>
                                    <div className="to"><small>To</small><strong>{offer.company}</strong></div>
                                </div>
                                <dl>
                                    <div><dt><Icon d={IC.pin} /> Location</dt><dd>{offer.location}</dd></div>
                                    <div><dt><Icon d={IC.desk} /> Work mode</dt><dd>{offer.mode}</dd></div>
                                    <div><dt><Icon d={IC.clock} /> Duration</dt><dd>{offer.duration}</dd></div>
                                    <div><dt><Icon d={IC.user} /> Posted by</dt><dd>{offer.poster}</dd></div>
                                    <div><dt><Icon d={IC.cal} /> Posted on</dt><dd>{offer.date}</dd></div>
                                </dl>
                            </div>
                            <div className="bp-stub">
                                <span className="co">{offer.company?.slice(0, 1).toUpperCase()}</span>
                                <p><small>Destination</small><b>{offer.company}</b></p>
                                <Barcode seed={offer.id || 1} />
                                <button type="button" onClick={jump}>{application ? 'Track it' : offer.status === 'open' ? 'Apply' : 'Details'} ↓</button>
                            </div>
                        </div>
                    </div>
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
                                    <h2 className="dt-h2">Pack these <em>skills</em></h2>
                                    <ul className="bp-tags">{offer.skills.map((s, i) => <li key={s} data-sw-keep="1" style={{ background: palette[i % 4], animationDelay: `${-i * 0.7}s` }}>{s}</li>)}</ul>
                                </Reveal>
                            )}

                            <section className="dt-sec">
                                <Reveal><h2 className="dt-h2">Your <em>journey</em></h2></Reveal>
                                <ol className="bp-journey">
                                    {journey.map(([name, note], i) => (
                                        <Reveal as="li" key={name} delay={i * 120}>
                                            <i data-sw-keep="1" style={{ background: palette[i] }}>{i + 1}</i>
                                            <b>{name}</b><p>{note}</p>
                                        </Reveal>
                                    ))}
                                </ol>
                            </section>
                        </div>

                        <aside className="dt-side" id="apply">
                            <div {...side} className="dt-card bp-desk">
                                <span className="bp-strip">Check-in desk</span>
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
.bp-hero.dt-hero{overflow:clip;padding:7.6rem 0 4rem;background:radial-gradient(100% 100% at 50% 0%,#2A2F80 0%,#11153A 70%)}
.bp-hero .dt-wrap.bp-wrap{display:block}
.bp-sky{position:absolute;inset:0;pointer-events:none}
.bp-sky .cl{position:absolute;left:-18rem;width:16rem;height:4rem;border-radius:99px;background:rgba(255,255,255,.07);box-shadow:4rem -1.6rem 0 .4rem rgba(255,255,255,.05);animation:bp-cloud 60s linear infinite}
.bp-sky .c0{top:18%}.bp-sky .c1{top:52%;animation-duration:84s;animation-delay:-40s}.bp-sky .c2{top:82%;animation-duration:70s;animation-delay:-18s}
@keyframes bp-cloud{to{transform:translateX(130vw)}}
.bp-sky .fly{position:absolute;left:-4rem;top:26%;width:2.6rem;color:#FFC857;animation:bp-fly 16s linear infinite}.bp-sky .fly.f2{top:12%;width:1.500rem;color:#8F8BFF;animation-duration:27s;animation-delay:-11s}
.bp-sky .fly::before{content:'';position:absolute;right:100%;top:50%;width:11rem;border-top:2px dashed rgba(255,255,255,.35);mask-image:linear-gradient(90deg,transparent,#000);-webkit-mask-image:linear-gradient(90deg,transparent,#000)}
.bp-sky .fly svg{display:block;width:100%}
@keyframes bp-fly{to{transform:translate(115vw,-7rem)}}
.bp-board{display:flex;flex-wrap:wrap;gap:1.2rem;margin:.2rem 0 1.4rem}
.bp-flaps{display:inline-flex;gap:3px}.bp-flaps i{display:grid;place-items:center;width:1.5rem;height:2.1rem;border-radius:.3rem;font:700 1.05rem 'JetBrains Mono',monospace;font-style:normal;color:#FFC857;background:linear-gradient(#070920 49%,#000 49% 51%,#12163A 51%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);transform-origin:50% 50%;animation:bp-flip .5s both}
.bp-flaps i.gap{visibility:hidden;width:.5rem}
@keyframes bp-flip{0%{transform:rotateX(-90deg)}60%{transform:rotateX(25deg)}}
.bp-pass{--rx:0deg;--ry:0deg;display:grid;grid-template-columns:minmax(0,1fr) 15rem;color:#14173A;filter:drop-shadow(0 30px 30px rgba(0,0,0,.45));transform:perspective(1400px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .25s ease-out;animation:bp-in .8s cubic-bezier(.2,1.1,.3,1) both}
@keyframes bp-in{from{opacity:0;translate:0 40px;rotate:-2deg}}
.bp-main,.bp-stub{background:#FBF6EA;min-width:0}
.bp-main{padding:1.6rem 2rem 1.8rem;border-radius:1.6rem 0 0 1.6rem;-webkit-mask:radial-gradient(circle 14px at 100% 0,transparent 98%,#000) top/100% 51% no-repeat,radial-gradient(circle 14px at 100% 100%,transparent 98%,#000) bottom/100% 51% no-repeat;mask:radial-gradient(circle 14px at 100% 0,transparent 98%,#000) top/100% 51% no-repeat,radial-gradient(circle 14px at 100% 100%,transparent 98%,#000) bottom/100% 51% no-repeat}
.bp-stub{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:1.6rem 1.3rem;border-radius:0 1.6rem 1.6rem 0;border-left:3px dashed rgba(20,23,58,.3);-webkit-mask:radial-gradient(circle 14px at 0 0,transparent 98%,#000) top/100% 51% no-repeat,radial-gradient(circle 14px at 0 100%,transparent 98%,#000) bottom/100% 51% no-repeat;mask:radial-gradient(circle 14px at 0 0,transparent 98%,#000) top/100% 51% no-repeat,radial-gradient(circle 14px at 0 100%,transparent 98%,#000) bottom/100% 51% no-repeat}
.bp-main header{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding-bottom:.8rem;border-bottom:2px solid rgba(20,23,58,.12);font:600 .68rem 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase}.bp-main header em{font-style:normal;color:#4B45E8}.bp-main header span{padding:.2rem .6rem;border-radius:99px;background:#4B45E8;color:#fff}
.bp-hero .bp-pass h1{margin:1rem 0 0;max-width:none;font-size:clamp(2.4rem,5vw,4.2rem);overflow-wrap:anywhere}
.bp-route{display:flex;align-items:center;gap:1.2rem;margin:1.2rem 0}.bp-route small,.bp-stub small{display:block;font:600 .6rem 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#5A5E80}.bp-route strong{display:block;font:400 1.9rem/1.1 'Instrument Serif',serif;overflow-wrap:anywhere}.bp-route .to{text-align:right;min-width:0}
.bp-route .line{position:relative;flex:1;min-width:3rem;border-top:2px dashed rgba(20,23,58,.35)}.bp-route .line svg{position:absolute;left:0;top:-13px;width:24px;color:#4B45E8;animation:bp-cross 4.500s ease-in-out infinite}
@keyframes bp-cross{0%{left:0;opacity:0}12%,85%{opacity:1}100%{left:calc(100% - 24px);opacity:0}}
.bp-main dl{display:flex;flex-wrap:wrap;gap:1rem 2rem;margin:0}.bp-main dt{display:flex;align-items:center;gap:.3rem;font:600 .6rem 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#5A5E80}.bp-main dt .dt-ic{width:.85rem;height:.85rem;color:#4B45E8}.bp-main dd{margin:.25rem 0 0;font-weight:700;overflow-wrap:anywhere}
.bp-stub .co{display:grid;place-items:center;width:4.500rem;height:4.500rem;border-radius:1.3rem;background:#4B45E8;color:#fff;font:400 2.6rem 'Instrument Serif',serif}
.bp-stub p{margin:0;text-align:center;max-width:100%;overflow-wrap:anywhere}.bp-stub p b{font:400 1.4rem 'Instrument Serif',serif}
.bp-bars{width:100%;height:2.6rem}
.bp-stub button{width:100%;padding:.75rem;border:0;border-radius:99px;background:#FFC857;color:#14173A;font:700 .92rem Inter,sans-serif;cursor:pointer;transition:transform .2s}.bp-stub button:hover{transform:translateY(-3px)}

.bp-tags{display:flex;flex-wrap:wrap;gap:1rem;margin:0;padding:.8rem 0 0;list-style:none}
.bp-tags li{position:relative;padding:.7rem 1.2rem .7rem 2.3rem;border-radius:.5rem .9rem .9rem .5rem;color:#fff;font-weight:700;font-size:.9rem;transform-origin:.9rem 50%;animation:bp-swing 3.600s ease-in-out infinite;box-shadow:0 10px 14px -10px rgba(20,23,58,.7)}
.bp-tags li::before{content:'';position:absolute;left:.75rem;top:50%;width:.7rem;height:.7rem;margin-top:-.35rem;border-radius:50%;background:#FBF6EA;box-shadow:0 0 0 2px rgba(0,0,0,.2)}
@keyframes bp-swing{0%,100%{rotate:-3deg}50%{rotate:3deg}}
.bp-journey{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;margin:0;padding:0;list-style:none}
.bp-journey::before{content:'';position:absolute;left:10%;right:10%;top:1.500rem;border-top:3px dashed rgba(75,69,232,.45)}
.bp-journey li{position:relative;text-align:center}.bp-journey i{display:grid;place-items:center;width:3rem;height:3rem;margin:0 auto .7rem;border-radius:50%;color:#fff;font:400 1.500rem 'Instrument Serif',serif;font-style:normal;box-shadow:0 0 0 7px #FBF6EA;transition:transform .3s cubic-bezier(.3,1.6,.4,1)}.bp-journey li:hover i{transform:scale(1.2) rotate(-12deg)}
.bp-journey b{font:400 1.500rem 'Instrument Serif',serif}.bp-journey p{margin:.3rem 0 0;font-size:.84rem;line-height:1.5;color:#5A5E80}
#apply{scroll-margin-top:1.500rem}
.bp-desk{padding-top:0}.bp-strip{display:block;margin:0 -1.500rem 1.200rem;padding:.55rem;background:repeating-linear-gradient(-45deg,#FFC857 0 14px,#14173A 14px 28px);text-align:center;font:700 .68rem 'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:transparent;position:relative}
.bp-strip::after{content:'Check-in desk';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:.1rem .7rem;border-radius:99px;background:#14173A;color:#FFC857;white-space:nowrap}
html[data-theme="dark"] .bp-journey i{box-shadow:0 0 0 7px #0F1019 !important}
html[data-theme="dark"] .bp-main,html[data-theme="dark"] .bp-stub{background:#FBF6EA !important;color:#14173A !important}
html[data-theme="dark"] .bp-main small,html[data-theme="dark"] .bp-stub small,html[data-theme="dark"] .bp-main dt{color:#5A5E80 !important}
html[data-theme="dark"] .bp-main dd,html[data-theme="dark"] .bp-main strong,html[data-theme="dark"] .bp-main header b,html[data-theme="dark"] .bp-pass h1,html[data-theme="dark"] .bp-stub p b{color:#14173A !important}
html[data-theme="dark"] .bp-main header{border-bottom-color:rgba(20,23,58,.12) !important}
html[data-theme="dark"] .bp-route .line{border-top-color:rgba(20,23,58,.35) !important}
html[data-theme="dark"] .bp-stub{border-color:rgba(20,23,58,.3) !important}
html[data-theme="dark"] .bp-stub button{background:#FFC857 !important;color:#14173A !important}
@media(max-width:760px){.bp-hero.dt-hero{padding-top:6.200rem}.bp-pass{grid-template-columns:1fr}.bp-main{border-radius:1.4rem 1.4rem 0 0;-webkit-mask:none;mask:none;padding:1.300rem}.bp-stub{border-radius:0 0 1.4rem 1.4rem;border-left:0;border-top:3px dashed rgba(20,23,58,.3);-webkit-mask:none;mask:none}.bp-journey{grid-template-columns:1fr}.bp-journey::before{display:none}.bp-flaps i{width:1.15rem;height:1.700rem;font-size:.82rem}}
@media(prefers-reduced-motion:reduce){.bp-sky .cl,.bp-flaps i,.bp-pass,.bp-tags li,.bp-route .line svg{animation:none}.bp-sky .fly{display:none}}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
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
@media(prefers-reduced-motion:reduce){.in-steps li.now i{animation:none}}
`;
