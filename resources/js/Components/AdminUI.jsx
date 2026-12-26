import { INK } from '@/Components/AdminKit';
import { Sky } from '@/Components/AdminScenery';

export const ROLE = {
    student: { label: 'Student', many: 'Students', c1: '#4B45E8', c2: '#2F2AA8' },
    teacher: { label: 'Teacher', many: 'Teachers', c1: '#0F766E', c2: '#0A4F4A' },
    admin: { label: 'Admin', many: 'Admins', c1: '#B4335A', c2: '#7A1F3C' },
};

/** Dark banner at the top of every admin page. */
export function Hero({ eyebrow, title, accent, text, children, side }) {
    return (
        <header className="adm-hero" data-dark="1">
            <span className="rules" aria-hidden="true" />
            <Sky />
            <div className="txt">
                <p className="eye">{eyebrow}</p>
                <h1>{title} <em>{accent}</em></h1>
                {text && <p className="lead">{text}</p>}
                {children}
            </div>
            {side && <div className="side">{side}</div>}
        </header>
    );
}

export const ADM_CSS = `
.adm-hero{position:relative;isolation:isolate;overflow:hidden;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1.6rem;padding:2rem 2.2rem;border-radius:2rem;color:#fff;background:radial-gradient(100% 140% at 10% 0%,#2A2F80 0%,#11153A 65%)}
.adm-hero .rules{position:absolute;inset:0;z-index:-1;background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);background-size:44px 44px;-webkit-mask-image:radial-gradient(80% 100% at 70% 20%,#000,transparent);mask-image:radial-gradient(80% 100% at 70% 20%,#000,transparent)}
.adm-hero .txt{flex:1 1 20rem;min-width:0}
.adm-hero .eye{margin:0;font:600 .7rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#FFC857}
.adm-hero h1{margin:.5rem 0 0;font:400 clamp(2.8rem,5.6vw,4.8rem)/.95 'Instrument Serif',Georgia,serif;letter-spacing:-.025em}.adm-hero h1 em{color:#FFC857}
.adm-hero .lead{max-width:30rem;margin:.9rem 0 0;line-height:1.55;color:#D3D6F0}
.adm-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;padding:.65rem 1.2rem;border:0;border-radius:99px;font:700 .86rem Inter,ui-sans-serif,system-ui,sans-serif;text-decoration:none;cursor:pointer;transition:transform .2s,box-shadow .2s,opacity .2s}
.adm-btn:hover:not(:disabled){transform:translateY(-2px)}.adm-btn:disabled{opacity:.5;cursor:wait}
.adm-btn.gold{background:#FFC857;color:#4A2F00}
.adm-btn.solid{background:#4B45E8;color:#fff}
.adm-btn.ok{background:#0F766E;color:#fff}
.adm-btn.red{background:#B4335A;color:#fff}
.adm-btn.line{background:transparent;color:${INK};box-shadow:inset 0 0 0 1.5px rgba(20,23,58,.3)}
.adm-btn.onDark{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45)}
.adm-card{min-width:0;padding:1.5rem;border-radius:1.5rem;background:#fff;border:1px solid rgba(20,23,58,.1)}
.adm-card>h2{margin:0;font:400 1.9rem/1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}
.adm-card>.sub{margin:.35rem 0 1.1rem;font-size:.84rem;color:#5A5E80}
.adm-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));gap:1.2rem}
.adm-tile{position:relative;display:flex;align-items:center;justify-content:space-between;gap:1rem;min-width:0;min-height:9rem;overflow:hidden;padding:1.2rem 1.4rem;border-radius:1.5rem;background:#fff;border:1px solid rgba(20,23,58,.1);transition:transform .3s cubic-bezier(.3,1.5,.4,1)}
.adm-tile:hover{transform:translateY(-6px) rotate(-.8deg)}
.adm-tile>div{min-width:0}
.adm-tile small{display:block;font:600 .64rem 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#5A5E80}
.adm-tile strong{display:block;margin:.35rem 0 .2rem;font:400 2rem/1.05 'Instrument Serif',Georgia,serif;overflow-wrap:anywhere}
.adm-tile p{margin:0;font-size:.8rem;color:#5A5E80}
.adm-tile .art{width:6.500rem;flex:none}
.adm-empty{padding:2rem 1.2rem;border-radius:1.2rem;border:2px dashed rgba(20,23,58,.2);text-align:center;color:#5A5E80}
.adm-empty b{display:block;margin-bottom:.3rem;font:400 1.6rem 'Instrument Serif',Georgia,serif;color:${INK}}
html[data-theme="dark"] .adm-btn.gold{background:#FFC857 !important;color:#4A2F00 !important}
`;
