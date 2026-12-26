import { useEffect, useRef, useState } from 'react';
import { Rv, cx } from '@/Components/RoomKit';

/* Study tools on the student dashboard. The timer and the list run in the browser only. */

const MODES = [['Focus', 25], ['Short break', 5], ['Long break', 15]];

function Timer() {
    const [mode, setMode] = useState(0);
    const [left, setLeft] = useState(MODES[0][1] * 60);
    const [running, setRunning] = useState(false);
    const [rounds, setRounds] = useState(0);
    const end = useRef(0);
    const total = MODES[mode][1] * 60;

    useEffect(() => {
        if (!running) return undefined;
        const t = setInterval(() => {
            const s = Math.max(0, Math.round((end.current - Date.now()) / 1000));
            setLeft(s);
            if (s === 0) {
                setRunning(false);
                if (mode === 0) setRounds((n) => n + 1);
            }
        }, 250);
        return () => clearInterval(t);
    }, [running, mode]);

    const pick = (i) => { setMode(i); setRunning(false); setLeft(MODES[i][1] * 60); };
    const toggle = () => {
        if (running) { setRunning(false); return; }
        const from = left || total;
        end.current = Date.now() + from * 1000;
        setLeft(from);
        setRunning(true);
    };
    const mm = String(Math.floor(left / 60)).padStart(2, '0');
    const ss = String(left % 60).padStart(2, '0');
    const gone = 1 - left / total;

    return (
        <Rv className={cx('sc-card', 'sc-timer', running && 'go')}>
            <h3>Focus timer</h3>
            <div className="sc-modes">
                {MODES.map(([name], i) => <button key={name} type="button" className={cx(mode === i && 'on')} onClick={() => pick(i)}>{name}</button>)}
            </div>
            <div className="sc-clock">
                <svg className="sc-dial" viewBox="0 0 120 120" aria-hidden="true">
                    <circle cx="60" cy="60" r="52" />
                    <circle className="v" cx="60" cy="60" r="52" style={{ strokeDasharray: 326.7, strokeDashoffset: 326.7 * (1 - gone) }} />
                </svg>
                <div>
                    <b role="timer">{mm}:{ss}</b>
                    <small>{left === 0 ? 'Time is up!' : running ? 'Stay with it' : 'Ready'}</small>
                </div>
            </div>
            <div className="sc-ctrl">
                <button type="button" className="rk-btn gold" onClick={toggle}>{running ? 'Pause' : 'Start'}</button>
                <button type="button" className="sc-reset" onClick={() => pick(mode)}>Reset</button>
            </div>
            <p className="sc-rounds">{rounds} focus round{rounds === 1 ? '' : 's'} since you opened this page</p>
        </Rv>
    );
}

function Todo({ owner }) {
    const key = `stepwise-todo-${owner}`;
    const [items, setItems] = useState(() => {
        try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : []; } catch { return []; }
    });
    const [text, setText] = useState('');
    useEffect(() => {
        try { localStorage.setItem(key, JSON.stringify(items)); } catch { /* storage is off */ }
    }, [key, items]);

    const add = (e) => {
        e.preventDefault();
        const t = text.trim();
        if (!t || items.length >= 20) return;
        setItems([...items, { id: Date.now(), t, done: false }]);
        setText('');
    };
    const done = items.filter((i) => i.done).length;

    return (
        <Rv delay={90} className="sc-card sc-todo">
            <h3>My study list <span>{done}/{items.length}</span></h3>
            <form onSubmit={add}>
                <input value={text} onChange={(e) => setText(e.target.value)} maxLength={80} placeholder="Add a task, e.g. revise lesson 3" aria-label="New task" />
                <button type="submit" aria-label="Add task">+</button>
            </form>
            {items.length ? (
                <ul>
                    {items.map((i) => (
                        <li key={i.id} className={cx(i.done && 'done')}>
                            <label>
                                <input type="checkbox" checked={i.done} onChange={() => setItems(items.map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)))} />
                                <span>{i.t}</span>
                            </label>
                            <button type="button" aria-label={`Remove ${i.t}`} onClick={() => setItems(items.filter((x) => x.id !== i.id))}>×</button>
                        </li>
                    ))}
                </ul>
            ) : <p className="sc-blank">Nothing on the list. Write down one small thing to do today.</p>}
        </Rv>
    );
}

export function StudyDesk({ owner }) {
    return (
        <div className="sc-desk">
            <Timer />
            <Todo owner={owner} />
        </div>
    );
}

/* Badges come straight from the student's own numbers. */
export function Badges({ enrolled, stats }) {
    const best = Math.max(0, ...enrolled.map((c) => Number(c.progress) || 0));
    const list = [
        ['📘', 'First book', 'Join a course', enrolled.length >= 1],
        ['📚', 'Bookworm', 'Join three courses', enrolled.length >= 3],
        ['⛰️', 'Halfway there', 'Reach 50% in a course', best >= 50],
        ['🎓', 'Graduate', 'Finish a course', best >= 100],
        ['✈️', 'Take-off', 'Send an application', stats.applications >= 1],
        ['🏆', 'You are in', 'Get an offer accepted', stats.accepted >= 1],
    ];
    const got = list.filter((b) => b[3]).length;

    return (
        <>
            <div className="rk-head"><h2>Your <em>badges</em></h2><span className="sc-count">{got} of {list.length} unlocked</span></div>
            <ul className="sc-badges">
                {list.map(([icon, name, how, ok], i) => (
                    <Rv as="li" key={name} delay={i * 60}>
                        <div className={cx(ok && 'ok')}>
                            <span className="medal" data-sw-keep="1" aria-hidden="true">{ok ? icon : '🔒'}</span>
                            <b>{name}</b><small>{ok ? 'Unlocked' : how}</small>
                        </div>
                    </Rv>
                ))}
            </ul>
        </>
    );
}

const METHODS = [
    ['Active recall', 'What beats rereading your notes?', 'Close the book and write what you remember. Then check what you missed.', '#4B45E8'],
    ['Spaced repetition', 'When should you review a lesson?', 'The next day, a few days later, then a week later. Each gap gets longer.', '#0F766E'],
    ['Feynman technique', 'Do you really understand it?', 'Explain it in simple words, as if to a friend. Where you get stuck, study again.', '#A8620A'],
    ['Interleaving', 'One topic for hours, or a mix?', 'Mix related topics or problem types. It feels harder and helps you tell them apart.', '#C2415A'],
];

function Flip({ name, q, a, color }) {
    const [on, setOn] = useState(false);
    return (
        <button type="button" className={cx('sc-flip', on && 'on')} aria-pressed={on} onClick={() => setOn(!on)}>
            <span className="in">
                <span className="face front" data-sw-keep="1" style={{ background: color }} aria-hidden={on}><small>{name}</small><b>{q}</b><em>Tap to flip ↻</em></span>
                <span className="face back" aria-hidden={!on}><small>{name}</small><span>{a}</span></span>
            </span>
        </button>
    );
}

export function Methods() {
    return (
        <>
            <div className="rk-head"><h2>Study <em>smarter</em></h2></div>
            <div className="sc-methods">
                {METHODS.map(([name, q, a, color], i) => <Rv key={name} delay={i * 80}><Flip name={name} q={q} a={a} color={color} /></Rv>)}
            </div>
        </>
    );
}

export const SC_CSS = `
.sc-desk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:1.2rem;margin-top:2rem}
.sc-card{padding:1.4rem 1.5rem;border-radius:1.5rem}
.rk .sc-card h3{display:flex;justify-content:space-between;align-items:baseline;font-size:1.6rem}
.sc-timer{display:flex;flex-direction:column;align-items:center;background:radial-gradient(120% 100% at 50% 0%,#2D3288,#11153A 70%);color:#FBF6EA}
.rk .sc-timer h3{align-self:flex-start;color:#FBF6EA}
.sc-modes{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.8rem}
.sc-modes button{padding:.35rem .75rem;border:0;border-radius:99px;background:rgba(255,255,255,.1);color:#D3D6F0;font:700 .72rem Inter,sans-serif;cursor:pointer}.sc-modes button.on{background:#FBF6EA;color:#14173A}
.sc-clock{position:relative;display:grid;place-items:center;width:11rem;height:11rem;margin:1rem 0;text-align:center}
.sc-clock .sc-dial{position:absolute;inset:0;transform:rotate(-90deg)}.sc-clock circle{fill:none;stroke:rgba(255,255,255,.14);stroke-width:8}.sc-clock circle.v{stroke:#FFC857;stroke-linecap:round;transition:stroke-dashoffset .3s linear}
.sc-clock b{display:block;font:700 2.4rem 'JetBrains Mono',monospace}.sc-clock small{font-size:.74rem;color:#C4C9E6}
.sc-timer.go .sc-clock{animation:sc-glow 3s ease-in-out infinite;border-radius:50%}@keyframes sc-glow{50%{box-shadow:0 0 34px rgba(255,200,87,.3)}}
.sc-ctrl{display:flex;align-items:center;gap:.8rem}.sc-reset{border:0;background:none;color:#C4C9E6;font-weight:700;font-size:.8rem;cursor:pointer;text-decoration:underline}
.rk .sc-rounds{margin-top:.8rem;font:400 .68rem 'JetBrains Mono',monospace;color:#C4C9E6;text-align:center}
.sc-todo{background:repeating-linear-gradient(#fff 0 2.45rem,#DCE4F7 2.45rem 2.5rem);box-shadow:0 16px 24px -18px rgba(20,23,58,.45),0 0 0 1px rgba(20,23,58,.08);padding-left:3.2rem;position:relative}
.sc-todo::before{content:'';position:absolute;left:2.3rem;top:0;bottom:0;border-left:2px solid #FF9AAE}
.sc-todo::after{content:'';position:absolute;left:.75rem;top:1.6rem;width:.85rem;height:.85rem;border-radius:50%;background:#E6E0D2;box-shadow:0 5.5rem 0 #E6E0D2,0 11rem 0 #E6E0D2}
.sc-todo h3 span{font:700 .72rem 'JetBrains Mono',monospace;color:#4B45E8}
.sc-todo form{display:flex;gap:.5rem;margin:.8rem 0}
.sc-todo form input{flex:1;min-width:0;padding:.55rem .9rem;border:1.5px solid rgba(20,23,58,.16);border-radius:99px;background:#fff;font-size:.85rem;color:#14173A}
.sc-todo form button{width:2.4rem;height:2.4rem;flex:none;border:0;border-radius:50%;background:#4B45E8;color:#fff;font-size:1.3rem;cursor:pointer}
.sc-todo ul{margin:0;padding:0;list-style:none;max-height:13rem;overflow-y:auto}
.sc-todo li{display:flex;align-items:center;gap:.5rem;min-height:2.5rem}.sc-todo label{display:flex;flex:1;min-width:0;align-items:center;gap:.7rem;font-size:.9rem;font-weight:600;cursor:pointer}
.sc-todo label input{width:1.15rem;height:1.15rem;border-radius:.3rem;color:#4B45E8}.sc-todo label span{overflow-wrap:anywhere;background:linear-gradient(currentColor,currentColor) left 55%/0 2px no-repeat;transition:background-size .35s,opacity .3s}
.sc-todo li.done label span{background-size:100% 2px;opacity:.5}
.sc-todo li>button{border:0;background:none;font-size:1.2rem;color:#8A8EAE;cursor:pointer}
.sc-blank{padding:.4rem 0;font-size:.85rem;color:#5A5E80;line-height:2.5rem}

.sc-count{font:700 .72rem 'JetBrains Mono',monospace;color:#5A5E80}
.sc-badges{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.8rem;margin:0;padding:0;list-style:none}
.sc-badges li>div{display:flex;flex-direction:column;align-items:center;gap:.3rem;height:100%;padding:1rem .5rem;border-radius:1.2rem;background:#fff;box-shadow:0 0 0 1px rgba(20,23,58,.1);text-align:center}
.sc-badges .medal{display:grid;place-items:center;width:3.8rem;height:3.8rem;border-radius:50%;background:#E8E6F0;font-size:1.7rem;filter:grayscale(1);opacity:.6;transition:transform .5s cubic-bezier(.3,1.6,.4,1)}
.sc-badges .ok .medal{filter:none;opacity:1;background:radial-gradient(circle at 35% 30%,#FFF1BE,#FFC857 60%,#D9951F);box-shadow:0 0 0 4px rgba(255,200,87,.3)}
.sc-badges .ok:hover .medal{transform:rotateY(360deg)}
.sc-badges b{font-size:.8rem}.sc-badges small{font-size:.68rem;color:#5A5E80;line-height:1.35}

.sc-methods{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem}
.sc-flip{display:block;width:100%;height:13rem;padding:0;border:0;background:none;perspective:900px;cursor:pointer;text-align:left}
.sc-flip .in{position:relative;display:block;width:100%;height:100%;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,1.3,.4,1)}
.sc-flip.on .in{transform:rotateY(180deg)}
.sc-flip .face{position:absolute;inset:0;display:flex;flex-direction:column;gap:.5rem;padding:1.1rem;border-radius:1.2rem;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.sc-flip .front{color:#fff}.sc-flip .back{transform:rotateY(180deg);background:#fff;color:#14173A;box-shadow:0 0 0 2px rgba(20,23,58,.12)}
.sc-flip small{font:700 .58rem 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase}.sc-flip b{font:400 1.45rem/1.15 'Instrument Serif',serif}.sc-flip em{margin-top:auto;font-size:.7rem;font-style:normal;opacity:.85}.sc-flip .back>span{font-size:.84rem;line-height:1.55}
.sc-flip:focus-visible{outline:3px solid #FFC857;outline-offset:4px;border-radius:1.2rem}

html[data-theme="dark"] .sc-todo{background:repeating-linear-gradient(#1C1E30 0 2.45rem,#2C3050 2.45rem 2.5rem) !important}
html[data-theme="dark"] .sc-todo::after{background:#0F1019 !important;box-shadow:0 5.5rem 0 #0F1019,0 11rem 0 #0F1019 !important}
html[data-theme="dark"] .sc-todo label input:checked{background-color:#4B45E8 !important;border-color:#8F8BFF !important}
html[data-theme="dark"] .sc-modes button.on{background:#FBF6EA !important;color:#14173A !important}
html[data-theme="dark"] .sc-badges .ok .medal{background:radial-gradient(circle at 35% 30%,#FFF1BE,#FFC857 60%,#D9951F) !important}

@media(max-width:1180px){.sc-badges{grid-template-columns:repeat(3,minmax(0,1fr))}.sc-methods{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:800px){.sc-desk{grid-template-columns:1fr}.sc-badges{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:480px){.sc-methods{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.sc-flip .in,.sc-badges .medal{transition:none}.sc-timer.go .sc-clock{animation:none}}
`;
