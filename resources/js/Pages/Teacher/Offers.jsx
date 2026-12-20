import { Head, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Backdrop, CountUp, FONTS, ICONS, Icon, KIT_CSS, PageHero, Rv, StatusPill } from '@/Components/TeacherKit';

const TONES = [['#4B45E8', '#EEEDFF'], ['#14958A', '#E1F4F1'], ['#E9A12B', '#FFF3D6'], ['#E0566F', '#FFE9EE']];
const toneOf = (s = '') => TONES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 4];
const skillList = (s = '') => s.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 5);

/** Boarding-pass style offer: coloured stub, main body, perforated applicant counter. */
function Ticket({ o, onDelete, preview = false }) {
    const [c, s] = toneOf(o.company);
    const skills = Array.isArray(o.skills) ? o.skills : skillList(o.skills);
    return (
        <article className="to-ticket" style={{ '--c': c, '--s': s }}>
            <div className="to-stub"><span>{(o.company || '?').charAt(0)}</span><small>{o.mode || 'Mode'}</small></div>
            <div className="to-main">
                <p className="to-co">{o.company || 'Company'}</p>
                <h3>{o.title || 'Job title'}</h3>
                <div className="to-meta">
                    <span><Icon d={ICONS.pin} className="h-4 w-4" />{o.location || 'Location'}</span>
                    <span><Icon d={ICONS.clock} className="h-4 w-4" />{o.duration || 'Duration'}</span>
                </div>
                {skills.length > 0 && <div className="to-skills">{skills.map((k) => <i key={k}>{k}</i>)}</div>}
            </div>
            <div className="to-end">
                <b>{preview ? 0 : <CountUp value={o.applicants || 0} />}</b>
                <small>applicants</small>
                <StatusPill value={preview ? 'pending' : o.status} />
                {onDelete && <button className="to-del" onClick={() => onDelete(o)} aria-label={`Delete ${o.title}`}><Icon d={ICONS.trash} className="h-4 w-4" />Delete</button>}
            </div>
        </article>
    );
}

export default function Offers({ offers, modes }) {
    const { data, setData, post, processing, errors, reset } = useForm({ title: '', company: '', location: '', mode: modes[0], duration: '', skills: '', description: '' });
    const submit = (e) => { e.preventDefault(); post(route('teacher.offers.store'), { preserveScroll: true, onSuccess: () => reset() }); };
    const remove = (o) => { if (confirm('Delete this offer and its applications?')) router.delete(route('teacher.offers.destroy', o.id), { preserveScroll: true }); };
    const applicants = offers.reduce((a, o) => a + (o.applicants || 0), 0);
    const live = offers.filter((o) => o.status === 'approved').length;

    const f = (id, label, extra = {}, wide = false) => (
        <div className={wide ? 'to-wide' : ''}>
            <label className="tk-label" htmlFor={id}>{label}</label>
            <input id={id} className="tk-in" value={data[id]} onChange={(e) => setData(id, e.target.value)} {...extra} />
            {errors[id] && <p className="tk-err">{errors[id]}</p>}
        </div>
    );

    return (
        <AppLayout title="Internship offers" bare backdrop={<Backdrop chalk={['internship = experience + proof', '✓ hired']} />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{KIT_CSS}{CSS}</style>

            <PageHero eyebrow="Offer desk" title="Your" em="offers." dot="233,161,43"
                lead="Post an offer. After an admin approves it, students can apply with their CV."
                aside={[[offers.length, 'offers'], [live, 'live'], [applicants, 'applicants']].map(([v, l]) => (
                    <div className="tk-stat" key={l}><b><CountUp value={v} /></b><span>{l}</span></div>
                ))}>
                <a href="#offer-form" className="tk-btn p"><Icon d={ICONS.plus} className="h-4 w-4" />New offer</a>
            </PageHero>

            <Rv><h2 className="tk-sec"><span>01</span>Posted offers</h2></Rv>
            {offers.length ? (
                <div className="to-list">{offers.map((o, i) => <Rv key={o.id} delay={i * 70}><Ticket o={o} onDelete={remove} /></Rv>)}</div>
            ) : (
                <div className="tk-card tk-empty"><h3>No offer yet</h3><p>Post an internship and students can apply once it is approved.</p><a href="#offer-form" className="tk-btn p">Post one below</a></div>
            )}

            <Rv><h2 className="tk-sec"><span>02</span>Post an offer</h2></Rv>
            <Rv>
                <div className="to-build">
                    <form onSubmit={submit} className="tk-card to-form" id="offer-form">
                        {f('title', 'Job title', { required: true, placeholder: 'Junior front-end intern' }, true)}
                        {f('company', 'Company', { required: true })}
                        {f('location', 'Location', { required: true })}
                        <div>
                            <label className="tk-label" htmlFor="mode">Work mode</label>
                            <select id="mode" className="tk-in" value={data.mode} onChange={(e) => setData('mode', e.target.value)}>{modes.map((m) => <option key={m}>{m}</option>)}</select>
                            {errors.mode && <p className="tk-err">{errors.mode}</p>}
                        </div>
                        {f('duration', 'Duration', { required: true, placeholder: '3 months' })}
                        {f('skills', 'Skills (comma separated)', { placeholder: 'React, CSS, Git' }, true)}
                        <div className="to-wide">
                            <label className="tk-label" htmlFor="description">Description</label>
                            <textarea id="description" className="tk-in" rows="3" value={data.description} required onChange={(e) => setData('description', e.target.value)} />
                            {errors.description && <p className="tk-err">{errors.description}</p>}
                        </div>
                        <div className="to-wide"><button className="tk-btn p" disabled={processing}>Submit for review <Icon d={ICONS.arrow} className="h-4 w-4" /></button></div>
                    </form>
                    <div className="to-live" aria-hidden="true">
                        <p className="to-live-l">Live preview</p>
                        <Ticket o={{ ...data }} preview />
                        <p className="to-live-n">This is how students will see your offer once it is approved.</p>
                    </div>
                </div>
            </Rv>
        </AppLayout>
    );
}

const CSS = `
.to-list{display:grid;gap:1rem}
.to-ticket{position:relative;display:grid;grid-template-columns:7.5rem 1fr 11rem;border-radius:1.6rem;background:#fff;border:1px solid rgba(20,23,58,.09);box-shadow:0 24px 36px -28px rgba(20,23,58,.55);transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s;overflow:hidden}
.to-ticket:hover{transform:translateY(-4px) rotate(-.3deg);box-shadow:0 34px 44px -28px var(--c)}
.to-stub{display:grid;place-content:center;gap:.3rem;text-align:center;color:#fff;background:linear-gradient(160deg,var(--c),color-mix(in srgb,var(--c) 70%,#fff));position:relative}
.to-stub::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(45deg,rgba(255,255,255,.08) 0 2px,transparent 2px 12px)}
.to-stub span{position:relative;font:400 4.6rem/1 'Instrument Serif',Georgia,serif;color:transparent;-webkit-text-stroke:2px rgba(255,255,255,.9)}
.to-stub small{position:relative;font:600 .68rem 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase}
.to-main{padding:1.3rem 1.5rem;border-left:2px dashed rgba(20,23,58,.14);display:grid;gap:.45rem;align-content:center;min-width:0}
.to-co{margin:0;font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--c)}
.to-main h3{margin:0;font:400 1.9rem/1.05 'Instrument Serif',Georgia,serif;color:#14173A;overflow-wrap:anywhere}
.to-meta{display:flex;gap:1.1rem;flex-wrap:wrap;color:#5F6385;font-size:.85rem}.to-meta span{display:inline-flex;align-items:center;gap:.35rem}
.to-skills{display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.2rem}.to-skills i{font-style:normal;font-size:.74rem;font-weight:600;padding:.2rem .6rem;border-radius:999px;background:var(--s);color:#14173A}
.to-end{position:relative;display:grid;place-content:center;justify-items:center;gap:.35rem;padding:1rem;border-left:2px dashed rgba(20,23,58,.14);text-align:center}
.to-end::before,.to-end::after{content:'';position:absolute;left:-.8rem;width:1.5rem;height:1.5rem;border-radius:50%;background:#F4F4FB;border:1px solid rgba(20,23,58,.09)}
.to-end::before{top:-.8rem}.to-end::after{bottom:-.8rem}
.to-end b{font:400 3rem/1 'Instrument Serif',serif;color:#14173A}.to-end small{color:#5F6385;font-size:.72rem;margin-top:-.3rem}
.to-del{display:inline-flex;align-items:center;gap:.3rem;margin-top:.3rem;border:0;background:none;color:#C2415A;font:600 .74rem Inter;cursor:pointer}.to-del:hover{text-decoration:underline}
.to-build{display:grid;grid-template-columns:1.2fr 1fr;gap:1.2rem;align-items:start}
.to-form{padding:1.6rem;display:grid;grid-template-columns:1fr 1fr;gap:1rem}.to-wide{grid-column:1/-1}
.to-live{position:sticky;top:1.5rem}.to-live .to-ticket{grid-template-columns:5.5rem 1fr;transform:rotate(-1.5deg)}.to-live .to-end{display:none}
.to-live-l{margin:0 0 .7rem;font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#E9A12B}
.to-live-n{font-size:.82rem;color:#8B8DA8;margin:.8rem 0 0}
@media(max-width:1000px){.to-build{grid-template-columns:1fr}.to-live{position:static}}
@media(max-width:700px){.to-ticket{grid-template-columns:4.5rem 1fr}.to-stub span{font-size:3rem}.to-end{grid-column:1/-1;grid-template-columns:auto auto auto auto;justify-content:space-between;border-left:0;border-top:2px dashed rgba(20,23,58,.14);align-items:center;padding:.8rem 1rem}.to-end::before,.to-end::after{top:-.8rem;bottom:auto}.to-end::before{left:-.8rem}.to-end::after{left:auto;right:-.8rem}.to-form{grid-template-columns:1fr}}
`;
