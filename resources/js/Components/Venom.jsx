import { useEffect, useRef } from 'react';

/**
 * Venom field: ink tendrils grow from the nearest "venom" element toward the cursor.
 *
 *   <VenomField />                                   once per page (a single fixed canvas)
 *   <a data-venom data-venom-ink="#14173A">…</a>     any pill-shaped element can be a target
 *
 * Only one canvas exists for the whole page, it sleeps while the cursor is away from every target,
 * and touch screens / reduced-motion users get the plain elements.
 */
const REACH = 300;     // how far from a target the cursor wakes it
const N = 5;           // tendrils
const M = 16;          // points per tendril
const STOP = 12;       // the tips stop this far short of the cursor so text stays readable

export default function VenomField() {
    const cv = useRef(null);

    useEffect(() => {
        const c = cv.current;
        if (!c) return undefined;
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

        const ctx = c.getContext('2d');
        let W = 0, H = 0;
        const size = () => {
            W = window.innerWidth; H = window.innerHeight;
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
            c.style.width = W + 'px'; c.style.height = H + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        size();

        const strands = Array.from({ length: N }, (_, i) => ({
            off: i - (N - 1) / 2,
            seed: i * 1.9,
            pts: Array.from({ length: M }, () => ({ x: 0, y: 0 })),
        }));

        let mx = -9999, my = -9999, g = 0, raf = 0, running = false, fresh = true, last = 0;
        let cur = null;
        const t0 = performance.now();
        const sm = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
        const dist = (r) => Math.hypot(Math.max(r.left - mx, 0, mx - r.right), Math.max(r.top - my, 0, my - r.bottom));

        // nearest visible target inside REACH
        const nearest = () => {
            let best = null, bd = REACH;
            for (const el of document.querySelectorAll('[data-venom]')) {
                const r = el.getBoundingClientRect();
                if (r.bottom < -REACH || r.top > H + REACH || r.width === 0) continue;
                const d = dist(r);
                if (d < bd) { bd = d; best = el; }
            }
            return best;
        };

        const release = (el) => { if (el) el.style.transform = ''; };

        const frame = (now) => {
            const dt = Math.min(0.05, (now - last) / 1000); last = now;
            const cand = nearest();
            if (!cur) { cur = cand; fresh = true; }

            let target = 0;
            if (cur && cand === cur) {
                const d = dist(cur.getBoundingClientRect());
                target = sm(Math.min(1, (1 - d / REACH) * 1.8));
            }
            g += (target - g) * (1 - Math.exp(-dt * 8));

            ctx.clearRect(0, 0, W, H);

            // the cursor moved to another target: wait until this one has retracted, then switch
            if (cur && cand !== cur && g < 0.02) { release(cur); cur = cand; fresh = true; g = 0; }
            if (!cur || (g < 0.012 && target === 0 && !cand)) {
                release(cur); cur = null; running = false; fresh = true;
                return;
            }
            if (!cur) { running = false; return; }

            const r = cur.getBoundingClientRect();
            const bw = r.width, bh = r.height, rad = bh / 2;
            const ink = cur.getAttribute('data-venom-ink') || '#14173A';
            const x = mx, y = my;
            const cx = Math.min(r.left + bw - rad, Math.max(r.left + rad, x)), cy = r.top + rad;
            let ux = x - cx, uy = y - cy;
            const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
            const nx = -uy, ny = ux;
            const ox = cx + ux * (rad - 2), oy = cy + uy * (rad - 2);
            const time = (now - t0) / 1000;
            const tipX = x - ux * STOP, tipY = y - uy * STOP;

            for (const st of strands) {
                const sx = ox + nx * st.off * 5, sy = oy + ny * st.off * 5;
                const tx = sx + (tipX + nx * st.off * 8 - sx) * g;
                const ty = sy + (tipY + ny * st.off * 8 - sy) * g;
                const pts = st.pts;
                if (fresh) for (const q of pts) { q.x = sx; q.y = sy; }
                const k = 1 - Math.exp(-dt * 16);
                for (let j = 0; j < M; j++) {
                    const s = j / (M - 1);
                    const bend = (st.off * 10 + Math.sin(time * 1.5 + st.seed) * 10) * Math.sin(Math.PI * s) * g;
                    const wob = Math.sin(time * 2.4 + s * 5 + st.seed) * 4 * s * g;
                    const wx = sx + (tx - sx) * s + nx * (bend + wob);
                    const wy = sy + (ty - sy) * s + ny * (bend + wob);
                    const q = pts[j];
                    const kk = j === 0 ? 1 : k * (1 - 0.45 * s);
                    q.x += (wx - q.x) * kk; q.y += (wy - q.y) * kk;
                }
                ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                const base = Math.min(13, bh * 0.34) * (1 - Math.abs(st.off) * 0.17) * (0.35 + 0.65 * g);
                for (let j = 1; j < M; j++) {
                    const s = j / (M - 1);
                    ctx.lineWidth = Math.max(2, base * Math.pow(1 - s, 0.85) + 2.2);
                    ctx.beginPath(); ctx.moveTo(pts[j - 1].x, pts[j - 1].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
                }
                ctx.beginPath(); ctx.arc(pts[M - 1].x, pts[M - 1].y, 3 + 2.4 * g, 0, 6.2832); ctx.fill();
                ctx.beginPath(); ctx.arc(sx, sy, 6 + 3.5 * g, 0, 6.2832); ctx.fill();
            }
            fresh = false;

            cur.style.transform = `translate(${(ux * 3.5 * g).toFixed(2)}px,${(uy * 2.5 * g).toFixed(2)}px) scale(${(1 + 0.025 * g).toFixed(3)})`;
            raf = requestAnimationFrame(frame);
        };

        const start = () => { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } };
        const onMove = (e) => {
            mx = e.clientX; my = e.clientY;
            if (!running && nearest()) start();
        };
        const onResize = () => size();
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('resize', onResize);
        return () => {
            cancelAnimationFrame(raf);
            release(cur);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('resize', onResize);
        };
    }, []);

    return <canvas ref={cv} aria-hidden="true" style={{ position: 'fixed', left: 0, top: 0, pointerEvents: 'none', zIndex: 30 }} />;
}
