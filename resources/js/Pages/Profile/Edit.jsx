import { useRef, useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Avatar } from '@/Components/UI';
import { AX_CSS, Backdrop, FONTS, Fade, INK, useTilt } from '@/Components/AdminKit';

const ROLE_BG = { student: '#C9F0EA', teacher: '#FFC857', admin: '#FFD3DC' };

function Field({ id, label, error, children }) {
    return (
        <div className="pf-field">
            <label htmlFor={id}>{label}</label>
            {children}
            {error && <p className="err" role="alert">{error}</p>}
        </div>
    );
}

function Saved({ show }) {
    return show ? <span className="pf-saved"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" /></svg>Saved</span> : null;
}

export default function Edit({ memberSince }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const [tab, setTab] = useState('details');
    const tilt = useTilt(7);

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

    const tabs = [['details', 'Details'], ['password', 'Password'], ['danger', 'Delete account']];

    return (
        <AppLayout title="Your profile" bare backdrop={<Backdrop />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{AX_CSS}{CSS}</style>

            <div className="ax">
                <Fade><p className="ax-eye"><span>Account</span>Your profile</p></Fade>

                <div className="pf-grid">
                    <Fade delay={60}>
                        <aside {...tilt} className="pf-card">
                            <span className="glow" aria-hidden="true" />
                            <div className="photo">
                                <i className="halo" aria-hidden="true" />
                                <Avatar name={user.name} src={user.avatar} alt={user.name + ' profile photo'} size="h-36 w-36" className={`pf-av${uploading ? ' busy' : ''}`} />
                                <button type="button" className="cam" onClick={() => fileRef.current?.click()} aria-label="Change photo">
                                    <svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
                                </button>
                            </div>
                            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={pickPhoto} aria-label="Choose a photo" />

                            <h1>{user.name}</h1>
                            <p className="mail">{user.email}</p>
                            <div className="meta">
                                <span className="tag" style={{ background: ROLE_BG[user.role] || '#E0E3FF', color: INK }}>{user.role}</span>
                                {memberSince && <small>Member since {memberSince}</small>}
                            </div>

                            <div className="btns">
                                <button type="button" className="ax-btn hot sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                                    {uploading ? 'Uploading…' : user.avatar ? 'Change photo' : 'Upload a photo'}
                                </button>
                                {user.avatar && <button type="button" className="ax-btn sm ghost light" onClick={removePhoto}>Remove</button>}
                            </div>
                            <p className="hint">JPG, PNG or WebP, up to 2 MB.</p>
                            {photoError && <p className="err" role="alert">{photoError}</p>}
                        </aside>
                    </Fade>

                    <Fade delay={120}>
                        <section className="pf-main">
                            <div className="pf-tabs" role="tablist" aria-label="Profile sections">
                                {tabs.map(([k, label]) => <button type="button" key={k} role="tab" aria-selected={tab === k} className={`${tab === k ? 'on' : ''}${k === 'danger' ? ' dg' : ''}`} onClick={() => setTab(k)}>{label}</button>)}
                            </div>

                            {tab === 'details' && (
                                <form key="d" onSubmit={saveInfo} className="pf-panel">
                                    <h2>Personal information</h2>
                                    <p className="sub">Your name appears on your courses, reviews and applications.</p>
                                    <Field id="name" label="Name" error={info.errors.name}>
                                        <input id="name" className="pf-in" value={info.data.name} required autoComplete="name" onChange={(e) => info.setData('name', e.target.value)} />
                                    </Field>
                                    <Field id="email" label="Email" error={info.errors.email}>
                                        <input id="email" type="email" className="pf-in" value={info.data.email} required autoComplete="username" onChange={(e) => info.setData('email', e.target.value)} />
                                    </Field>
                                    <div className="acts"><button className="ax-btn hot" disabled={info.processing}>Save changes <i>→</i></button><Saved show={info.recentlySuccessful} /></div>
                                </form>
                            )}

                            {tab === 'password' && (
                                <form key="p" onSubmit={savePassword} className="pf-panel">
                                    <h2>Password</h2>
                                    <p className="sub">Use a long, random password to keep your account safe.</p>
                                    <Field id="current_password" label="Current password" error={pwdError('current_password')}>
                                        <input id="current_password" type="password" className="pf-in" value={pwd.data.current_password} autoComplete="current-password" onChange={(e) => pwd.setData('current_password', e.target.value)} />
                                    </Field>
                                    <div className="two">
                                        <Field id="new_password" label="New password" error={pwdError('password')}>
                                            <input id="new_password" type="password" className="pf-in" value={pwd.data.password} autoComplete="new-password" onChange={(e) => pwd.setData('password', e.target.value)} />
                                        </Field>
                                        <Field id="password_confirmation" label="Confirm new password" error={pwdError('password_confirmation')}>
                                            <input id="password_confirmation" type="password" className="pf-in" value={pwd.data.password_confirmation} autoComplete="new-password" onChange={(e) => pwd.setData('password_confirmation', e.target.value)} />
                                        </Field>
                                    </div>
                                    <div className="acts"><button className="ax-btn hot" disabled={pwd.processing}>Update password <i>→</i></button><Saved show={pwd.recentlySuccessful} /></div>
                                </form>
                            )}

                            {tab === 'danger' && (
                                <div key="x" className="pf-panel danger">
                                    <h2>Delete account</h2>
                                    <p className="sub">This removes your account and your data for good. Download anything you need first.</p>
                                    {!confirming ? (
                                        <button type="button" className="ax-btn sm dng" onClick={() => setConfirming(true)}>Delete my account</button>
                                    ) : (
                                        <form onSubmit={deleteAccount}>
                                            <Field id="delete_password" label="Type your password to confirm" error={del.errors.password}>
                                                <input id="delete_password" type="password" className="pf-in" value={del.data.password} autoFocus onChange={(e) => del.setData('password', e.target.value)} />
                                            </Field>
                                            <div className="acts">
                                                <button className="ax-btn sm dng solid" disabled={del.processing}>Yes, delete everything</button>
                                                <button type="button" className="ax-btn sm ghost" onClick={() => { setConfirming(false); del.reset(); del.clearErrors(); }}>Cancel</button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            )}
                        </section>
                    </Fade>
                </div>
            </div>
        </AppLayout>
    );
}

const CSS = `
.ax-btn.sm{padding:.55rem .95rem;font-size:.85rem;border-radius:.65rem}
.ax-btn.ghost{background:transparent;color:${INK};box-shadow:inset 0 0 0 1.5px rgba(20,23,58,.35)}.ax-btn.ghost:hover{background:${INK};color:#FBF6EA}
.ax-btn.ghost.light{color:#FBF6EA;box-shadow:inset 0 0 0 1.5px rgba(251,246,234,.5)}.ax-btn.ghost.light:hover{background:#FBF6EA;color:${INK}}
.ax-btn.dng{background:transparent;color:#C2415A;box-shadow:inset 0 0 0 1.5px rgba(194,65,90,.7)}.ax-btn.dng:hover,.ax-btn.dng.solid{background:#C2415A;color:#fff}
.ax-btn:disabled{opacity:.5;cursor:not-allowed;transform:none}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
.pf-grid{display:grid;grid-template-columns:minmax(0,22rem) minmax(0,1fr);gap:1.4rem;align-items:start;margin-top:.5rem;padding-bottom:2rem}
.pf-grid>*{min-width:0}
.pf-card{--rx:0deg;--ry:0deg;--mx:50%;--my:50%;position:sticky;top:1.2rem;overflow:hidden;display:grid;justify-items:center;text-align:center;gap:.2rem;padding:2rem 1.6rem 1.6rem;border-radius:1.5rem;background:${INK};color:#FBF6EA;transform:perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .2s ease-out}
.pf-card .glow{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(14rem circle at var(--mx) var(--my),rgba(106,99,245,.45),transparent 60%)}.pf-card:hover .glow{opacity:1}
.pf-card .photo{position:relative;width:9rem;height:9rem;margin-bottom:1rem}
.pf-card .halo{position:absolute;inset:-.7rem;border-radius:50%;background:conic-gradient(from 0deg,#FFC857,#4B45E8,#2EC4B6,#FF8FA3,#FFC857);animation:pf-spin 8s linear infinite;-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px))}
@keyframes pf-spin{to{transform:rotate(360deg)}}
.pf-card .pf-av{position:relative;font-size:2.8rem;border:4px solid ${INK};background:#FFE29A;color:${INK}}.pf-card .pf-av.busy{opacity:.5}
.pf-card .cam{position:absolute;right:-.2rem;bottom:.1rem;display:grid;place-items:center;width:2.6rem;height:2.6rem;border:3px solid ${INK};border-radius:50%;background:#FFC857;color:${INK};cursor:pointer;transition:transform .2s}.pf-card .cam:hover{transform:scale(1.12) rotate(-8deg)}
.pf-card .cam svg{width:1.2rem;height:1.2rem;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.pf-card h1{margin:0;font:400 2.24rem/1.05 'Instrument Serif',Georgia,serif;letter-spacing:-.02em;overflow-wrap:anywhere}
.pf-card .mail{margin:.2rem 0 .6rem;font:400 .8rem 'JetBrains Mono',ui-monospace,monospace;color:#C4C9E6;overflow-wrap:anywhere}
.pf-card .meta{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;justify-content:center}.pf-card .tag{padding:.2rem .65rem;border-radius:.4rem;font:500 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}.pf-card .meta small{font:400 .75rem 'JetBrains Mono',ui-monospace,monospace;color:#C4C9E6}
.pf-card .btns{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin-top:1.2rem}.pf-card .hint{margin:.6rem 0 0;font-size:.75rem;color:#C4C9E6}
.pf-card .err{margin:.4rem 0 0;color:#FF8FA3;font-size:.85rem}
.pf-tabs{display:inline-flex;flex-wrap:wrap;padding:.25rem;border-radius:.9rem;background:rgba(20,23,58,.08);margin-bottom:1rem}
.pf-tabs button{border:0;background:transparent;padding:.6rem 1.1rem;border-radius:.65rem;font:600 .88rem Inter,ui-sans-serif,system-ui,sans-serif;color:#484E76;cursor:pointer;transition:.2s}
.pf-tabs button.on{background:${INK};color:#FBF6EA}.pf-tabs button.dg.on{background:#C2415A}
.pf-panel{padding:1.8rem;border-radius:1.4rem;background:#fff;border:1px solid rgba(20,23,58,.12);animation:pf-in .45s cubic-bezier(.2,.9,.25,1) both}
@keyframes pf-in{from{opacity:0;transform:translateY(14px) rotateX(-6deg)}}
.pf-panel.danger{border:2px dashed rgba(194,65,90,.55);background:#FFF7F9}
.pf-panel h2{margin:0;font:400 clamp(2.12rem,4.72vw,3.07rem)/1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}
.pf-panel .sub{margin:.5rem 0 1.4rem;max-width:30rem;color:#484E76;line-height:1.5}
.pf-panel form,.pf-panel .acts{max-width:36rem}
.pf-field{margin-bottom:1rem}.pf-field label{display:block;margin-bottom:.35rem;font:500 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:#5A5E80}
.pf-in{width:100%;border:1.5px solid rgba(20,23,58,.2);border-radius:.8rem;background:#FFFDF6;padding:.8rem 1rem;font:500 .95rem Inter,ui-sans-serif,system-ui,sans-serif;color:${INK};transition:.2s}
.pf-in:focus{outline:none;border-color:${INK};box-shadow:0 0 0 4px rgba(255,200,87,.55)}
.pf-field .err{margin:.3rem 0 0;font-size:.85rem;color:#C2415A}
.pf-panel .two{display:grid;grid-template-columns:1fr 1fr;gap:0 1rem}
.pf-panel .acts{display:flex;flex-wrap:wrap;align-items:center;gap:.8rem;margin-top:.6rem}
.pf-saved{display:inline-flex;align-items:center;gap:.4rem;font-weight:700;color:#0F7A71;animation:pf-pop .4s cubic-bezier(.2,1.4,.4,1)}.pf-saved svg{width:1.1rem;height:1.1rem;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
@keyframes pf-pop{from{opacity:0;transform:scale(.6)}}
@media(max-width:900px){.pf-grid{grid-template-columns:1fr}.pf-card{position:relative;top:0}.pf-panel .two{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.pf-card .halo,.pf-panel,.pf-saved{animation:none}}
`;
