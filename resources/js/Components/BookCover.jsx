import { useId } from 'react';

/* A standing 3D book, drawn in the same vector style as the books on the home page. One colour per category. */
const COVERS = {
    Tech: { hi: '#8A84FF', mid: '#5B54E8', lo: '#2F2A9E', ink: '#FFFFFF' },
    Data: { hi: '#5FDCCF', mid: '#22AFA1', lo: '#0E6D64', ink: '#FFFFFF' },
    Design: { hi: '#FFB1C0', mid: '#F4718C', lo: '#B43755', ink: '#FFFFFF' },
    Business: { hi: '#FFDA86', mid: '#F5B436', lo: '#B8770A', ink: '#4A2E00' },
};
const GOLD = '#FFD77A';

export default function BookCover({ category, lessons, className = '' }) {
    const id = `cv${useId().replace(/:/g, '')}`;
    const c = COVERS[category] || COVERS.Tech;
    return (
        <svg viewBox="0 0 150 188" className={`bk3 ${className}`} role="img" aria-label={`${lessons} ${lessons === 1 ? 'lesson' : 'lessons'}, ${category}`} shapeRendering="geometricPrecision">
            <defs>
                <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor={c.hi} /><stop offset=".55" stopColor={c.mid} /><stop offset="1" stopColor={c.lo} />
                </linearGradient>
                <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor={c.lo} /><stop offset=".45" stopColor={c.hi} /><stop offset="1" stopColor={c.lo} />
                </linearGradient>
                <radialGradient id={`${id}sh`}>
                    <stop offset="0" stopColor="#14173A" stopOpacity=".35" /><stop offset="1" stopColor="#14173A" stopOpacity="0" />
                </radialGradient>
            </defs>
            <ellipse className="bk3-shadow" cx="80" cy="176" rx="68" ry="11" fill={`url(#${id}sh)`} />
            <g className="bk3-book" strokeLinejoin="round">
                {/* back cover and the page block seen from above and the side */}
                <path d="M24 14 L114 5 L142 17 L142 157 L134 163 L134 24 L48 32 Z" fill={c.lo} />
                <path d="M26 16 L113 8 L136 18 L48 28 Z" fill="#FFF6E2" />
                <path d="M130 20 L138 18.500 L138 155 L130 162 Z" fill="#EFE2BF" />
                {[132, 134.5, 137].map((x) => <path key={x} d={`M${x} 21 L${x} ${158 - (x - 132)}`} stroke="#B9A77E" strokeWidth=".6" />)}
                {/* spine */}
                <path d="M24 14 L46 26 L46 172 L24 158 Q18 86 24 14 Z" fill={`url(#${id}s)`} />
                {[34, 42, 142, 150].map((y) => <path key={y} d={`M22 ${y} L46 ${y + 12}`} stroke={GOLD} strokeWidth="2.2" fill="none" />)}
                {/* ribbon bookmark */}
                <path d="M108 160 q3 12 -1 24 l6 -5 l7 3 q4 -12 0 -24 Z" fill="#FF5D7E" />
                {/* front cover */}
                <path d="M46 26 L134 17 L134 163 L46 172 Z" fill={`url(#${id}f)`} stroke={c.hi} strokeWidth="1" />
                <path d="M51 26.500 L51 171" stroke="rgba(0,0,0,.22)" strokeWidth="1.400" fill="none" />
                <path d="M57 37 L126 30 L126 153 L57 160 Z" fill="none" stroke={GOLD} strokeWidth="1.4" opacity=".85" />
                <g transform="matrix(1 -0.102 0 1 91.5 94)" textAnchor="middle" fill={c.ink} fontFamily="Inter, system-ui, sans-serif">
                    <text y="-36" fontSize="10" fontWeight="800" letterSpacing="2.500">{String(category).toUpperCase()}</text>
                    <path d="M-20 -26 H20" stroke={GOLD} strokeWidth="1.400" />
                    <text y="20" fontSize="44" fontFamily="'Instrument Serif', Georgia, serif">{String(lessons).padStart(2, '0')}</text>
                    <text y="40" fontSize="8" fontWeight="700" letterSpacing="3">{lessons === 1 ? 'LESSON' : 'LESSONS'}</text>
                </g>
                <path d="M48 28 L134 19" stroke="#fff" strokeWidth="1.4" opacity=".5" fill="none" />
            </g>
        </svg>
    );
}

export const BOOK_CSS = `
.bk3{display:block;width:auto;height:100%;overflow:visible}
.bk3-book{transform-box:fill-box;transform-origin:50% 100%;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.bk3-shadow{transform-box:fill-box;transform-origin:center;transition:transform .5s}
a:hover .bk3-book,.mc-card:hover .bk3-book{transform:translateY(-9px) rotate(-4deg)}
a:hover .bk3-shadow,.mc-card:hover .bk3-shadow{transform:scale(.82)}
@media(prefers-reduced-motion:reduce){.bk3-book,.bk3-shadow{transition:none}}
`;
