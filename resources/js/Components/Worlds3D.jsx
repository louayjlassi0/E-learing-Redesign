import { useEffect, useRef } from 'react';

/* Two small 3D scenes drawn with vectors on a canvas: an orbit (teacher) and a globe (admin).
   They render at 2x or more, so edges stay sharp on any screen and at any browser zoom. */

const TAU = Math.PI * 2;
const PALETTE = ['#6A63F5', '#2EC4B6', '#FFC857', '#FF8FA3', '#8ED1FC'];

/** Canvas plumbing shared by both scenes: sharp sizing, drag to turn, pause off screen, reduced motion. */
function useScene(draw, onPick) {
    const ref = useRef(null);
    const drawRef = useRef(draw);
    const pickRef = useRef(onPick);
    const kick = useRef(() => {});
    drawRef.current = draw;
    pickRef.current = onPick;
    useEffect(() => { kick.current(); });

    useEffect(() => {
        const cv = ref.current;
        const ctx = cv.getContext('2d');
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let W = 0, H = 0, raf = 0, visible = true, yaw = 0.5, spin = 0, drag = null, hits = [];
        const size = () => {
            const r = cv.getBoundingClientRect();
            const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
            W = r.width; H = r.height;
            cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
            ctx.setTransform(cv.width / (W || 1), 0, 0, cv.height / (H || 1), 0, 0);
            ctx.imageSmoothingQuality = 'high';
        };
        const frame = (t) => {
            raf = 0;
            if (!drag && !still) { yaw += 0.0025 + spin; spin *= 0.95; }
            ctx.clearRect(0, 0, W, H);
            hits = drawRef.current(ctx, W, H, yaw, still ? 4000 : t) || [];
            if (visible && !still) raf = requestAnimationFrame(frame);
        };
        const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
        kick.current = wake;
        const down = (e) => { drag = { x0: e.clientX, x: e.clientX }; cv.setPointerCapture?.(e.pointerId); };
        const move = (e) => {
            if (!drag) return;
            const d = (e.clientX - drag.x) * 0.008;
            yaw -= d; spin = -d * 0.35; drag.x = e.clientX; wake();
        };
        const up = (e) => {
            if (drag && Math.abs(e.clientX - drag.x0) < 5) {
                const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
                const h = hits.find((q) => Math.hypot(q.x - x, q.y - y) < q.r + 8);
                if (h) pickRef.current?.(h.id);
            }
            drag = null; wake();
        };
        cv.addEventListener('pointerdown', down);
        cv.addEventListener('pointermove', move);
        cv.addEventListener('pointerup', up);
        cv.addEventListener('pointercancel', up);
        const redraw = () => { size(); wake(); };
        const ro = new ResizeObserver(redraw);
        ro.observe(cv);
        window.addEventListener('resize', redraw); // browser zoom changes the pixel ratio
        const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) wake(); });
        io.observe(cv);
        redraw();
        return () => {
            cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
            window.removeEventListener('resize', redraw);
            cv.removeEventListener('pointerdown', down);
            cv.removeEventListener('pointermove', move);
            cv.removeEventListener('pointerup', up);
            cv.removeEventListener('pointercancel', up);
        };
    }, []);
    return ref;
}

const STYLE = { width: '100%', height: '100%', display: 'block', cursor: 'grab', touchAction: 'pan-y' };

function ball(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.05, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(0.35, 'rgba(255,255,255,.1)');
    g.addColorStop(0.7, 'rgba(10,12,40,0)'); g.addColorStop(1, 'rgba(10,12,40,.55)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

function glow(ctx, x, y, r, rgbText, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgbText},${a})`); g.addColorStop(1, `rgba(${rgbText},0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

/** Teacher: each course is a planet circling a graduation cap. Bigger planet = more students, who orbit it as moons. */
export function CourseOrbit({ courses = [], active, onPick }) {
    const list = courses.slice(0, 5);
    const ref = useScene((ctx, W, H, yaw, t) => {
        const k = Math.min(W / 490, H / 400);
        const cx = W / 2, cy = H / 2 + 8 * k;
        const tilt = 0.45;
        const max = Math.max(1, ...list.map((c) => c.students));
        const at = (a, R, y = 0) => {
            const x = Math.cos(a) * R, z = Math.sin(a) * R;
            const f = 900 / (900 + z * 0.9);
            return [cx + x * f * k, cy + (z * tilt - y) * f * k, f * k, z];
        };
        const orbits = list.length ? list.map((c, i) => 108 + i * (list.length > 1 ? 100 / (list.length - 1) : 0)) : [108, 155, 200];
        orbits.forEach((R, i) => {
            ctx.beginPath();
            for (let s = 0; s <= 120; s++) { const p = at((s / 120) * TAU, R); s ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
            ctx.strokeStyle = list[i] && list[i].id === active ? 'rgba(255,200,87,.8)' : 'rgba(190,195,255,.22)';
            ctx.lineWidth = 1.2; ctx.stroke();
        });
        for (let i = 0; i < 46; i++) { // stars
            const x = (i * 137.5) % W, y = (i * 89.3) % H;
            ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.2 * Math.abs(Math.sin(t / 900 + i))})`;
            ctx.beginPath(); ctx.arc(x, y, i % 7 ? 0.8 : 1.5, 0, TAU); ctx.fill();
        }
        const things = [];
        // the cap in the middle
        things.push({ z: 0, run: () => {
            const bob = Math.sin(t / 800) * 4 * k;
            glow(ctx, cx, cy - 6 * k, 90 * k, '255,200,87', 0.35);
            const sq = [0, 1, 2, 3].map((n) => { const a = yaw * 0.7 + n * (TAU / 4); return [cx + Math.cos(a) * 52 * k, cy - 22 * k + bob + Math.sin(a) * 23 * k]; });
            ctx.fillStyle = '#262B63';
            ctx.beginPath(); ctx.ellipse(cx, cy + 2 * k + bob, 27 * k, 13 * k, 0, 0, Math.PI); ctx.lineTo(cx - 27 * k, cy - 18 * k + bob); ctx.lineTo(cx + 27 * k, cy - 18 * k + bob); ctx.closePath(); ctx.fill();
            const path = (dy) => { ctx.beginPath(); sq.forEach((p, n) => (n ? ctx.lineTo(p[0], p[1] + dy) : ctx.moveTo(p[0], p[1] + dy))); ctx.closePath(); };
            ctx.fillStyle = '#11143A'; path(6 * k); ctx.fill();
            ctx.fillStyle = '#343A80'; path(0); ctx.fill();
            ctx.strokeStyle = '#FFC857'; ctx.lineWidth = 1.6; ctx.stroke();
            const corner = sq.reduce((a, p) => (p[1] > a[1] ? p : a));
            ctx.lineWidth = 2.6 * k; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(cx, cy - 22 * k + bob); ctx.lineTo(corner[0], corner[1]); ctx.lineTo(corner[0], corner[1] + 26 * k); ctx.stroke();
            ctx.lineWidth = 7 * k; ctx.beginPath(); ctx.moveTo(corner[0], corner[1] + 26 * k); ctx.lineTo(corner[0], corner[1] + 38 * k); ctx.stroke();
        } });
        const hits = [];
        list.forEach((c, i) => {
            const a = yaw * (1.35 - i * 0.12) + i * 2.4;
            const p = at(a, orbits[i]);
            const r = (13 + 17 * Math.sqrt(c.students / max)) * p[2];
            const on = c.id === active;
            things.push({ z: p[3], run: () => {
                if (on) glow(ctx, p[0], p[1], r * 2.4, '255,200,87', 0.45);
                const moons = Math.min(8, Math.ceil(c.students / 6));
                const moon = (front) => {
                    for (let m = 0; m < moons; m++) {
                        const b = t / 900 + (m * TAU) / moons + i;
                        if (Math.sin(b) > 0 !== front) continue;
                        ball(ctx, p[0] + Math.cos(b) * r * 1.65, p[1] + Math.sin(b) * r * 0.55, 2.8 * p[2], '#FFF3D6');
                    }
                };
                moon(false);
                ball(ctx, p[0], p[1], r, PALETTE[i % PALETTE.length]);
                moon(true);
                ctx.textAlign = 'center';
                ctx.font = `600 ${Math.max(11, 12 * p[2])}px Inter, system-ui, sans-serif`;
                ctx.fillStyle = on ? '#FFC857' : '#E9EAF7';
                ctx.fillText(String(c.students), p[0], p[1] + r + 15);
            } });
            hits.push({ id: c.id, x: p[0], y: p[1], r, z: p[3] });
        });
        things.sort((a, b) => b.z - a.z).forEach((o) => o.run());
        return hits.sort((a, b) => a.z - b.z);
    }, onPick);
    return <canvas ref={ref} style={STYLE} role="img" aria-label={`Your courses in orbit: ${list.map((c) => `${c.title}, ${c.students} students`).join('; ') || 'no courses yet'}`} />;
}

/** Admin: the platform as a globe. Lit dots are accounts (coloured by role), arcs are connections between them. */
export function PlatformGlobe({ roles, users = 0 }) {
    const groups = roles ? [[roles.student, '#2EC4B6'], [roles.teacher, '#FFC857'], [roles.admin, '#FF8FA3']] : [[users, '#2EC4B6']];
    const total = groups.reduce((n, g) => n + g[0], 0);
    const lit = Math.min(220, total);
    const COUNT = 760;
    const colorFor = (n) => { // spread lit dots across the globe, keeping each role's share
        const f = (n + 0.5) / lit;
        let acc = 0;
        for (const [v, c] of groups) { acc += v / total; if (f <= acc) return c; }
        return groups[0][1];
    };
    const points = [];
    for (let i = 0; i < COUNT; i++) {
        const y = 1 - (2 * (i + 0.5)) / COUNT, r = Math.sqrt(1 - y * y), a = i * 2.399963;
        points.push([Math.cos(a) * r, y, Math.sin(a) * r]);
    }
    const litAt = new Map();
    for (let n = 0; n < lit; n++) litAt.set((n * 281 + 37) % COUNT, colorFor((n * 97) % lit));
    const litKeys = [...litAt.keys()];

    const ref = useScene((ctx, W, H, yaw, t) => {
        const R = Math.min(W, H) * 0.39, cx = W / 2, cy = H / 2;
        const tl = 0.38, ct = Math.cos(tl), st = Math.sin(tl), c = Math.cos(yaw), s = Math.sin(yaw);
        const turn = (p, h = 1) => {
            const x = (p[0] * c - p[2] * s) * h, z = (p[0] * s + p[2] * c) * h, y = p[1] * h;
            return [cx + x * R, cy - (y * ct - z * st) * R, z * ct + y * st]; // [sx, sy, depth: + is near]
        };
        glow(ctx, cx, cy, R * 1.45, '106,99,245', 0.45);
        const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
        body.addColorStop(0, '#3A3F94'); body.addColorStop(1, '#12153F');
        ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(190,195,255,.45)'; ctx.lineWidth = 1.2; ctx.stroke();
        const ring = (front) => {
            ctx.strokeStyle = 'rgba(255,200,87,.55)'; ctx.lineWidth = 1.4; ctx.beginPath();
            let pen = false;
            for (let i = 0; i <= 160; i++) {
                const a = (i / 160) * TAU, x = Math.cos(a) * 1.28, z = Math.sin(a) * 1.28;
                const X = cx + x * R, Y = cy + (z * 0.28 + x * 0.16) * R;
                if ((z > 0) !== front) { pen = false; continue; }
                pen ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); pen = true;
            }
            ctx.stroke();
            const a = t / 2200;
            if ((Math.sin(a) > 0) === front) ball(ctx, cx + Math.cos(a) * 1.28 * R, cy + (Math.sin(a) * 0.358 + Math.cos(a) * 0.205) * R, 6, '#FFC857');
        };
        ring(false);
        points.forEach((p, i) => {
            const q = turn(p);
            if (q[2] < 0) return;
            const col = litAt.get(i);
            ctx.globalAlpha = 0.25 + q[2] * 0.75;
            ctx.fillStyle = col || '#8D93D6';
            ctx.beginPath(); ctx.arc(q[0], q[1], col ? 2 + q[2] * 2 : 0.7 + q[2] * 0.8, 0, TAU); ctx.fill();
        });
        ctx.globalAlpha = 1;
        const arcs = Math.min(7, Math.floor(litKeys.length / 2));
        for (let n = 0; n < arcs; n++) {
            const A = points[litKeys[(n * 13) % litKeys.length]], B = points[litKeys[(n * 29 + 11) % litKeys.length]];
            const phase = (t / 2600 + n * 0.31) % 1.4;
            const sample = (u) => {
                const v = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u];
                const l = Math.hypot(...v) || 1;
                return turn([v[0] / l, v[1] / l, v[2] / l], 1 + Math.sin(u * Math.PI) * 0.28);
            };
            ctx.lineCap = 'round';
            let prev = null;
            for (let i = 0; i <= 48; i++) {
                const u = i / 48, q = sample(u), d = phase - u;
                if (prev && d > 0 && d < 0.4 && q[2] > -0.1) {
                    ctx.strokeStyle = `rgba(255,224,150,${1 - d / 0.4})`; ctx.lineWidth = 2;
                    ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
                }
                prev = q;
            }
        }
        ring(true);
    });
    return <canvas ref={ref} style={STYLE} role="img" aria-label={`Globe of ${total} accounts`} />;
}
