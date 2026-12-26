import { Link } from '@inertiajs/react';
import { Pop } from '@/Components/Browse';

/* The course catalog as a library: a row of spines on top, then face-out books on shelves that open on hover. */

const COVERS = {
    Tech: ['#8A84FF', '#5B54E8', '#2F2A9E', '#fff'],
    Data: ['#5FDCCF', '#22AFA1', '#0E6D64', '#fff'],
    Design: ['#FFB1C0', '#F4718C', '#B43755', '#fff'],
    Business: ['#FFDA86', '#F5B436', '#B8770A', '#3D2600'],
};
const paint = (cat) => {
    const [hi, mid, lo, ink] = COVERS[cat] || COVERS.Tech;
    return { '--hi': hi, '--mid': mid, '--lo': lo, '--on': ink };
};

export function LibraryHero({ courses, meta, children }) {
    return (
        <section className="lb-hero">
            <style>{CSS}</style>
            <p className="lb-eyebrow">The Stepwise library</p>
            <h1>Pull a book <em>off the shelf.</em></h1>
            <p className="lb-lead">Every course is written by a real teacher. Finish one, earn a certificate, then apply to an internship.</p>
            <div className="lb-search">{children}</div>
            <p className="lb-figs"><b>{meta.courses}</b> courses <i /> <b>{meta.lessons}</b> lessons <i /> <b>{meta.learners}</b> learners</p>

            {courses.length > 0 && (
                <div className="lb-spines">
                    <ul>
                        {courses.slice(0, 16).map((c, i) => (
                            <li key={c.id} style={{ '--i': i }}>
                                <Link href={route('catalog.course', c.id)} className="lb-spine" data-sw-keep="1" style={{ ...paint(c.category), '--h': `${12 + ((c.lessons * 7 + i * 3) % 6)}rem`, '--w': `${2.7 + (c.title.length % 4) * 0.25}rem` }}>
                                    <span>{c.title}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
}

function Book({ course: c, pick }) {
    const top = c.rating >= 4.5 && c.reviews >= 1;
    return (
        <Link href={route('catalog.course', c.id)} className="lb-item" data-sw-keep="1" style={paint(c.category)}>
            <span className="lb-stage">
                <span className="lb-book">
                    {pick && <span className="lb-mark">Most popular</span>}
                    <span className="lb-page">
                        <span className="lb-desc">{c.description}</span>
                        <span className="lb-open">Open course →</span>
                    </span>
                    <span className="lb-cover">
                        <span className="lb-front">
                            <span className="lb-cat">{c.category}</span>
                            <span className={`lb-title${c.title.length > 34 ? ' long' : ''}`}>{c.title}</span>
                            <span className="lb-num"><b>{String(c.lessons).padStart(2, '0')}</b>{c.lessons === 1 ? 'lesson' : 'lessons'}</span>
                        </span>
                        <span className="lb-inside" />
                    </span>
                </span>
            </span>
            <span className="lb-card">
                <span className="lb-name">{c.title}</span>
                <span className="lb-by">by {c.teacher} · {c.level}</span>
                <span className="lb-rate">★ {Number(c.rating || 0).toFixed(1)} <small>({c.reviews}) · {c.students} {c.students === 1 ? 'student' : 'students'}{top ? ' · Top rated' : ''}</small></span>
            </span>
        </Link>
    );
}

export function Shelves({ courses, featured }) {
    return (
        <div className="lb-shelves">
            {courses.map((c, i) => (
                <Pop key={c.id} delay={(i % 4) * 80} className="lb-cell">
                    <Book course={c} pick={featured && i === 0} />
                </Pop>
            ))}
        </div>
    );
}

export function ShelfSkeletons({ count = 8 }) {
    return (
        <div className="lb-shelves" role="status" aria-label="Loading courses">
            {Array.from({ length: count }, (_, i) => (
                <div key={i} className="lb-cell">
                    <span className="lb-item">
                        <span className="lb-stage"><i className="bw-bone lb-ghost" /></span>
                        <span className="lb-card"><i className="bw-bone" style={{ width: '70%', height: '1.2rem' }} /><i className="bw-bone" style={{ width: '45%', height: '.8rem', marginTop: '.6rem' }} /></span>
                    </span>
                </div>
            ))}
        </div>
    );
}

const CSS = `
.lb-hero{position:relative;padding:7.5rem 1.5rem 0;text-align:center}
.lb-eyebrow{margin:0;font:600 .72rem 'JetBrains Mono',monospace;letter-spacing:.3em;text-transform:uppercase;color:#4B45E8}
.lb-hero h1{margin:.8rem auto 0;font:400 clamp(2.8rem,7vw,5.6rem)/1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}
.lb-hero h1 em{color:#4B45E8}
.lb-lead{max-width:34rem;margin:1rem auto 0;line-height:1.65;color:#5A5E80}
.lb-search .bw-search{margin:1.6rem auto 0;text-align:left}
.lb-figs{display:flex;justify-content:center;align-items:center;gap:.5rem;flex-wrap:wrap;margin:1.1rem 0 0;font-size:.82rem;color:#5A5E80}
.lb-figs b{color:#14173A}.lb-figs i{width:4px;height:4px;margin:0 .4rem;border-radius:50%;background:#FFB938}
.lb-spines{max-width:1200px;margin:2.6rem auto 0;position:relative}
.lb-spines::after{content:'';position:absolute;left:0;right:0;bottom:0;height:15px;border-radius:4px;background:linear-gradient(#2F3470,#14173A);box-shadow:0 18px 24px -14px rgba(20,23,58,.55)}
.lb-spines ul{display:flex;align-items:flex-end;justify-content:safe center;gap:5px;list-style:none;margin:0;padding:1.4rem 1rem 15px;overflow-x:auto;scrollbar-width:none}
.lb-spines li{flex:none;animation:lb-drop .7s cubic-bezier(.2,1.3,.4,1) calc(var(--i) * 70ms) both}
.lb-spines li:nth-child(5n+4){transform-origin:bottom left}
.lb-spine{display:flex;align-items:center;justify-content:center;width:var(--w);height:var(--h);padding:2.1rem 0;border-radius:6px 6px 2px 2px;color:var(--on);text-decoration:none;
  background:linear-gradient(90deg,var(--lo),var(--mid) 25%,var(--hi) 50%,var(--mid) 75%,var(--lo));box-shadow:inset 0 14px 0 -10px #FFD77A,inset 0 20px 0 -14px var(--lo),inset 0 24px 0 -14px #FFD77A,inset 0 -14px 0 -10px #FFD77A,inset 0 -22px 0 -14px #FFD77A;transition:transform .35s cubic-bezier(.2,1.4,.4,1)}
.lb-spine span{writing-mode:vertical-rl;transform:rotate(180deg);max-height:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font:400 1.05rem 'Instrument Serif',Georgia,serif;letter-spacing:.02em}
.lb-spine:hover,.lb-spine:focus-visible{transform:translateY(-16px)}
@keyframes lb-drop{from{opacity:0;transform:translateY(-50px) rotate(-7deg)}}

.lb-shelves{display:grid;grid-template-columns:repeat(auto-fill,minmax(17rem,1fr));row-gap:3.2rem;margin-top:1rem}
.lb-cell{position:relative;min-width:0}
.lb-cell:hover,.lb-cell:focus-within{z-index:5}
.lb-item{display:block;color:inherit;text-decoration:none}
.lb-stage{position:relative;display:flex;align-items:flex-end;justify-content:center;height:20rem;padding-bottom:16px;perspective:1500px}
.lb-stage::after{content:'';position:absolute;left:0;right:0;bottom:0;height:16px;background:linear-gradient(#FFFDF6 0 3px,#D9CDA9 3px 10px,#BBAA7C);box-shadow:0 16px 20px -12px rgba(20,23,58,.45)}
.lb-book{position:relative;z-index:1;width:12.5rem;height:17.5rem;transform-style:preserve-3d;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.lb-book::after{content:'';position:absolute;top:5px;bottom:3px;right:-9px;width:10px;border-radius:0 3px 3px 0;background:repeating-linear-gradient(90deg,#FFF8E6 0 2px,#D9C99C 2px 3px);z-index:-1}
.lb-page{position:absolute;inset:4px 2px 2px 4px;display:flex;flex-direction:column;justify-content:space-between;padding:1.3rem 1.1rem 1.1rem 1.4rem;border-radius:2px 8px 8px 2px;background:linear-gradient(90deg,#E9DFC2,#FFFCF1 14%);color:#3C4068;box-shadow:0 18px 26px -18px rgba(20,23,58,.7)}
.lb-desc{display:-webkit-box;-webkit-line-clamp:8;-webkit-box-orient:vertical;overflow:hidden;font:italic 400 1.08rem/1.45 'Instrument Serif',Georgia,serif}
.lb-open{align-self:flex-start;padding:.5rem .9rem;border-radius:99px;background:#14173A;color:#fff;font:700 .76rem Inter,sans-serif}
.lb-cover{position:absolute;inset:0;transform-origin:left center;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,.8,.2,1)}
.lb-front,.lb-inside{position:absolute;inset:0;border-radius:3px 10px 10px 3px;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.lb-front{display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:1.3rem 1rem 1.1rem 1.6rem;text-align:center;color:var(--on);
  background:linear-gradient(90deg,var(--lo) 0 11px,rgba(255,255,255,.35) 11px 12px,rgba(0,0,0,.2) 12px 15px,transparent 15px),linear-gradient(150deg,var(--hi),var(--mid) 50%,var(--lo));box-shadow:8px 10px 18px -10px rgba(20,23,58,.55)}
.lb-front::before{content:'';position:absolute;inset:11px 11px 11px 25px;border:1.5px solid #FFD77A;border-radius:4px;opacity:.85;pointer-events:none}
.lb-inside{transform:rotateY(180deg);background:repeating-linear-gradient(45deg,#FBF4DF 0 9px,#F3E9CB 9px 10px)}
.lb-cat{margin-top:.4rem;font:800 .62rem Inter,sans-serif;letter-spacing:.3em;text-transform:uppercase}
.lb-title{display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden;max-width:100%;padding:.1rem .3rem;font:400 2rem/1.05 'Instrument Serif',Georgia,serif;overflow-wrap:anywhere}
.lb-title.long{font-size:1.55rem}
.lb-num{display:block;margin-bottom:.3rem;font:700 .56rem Inter,sans-serif;letter-spacing:.3em;text-transform:uppercase}
.lb-num b{display:block;margin-bottom:.1rem;font:400 1.8rem/1 'Instrument Serif',Georgia,serif;letter-spacing:0}
.lb-mark{position:absolute;z-index:4;right:-6px;top:-10px;padding:.35rem .7rem;border-radius:99px;background:#FF5D7E;color:#fff;font:800 .6rem Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;box-shadow:0 6px 12px -6px rgba(180,55,85,.9);transition:opacity .2s}
.lb-card{display:block;padding:1.1rem 1.5rem 0;text-align:center}
.lb-name{display:block;font:400 1.4rem/1.15 'Instrument Serif',Georgia,serif}
.lb-by{display:block;margin-top:.3rem;font-size:.82rem;color:#5A5E80}
.lb-rate{display:block;margin-top:.35rem;font-size:.84rem;font-weight:700;color:#C27A05}.lb-rate small{font-weight:500;color:#5A5E80}
.lb-ghost{width:12.5rem;height:17.5rem;border-radius:3px 10px 10px 3px}
.lb-card .bw-bone{margin-left:auto;margin-right:auto}
@media(hover:hover){
  .lb-item:hover .lb-book,.lb-item:focus-visible .lb-book{transform:translate(2.6rem,-10px)}
  .lb-item:hover .lb-cover,.lb-item:focus-visible .lb-cover{transform:rotateY(-142deg)}
  .lb-item:hover .lb-mark{opacity:0}
}
@media(max-width:600px){.lb-hero{padding-top:6.5rem}.lb-spines ul{justify-content:flex-start}.lb-shelves{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){.lb-spines li{animation:none}.lb-book,.lb-cover,.lb-spine{transition:none}}
html[data-theme="dark"] .lb-hero h1 em,html[data-theme="dark"] .lb-eyebrow{color:#A5A0FF}
html[data-theme="dark"] .lb-figs b{color:#F1F0FF}
html[data-theme="dark"] .lb-page{background:linear-gradient(90deg,#E9DFC2,#FFFCF1 14%);color:#3C4068}
html[data-theme="dark"] .lb-open{background:#14173A;color:#fff}
html[data-theme="dark"] .lb-inside{background:repeating-linear-gradient(45deg,#FBF4DF 0 9px,#F3E9CB 9px 10px)}
html[data-theme="dark"] .lb-stage::after{background:linear-gradient(#4A5096 0 3px,#2F3470 3px 10px,#20244F)}
@media(max-width:1280px){.bw .bw-body{padding-left:1.25rem;padding-right:1.25rem}}
@media(max-width:600px){.bw .bw-filters{position:static}}
html[data-theme="dark"] .lb-front{color:var(--on)!important;background:linear-gradient(90deg,var(--lo) 0 11px,rgba(255,255,255,.35) 11px 12px,rgba(0,0,0,.2) 12px 15px,transparent 15px),linear-gradient(150deg,var(--hi),var(--mid) 50%,var(--lo))!important}
html[data-theme="dark"] .lb-spine{color:var(--on)!important;background:linear-gradient(90deg,var(--lo),var(--mid) 25%,var(--hi) 50%,var(--mid) 75%,var(--lo))!important}
`;
