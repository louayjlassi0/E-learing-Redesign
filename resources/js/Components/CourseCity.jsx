import { useState } from 'react';

/* One building per published course. Height = number of enrolled students. Real data only. */
const TONES = [
    ['#8F8BFF', '#4B45E8', '#3B35C4'],
    ['#FFDC8F', '#F2AE2E', '#D9930F'],
    ['#6FE3D6', '#1FA396', '#12857A'],
    ['#FFB7C5', '#E8647E', '#C2415A'],
];
const W = 38; // half width of a tile
const H = 19; // half depth of a tile

export default function CourseCity({ courses, onOpen }) {
    const [hov, setHov] = useState(null);
    const list = courses.slice(0, 9);
    const max = Math.max(1, ...list.map((c) => c.count));
    const cols = Math.max(1, Math.ceil(Math.sqrt(list.length)));
    // Tallest at the back so nothing is hidden
    const cells = [];
    for (let s = 0; s < cols * 2; s++) for (let x = 0; x < cols; x++) { const y = s - x; if (y >= 0 && y < cols) cells.push([x, y]); }
    const blocks = list.map((c, i) => {
        const [gx, gy] = cells[i];
        return { c, i, depth: gx + gy, x: (gx - gy) * (W + 9), y: (gx + gy) * (H + 4.5), h: 24 + (c.count / max) * 130 };
    }).sort((a, b) => a.depth - b.depth);
    const span = Math.max(1, cols) * (W + 9);
    const floor = (cols - 1) * (H + 4.5);
    const active = list.find((c) => c.id === hov) || list[0];

    return (
        <div className="cty">
            <style>{CSS}</style>
            <svg viewBox={`${-span - 14} -212 ${span * 2 + 28} ${212 + floor * 2 + 44}`} role="img" aria-label="Enrollments per course, shown as buildings">
                <path d={`M0 ${-H - 16} L${span + 8} ${floor} L0 ${floor * 2 + H + 16} L${-span - 8} ${floor} Z`} fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.16)" strokeDasharray="4 5" />
                {blocks.map(({ c, i, x, y, h, depth }) => {
                    const [top, left, right] = TONES[i % TONES.length];
                    const on = active && active.id === c.id;
                    const floors = Math.max(1, Math.floor((h - 14) / 16));
                    return (
                        <g key={c.id} transform={`translate(${x} ${y})`} className={`bld${on ? ' on' : ''}`} style={{ '--d': `${depth * 90 + 100}ms` }}
                            tabIndex="0" role="link" aria-label={`${c.title}: ${c.count} enrolled`}
                            onPointerEnter={() => setHov(c.id)} onFocus={() => setHov(c.id)}
                            onClick={() => onOpen(c)} onKeyDown={(e) => e.key === 'Enter' && onOpen(c)}>
                            <g className="rise">
                                <path d={`M${-W} 0 L0 ${H} L0 ${H - h} L${-W} ${-h} Z`} fill={left} />
                                <path d={`M${W} 0 L0 ${H} L0 ${H - h} L${W} ${-h} Z`} fill={right} />
                                <path d={`M0 ${-H - h} L${W} ${-h} L0 ${H - h} L${-W} ${-h} Z`} fill={top} />
                                {Array.from({ length: floors }, (_, f) => (
                                    <g key={f} fill="#fff" opacity={(f + i) % 3 === 0 ? 0.95 : 0.35}>
                                        {[0.25, 0.62].map((u) => <path key={u} d={`M${-W + W * u} ${H * u - 16 - f * 16} l${W * 0.18} ${H * 0.18} v6 l${-W * 0.18} ${-H * 0.18} Z`} />)}
                                        {[0.2, 0.57].map((u) => <path key={u} d={`M${W * u} ${H - H * u - 16 - f * 16} l${W * 0.18} ${-H * 0.18} v6 l${-W * 0.18} ${H * 0.18} Z`} />)}
                                    </g>
                                ))}
                                <text y={-H - h - 8} textAnchor="middle">{c.count}</text>
                            </g>
                        </g>
                    );
                })}
            </svg>
            {active && (
                <button type="button" className="tip" onClick={() => onOpen(active)}>
                    <i style={{ background: TONES[list.indexOf(active) % TONES.length][1] }} />
                    <span><b>{active.title}</b><small>{active.count} enrolled · open course →</small></span>
                </button>
            )}
        </div>
    );
}

const CSS = `
.cty{width:100%;display:grid;gap:.6rem;justify-items:center}
.cty svg{width:100%;max-height:23rem;overflow:visible}
.cty .bld{cursor:pointer;outline:none}
.cty .rise{transform-origin:0 19px;animation:cty-up .9s var(--d) cubic-bezier(.2,1.2,.35,1) both;transition:translate .25s,filter .25s}
@keyframes cty-up{from{transform:scaleY(.02);opacity:0}}
.cty .bld.on .rise{translate:0 -9px;filter:brightness(1.18)}
.cty .bld:focus-visible .rise{filter:drop-shadow(0 0 8px #FFC857)}
.cty text{font:700 13px 'JetBrains Mono',ui-monospace,monospace;fill:#fff}
.cty .tip{display:flex;align-items:center;gap:.7rem;max-width:100%;padding:.55rem 1rem;border:0;border-radius:99px;background:rgba(255,255,255,.11);color:#fff;text-align:left;cursor:pointer}
.cty .tip i{width:.8rem;height:.8rem;flex:none;border-radius:.25rem}
.cty .tip b{display:block;font-size:.88rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cty .tip small{font-size:.74rem;color:#D3D6F0}
.cty .tip span{min-width:0}
html[data-theme="dark"] .cty .tip{background:rgba(255,255,255,.11) !important}
@media(prefers-reduced-motion:reduce){.cty .rise{animation:none}}
`;
