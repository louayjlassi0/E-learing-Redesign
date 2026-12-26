import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Head, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { CountUp } from '@/Components/StudentKit';
import { ADM_CSS, Hero, ROLE } from '@/Components/AdminUI';
import { Ring, Scenery, Ticker } from '@/Components/AdminScenery';
import { A3_CSS, Cap } from '@/Components/Art3D';
import { AX_CSS, Backdrop, FONTS, Fade, INK } from '@/Components/AdminKit';

const ROLES = ['student', 'teacher', 'admin'];
const ROLE_NOTE = { student: 'Learn and apply', teacher: 'Teach and post offers', admin: 'Review and manage' };
const initials = (n) => (n || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

/* A small version of the Stepwise ID card. Colours are inline and saturated, so they match in both themes. */
function Pass({ user, preview, children }) {
    const r = ROLE[user.role] || ROLE.student;
    const off = user.status && user.status !== 'active';
    return (
        <article className={`pu-pass${off ? ' off' : ''}${preview ? ' preview' : ''}`}>
            <div className="face" data-sw-keep="1" style={{ background: `linear-gradient(160deg,${r.c1},${r.c2})` }}>
                <i className="slot" />
                <span className="role">{r.label}</span>
                <span className="ph">{user.avatar ? <img src={user.avatar} alt="" /> : initials(user.name)}</span>
                <b className="nm">{user.name || 'New user'}</b>
                <small className="ml">{user.email || 'email@example.com'}</small>
                {off && <span className="stamp">Suspended</span>}
            </div>
            {children}
        </article>
    );
}

export default function Users({ users }) {
    const { data, setData, post, processing, errors, reset } = useForm({ name: '', email: '', role: 'student' });
    const [q, setQ] = useState('');
    const [role, setRole] = useState('all');
    const [open, setOpen] = useState(false);
    const [view, setView] = useState('passes');
    const search = useRef(null);

    const hasErrors = Object.keys(errors).length > 0;
    useEffect(() => { if (hasErrors) setOpen(true); }, [hasErrors]);
    useEffect(() => {
        const key = (e) => {
            if (e.key === 'Escape') setOpen(false);
            if (e.target.closest?.('input,textarea,select') || e.metaKey || e.ctrlKey) return;
            if (e.key === '/') { e.preventDefault(); search.current?.focus(); }
            if (e.key.toLowerCase() === 'n') { e.preventDefault(); setOpen(true); }
        };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, []);

    const submit = (e) => { e.preventDefault(); post(route('admin.users.store'), { preserveScroll: true, onSuccess: () => { reset(); setOpen(false); } }); };
    const toggle = (u) => router.patch(route('admin.users.toggle', u.id), {}, { preserveScroll: true });
    const remove = (u) => { if (confirm(`Delete ${u.name}?`)) router.delete(route('admin.users.destroy', u.id), { preserveScroll: true }); };

    const counts = useMemo(() => Object.fromEntries(ROLES.map((r) => [r, users.filter((u) => u.role === r).length])), [users]);
    const suspended = users.filter((u) => u.status !== 'active').length;
    const photos = users.filter((u) => u.avatar).length;
    const shown = users.filter((u) => (role === 'all' || u.role === role) && `${u.name} ${u.email}`.toLowerCase().includes(q.trim().toLowerCase()));


    return (
        <AppLayout title="Users" bare backdrop={<><Backdrop /><Scenery /></>}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{AX_CSS}{ADM_CSS}{A3_CSS}{CSS}</style>

            <div className="ax">
                <Fade>
                    <Hero eyebrow="Admin · People" title="Everyone on" accent="Stepwise."
                        text={<>Create accounts and suspend access when needed.{suspended > 0 && <> <b>{suspended} suspended.</b></>}</>}
                        side={(
                            <div className="pu-counts">
                                {ROLES.map((r) => (
                                    <button type="button" key={r} data-sw-keep="1" aria-pressed={role === r} className={role === r ? 'on' : ''}
                                        style={{ background: `linear-gradient(160deg,${ROLE[r].c1},${ROLE[r].c2})` }} onClick={() => setRole(role === r ? 'all' : r)}>
                                        <b><CountUp value={counts[r]} /></b><span>{ROLE[r].many}</span>
                                    </button>
                                ))}
                            </div>
                        )}>
                        <button type="button" className="adm-btn gold pu-add" onClick={() => setOpen(true)}>+ Add a user <kbd>N</kbd></button>
                    </Hero>
                </Fade>

                <div className="pu-extra">
                    <Ticker items={users.slice(0, 14).map((u) => `${u.name} · ${u.role}`)} />
                    <div className="adm-tiles">
                        <div className="adm-tile">
                            <div><small>Active accounts</small><strong>{users.length - suspended}</strong><p>{suspended ? `${suspended} suspended` : 'Nobody is suspended'}</p></div>
                            <Ring part={users.length - suspended} whole={users.length} tone="#1FA396" />
                        </div>
                        <div className="adm-tile">
                            <div><small>With a photo</small><strong>{photos}</strong><p>of {users.length} accounts</p></div>
                            <Ring part={photos} whole={users.length} tone="#4B45E8" />
                        </div>
                        <div className="adm-tile">
                            <div><small>Students per teacher</small><strong>{counts.teacher ? (counts.student / counts.teacher).toFixed(1).replace(/\.0$/, '') : '0'}</strong><p>{counts.student} students, {counts.teacher} teachers</p></div>
                            <div className="art" aria-hidden="true"><Cap /></div>
                        </div>
                    </div>
                </div>

                <div className="pu-tools">
                    <input ref={search} className="pu-in" type="search" aria-label="Search users" placeholder="Search by name or email  ( / )" value={q} onChange={(e) => setQ(e.target.value)} />
                    <div className="pu-seg" role="tablist" aria-label="Filter by role">
                        {['all', ...ROLES].map((r) => <button type="button" key={r} role="tab" aria-selected={role === r} className={role === r ? 'on' : ''} onClick={() => setRole(r)}>{r}</button>)}
                    </div>
                    <div className="pu-seg" aria-label="Layout">
                        {['passes', 'list'].map((v) => <button type="button" key={v} aria-pressed={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{v}</button>)}
                    </div>
                </div>
                <p className="pu-found">Showing <b>{shown.length}</b> of {users.length} accounts</p>

                {shown.length ? (
                    <ul className={`pu-wall ${view}`}>
                        {shown.map((u, i) => (
                            <li key={u.id} style={{ '--i': Math.min(i, 14) }}>
                                <Pass user={u}>
                                    <div className="acts">
                                        {u.isMe ? <em>This is you</em> : (<>
                                            <button type="button" className="adm-btn line" onClick={() => toggle(u)}>{u.status === 'active' ? 'Suspend' : 'Reactivate'}</button>
                                            <button type="button" className="adm-btn line del" onClick={() => remove(u)} aria-label={`Delete ${u.name}`}>Delete</button>
                                        </>)}
                                    </div>
                                </Pass>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="adm-empty"><b>No one found</b>Try another name, or clear the role filter.</div>
                )}
            </div>

            {createPortal(<div className={`pu-drawer${open ? ' open' : ''}`} aria-hidden={!open}>
                <div className="scrim" onClick={() => setOpen(false)} />
                <form onSubmit={submit} className="panel" aria-label="Add a user">
                    <header><h2>Add a user</h2><button type="button" onClick={() => setOpen(false)} aria-label="Close" tabIndex={open ? 0 : -1}>Esc</button></header>
                    <Pass user={data} preview />
                    <label htmlFor="name">Full name</label>
                    <input id="name" className="pu-in" value={data.name} required tabIndex={open ? 0 : -1} onChange={(e) => setData('name', e.target.value)} />
                    {errors.name && <p className="err">{errors.name}</p>}
                    <label htmlFor="email">Email</label>
                    <input id="email" type="email" className="pu-in" value={data.email} required tabIndex={open ? 0 : -1} onChange={(e) => setData('email', e.target.value)} />
                    {errors.email && <p className="err">{errors.email}</p>}
                    <span className="lab">Role</span>
                    <div className="rl" role="radiogroup" aria-label="Role">
                        {ROLES.map((r) => (
                            <button type="button" key={r} role="radio" aria-checked={data.role === r} className={data.role === r ? 'on' : ''} style={{ '--c': ROLE[r].c1 }} tabIndex={open ? 0 : -1} onClick={() => setData('role', r)}>
                                <b>{r}</b><small>{ROLE_NOTE[r]}</small>
                            </button>
                        ))}
                    </div>
                    {errors.role && <p className="err">{errors.role}</p>}
                    <button className="adm-btn solid go" disabled={processing} tabIndex={open ? 0 : -1}>{processing ? 'Adding…' : 'Add user'}</button>
                </form>
            </div>, document.body)}
        </AppLayout>
    );
}

const CSS = `
.adm-hero .lead b{color:#FF8FA3}
.pu-add{margin-top:1.4rem}.ax .pu-add kbd{background:transparent !important;color:inherit;padding:0 .35rem;border-radius:.3rem;border:1px solid currentColor;font:500 .66rem 'JetBrains Mono',monospace}
.pu-counts{display:flex;gap:.8rem;padding:.6rem 0}
.pu-counts button{display:grid;align-content:end;gap:.2rem;width:8rem;height:10.5rem;padding:1rem;border:0;border-radius:1.3rem;color:#fff;text-align:left;cursor:pointer;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.2);transition:transform .35s cubic-bezier(.3,1.4,.4,1),box-shadow .25s}
.pu-counts button:nth-child(1){transform:rotate(-5deg)}.pu-counts button:nth-child(2){transform:translateY(-10px)}.pu-counts button:nth-child(3){transform:rotate(5deg)}
.pu-counts button:hover,.pu-counts button.on{transform:translateY(-14px) rotate(0)}.pu-counts button.on{box-shadow:0 0 0 3px #FFC857}
.pu-counts b{font:400 3.6rem/1 'Instrument Serif',Georgia,serif}.pu-counts button>span:last-child{font:600 .64rem 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase}
.pu-extra{display:grid;gap:1.2rem;margin-top:1.2rem}.pu-extra>*{min-width:0}
.pu-tools{display:flex;flex-wrap:wrap;gap:.7rem;margin:1.3rem 0 .7rem}
.pu-in{width:100%;border:1.5px solid rgba(20,23,58,.16);border-radius:99px;background:#fff;padding:.75rem 1.2rem;font:500 .93rem Inter,ui-sans-serif,system-ui,sans-serif;color:${INK}}.pu-in:focus{outline:none;border-color:#4B45E8;box-shadow:0 0 0 4px rgba(75,69,232,.18)}
.pu-tools .pu-in{flex:1 1 14rem;width:auto}
.pu-seg{display:flex;padding:.25rem;border-radius:99px;background:rgba(20,23,58,.08)}.pu-seg button{border:0;background:transparent;padding:.5rem .95rem;border-radius:99px;font:600 .82rem Inter,sans-serif;text-transform:capitalize;color:#484E76;cursor:pointer}.pu-seg button.on{background:#4B45E8;color:#fff}
.pu-found{margin:0 0 1rem;font-size:.82rem;color:#5A5E80}
.pu-wall{list-style:none;margin:0;padding:0;display:grid;gap:1.3rem;grid-template-columns:repeat(auto-fill,minmax(14rem,1fr))}
.pu-wall>li{min-width:0;animation:pu-in .6s calc(var(--i) * 50ms) cubic-bezier(.2,.9,.25,1) both}
@keyframes pu-in{from{opacity:0;transform:translateY(24px) rotate(-2deg)}}
.pu-pass{height:100%;display:flex;flex-direction:column;gap:.7rem}
.pu-pass .face{position:relative;overflow:hidden;display:grid;justify-items:center;text-align:center;padding:1.7rem 1rem 1.3rem;border-radius:1.4rem;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.2),0 24px 30px -24px rgba(20,23,58,.7);transform-origin:50% 0;transition:transform .35s cubic-bezier(.3,1.6,.4,1),filter .3s}
.pu-pass:hover .face{transform:rotate(-2.2deg) translateY(-4px)}
.pu-pass .face::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 100% 0,rgba(255,255,255,.2),transparent 45%),repeating-radial-gradient(circle at 0 100%,transparent 0 17px,rgba(255,255,255,.08) 17px 18px)}
.pu-pass .face>*{position:relative}
.pu-pass .slot{position:absolute;top:9px;left:50%;width:40px;height:7px;margin-left:-20px;border-radius:7px;background:rgba(0,0,0,.4)}
.pu-pass .role{padding:.2rem .6rem;border-radius:99px;background:rgba(255,255,255,.18);font:600 .58rem 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase}
.pu-pass .ph{display:grid;place-items:center;width:5.4rem;height:5.4rem;margin:.9rem 0 .7rem;border-radius:1.5rem;overflow:hidden;background:rgba(255,255,255,.16);box-shadow:0 0 0 3px rgba(255,255,255,.28);font:400 2.1rem 'Instrument Serif',Georgia,serif}.pu-pass .ph img{width:100%;height:100%;object-fit:cover}
.pu-pass .nm,.pu-pass .ml{max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.pu-pass .nm{font:400 1.55rem/1.15 'Instrument Serif',Georgia,serif}.pu-pass .ml{font:400 .68rem 'JetBrains Mono',monospace;opacity:.85}
.pu-pass.off .face{filter:grayscale(.85) brightness(.85)}
.pu-pass .stamp{position:absolute;top:3.9rem;padding:.25rem .7rem;border:3px solid #fff;border-radius:.5rem;background:rgba(122,31,60,.92);font:700 .74rem 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;transform:rotate(-12deg)}
.pu-pass .acts{display:flex;justify-content:center;flex-wrap:wrap;gap:.4rem;min-height:2.2rem;align-items:center}.pu-pass .acts em{font-style:normal;font-size:.8rem;color:#5A5E80}
.pu-pass .acts .adm-btn{padding:.45rem .85rem;font-size:.77rem}.pu-pass .acts .del{color:#B4335A;box-shadow:inset 0 0 0 1.5px rgba(180,51,90,.5)}.pu-pass .acts .del:hover{background:#B4335A;color:#fff}

.pu-wall.list{grid-template-columns:1fr;gap:.6rem}
.pu-wall.list .pu-pass{flex-direction:row;align-items:center;gap:1rem;padding:.5rem .9rem .5rem .5rem;border-radius:1.2rem;background:#fff;border:1px solid rgba(20,23,58,.1)}
.pu-wall.list .face{flex:1;min-width:0;grid-template-columns:auto minmax(0,1fr) auto;justify-items:start;text-align:left;column-gap:.9rem;padding:.6rem .9rem;border-radius:.9rem;box-shadow:none;transform:none}
.pu-wall.list .slot{display:none}.pu-wall.list .ph{grid-row:1/span 2;grid-column:1;width:2.8rem;height:2.8rem;margin:0;border-radius:.8rem;font-size:1.2rem}
.pu-wall.list .nm{grid-column:2;grid-row:1;font-size:1.25rem}.pu-wall.list .ml{grid-column:2;grid-row:2}.pu-wall.list .role{grid-column:3;grid-row:1/span 2;align-self:center}
.pu-wall.list .stamp{position:static;grid-column:2;grid-row:3;justify-self:start;margin-top:.3rem;transform:none;font-size:.6rem;border-width:2px}
.pu-wall.list .acts{flex:none;width:13.5rem}

.pu-drawer{position:fixed;inset:0;z-index:90;pointer-events:none;visibility:hidden;transition:visibility 0s .45s}
.pu-drawer .scrim{position:absolute;inset:0;background:rgba(10,12,32,.55);opacity:0;transition:opacity .3s}
.pu-drawer .panel{position:absolute;right:0;top:0;bottom:0;width:min(25rem,100%);display:flex;flex-direction:column;gap:.4rem;padding:1.5rem;overflow:auto;background:#FBF6EA;color:${INK};transform:translateX(105%);transition:transform .45s cubic-bezier(.2,.9,.25,1);font-family:Inter,ui-sans-serif,system-ui,sans-serif}
.pu-drawer.open{pointer-events:auto;visibility:visible;transition:none}.pu-drawer.open .scrim{opacity:1}.pu-drawer.open .panel{transform:none}
.pu-drawer header{display:flex;align-items:center;justify-content:space-between}.pu-drawer h2{margin:0;font:400 2.2rem/1 'Instrument Serif',Georgia,serif}
.pu-drawer header button{border:1px solid rgba(20,23,58,.3);border-radius:.4rem;background:#fff;padding:.2rem .5rem;font:500 .72rem 'JetBrains Mono',monospace;cursor:pointer}
.pu-drawer .pu-pass{height:auto;flex:none;width:13rem;margin:.6rem auto 0}
.pu-drawer label,.pu-drawer .lab{margin-top:.7rem;font:600 .68rem 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#5A5E80}
.pu-drawer .err{margin:.2rem 0 0;font-size:.82rem;color:#B4335A}
.pu-drawer .rl{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem}.pu-drawer .rl button{display:grid;align-content:start;gap:.15rem;padding:.65rem;border-radius:.9rem;border:2px solid rgba(20,23,58,.12);background:#fff;text-align:left;color:${INK};cursor:pointer}
.pu-drawer .rl button.on{border-color:var(--c);box-shadow:inset 0 -5px 0 var(--c)}.pu-drawer .rl b{text-transform:capitalize;font-size:.86rem}.pu-drawer .rl small{font-size:.68rem;line-height:1.3;color:#5A5E80}
.pu-drawer .go{flex:none;margin-top:1.1rem}

@media(max-width:700px){.pu-counts{width:100%}.pu-counts button{flex:1;width:auto;height:7.5rem;padding:.7rem}.pu-wall.list .pu-pass{flex-direction:column;align-items:stretch}.pu-wall.list .acts{width:auto}}
@media(prefers-reduced-motion:reduce){.pu-wall>li{animation:none}.pu-drawer .panel,.pu-drawer .scrim,.pu-pass .face,.pu-counts button{transition:none}}
`;
