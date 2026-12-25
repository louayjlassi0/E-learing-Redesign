import { Fragment, useId } from 'react';

/* Shared 3D artwork, all vector, in the same style as the books on the home page. */

const INDIGO = { hi: '#8A84FF', mid: '#5B54E8', lo: '#2F2A9E', ink: '#FFFFFF' };
const TEAL = { hi: '#5FDCCF', mid: '#22AFA1', lo: '#0E6D64', ink: '#FFFFFF' };
const AMBER = { hi: '#FFDA86', mid: '#F5B436', lo: '#B8770A', ink: '#4A2E00' };
const CORAL = { hi: '#FFB1C0', mid: '#F4718C', lo: '#B43755', ink: '#FFFFFF' };
const GOLD = '#FFD77A';

const useUid = () => `a3${useId().replace(/:/g, '')}`;

const Lin = ({ id, c, v }) => (
    <linearGradient id={id} x1="0" y1="0" x2={v ? '0' : '1'} y2="1">
        <stop offset="0" stopColor={c.hi} /><stop offset=".55" stopColor={c.mid} /><stop offset="1" stopColor={c.lo} />
    </linearGradient>
);
const Common = ({ id }) => (
    <>
        <radialGradient id={`${id}sh`}><stop offset="0" stopColor="#0B0D2C" stopOpacity=".38" /><stop offset="1" stopColor="#0B0D2C" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}gold`} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FFF3C4" /><stop offset=".5" stopColor="#FFC247" /><stop offset="1" stopColor="#B97400" /></radialGradient>
        <linearGradient id={`${id}paper`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFDF4" /><stop offset="1" stopColor="#EADDB6" /></linearGradient>
    </>
);
const Art = ({ box, id, className = '', defs, shadow, children }) => (
    <svg viewBox={box} className={`a3 ${className}`} aria-hidden="true" shapeRendering="geometricPrecision">
        <defs><Common id={id} />{defs}</defs>
        {shadow && <ellipse className="a3-shadow" cx={shadow[0]} cy={shadow[1]} rx={shadow[2]} ry={shadow[3]} fill={`url(#${id}sh)`} />}
        {children}
    </svg>
);

/* one hardcover seen from a corner: spine left, page edges right */
const spine = (y, u, d) => `${50 + 150 * u} ${y + 55 * u + d}`;
const edge = (y, u, d) => `${200 + 150 * u} ${y + 55 - 55 * u + d}`;
const diamond = (y, k = 1) => `M200 ${y - 55 * k} L${200 + 150 * k} ${y} L200 ${y + 55 * k} L${200 - 150 * k} ${y} Z`;
const quad = (f, y, u0, u1, d0, d1) => `M${f(y, u0, d0)} L${f(y, u1, d0)} L${f(y, u1, d1)} L${f(y, u0, d1)} Z`;

function Volume({ y, dx, c, id, title }) {
    return (
        <g transform={`translate(${dx} 0)`} strokeLinejoin="round">
            <path d={quad(edge, y, 0, 0.975, 5, 27)} fill={`url(#${id}paper)`} />
            {[10, 15, 20].map((d) => <path key={d} d={`M${edge(y, 0.01, d)} L${edge(y, 0.965, d)}`} stroke="#B9A77E" strokeWidth=".8" opacity=".7" />)}
            <path d={quad(edge, y, 0, 1, 26.5, 32)} fill={c.lo} />
            <path d={`M${spine(y, 0, 0)} L${spine(y, 1, 0)} L${spine(y, 1, 32)} Q125 ${y + 66} ${spine(y, 0, 32)} Q40 ${y + 16} ${spine(y, 0, 0)} Z`} fill={c.mid} />
            {[0.1, 0.88].map((u) => <path key={u} d={quad(spine, y, u, u + 0.025, 1.5, 30.5)} fill={GOLD} />)}
            <path d={quad(spine, y, 0.3, 0.7, 9, 23)} fill="#FFF6E2" />
            <path d={quad(edge, y, 0, 1, 0, 5.5)} fill={c.mid} />
            <path d={diamond(y)} fill={`url(#${id}${title})`} stroke={c.hi} strokeWidth="1.2" />
            <path d={diamond(y, 0.82)} fill="none" stroke={GOLD} strokeWidth="1.5" opacity=".85" />
        </g>
    );
}

export function BookStack({ className }) {
    const id = useUid();
    const books = [[206, -5, INDIGO, 'a'], [172, 9, TEAL, 'b'], [138, -8, AMBER, 'c'], [104, 6, CORAL, 'd']];
    return (
        <Art box="30 30 345 280" id={id} className={className} shadow={[200, 286, 180, 22]} defs={books.map(([, , c, k]) => <Lin key={k} id={`${id}${k}`} c={c} />)}>
            {books.map(([y, dx, c, k], i) => (
                <g key={k} className="a3-bob" style={{ '--i': i }}>
                    <Volume y={y} dx={dx} c={c} id={id} title={k} />
                </g>
            ))}
        </Art>
    );
}

export function Cap({ className }) {
    const id = useUid();
    return (
        <Art box="50 -62 300 205" id={id} className={className} shadow={[200, 122, 110, 16]} defs={(
            <Fragment>
                <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6A72D6" /><stop offset=".45" stopColor="#333A8C" /><stop offset="1" stopColor="#181C52" /></linearGradient>
                <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#151947" /><stop offset=".4" stopColor="#454DA8" /><stop offset="1" stopColor="#10123A" /></linearGradient>
            </Fragment>
        )}>
            <g className="a3-float">
                <path d="M134 8 C132 38 138 52 142 56 Q200 86 258 56 C262 52 268 38 266 8 Z" fill={`url(#${id}s)`} />
                <path d="M142 47 Q200 76 258 47" fill="none" stroke="#6972C9" strokeWidth="3" />
                <path d="M68 0 L200 46 L332 0 L332 10 L200 57 L68 10 Z" fill="#12163F" />
                <path d="M200 -46 L332 0 L200 46 L68 0 Z" fill={`url(#${id}b)`} stroke="#8D95E8" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="M200 0 C244 -6 292 0 312 8 C320 14 319 30 319 50" fill="none" stroke="#FFC247" strokeWidth="4.5" strokeLinecap="round" />
                <ellipse cx="200" cy="0" rx="12" ry="7" fill={`url(#${id}gold)`} />
                <g className="a3-swing">
                    {[-9, -6, -3, 0, 3, 6, 9].map((o, i) => <path key={o} d={`M${319 + o * 0.35} 60 Q${319 + o} 76 ${319 + o * 1.4} ${94 + (i % 3) * 2}`} fill="none" stroke={i % 2 ? '#FFC247' : '#E59A10'} strokeWidth="2.6" strokeLinecap="round" />)}
                    <rect x="312" y="50" width="14" height="13" rx="5" fill={`url(#${id}gold)`} />
                </g>
            </g>
        </Art>
    );
}

export function Diploma({ className }) {
    const id = useUid();
    return (
        <Art box="0 0 220 180" id={id} className={className} shadow={[112, 162, 88, 12]}>
            <g className="a3-float" strokeLinejoin="round">
                <path d="M30 34 L178 16 L196 128 L48 148 Z" fill="#B8770A" />
                <path d="M26 28 L174 10 L192 122 L44 142 Z" fill="#F5B436" />
                <path d="M35 36 L167 20 L182 114 L50 132 Z" fill={`url(#${id}paper)`} />
                <path d="M68 50 L140 41" stroke="#2F2A9E" strokeWidth="7" strokeLinecap="round" />
                {[[62, 70, 154, 59], [65, 86, 130, 78], [68, 102, 112, 96]].map(([a, b, c, d]) => <path key={b} d={`M${a} ${b} L${c} ${d}`} stroke="#9A93B8" strokeWidth="4" strokeLinecap="round" />)}
                <path d="M146 112 L138 156 L150 147 L158 158 L162 114 Z" fill="#5B54E8" />
                <path d="M158 112 L170 154 L174 143 L186 148 L170 108 Z" fill="#8A84FF" />
                <circle cx="158" cy="106" r="23" fill="#B97400" />
                <circle cx="156" cy="103" r="22" fill={`url(#${id}gold)`} />
                <path d="M146 103 l7 8 l14 -16" fill="none" stroke="#4A2E00" strokeWidth="4.5" strokeLinecap="round" />
            </g>
        </Art>
    );
}

export function Briefcase({ className }) {
    const id = useUid();
    return (
        <Art box="0 0 220 180" id={id} className={className} shadow={[115, 162, 92, 13]} defs={<Lin id={`${id}f`} c={AMBER} />}>
            <g className="a3-float" strokeLinejoin="round">
                <path d="M78 52 V34 Q78 24 88 23 L128 20 Q138 20 138 30 V48" fill="none" stroke="#2F2A9E" strokeWidth="11" strokeLinecap="round" />
                <path d="M80 50 V34 Q80 27 89 26 L127 23" fill="none" stroke="#8A84FF" strokeWidth="3" strokeLinecap="round" />
                {/* side and top faces */}
                <path d="M172 56 L196 44 Q202 44 202 52 V126 Q202 132 196 136 L172 152 Z" fill="#8F5A04" />
                <path d="M30 56 L56 44 H194 L172 56 Z" fill="#FFE4A8" />
                <rect x="24" y="54" width="150" height="100" rx="14" fill={`url(#${id}f)`} />
                <path d="M24 90 Q99 116 174 90 V68 Q174 54 160 54 H38 Q24 54 24 68 Z" fill="#FFD36E" />
                <path d="M24 90 Q99 116 174 90" fill="none" stroke="#9C6405" strokeWidth="2.5" />
                <path d="M32 98 V142 M166 98 V142" stroke="#FFF2CF" strokeWidth="2" strokeDasharray="5 6" opacity=".8" />
                <rect x="84" y="94" width="30" height="24" rx="7" fill="#2F2A9E" />
                <rect x="87" y="92" width="24" height="22" rx="6" fill={`url(#${id}gold)`} />
                <circle cx="99" cy="103" r="4" fill="#4A2E00" />
            </g>
        </Art>
    );
}

export function Magnifier({ className }) {
    const id = useUid();
    return (
        <Art box="0 0 220 180" id={id} className={className} shadow={[105, 164, 88, 12]} defs={<Lin id={`${id}f`} c={INDIGO} />}>
            <g strokeLinejoin="round">
                {/* a closed book lying flat */}
                <path d="M22 122 L104 150 L188 118 L188 134 L104 166 L22 138 Z" fill="#2F2A9E" />
                <path d="M104 153 L185 122 L185 132 L104 163 Z" fill={`url(#${id}paper)`} />
                <path d="M22 122 L106 92 L188 118 L104 150 Z" fill={`url(#${id}f)`} />
                <path d="M42 122 L106 100 L168 119 L104 143 Z" fill="none" stroke={GOLD} strokeWidth="1.6" />
                <g className="a3-float">
                    <path d="M128 82 L164 122" stroke="#8F5A04" strokeWidth="17" strokeLinecap="round" />
                    <path d="M127 80 L162 119" stroke="#F5B436" strokeWidth="11" strokeLinecap="round" />
                    <circle cx="100" cy="54" r="42" fill="#DDF3FF" fillOpacity=".55" />
                    <circle cx="100" cy="54" r="42" fill="none" stroke="#8F5A04" strokeWidth="11" />
                    <circle cx="98" cy="52" r="42" fill="none" stroke={`url(#${id}gold)`} strokeWidth="8" />
                    <path d="M74 46 Q80 28 100 24" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
                </g>
            </g>
        </Art>
    );
}

export function OpenBook({ className }) {
    const id = useUid();
    return (
        <Art box="0 0 220 180" id={id} className={className} shadow={[110, 160, 98, 13]}>
            <g className="a3-float" strokeLinejoin="round">
                <path d="M10 62 L110 92 L210 62 L210 122 L110 156 L10 122 Z" fill="#0E6D64" />
                <path d="M16 62 L110 88 L204 62 L204 114 L110 146 L16 114 Z" fill="#E4D5AE" />
                <path d="M110 84 C86 56 48 48 18 56 L18 108 C50 102 86 112 110 138 Z" fill={`url(#${id}paper)`} />
                <path d="M110 84 C134 56 172 48 202 56 L202 108 C170 102 134 112 110 138 Z" fill="#FFFDF4" />
                <path d="M110 84 V138" stroke="#C9B98C" strokeWidth="2" />
                {[0, 14, 28].map((d) => <path key={d} d={`M34 ${68 + d} C56 ${66 + d} 80 ${73 + d} 96 ${85 + d} M124 ${85 + d} C140 ${73 + d} 164 ${66 + d} 186 ${68 + d}`} fill="none" stroke="#8A84FF" strokeWidth="3.5" strokeLinecap="round" opacity=".75" />)}
                <path className="a3-page" d="M110 84 C122 48 152 30 182 28 L184 74 C154 80 126 100 110 138 Z" fill="#FFF8E6" stroke="#D9C99C" />
                <path d="M116 138 l4 34 l7 -8 l8 5 l-6 -36 Z" fill="#FF5D7E" />
            </g>
        </Art>
    );
}

export function PaperPlane({ className }) {
    const id = useUid();
    return (
        <Art box="0 0 220 180" id={id} className={className} shadow={[116, 160, 64, 10]} defs={<Lin id={`${id}f`} c={CORAL} />}>
            <path className="a3-trail" d="M12 150 C40 160 66 140 56 122 S70 100 92 108" fill="none" stroke="#8A84FF" strokeWidth="3.5" strokeDasharray="3 10" strokeLinecap="round" />
            <g className="a3-float" strokeLinejoin="round">
                <path d="M204 20 L28 76 L86 104 Z" fill={`url(#${id}paper)`} />
                <path d="M204 20 L86 104 L98 146 L118 116 Z" fill="#B43755" />
                <path d="M204 20 L118 116 L164 138 Z" fill={`url(#${id}f)`} />
                <path d="M204 20 L86 104" stroke="#C9B98C" strokeWidth="1.5" fill="none" />
            </g>
        </Art>
    );
}

export const A3_CSS = `
.a3{display:block;width:100%;height:auto;overflow:visible}
.a3-float{animation:a3-float 5s ease-in-out infinite}
.a3-shadow{transform-box:fill-box;transform-origin:center;animation:a3-shadow 5s ease-in-out infinite}
.a3-bob{animation:a3-bob 5s ease-in-out calc(var(--i) * .25s) infinite}
.a3-swing{transform-box:fill-box;transform-origin:50% 0;animation:a3-swing 3.2s ease-in-out infinite}
.a3-page{transform-box:view-box;transform-origin:110px 110px;animation:a3-page 4.5s ease-in-out infinite}
.a3-trail{animation:a3-trail 1.6s linear infinite}
@keyframes a3-float{50%{transform:translateY(-8px)}}
@keyframes a3-shadow{50%{transform:scale(.86);opacity:.7}}
@keyframes a3-bob{50%{transform:translateY(calc(var(--i) * -3px))}}
@keyframes a3-swing{25%{transform:rotate(8deg)}75%{transform:rotate(-6deg)}}
@keyframes a3-page{0%,35%{transform:none;opacity:1}70%{transform:scaleX(-.95);opacity:1}71%,100%{transform:scaleX(-.95);opacity:0}}
@keyframes a3-trail{to{stroke-dashoffset:-26}}
@media(prefers-reduced-motion:reduce){.a3 *{animation:none!important}}
`;
