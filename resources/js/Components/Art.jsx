const j = (...a) => a.filter(Boolean).join(' ');

export function Cloud({ className }) {
    return (
        <svg viewBox="0 0 130 80" className={className} aria-hidden="true">
            <path d="M32 68C10 68 4 44 24 38 22 16 54 8 66 26 74 14 102 20 100 42 120 42 126 68 102 68Z" fill="#F1F3DF" />
            <path d="M12 60C20 72 40 70 52 70H102C118 70 124 60 122 54 112 64 60 64 12 60Z" fill="#D9DEC2" />
        </svg>
    );
}

export function Cup({ className }) {
    return (
        <svg viewBox="0 0 40 72" className={className} aria-hidden="true">
            <rect x="5" y="3" width="30" height="9" rx="3.5" fill="#2B2F3A" />
            <path d="M8 12h24l-3 50q-.4 4-4.5 4h-9q-4.1 0-4.5-4Z" fill="#F1F3DF" />
            <path d="M9.6 26h20.8l-1 18H10.6Z" fill="#B9C750" />
        </svg>
    );
}

export function Squiggle({ className }) {
    return (
        <svg viewBox="0 0 100 44" className={className} aria-hidden="true">
            <path d="M6 30C14 6 26 6 34 24S54 44 62 22 84 4 94 18" fill="none" stroke="#B9C750" strokeWidth="9" strokeLinecap="round" />
        </svg>
    );
}

/** Convex hill used at the bottom of a section. `fill` is the color of the NEXT section. */
export function Hill({ className, fill = '#E7EBD4' }) {
    return (
        <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className={className} aria-hidden="true">
            <path d="M0 200V118C300 24 1140 24 1440 118V200Z" fill={fill} />
        </svg>
    );
}

/** Concave curve used at the top of a section. `fill` is the color of the PREVIOUS section. */
export function Dip({ className, fill = '#E7EBD4' }) {
    return (
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className={className} aria-hidden="true">
            <path d="M0 0H1440V36C1100 110 340 110 0 36Z" fill={fill} />
        </svg>
    );
}

const HAIR = {
    short: (c) => <path d="M35 30C34 12 68 10 67 30 64 21 42 20 35 30Z" fill={c} />,
    bun: (c) => (
        <>
            <path d="M35 30C34 12 68 10 67 30 64 21 42 20 35 30Z" fill={c} />
            <circle cx="51" cy="13" r="7" fill={c} />
        </>
    ),
    cap: (c) => (
        <>
            <path d="M35 28C35 10 67 10 67 28Z" fill={c} />
            <rect x="48" y="24" width="26" height="6" rx="3" fill={c} />
        </>
    ),
    afro: (c) => <circle cx="51" cy="22" r="19" fill={c} />,
};

/**
 * Flat cartoon person.
 * pose: stand | walk | wave | point | sit | sitpoint
 */
export function Person({
    pose = 'stand', shirt = '#2F6FE0', pants = '#A9B063', skin = '#F3CBA5', hair = '#1B1B22',
    hairStyle = 'short', shoe = '#F1F3DF', flip = false, className = '', delay = 0,
}) {
    const flipStyle = flip ? { transform: 'scaleX(-1)' } : undefined;
    const walking = pose === 'walk';
    const style = (extra = {}) => ({ transformOrigin: '0 0', animationDelay: `${delay}s`, ...extra });
    const hairShape = HAIR[hairStyle] || HAIR.short;
    const longHair = hairStyle === 'long';

    if (pose === 'sit' || pose === 'sitpoint') {
        return (
            <svg viewBox="0 -32 160 172" className={className} style={flipStyle} aria-hidden="true">
                <rect x="86" y="62" width="22" height="58" rx="11" fill={pants} />
                <ellipse cx="102" cy="124" rx="17" ry="7" fill={shoe} />
                <rect x="22" y="58" width="78" height="26" rx="13" fill={pants} />
                <rect x="16" y="14" width="40" height="64" rx="16" fill={shirt} />
                {pose === 'sitpoint' ? (
                    <g transform="translate(46 30)"><g className="wave" style={style()}><g transform="rotate(-125)">
                        <rect x="-6" y="0" width="12" height="46" rx="6" fill={shirt} />
                        <circle cx="0" cy="48" r="7" fill={skin} />
                    </g></g></g>
                ) : (
                    <g transform="translate(38 36) rotate(-62)">
                        <rect x="-6" y="0" width="12" height="44" rx="6" fill={shirt} />
                        <circle cx="0" cy="46" r="7" fill={skin} />
                    </g>
                )}
                <rect x="30" y="2" width="9" height="14" rx="4" fill={skin} />
                <circle cx="36" cy="-2" r="15" fill={skin} />
                <g transform="translate(-15 -32)">{hairShape(hair)}</g>
                <circle cx="43" cy="-2" r="1.7" fill="#1D2330" />
            </svg>
        );
    }

    const armPose = {
        stand: [8, -8],
        walk: [0, 0],
        wave: [8, -165],
        point: [8, -135],
    }[pose] || [8, -8];

    return (
        <svg viewBox="0 0 100 190" className={className} style={flipStyle} aria-hidden="true">
            {longHair && <path d="M34 30C32 8 70 8 68 30L71 58H62V34H40V58H31Z" fill={hair} />}

            <g transform="translate(58 104)">
                <g className={walking ? 'swing-b' : undefined} style={style()}>
                    <rect x="-7" y="0" width="14" height="64" rx="7" fill={pants} />
                    <ellipse cx="3" cy="68" rx="12" ry="6.5" fill={shoe} />
                </g>
            </g>
            <g transform="translate(44 104)">
                <g className={walking ? 'swing-a' : undefined} style={style()}>
                    <rect x="-7" y="0" width="14" height="64" rx="7" fill={pants} />
                    <ellipse cx="3" cy="68" rx="12" ry="6.5" fill={shoe} />
                </g>
            </g>

            <rect x="29" y="48" width="42" height="62" rx="16" fill={shirt} />

            <g transform="translate(35 62)">
                <g className={walking ? 'swing-b' : undefined} style={style()}>
                    <g transform={`rotate(${armPose[0]})`}>
                        <rect x="-6" y="0" width="12" height="44" rx="6" fill={shirt} />
                        <circle cx="0" cy="46" r="7" fill={skin} />
                    </g>
                </g>
            </g>
            <g transform="translate(65 62)">
                <g className={pose === 'wave' ? 'wave' : walking ? 'swing-a' : undefined} style={style()}>
                    <g transform={`rotate(${armPose[1]})`}>
                        <rect x="-6" y="0" width="12" height="44" rx="6" fill={shirt} />
                        <circle cx="0" cy="46" r="7" fill={skin} />
                    </g>
                </g>
            </g>

            <rect x="46" y="40" width="9" height="12" rx="4" fill={skin} />
            <circle cx="51" cy="30" r="15" fill={skin} />
            {hairShape(hair)}
            <circle cx="56" cy="31" r="1.7" fill="#1D2330" />
            <circle cx="46" cy="31" r="1.7" fill="#1D2330" />
        </svg>
    );
}

const CREW = [
    { shirt: '#2F6FE0', pants: '#A9B063', skin: '#F3CBA5', hair: '#1B1B22', hairStyle: 'cap', pose: 'sitpoint' },
    { shirt: '#B9C750', pants: '#2B3A55', skin: '#9B6643', hair: '#1B1B22', hairStyle: 'afro', pose: 'sit' },
    { shirt: '#F1F3DF', pants: '#37415A', skin: '#D79B6B', hair: '#3B2A22', hairStyle: 'bun', pose: 'sit' },
    { shirt: '#2F6FE0', pants: '#C9C57E', skin: '#6F4630', hair: '#14141A', hairStyle: 'short', pose: 'sit' },
    { shirt: '#1D2330', pants: '#A9B063', skin: '#F3CBA5', hair: '#7A4B2A', hairStyle: 'short', pose: 'sit' },
];

/** A group of seated people, drawn overlapping. */
export function Crowd({ className = '', count = 4, flip = false, size = 'h-20 sm:h-28 lg:h-36' }) {
    const people = CREW.slice(0, count);
    return (
        <div className={j('flex items-end -space-x-5', flip && 'flex-row-reverse space-x-reverse', className)}>
            {people.map((p, i) => (
                <Person key={i} {...p} flip={flip} className={j(size, 'w-auto')} />
            ))}
        </div>
    );
}

/** Small flat icon used on course cards and the category list. */
export function CardIcon({ kind, className }) {
    const icons = {
        Tech: (
            <>
                <rect x="8" y="12" width="32" height="21" rx="3" fill="#1D2330" />
                <rect x="11" y="15" width="26" height="15" rx="1.5" fill="#4A8FD9" />
                <path d="M3 36h42l-3 5H6Z" fill="#B9C750" />
            </>
        ),
        Data: (
            <>
                <rect x="9" y="26" width="7" height="14" rx="2" fill="#B9C750" />
                <rect x="21" y="16" width="7" height="24" rx="2" fill="#4A8FD9" />
                <rect x="33" y="8" width="7" height="32" rx="2" fill="#1D2330" />
            </>
        ),
        Design: (
            <>
                <path d="M10 38l4-12L34 6l8 8L22 34Z" fill="#B9C750" />
                <path d="M10 38l4-12 8 8Z" fill="#F3CBA5" />
                <path d="M30 10l8 8" stroke="#1D2330" strokeWidth="3" />
            </>
        ),
        Business: (
            <>
                <rect x="6" y="16" width="36" height="24" rx="4" fill="#4A8FD9" />
                <path d="M17 16v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4" fill="none" stroke="#1D2330" strokeWidth="3" />
                <rect x="6" y="26" width="36" height="4" fill="#1D2330" />
                <rect x="21" y="24" width="6" height="8" rx="1.5" fill="#B9C750" />
            </>
        ),
        Internships: (
            <>
                <rect x="10" y="8" width="28" height="34" rx="4" fill="#F1F3DF" stroke="#1D2330" strokeWidth="3" />
                <path d="M16 18h16M16 25h16M16 32h9" stroke="#1D2330" strokeWidth="3" strokeLinecap="round" />
                <circle cx="35" cy="35" r="7" fill="#B9C750" />
            </>
        ),
    };

    return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
            {icons[kind] || (
                <path d="M24 6l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1Z" fill="#B9C750" />
            )}
        </svg>
    );
}
