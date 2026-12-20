import { useEffect, useState } from 'react';

const KEY = 'stepwise-effects';

/** True when this device should get the light version of the effects. */
export function detectLite() {
    if (typeof window === 'undefined') return false;
    try {
        const forced = new URLSearchParams(window.location.search).get('perf') || window.localStorage.getItem(KEY);
        if (forced === 'lite') return true;
        if (forced === 'full') return false;
    } catch { /* storage can be blocked, carry on */ }
    const nav = window.navigator;
    return Boolean(
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        || nav.connection?.saveData
        || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4)
        || (nav.deviceMemory && nav.deviceMemory <= 4)
        || window.innerWidth < 700
    );
}

/** Lets a visitor turn the heavy effects off (or back on) for good. */
export function setEffects(mode) {
    try { window.localStorage.setItem(KEY, mode); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent('stepwise-perf'));
}

/**
 * Marks <html> with data-perf="lite|full" and data-hidden while the tab is in the background,
 * so the CSS below can calm things down. Call once per layout.
 */
export function usePerf() {
    const [lite, setLite] = useState(false);
    useEffect(() => {
        const root = document.documentElement;
        const apply = () => { const l = detectLite(); root.dataset.perf = l ? 'lite' : 'full'; setLite(l); };
        const vis = () => { if (document.hidden) root.dataset.hidden = '1'; else delete root.dataset.hidden; };
        apply(); vis();
        window.addEventListener('stepwise-perf', apply);
        document.addEventListener('visibilitychange', vis);
        return () => { window.removeEventListener('stepwise-perf', apply); document.removeEventListener('visibilitychange', vis); };
    }, []);
    return lite;
}

/** Runs fn at most once per animation frame, with the latest arguments. */
export function frameThrottle(fn) {
    let raf = 0; let args;
    return (...a) => { args = a; if (raf) return; raf = requestAnimationFrame(() => { raf = 0; fn(...args); }); };
}

/**
 * Global rules. Blurred blobs are the costliest thing on the page (a 90px blur on a huge layer is
 * re-rasterised every frame), so lite mode swaps the blur for a cheap radial mask and drops the
 * purely decorative layers. Background tabs stop all animation.
 */
export const PERF_CSS = `
html[data-hidden] *,html[data-hidden] *::before,html[data-hidden] *::after{animation-play-state:paused!important}
.bd .aur,.mc-blob,.tk-glow,.au-side .blob,.au-main .blob,.dt-hero .orb,.gf .orb{will-change:transform;contain:layout paint style}
html[data-perf=lite] .bd .aur,html[data-perf=lite] .mc-blob,html[data-perf=lite] .tk-glow,html[data-perf=lite] .au-side .blob,html[data-perf=lite] .au-main .blob,html[data-perf=lite] .dt-hero .orb,html[data-perf=lite] .gf .orb{
  filter:none!important;animation:none!important;opacity:.34!important;
  -webkit-mask-image:radial-gradient(closest-side,#000,transparent);mask-image:radial-gradient(closest-side,#000,transparent)}
html[data-perf=lite] .bd .mt,html[data-perf=lite] .bd .sp,html[data-perf=lite] .bd .cell,html[data-perf=lite] .bd .lit,html[data-perf=lite] .bd .floor,html[data-perf=lite] .bd .rp,html[data-perf=lite] .bd .word{display:none!important}
html[data-perf=lite] .ax-fade{filter:none!important}
html[data-perf=lite] .ax-dock .in,html[data-perf=lite] .tk-card,html[data-perf=lite] .au-card,html[data-perf=lite] .au-tag,html[data-perf=lite] .hm-note>div{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
html[data-perf=lite] .gf .glass{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:rgba(20,23,58,.82)!important}
html[data-perf=lite] .gf .big,html[data-perf=lite] .gf .glint{animation:none!important}
html[data-perf=lite] .dt-3d .face,html[data-perf=lite] .dt-3d .face::after,html[data-perf=lite] .mo-3d .spin,html[data-perf=lite] .mo-3d i{animation:none!important}
`;
