import { useRef, useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { AX_CSS, Backdrop, FONTS, Fade, INK } from '@/Components/AdminKit';
import IdCard, { scorePassword } from '@/Components/IdCard';

function Field({ id, label, error, children }) {
    return (
        <div className="pf-field">
            <label htmlFor={id}>{label}</label>
            {children}
            {error && <p className="err" role="alert">{error}</p>}
        </div>
    );
}

function Meter({ value }) {
    if (!value) return null;
    const [score, word] = scorePassword(value);
    return <p className="pf-meter" data-s={score}><i /><i /><i /><i /><span>{word}</span></p>;
}

function Saved({ show }) {
    return show ? <span className="pf-saved"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" /></svg>Saved</span> : null;
}

export default function Edit({ memberSince }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const [secret, setSecret] = useState(false);

    /* Photo */
    const fileRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [photoError, setPhotoError] = useState('');
    const pickPhoto = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setPhotoError('');
        router.post(route('profile.avatar.update'), { avatar: file }, {
            forceFormData: true,
            preserveScroll: true,
            onStart: () => setUploading(true),
            onError: (errs) => setPhotoError(errs.avatar || 'The photo could not be uploaded.'),
            onFinish: () => { setUploading(false); if (fileRef.current) fileRef.current.value = ''; },
        });
    };
    const removePhoto = () => { setPhotoError(''); router.delete(route('profile.avatar.destroy'), { preserveScroll: true }); };

    /* Information */
    const info = useForm({ name: user.name, email: user.email });
    const saveInfo = (e) => { e.preventDefault(); info.patch(route('profile.update'), { preserveScroll: true }); };

    /* Password */
    const pwd = useForm({ current_password: '', password: '', password_confirmation: '' });
    const pwdError = (key) => pwd.errors[key] || pwd.errors.updatePassword?.[key];
    const savePassword = (e) => {
        e.preventDefault();
        pwd.put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => pwd.reset(),
            onError: () => pwd.reset('password', 'password_confirmation'),
        });
    };

    /* Delete */
    const [confirming, setConfirming] = useState(false);
    const del = useForm({ password: '' });
    const deleteAccount = (e) => { e.preventDefault(); del.delete(route('profile.destroy'), { preserveScroll: true, onFinish: () => del.reset() }); };

    const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    return (
        <AppLayout title="Your profile" bare backdrop={<Backdrop />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{AX_CSS}{CSS}</style>

            <div className="ax">
                <Fade>
                    <header className="pf-hero" data-dark="1">
                        <span className="rules" aria-hidden="true" />
                        <div className="pf-hang">
                            <IdCard role={user.role} name={info.data.name} email={info.data.email} photo={user.avatar} since={memberSince}
                                back={secret} password={pwd.data.password} showStrength busy={uploading} backTitle="New password"
                                match={pwd.data.password_confirmation ? pwd.data.password === pwd.data.password_confirmation : undefined} />
                        </div>
                        <div className="pf-intro">
                            <p className="eye">Your profile</p>
                            <h1>This is <em>you.</em></h1>
                            <p className="lead">Your pass updates as you edit. Drag it to swing it, click it to flip it.</p>

                            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={pickPhoto} aria-label="Choose a photo" />
                            <div className="btns">
                                <button type="button" className="pf-btn gold" onClick={() => fileRef.current?.click()} disabled={uploading}>
                                    {uploading ? 'Uploading…' : user.avatar ? 'Change photo' : 'Upload a photo'}
                                </button>
                                {user.avatar && <button type="button" className="pf-btn line" onClick={removePhoto}>Remove photo</button>}
                            </div>
                            <p className="hint">JPG, PNG or WebP, up to 2 MB.</p>
                            {photoError && <p className="err" role="alert">{photoError}</p>}

                            <nav className="pf-jump" aria-label="Profile sections">
                                {[['pf-details', 'Details'], ['pf-password', 'Password'], ['pf-danger', 'Delete account']].map(([id, label]) => (
                                    <button type="button" key={id} onClick={() => jump(id)}>{label}<i aria-hidden="true">↓</i></button>
                                ))}
                            </nav>
                        </div>
                    </header>
                </Fade>

                <Fade delay={80}>
                    <section id="pf-details" className="pf-row">
                        <div className="pf-head"><span>01</span><h2>Your details</h2><p>Your name appears on your courses, reviews and applications.</p></div>
                        <form onSubmit={saveInfo} className="pf-panel">
                            <div className="two">
                                <Field id="name" label="Name" error={info.errors.name}>
                                    <input id="name" className="pf-in" value={info.data.name} required autoComplete="name" onFocus={() => setSecret(false)} onChange={(e) => info.setData('name', e.target.value)} />
                                </Field>
                                <Field id="email" label="Email" error={info.errors.email}>
                                    <input id="email" type="email" className="pf-in" value={info.data.email} required autoComplete="username" onFocus={() => setSecret(false)} onChange={(e) => info.setData('email', e.target.value)} />
                                </Field>
                            </div>
                            <div className="acts"><button className="pf-btn solid" disabled={info.processing}>Save changes</button><Saved show={info.recentlySuccessful} /></div>
                        </form>
                    </section>
                </Fade>

                <Fade delay={120}>
                    <section id="pf-password" className="pf-row">
                        <div className="pf-head"><span>02</span><h2>Password</h2><p>Long and random is best. Your pass rates it on the back as you type.</p></div>
                        <form onSubmit={savePassword} className="pf-panel"
                            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setSecret(false); }}>
                            <Field id="current_password" label="Current password" error={pwdError('current_password')}>
                                <input id="current_password" type="password" className="pf-in" value={pwd.data.current_password} autoComplete="current-password" onChange={(e) => pwd.setData('current_password', e.target.value)} />
                            </Field>
                            <div className="two">
                                <Field id="new_password" label="New password" error={pwdError('password')}>
                                    <input id="new_password" type="password" className="pf-in" value={pwd.data.password} autoComplete="new-password" onFocus={() => setSecret(true)} onChange={(e) => pwd.setData('password', e.target.value)} />
                                </Field>
                                <Field id="password_confirmation" label="Confirm new password" error={pwdError('password_confirmation')}>
                                    <input id="password_confirmation" type="password" className="pf-in" value={pwd.data.password_confirmation} autoComplete="new-password" onFocus={() => setSecret(true)} onChange={(e) => pwd.setData('password_confirmation', e.target.value)} />
                                </Field>
                            </div>
                            <Meter value={pwd.data.password} />
                            <div className="acts"><button className="pf-btn solid" disabled={pwd.processing}>Update password</button><Saved show={pwd.recentlySuccessful} /></div>
                        </form>
                    </section>
                </Fade>

                <Fade delay={160}>
                    <section id="pf-danger" className="pf-row">
                        <div className="pf-head"><span className="red">03</span><h2>Delete account</h2><p>This removes your account and your data for good. Download anything you need first.</p></div>
                        <div className="pf-panel danger">
                            {!confirming ? (
                                <button type="button" className="pf-btn red" onClick={() => setConfirming(true)}>Delete my account</button>
                            ) : (
                                <form onSubmit={deleteAccount}>
                                    <Field id="delete_password" label="Type your password to confirm" error={del.errors.password}>
                                        <input id="delete_password" type="password" className="pf-in" value={del.data.password} autoFocus onChange={(e) => del.setData('password', e.target.value)} />
                                    </Field>
                                    <div className="acts">
                                        <button className="pf-btn red full" disabled={del.processing}>Yes, delete everything</button>
                                        <button type="button" className="pf-btn plain" onClick={() => { setConfirming(false); del.reset(); del.clearErrors(); }}>Cancel</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </section>
                </Fade>
            </div>
        </AppLayout>
    );
}

const CSS = `
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
.pf-hero{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:minmax(0,24rem) minmax(0,1fr);align-items:center;gap:1rem 2rem;padding:0 2.4rem 0 1rem;border-radius:2rem;color:#fff;background:radial-gradient(100% 120% at 20% 0%,#2A2F80 0%,#11153A 60%)}
.pf-hero .rules{position:absolute;inset:0;z-index:-1;background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);background-size:44px 44px;-webkit-mask-image:radial-gradient(90% 90% at 30% 30%,#000,transparent);mask-image:radial-gradient(90% 90% at 30% 30%,#000,transparent)}
.pf-hang{--strap:48px;align-self:start;padding-bottom:2.2rem}
.pf-intro{min-width:0;padding:2rem 0}
.pf-intro .eye{margin:0;font:600 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#FFC857}
.pf-intro h1{margin:.5rem 0 0;font:400 clamp(3rem,6vw,5rem)/.95 'Instrument Serif',Georgia,serif;letter-spacing:-.025em}.pf-intro h1 em{color:#FFC857}
.pf-intro .lead{max-width:26rem;margin:.9rem 0 0;line-height:1.55;color:#D3D6F0}
.pf-intro .btns{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.4rem}
.pf-intro .hint{margin:.6rem 0 0;font-size:.76rem;color:#B9BEE0}.pf-intro .err{margin:.4rem 0 0;color:#FF8FA3;font-size:.85rem}
.pf-jump{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:1.8rem;padding-top:1.2rem;border-top:1px solid rgba(255,255,255,.16)}
.pf-jump button{display:inline-flex;gap:.6rem;padding:.5rem .9rem;border:0;border-radius:99px;background:rgba(255,255,255,.1);color:#fff;font-size:.82rem;font-weight:600;cursor:pointer;transition:background .2s}.pf-jump button:hover{background:rgba(255,255,255,.22)}.pf-jump i{font-style:normal;color:#FFC857}
.pf-btn{padding:.7rem 1.3rem;border:0;border-radius:99px;font:700 .88rem Inter,ui-sans-serif,system-ui,sans-serif;cursor:pointer;transition:transform .2s,box-shadow .2s}
.pf-btn:hover:not(:disabled){transform:translateY(-2px)}.pf-btn:disabled{opacity:.55;cursor:wait}
.pf-btn.gold{background:#FFC857;color:#4A2F00}
.pf-btn.line{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45)}
.pf-btn.solid{background:#4B45E8;color:#fff}
.pf-btn.red{background:transparent;color:#C2415A;box-shadow:inset 0 0 0 1.5px #C2415A}.pf-btn.red.full{background:#C2415A;color:#fff}
.pf-btn.plain{background:transparent;color:#5A5E80}
.pf-row{display:grid;grid-template-columns:minmax(0,17rem) minmax(0,1fr);gap:1rem 2rem;padding:2.4rem 0;border-bottom:1px solid rgba(20,23,58,.12);scroll-margin-top:1rem}
.pf-row:last-child{border-bottom:0}
.pf-head span{display:inline-block;padding:.15rem .55rem;border-radius:99px;background:#4B45E8;color:#fff;font:600 .68rem 'JetBrains Mono',ui-monospace,monospace}.pf-head span.red{background:#C2415A}
.pf-head h2{margin:.6rem 0 0;font:400 2.3rem/1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}
.pf-head p{margin:.5rem 0 0;font-size:.88rem;line-height:1.5;color:#5A5E80}
.pf-panel{min-width:0;align-self:start;padding:1.6rem;border-radius:1.4rem;background:#fff;border:1px solid rgba(20,23,58,.1)}
.pf-panel.danger{border:2px dashed rgba(194,65,90,.55);background:#FFF7F9}
.pf-field{margin-bottom:1rem}.pf-field label{display:block;margin-bottom:.35rem;font:600 .68rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#5A5E80}
.pf-in{width:100%;border:0;border-bottom:2px solid rgba(20,23,58,.2);border-radius:.8rem .8rem .2rem .2rem;background:#F5F4FB;padding:.8rem 1rem;font:500 .95rem Inter,ui-sans-serif,system-ui,sans-serif;color:${INK};transition:.2s}
.pf-in:focus{outline:none;border-bottom-color:#4B45E8;box-shadow:0 8px 20px -12px rgba(75,69,232,.6)}
.pf-field .err{margin:.3rem 0 0;font-size:.85rem;color:#C2415A}
.pf-panel .two{display:grid;grid-template-columns:1fr 1fr;gap:0 1rem}
.pf-panel .acts{display:flex;flex-wrap:wrap;align-items:center;gap:.8rem;margin-top:.4rem}
.pf-meter{display:flex;align-items:center;gap:.35rem;margin:0 0 1rem}
.pf-meter i{width:2.6rem;height:6px;border-radius:6px;background:rgba(20,23,58,.14)}
.pf-meter span{margin-left:.5rem;font-size:.8rem;color:#5A5E80}
.pf-meter[data-s="1"] i:nth-child(-n+1){background:#C2415A}.pf-meter[data-s="2"] i:nth-child(-n+2){background:#E09B12}
.pf-meter[data-s="3"] i:nth-child(-n+3){background:#0F766E}.pf-meter[data-s="4"] i{background:#0F766E}
.pf-saved{display:inline-flex;align-items:center;gap:.4rem;font-weight:700;color:#0F7A71;animation:pf-pop .4s cubic-bezier(.2,1.4,.4,1)}.pf-saved svg{width:1.1rem;height:1.1rem;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
@keyframes pf-pop{from{opacity:0;transform:scale(.6)}}
html[data-theme="dark"] .pf-btn.gold{background:#FFC857 !important;color:#4A2F00 !important}
html[data-theme="dark"] .pf-jump button{background:rgba(255,255,255,.12) !important}
@media(max-width:900px){.pf-hero{grid-template-columns:1fr;padding:0 1.2rem;text-align:center}.pf-hang{--strap:28px;zoom:.78;padding-bottom:0}.pf-intro{padding:1.4rem 0 1.6rem}.pf-intro .lead{margin-inline:auto}.pf-intro .btns,.pf-jump{justify-content:center}.pf-row{grid-template-columns:1fr;padding:1.8rem 0}.pf-panel .two{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.pf-saved{animation:none}}
`;
