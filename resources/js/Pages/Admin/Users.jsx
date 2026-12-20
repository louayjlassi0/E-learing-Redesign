import { useEffect, useMemo, useRef, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Avatar } from '@/Components/UI';
import { CountUp } from '@/Components/StudentKit';
import { AX_CSS, Backdrop, Board, Dock, FONTS, Fade, INK, useTilt } from '@/Components/AdminKit';

const ROLES = ['student', 'teacher', 'admin'];
const ROLE_NOTE = { student: 'Learn and apply', teacher: 'Teach and post offers', admin: 'Review and manage' };
const ROLE_BG = { student: '#C9F0EA', teacher: '#FFC857', admin: '#FFD3DC' };

function RoleCard({ role, count, total, on, onPick }) {
    const tilt = useTilt(8);
    return (
        <button type="button" {...tilt} className={`us-role${on ? ' on' : ''}`} style={{ '--bg': ROLE_BG[role] }} aria-pressed={on} onClick={onPick}>
            <span className="glow" aria-hidden="true" />
            <small>{role}s</small>
            <b><CountUp value={count} /></b>
            <span className="bar"><i style={{ width: total ? `${(count / total) * 100}%` : 0 }} /></span>
            <em>{ROLE_NOTE[role]}</em>
        </button>
    );
}

export default function Users({ users }) {
    const { data, setData, post, processing, errors, reset } = useForm({ name: '', email: '', role: 'student' });
    const [q, setQ] = useState('');
    const [role, setRole] = useState('all');
    const [open, setOpen] = useState(false);
    const [row, setRow] = useState(null);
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
    const shown = users.filter((u) => (role === 'all' || u.role === role) && `${u.name} ${u.email}`.toLowerCase().includes(q.trim().toLowerCase()));

    const dock = [
        { label: 'Add a user (N)', run: () => setOpen(true), d: 'M12 5v14M5 12h14' },
        { label: 'Overview', href: route('admin.dashboard'), d: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
        { label: 'Review queue', href: route('admin.moderation'), d: 'M5 12l5 5 9-10' },
        { label: 'Search (/)', run: () => search.current?.focus(), d: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5' },
    ];

    return (
        <AppLayout title="Users" bare backdrop={<Backdrop />}>
            <Head><link rel="stylesheet" href={FONTS} /></Head>
            <style>{AX_CSS}{CSS}</style>

            <div className="ax">
                <Fade><p className="ax-eye"><span>Admin</span>People<span className="hint">Press <kbd>/</kbd> to search, <kbd>N</kbd> to add</span></p></Fade>

                <Fade delay={60}>
                    <header className="us-head">
                        <div>
                            <h1>Users</h1>
                            <p>Create accounts and suspend access when needed.{suspended > 0 && <> <b>{suspended} suspended.</b></>}</p>
                            <button type="button" className="ax-btn hot" onClick={() => setOpen(true)}>Add a user <i>+</i></button>
                        </div>
                        <div className="us-flip"><small>Total accounts</small><Board text={String(users.length)} label={`${users.length} users`} /></div>
                    </header>
                </Fade>

                <div className="us-roles">
                    {ROLES.map((r, i) => (
                        <Fade key={r} delay={i * 70}><RoleCard role={r} count={counts[r]} total={users.length} on={role === r} onPick={() => setRole(role === r ? 'all' : r)} /></Fade>
                    ))}
                </div>

                <Fade delay={60}>
                    <div className="us-tools">
                        <input ref={search} className="us-in" type="search" aria-label="Search users" placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} />
                        <div className="us-seg" role="tablist" aria-label="Filter by role">
                            {['all', ...ROLES].map((r) => <button type="button" key={r} role="tab" aria-selected={role === r} className={role === r ? 'on' : ''} onClick={() => setRole(r)}>{r}</button>)}
                        </div>
                    </div>
                </Fade>

                {shown.length ? (
                    <ul className="us-list" onPointerLeave={() => setRow(null)}>
                        {shown.map((u, i) => (
                            <li key={u.id} onPointerEnter={() => setRow(u.id)} className={row === u.id ? 'on' : ''}>
                                <Fade delay={Math.min(i, 8) * 40}>
                                    <article className="us-row">
                                        <span className="stripe" style={{ background: ROLE_BG[u.role] }} />
                                        <Avatar name={u.name} src={u.avatar} size="h-12 w-12" />
                                        <div className="who"><b>{u.name}</b><small>{u.email}</small></div>
                                        <span className="tag" style={{ background: ROLE_BG[u.role] }}>{u.role}</span>
                                        <span className={`st${u.status === 'active' ? '' : ' off'}`}><i />{u.status}</span>
                                        <div className="acts">
                                            {u.isMe ? <em>You</em> : (<>
                                                <button type="button" className="ax-btn sm ghost" onClick={() => toggle(u)}>{u.status === 'active' ? 'Suspend' : 'Reactivate'}</button>
                                                <button type="button" className="ax-btn sm danger" onClick={() => remove(u)} aria-label={`Delete ${u.name}`}>Delete</button>
                                            </>)}
                                        </div>
                                    </article>
                                </Fade>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <Fade><div className="us-none"><h3>No one found</h3><p>Try another name, or clear the role filter.</p></div></Fade>
                )}
            </div>

            <Dock items={dock} />

            <div className={`us-drawer${open ? ' open' : ''}`} aria-hidden={!open}>
                <div className="scrim" onClick={() => setOpen(false)} />
                <form onSubmit={submit} className="panel" aria-label="Add a user">
                    <header><h2>Add a user</h2><button type="button" onClick={() => setOpen(false)} aria-label="Close">Esc</button></header>
                    <label htmlFor="name">Full name</label>
                    <input id="name" className="us-in" value={data.name} required tabIndex={open ? 0 : -1} onChange={(e) => setData('name', e.target.value)} />
                    {errors.name && <p className="err">{errors.name}</p>}
                    <label htmlFor="email">Email</label>
                    <input id="email" type="email" className="us-in" value={data.email} required tabIndex={open ? 0 : -1} onChange={(e) => setData('email', e.target.value)} />
                    {errors.email && <p className="err">{errors.email}</p>}
                    <span className="lab">Role</span>
                    <div className="rl" role="radiogroup" aria-label="Role">
                        {ROLES.map((r) => (
                            <button type="button" key={r} role="radio" aria-checked={data.role === r} className={data.role === r ? 'on' : ''} style={{ '--bg': ROLE_BG[r] }} tabIndex={open ? 0 : -1} onClick={() => setData('role', r)}>
                                <b>{r}</b><small>{ROLE_NOTE[r]}</small>
                            </button>
                        ))}
                    </div>
                    {errors.role && <p className="err">{errors.role}</p>}
                    <button className="ax-btn hot go" disabled={processing} tabIndex={open ? 0 : -1}>{processing ? 'Adding…' : 'Add user'} <i>→</i></button>
                </form>
            </div>
        </AppLayout>
    );
}

const CSS = `
.ax-btn.sm{padding:.5rem .85rem;font-size:.8rem;border-radius:.6rem}
.ax-btn.ghost{background:transparent;color:${INK};box-shadow:inset 0 0 0 1.5px rgba(20,23,58,.35)}.ax-btn.ghost:hover{background:${INK};color:#FBF6EA}
.ax-btn.danger{background:transparent;color:#C2415A;box-shadow:inset 0 0 0 1.5px rgba(194,65,90,.6)}.ax-btn.danger:hover{background:#C2415A;color:#fff}
.ax-btn:disabled{opacity:.5;cursor:not-allowed;transform:none}
.us-head{display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:1.4rem;margin:.4rem 0 1.4rem}
.us-head h1{margin:0;font:400 clamp(4.01rem,10.62vw,8.85rem)/.85 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}
.us-head p{margin:.9rem 0 1.2rem;max-width:26rem;font-size:1.02rem;color:#484E76}.us-head p b{color:#C2415A}
.us-flip{padding:1rem 1.3rem;border-radius:1.2rem;background:${INK};color:#FBF6EA}.us-flip small{display:block;margin-bottom:.4rem;font:500 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#C4C9E6}
.us-flip .board{font-size:4.6rem}
.us-roles{display:grid;grid-template-columns:repeat(3,1fr);gap:.9rem;margin-bottom:1.6rem}.us-roles>*{min-width:0}
.us-role{--rx:0deg;--ry:0deg;--mx:50%;--my:50%;position:relative;overflow:hidden;display:grid;gap:.3rem;width:100%;height:100%;padding:1.1rem 1.3rem 1.2rem;border-radius:1.2rem;border:2px solid transparent;background:var(--bg);color:${INK};text-align:left;font:inherit;cursor:pointer;transform:perspective(700px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .2s ease-out,border-color .25s,box-shadow .25s}
.us-role:hover{box-shadow:0 22px 30px -22px rgba(20,23,58,.6)}.us-role.on{border-color:${INK}}
.us-role .glow{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(10rem circle at var(--mx) var(--my),rgba(255,255,255,.6),transparent 60%)}.us-role:hover .glow{opacity:1}
.us-role small{font:500 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase}
.us-role b{font:400 4.96rem/.95 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}
.us-role .bar{height:.4rem;border-radius:9px;background:rgba(20,23,58,.14);overflow:hidden}.us-role .bar i{display:block;height:100%;background:${INK};transition:width 1s cubic-bezier(.2,.8,.2,1)}
.us-role em{font-style:normal;font-size:.82rem;color:rgba(20,23,58,.75)}
.us-tools{display:flex;flex-wrap:wrap;gap:.7rem;margin-bottom:1rem}
.us-in{width:100%;border:1.5px solid rgba(20,23,58,.2);border-radius:.8rem;background:#fff;padding:.8rem 1rem;font:500 .95rem Inter,ui-sans-serif,system-ui,sans-serif;color:${INK};transition:.2s}.us-in:focus{outline:none;border-color:${INK};box-shadow:0 0 0 4px rgba(255,200,87,.55)}
.us-tools .us-in{flex:1 1 14rem;width:auto}
.us-seg{display:flex;padding:.25rem;border-radius:.8rem;background:rgba(20,23,58,.08)}.us-seg button{border:0;background:transparent;padding:.55rem .95rem;border-radius:.6rem;font:600 .82rem Inter,ui-sans-serif,system-ui,sans-serif;text-transform:capitalize;color:#484E76;cursor:pointer;transition:.2s}.us-seg button.on{background:${INK};color:#FBF6EA}
.us-list{list-style:none;margin:0 0 1.5rem;padding:0;display:grid;gap:.6rem}
.us-row{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto auto auto;align-items:center;gap:1rem;padding:.85rem 1.1rem .85rem 1.4rem;border-radius:1.1rem;background:#fff;border:1px solid rgba(20,23,58,.12);overflow:hidden;transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s,background .3s}
.us-list li.on .us-row{transform:translateX(6px);box-shadow:0 18px 28px -22px rgba(20,23,58,.6);background:#FFFDF6}
.us-row .stripe{position:absolute;left:0;top:0;bottom:0;width:.4rem}
.us-row .who{min-width:0}.us-row .who b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1.05rem}.us-row .who small{display:block;overflow:hidden;text-overflow:ellipsis;font:400 .78rem 'JetBrains Mono',ui-monospace,monospace;color:#5A5E80}
.us-row .tag{padding:.2rem .6rem;border-radius:.35rem;font:500 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}
.us-row .st{display:inline-flex;align-items:center;gap:.4rem;font:500 .78rem 'JetBrains Mono',ui-monospace,monospace;text-transform:capitalize;color:#0B524C}.us-row .st i{width:.55rem;height:.55rem;border-radius:50%;background:#14958A}
.us-row .st.off{color:#C2415A}.us-row .st.off i{background:#C2415A}
.us-row .acts{display:flex;gap:.4rem;justify-content:flex-end}.us-row .acts em{font-style:normal;font-size:.8rem;color:#5A5E80}
.us-none{padding:2.4rem;border-radius:1.2rem;border:2px dashed rgba(20,23,58,.3);background:rgba(255,255,255,.6)}.us-none h3{margin:0;font:400 2.12rem 'Instrument Serif',Georgia,serif}.us-none p{margin:.4rem 0 0;color:#5A5E80}

.us-drawer{position:fixed;inset:0;z-index:90;pointer-events:none}
.us-drawer .scrim{position:absolute;inset:0;background:rgba(20,23,58,.5);opacity:0;transition:opacity .3s}
.us-drawer .panel{position:absolute;right:0;top:0;bottom:0;width:min(26rem,100%);display:flex;flex-direction:column;gap:.4rem;padding:1.6rem;background:#FBF6EA;box-shadow:-30px 0 60px -30px rgba(0,0,0,.6);transform:translateX(105%);transition:transform .45s cubic-bezier(.2,.9,.25,1);font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:${INK};overflow:auto}
.us-drawer.open{pointer-events:auto}.us-drawer.open .scrim{opacity:1}.us-drawer.open .panel{transform:none}
.us-drawer header{display:flex;align-items:center;justify-content:space-between;margin-bottom:.6rem}.us-drawer h2{margin:0;font:400 2.36rem/1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}
.us-drawer header button{border:1px solid rgba(20,23,58,.3);border-radius:.4rem;background:#fff;padding:.2rem .5rem;font:500 .72rem 'JetBrains Mono',ui-monospace,monospace;cursor:pointer}
.us-drawer label,.us-drawer .lab{margin-top:.7rem;font:500 .72rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:#5A5E80}
.us-drawer .err{margin:.2rem 0 0;font-size:.82rem;color:#3B35C4}
.us-drawer .rl{display:grid;gap:.5rem}.us-drawer .rl button{display:grid;gap:.1rem;padding:.75rem .95rem;border-radius:.9rem;border:2px solid transparent;background:var(--bg);text-align:left;font:inherit;color:${INK};cursor:pointer;opacity:.6;transition:.25s}
.us-drawer .rl button.on{opacity:1;border-color:${INK};transform:translateX(4px)}.us-drawer .rl b{text-transform:capitalize}.us-drawer .rl small{font-size:.8rem;color:rgba(20,23,58,.7)}
.us-drawer .go{margin-top:1.2rem;justify-content:center}

@media(max-width:900px){.us-roles{grid-template-columns:1fr}.us-row{grid-template-columns:auto minmax(0,1fr)}.us-row .tag,.us-row .st{justify-self:start}.us-row .acts{grid-column:1/-1;justify-content:flex-start}.ax-eye .hint{display:none}}
@media(prefers-reduced-motion:reduce){.us-drawer .panel,.us-drawer .scrim,.us-role{transition:none}}
`;
