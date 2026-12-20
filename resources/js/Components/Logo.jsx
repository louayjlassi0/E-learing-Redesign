import { cx } from '@/Components/UI';

/**
 * Stepwise logo: three small layers that lift apart on hover (the same stack as the home page),
 * next to a serif wordmark. `tone="dark"` is for light backgrounds, `tone="light"` for dark ones.
 */
const SLABS = [
    { y: 23, lift: '', top: '#6A63F5', left: '#3B35C4', right: '#4B45E8' },
    { y: 16.5, lift: 'group-hover:-translate-y-0.5', top: '#2EC4B6', left: '#12857A', right: '#1FA396' },
    { y: 10, lift: 'group-hover:-translate-y-1', top: '#FFC857', left: '#D9930F', right: '#F2AE2E' },
];

export default function Logo({ tone = 'dark', className = '', compact = false }) {
    const dark = tone === 'dark';
    return (
        <span className={cx('group inline-flex items-center', compact ? 'gap-2' : 'gap-3', className)}>
            <svg viewBox="0 0 34 34" className={cx('flex-none overflow-visible', compact ? 'h-7 w-7' : 'h-10 w-10')} aria-hidden="true">
                {SLABS.map((s) => (
                    <g key={s.y} className={cx('transition-transform duration-300', s.lift)}>
                        <path d={`M3 ${s.y} L17 ${s.y + 6.5} L17 ${s.y + 11} L3 ${s.y + 4.5} Z`} fill={s.left} />
                        <path d={`M31 ${s.y} L17 ${s.y + 6.5} L17 ${s.y + 11} L31 ${s.y + 4.5} Z`} fill={s.right} />
                        <path d={`M17 ${s.y - 6.5} L31 ${s.y} L17 ${s.y + 6.5} L3 ${s.y} Z`} fill={s.top} />
                    </g>
                ))}
            </svg>
            <span
                className={cx(compact ? 'text-[1.55rem]' : 'text-[2.15rem]', 'leading-none tracking-tight', dark ? 'text-graphite-900' : 'text-white')}
                style={{ fontFamily: "'Instrument Serif', Georgia, 'Times New Roman', serif" }}
            >
                Step<i className={dark ? 'text-mist-500' : 'text-coral-400'}>wise</i>
            </span>
        </span>
    );
}
