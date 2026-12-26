/* Decorative motion for the admin pages. Everything here is drawing only: no data, no clicks.
   Shapes are SVG with their own colours, so they look the same in light and dark mode. */

const rnd = (i, s) => { const x = Math.sin(i * 91.7 + s * 47.3) * 10000; return x - Math.floor(x); };

const SHAPES = {
    book: (<><rect x="8" y="10" width="34" height="40" rx="4" fill="#6A63F5" /><rect x="14" y="10" width="28" height="40" rx="3" fill="#8F8BFF" /><path d="M20 22h16M20 30h12" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></>),
    cap: (<><path d="M30 12 56 24 30 36 4 24Z" fill="#2A2F80" /><path d="M16 31v10c8 8 20 8 28 0V31L30 38Z" fill="#4B45E8" /><path d="M52 26v16" stroke="#FFC857" strokeWidth="3" strokeLinecap="round" /><circle cx="52" cy="45" r="4" fill="#FFC857" /></>),
    pencil: (<g transform="rotate(40 30 30)"><rect x="24" y="6" width="12" height="38" fill="#FFC857" /><rect x="24" y="6" width="4" height="38" fill="#F2AE2E" /><rect x="24" y="4" width="12" height="7" rx="3" fill="#FF8FA3" /><path d="M24 44 30 56 36 44Z" fill="#F7E2C4" /><path d="M28 52 30 56 32 52Z" fill="#14173A" /></g>),
    star: <path d="M30 6l6.6 15.400 16.900 1.500-12.800 11 3.900 16.500L30 41.800 15.400 50.400l3.900-16.500-12.800-11 16.900-1.500Z" fill="#FFC857" />,
    ring: <circle cx="30" cy="30" r="20" fill="none" stroke="#2EC4B6" strokeWidth="8" strokeDasharray="96 30" strokeLinecap="round" />,
    grade: (<><circle cx="30" cy="30" r="24" fill="#FF8FA3" /><text x="30" y="39" textAnchor="middle" fontFamily="Georgia,serif" fontSize="25" fill="#fff">A+</text></>),
    brief: (<><path d="M22 18v-5h16v5" fill="none" stroke="#0F766E" strokeWidth="4" /><rect x="8" y="18" width="44" height="32" rx="6" fill="#1FA396" /><path d="M8 32h44" stroke="#0F766E" strokeWidth="4" /></>),
};
const KEYS = Object.keys(SHAPES);

/* Items drifting up the two edges of the page */
const DRIFT = Array.from({ length: 16 }, (_, i) => ({
    k: KEYS[i % KEYS.length],
    left: i % 2 ? 96 - rnd(i, 1) * 7 : rnd(i, 2) * 6,
    size: 30 + rnd(i, 3) * 30,
    t: 24 + rnd(i, 4) * 22,
    d: -rnd(i, 5) * 40,
}));

export function Scenery() {
    return (
        <div className="scn" aria-hidden="true">
            <style>{CSS}</style>
            <span className="orb o1" /><span className="orb o2" /><span className="orb o3" />
            <svg className="waves" viewBox="0 0 1440 320" preserveAspectRatio="none">
                <path className="w1" d="M0 190C180 120 360 260 540 190S900 120 1080 190 1350 250 1440 190V320H0Z" fill="rgba(75,69,232,.10)" />
                <path className="w2" d="M0 230C160 290 380 150 600 230S960 300 1140 225 1360 170 1440 230V320H0Z" fill="rgba(46,196,182,.11)" />
            </svg>
            {DRIFT.map((s, i) => (
                <svg key={i} className="drift" viewBox="0 0 60 60" style={{ left: `${s.left}%`, width: s.size, height: s.size, animationDuration: `${s.t}s`, animationDelay: `${s.d}s` }}>{SHAPES[s.k]}</svg>
            ))}
            {[0, 1, 2].map((i) => (
                <svg key={i} className={`plane p${i}`} viewBox="0 0 120 40">
                    <path d="M2 30C25 34 40 12 70 20" fill="none" stroke="#8A84FF" strokeWidth="2.500" strokeDasharray="2 7" strokeLinecap="round" />
                    <path d="M72 20 118 4 98 36 90 24Z" fill="#8F8BFF" /><path d="M90 24 118 4 82 18Z" fill="#4B45E8" />
                </svg>
            ))}
        </div>
    );
}

/* The night sky inside the top banner: stars, a moon, clouds, a shooting star and a plane going by */
export function Sky() {
    return (
        <span className="sky" aria-hidden="true">
            <style>{CSS}</style>
            {Array.from({ length: 46 }, (_, i) => (
                <i key={i} className="tw" style={{ left: `${rnd(i, 6) * 100}%`, top: `${rnd(i, 7) * 100}%`, width: 1.500 + rnd(i, 8) * 2.500, height: 1.500 + rnd(i, 8) * 2.500, animationDelay: `${-rnd(i, 9) * 5}s`, animationDuration: `${2 + rnd(i, 10) * 3}s` }} />
            ))}
            <span className="moon" />
            {[0, 1, 2].map((i) => (
                <svg key={i} className={`cloud c${i}`} viewBox="0 0 120 50"><path d="M20 44a16 16 0 0 1 2-32 24 24 0 0 1 44-4 18 18 0 0 1 28 12 12 12 0 0 1 4 24Z" fill="rgba(255,255,255,.09)" /></svg>
            ))}
            <span className="shoot" /><span className="shoot s2" />
            <svg className="skyplane" viewBox="0 0 50 36"><path d="M2 18 48 2 30 34 22 22Z" fill="#FBF6EA" /><path d="M22 22 48 2 13 16Z" fill="#C9C5FF" /></svg>
        </span>
    );
}

/** A band that scrolls facts from the page's own data. */
export function Ticker({ items }) {
    if (!items.length) return null;
    // Repeat short lists so the band never shows a gap
    let row = items;
    while (row.length < 8) row = row.concat(items);
    return (
        <div className="tkr" data-dark="1">
            <style>{CSS}</style>
            <div className="run" style={{ animationDuration: `${row.length * 4.500}s` }}>
                {[0, 1].map((copy) => (
                    <ul key={copy} aria-hidden={copy === 1}>
                        {row.map((t, i) => <li key={i} aria-hidden={i >= items.length}><i />{t}</li>)}
                    </ul>
                ))}
            </div>
        </div>
    );
}

/** A ring that fills to `part / whole`. */
export function Ring({ part, whole, tone = '#4B45E8' }) {
    const share = whole ? Math.min(1, part / whole) : 0;
    return (
        <svg className="rng" viewBox="0 0 80 80" role="img" aria-label={`${Math.round(share * 100)} percent`}>
            <style>{CSS}</style>
            <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(120,124,170,.22)" strokeWidth="9" />
            <circle className="arc" cx="40" cy="40" r="32" fill="none" stroke={tone} strokeWidth="9" strokeLinecap="round" pathLength="100" strokeDasharray={`${share * 100} 100`} transform="rotate(-90 40 40)" />
            <text x="40" y="46" textAnchor="middle">{Math.round(share * 100)}%</text>
        </svg>
    );
}

const CSS = `
.scn{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none}
.scn .orb{position:absolute;width:26rem;height:26rem;border-radius:50%;filter:blur(90px);opacity:.28;animation:scn-orb 18s ease-in-out infinite alternate}
.scn .o1{left:-8rem;top:20%;background:#8F8BFF}.scn .o2{right:-9rem;top:48%;background:#2EC4B6;animation-delay:-6s}.scn .o3{left:30%;bottom:-10rem;background:#FFC857;animation-delay:-12s}
@keyframes scn-orb{to{transform:translate(7rem,-5rem) scale(1.25)}}
.scn .waves{position:absolute;left:0;bottom:0;width:200%;height:18rem}
.scn .waves path{transform-box:fill-box}
.scn .w1{animation:scn-wave 17s ease-in-out infinite alternate}.scn .w2{animation:scn-wave 23s ease-in-out infinite alternate-reverse}
@keyframes scn-wave{from{transform:translateX(0)}to{transform:translateX(-14%)}}
.scn .drift{position:absolute;top:100%;opacity:0;animation:scn-up linear infinite}
@keyframes scn-up{0%{opacity:0;transform:translateY(0) rotate(-20deg)}8%,88%{opacity:.7}100%{opacity:0;transform:translateY(-130vh) rotate(200deg)}}
.scn .plane{position:absolute;left:-9rem;width:8rem;opacity:.75;animation:scn-fly 26s linear infinite}
.scn .p0{top:30%}.scn .p1{top:58%;width:6rem;animation-duration:34s;animation-delay:-13s}.scn .p2{top:84%;width:7rem;animation-duration:30s;animation-delay:-22s}
@keyframes scn-fly{0%{transform:translate(0,0) rotate(-4deg)}25%{transform:translate(28vw,-3rem) rotate(6deg)}50%{transform:translate(52vw,1rem) rotate(-6deg)}75%{transform:translate(76vw,-2rem) rotate(5deg)}100%{transform:translate(105vw,0) rotate(-4deg)}}

.sky{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.sky .tw{position:absolute;border-radius:50%;background:rgba(255,255,255,.9);animation:sky-tw ease-in-out infinite}
@keyframes sky-tw{50%{opacity:.12;transform:scale(.5)}}
.sky .moon{position:absolute;right:2.2rem;top:1.4rem;width:2.6rem;height:2.6rem;border-radius:50%;box-shadow:inset -.8rem .35rem 0 0 #FFE29A;transform:rotate(-18deg);filter:drop-shadow(0 0 12px rgba(255,226,154,.6))}
.sky .cloud{position:absolute;left:-12rem;width:10rem;animation:sky-go 55s linear infinite}
.sky .c0{top:8%}.sky .c1{top:46%;width:7rem;animation-duration:75s;animation-delay:-30s}.sky .c2{top:72%;width:13rem;animation-duration:90s;animation-delay:-62s}
@keyframes sky-go{to{transform:translateX(min(90rem,110vw))}}
.sky .shoot{position:absolute;left:55%;top:6%;width:7rem;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,#fff);opacity:0;animation:sky-shoot 7s ease-in infinite}
.sky .shoot.s2{left:20%;top:12%;animation-delay:-3.500s;animation-duration:11s}
@keyframes sky-shoot{0%,78%{opacity:0;transform:translate(0,0) rotate(24deg)}82%{opacity:1}100%{opacity:0;transform:translate(16rem,7rem) rotate(24deg)}}
.sky .skyplane{position:absolute;left:-4rem;top:14%;width:2.4rem;animation:sky-plane 19s linear infinite}
@keyframes sky-plane{0%{transform:translate(0,2rem) rotate(8deg)}30%{transform:translate(min(24rem,32vw),-1rem) rotate(-6deg)}60%{transform:translate(min(48rem,64vw),1.500rem) rotate(10deg)}100%{transform:translate(min(84rem,110vw),-2rem) rotate(-4deg)}}

.tkr{overflow:hidden;border-radius:99px;background:#11153A;color:#fff;-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.tkr .run{display:flex;width:max-content;animation:tkr-run linear infinite}
.tkr:hover .run{animation-play-state:paused}
.tkr ul{display:flex;margin:0;padding:0;list-style:none}
.tkr li{display:flex;align-items:center;gap:.7rem;padding:.75rem 1.3rem;white-space:nowrap;font:600 .8rem Inter,ui-sans-serif,system-ui,sans-serif}
.tkr li i{width:.55rem;height:.55rem;border-radius:2px;background:#FFC857;transform:rotate(45deg)}.tkr li:nth-child(3n+2) i{background:#2EC4B6}.tkr li:nth-child(3n) i{background:#FF8FA3}
@keyframes tkr-run{to{transform:translateX(-50%)}}

.rng{width:5.500rem;height:5.500rem;flex:none}
.rng text{font:700 16px 'JetBrains Mono',ui-monospace,monospace;fill:#8489AE}
.rng .arc{animation:rng-in 1.300s .2s cubic-bezier(.2,.8,.2,1) both}
@keyframes rng-in{from{stroke-dasharray:0 100}}

@media(max-width:700px){.scn .drift,.scn .plane{display:none}.sky .moon{width:1.800rem;height:1.800rem;right:1rem;top:1rem}}
@media(prefers-reduced-motion:reduce){.scn *,.sky *,.tkr .run,.rng .arc{animation:none!important}.scn .drift,.sky .shoot,.sky .skyplane{display:none}}
`;
