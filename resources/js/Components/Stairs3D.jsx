import { useEffect, useRef } from 'react';

/**
 * "Your climb": a spiral staircase drawn in 3D on a canvas. Twelve steps = one course.
 * Steps light up to `progress`, a glowing marble hops up to where you are, and a graduation cap waits at the top.
 * Drag to turn it. It stops drawing when off screen, and stays still if the visitor asks for reduced motion.
 */
const N = 12;
const COLORS = ['#5B54E8', '#4F6BEA', '#3F86E4', '#2FA3D6', '#2EC4B6', '#5FCB97', '#9BCF7A', '#D8CB62', '#FFC857', '#FFAA63', '#FF8F7E', '#FF8FA3'];
const OFF = '#343A6B';

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const shade = (h, k) => `rgb(${rgb(h).map((v) => Math.min(255, Math.round(v * k))).join(',')})`;
const LIGHT = (() => { const v = [-0.45, 0.8, -0.4]; const l = Math.hypot(...v); return v.map((n) => n / l); })();

export default function Stairs3D({ progress = 0, label = '' }) {
    const ref = useRef(null);
    const target = useRef(progress);
    const kick = useRef(() => {});
    target.current = progress;

    useEffect(() => { kick.current(); }, [progress]);

    useEffect(() => {
        const cv = ref.current;
        const ctx = cv.getContext('2d');
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let W = 0, H = 0, raf = 0, visible = true;
        let yaw = 0.6, drag = null, spin = 0;
        let at = still ? (target.current / 100) * N : 0; // marble position, in steps
        const tilt = 0.5, ct = Math.cos(tilt), st = Math.sin(tilt);

        const size = () => {
            const r = cv.getBoundingClientRect();
            const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
            W = r.width; H = r.height;
            cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        // world (x, y up, z) -> screen, with the camera looking slightly down
        const view = (p) => {
            const c = Math.cos(yaw), s = Math.sin(yaw);
            const x = p[0] * c - p[2] * s, z = p[0] * s + p[2] * c, y = p[1] - 165;
            return [x, y * ct + z * st, z * ct - y * st];
        };
        const project = (v) => {
            const f = 1100 / (1100 + v[2]);
            const k = Math.min(W / 400, H / 450);
            return [W / 2 + v[0] * f * k, H * 0.53 - v[1] * f * k, f * k];
        };
        const pol = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
        const stepA = (Math.PI * 2) / 10;
        const topY = (i) => 22 + i * 21;

        const draw = (t) => {
            ctx.clearRect(0, 0, W, H);
            const items = [];
            const face = (pts, color, normal, opt = {}) => {
                const v = pts.map(view);
                const c = Math.cos(yaw), s = Math.sin(yaw);
                const n = [normal[0] * c - normal[2] * s, normal[1], normal[0] * s + normal[2] * c];
                const facing = n[1] * -st + n[2] * ct; // negative = towards the camera
                if (facing > 0.02) return;
                const lit = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
                const z = v.reduce((a, p) => a + p[2], 0) / v.length + (opt.bias || 0);
                items.push({ z, run: () => {
                    ctx.beginPath();
                    v.forEach((p, i) => { const q = project(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
                    ctx.closePath();
                    ctx.fillStyle = shade(color, 0.55 + lit * 0.62);
                    ctx.fill();
                    ctx.strokeStyle = opt.edge || ctx.fillStyle;
                    ctx.lineWidth = opt.edge ? 1.2 : 0.8;
                    ctx.stroke();
                } });
            };

            // ground glow and shadow
            const g0 = project(view([0, 0, 0]));
            ctx.save();
            ctx.translate(g0[0], g0[1]);
            ctx.scale(1, st + 0.05);
            const gr = ctx.createRadialGradient(0, 0, 10, 0, 0, 185 * g0[2]);
            gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.6, 'rgba(106,99,245,.22)'); gr.addColorStop(1, 'rgba(106,99,245,0)');
            ctx.fillStyle = gr;
            ctx.beginPath(); ctx.arc(0, 0, 185 * g0[2], 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // central column, cut into rings so it sorts correctly between the steps
            const M = 40;
            for (let k = 0; k < N; k++) {
                const y0 = k ? topY(k - 1) : 0, y1 = topY(k);
                for (let j = 0; j < M; j++) {
                    const a = (j / M) * Math.PI * 2, b = ((j + 1) / M) * Math.PI * 2, m = (a + b) / 2;
                    face([pol(a, 24, y0), pol(b, 24, y0), pol(b, 24, y1), pol(a, 24, y1)], '#C9CBEF', [Math.cos(m), 0, Math.sin(m)]);
                }
            }

            const done = Math.round((target.current / 100) * N);
            for (let i = 0; i < N; i++) {
                const a0 = i * stepA + 0.03, a1 = (i + 1) * stepA - 0.03;
                const y = topY(i), y0 = y - 13, r0 = 26, r1 = 138;
                const col = i < done ? COLORS[i] : OFF;
                const edge = i < done ? 'rgba(255,255,255,.55)' : 'rgba(170,175,230,.45)';
                const S = 8;
                for (let q = 0; q < S; q++) {
                    const a = a0 + ((a1 - a0) * q) / S, b = a0 + ((a1 - a0) * (q + 1)) / S, m = (a + b) / 2;
                    face([pol(a, r0, y), pol(a, r1, y), pol(b, r1, y), pol(b, r0, y)], col, [0, 1, 0]);
                    face([pol(a, r1, y0), pol(b, r1, y0), pol(b, r1, y), pol(a, r1, y)], col, [Math.cos(m), 0, Math.sin(m)]);
                }
                face([pol(a0, r0, y0), pol(a0, r1, y0), pol(a0, r1, y), pol(a0, r0, y)], col, [Math.sin(a0), 0, -Math.cos(a0)], { edge });
                face([pol(a1, r0, y0), pol(a1, r1, y0), pol(a1, r1, y), pol(a1, r0, y)], col, [-Math.sin(a1), 0, Math.cos(a1)], { edge });
                // handrail post
                const am = (a0 + a1) / 2;
                const p0 = view(pol(am, 130, y)), p1 = view(pol(am, 130, y + 34));
                items.push({ z: p1[2] - 4, run: () => {
                    const A = project(p0), B = project(p1);
                    ctx.strokeStyle = i < done ? '#FFE3A1' : 'rgba(170,175,230,.5)';
                    ctx.lineWidth = 2.4 * B[2]; ctx.lineCap = 'round';
                    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
                    ctx.fillStyle = ctx.strokeStyle;
                    ctx.beginPath(); ctx.arc(B[0], B[1], 3.6 * B[2], 0, Math.PI * 2); ctx.fill();
                } });
            }

            // graduation cap floating above the column
            const capY = topY(N - 1) + 66 + (still ? 0 : Math.sin(t / 700) * 5);
            const sq = (r, y, rot) => [0, 1, 2, 3].map((k) => pol(rot + (k * Math.PI) / 2, r, y));
            const rot = still ? 0.3 : t / 2600;
            const top = sq(50, capY + 9, rot), bot = sq(50, capY + 3, rot);
            face(top, '#2A2F66', [0, 1, 0], { edge: '#FFC857', bias: -30 });
            for (let k = 0; k < 4; k++) {
                const m = rot + (k + 0.5) * (Math.PI / 2);
                face([bot[k], bot[(k + 1) % 4], top[(k + 1) % 4], top[k]], '#171A45', [Math.cos(m), 0, Math.sin(m)], { bias: -29 });
            }
            for (let j = 0; j < M; j++) {
                const a = (j / M) * Math.PI * 2, b = ((j + 1) / M) * Math.PI * 2, m = (a + b) / 2;
                face([pol(a, 20, capY - 14), pol(b, 20, capY - 14), pol(b, 22, capY + 4), pol(a, 22, capY + 4)], '#222657', [Math.cos(m), 0, Math.sin(m)], { bias: -20 });
            }
            const k0 = view([0, capY + 10, 0]), k1 = view(top[0]), k2 = view([top[0][0] * 1.04, capY - 24, top[0][2] * 1.04]);
            items.push({ z: k1[2] - 40, run: () => {
                const A = project(k0), B = project(k1), C = project(k2);
                ctx.strokeStyle = '#FFC857'; ctx.lineWidth = 2.6 * A[2]; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.stroke();
                ctx.lineWidth = 7 * C[2];
                ctx.beginPath(); ctx.moveTo(C[0], C[1]); ctx.lineTo(C[0], C[1] + 12 * C[2]); ctx.stroke();
            } });

            // the marble: hops from step to step
            const idx = Math.max(0, Math.min(N - 1, at - 1));
            const hop = Math.abs(Math.sin(at * Math.PI)) * 34 + (still ? 0 : Math.abs(Math.sin(t / 430)) * 9);
            const ang = (idx + 0.5) * stepA;
            const floor = topY(idx);
            const sh = view(pol(ang, 88, floor + 0.5));
            const mb = view(pol(ang, 88, floor + 15 + hop));
            items.push({ z: mb[2] - 26, run: () => {
                const S = project(sh), P = project(mb), r = 15 * P[2];
                ctx.fillStyle = 'rgba(0,0,0,.3)';
                ctx.beginPath(); ctx.ellipse(S[0], S[1], r * 0.95, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
                const halo = ctx.createRadialGradient(P[0], P[1], r * 0.6, P[0], P[1], r * 2.6);
                halo.addColorStop(0, 'rgba(255,220,140,.55)'); halo.addColorStop(1, 'rgba(255,220,140,0)');
                ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(P[0], P[1], r * 2.6, 0, Math.PI * 2); ctx.fill();
                const ball = ctx.createRadialGradient(P[0] - r * 0.35, P[1] - r * 0.4, r * 0.1, P[0], P[1], r);
                ball.addColorStop(0, '#FFFFFF'); ball.addColorStop(0.35, '#FFE08A'); ball.addColorStop(1, '#E08A00');
                ctx.fillStyle = ball; ctx.beginPath(); ctx.arc(P[0], P[1], r, 0, Math.PI * 2); ctx.fill();
            } });

            items.sort((a, b) => b.z - a.z).forEach((it) => it.run());
        };

        const loop = (t) => {
            raf = 0;
            const goal = (target.current / 100) * N;
            at = still ? goal : at + Math.sign(goal - at) * Math.min(Math.abs(goal - at), 0.07);
            if (!drag && !still) { yaw += 0.0028 + spin; spin *= 0.95; }
            draw(t);
            if (visible && !still) raf = requestAnimationFrame(loop);
        };
        const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
        kick.current = wake;

        const down = (e) => { drag = { x: e.clientX, last: e.clientX }; cv.setPointerCapture?.(e.pointerId); };
        const move = (e) => {
            if (!drag) return;
            const d = (e.clientX - drag.last) * 0.009;
            yaw -= d; spin = -d * 0.4; drag.last = e.clientX; wake();
        };
        const up = () => { drag = null; wake(); };
        cv.addEventListener('pointerdown', down);
        cv.addEventListener('pointermove', move);
        cv.addEventListener('pointerup', up);
        cv.addEventListener('pointercancel', up);

        const ro = new ResizeObserver(() => { size(); draw(performance.now()); });
        ro.observe(cv);
        const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) wake(); });
        io.observe(cv);
        size(); wake();
        const zoom = () => { size(); draw(performance.now()); }; // browser zoom changes the pixel ratio
        window.addEventListener('resize', zoom);
        return () => {
            cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('resize', zoom);
            cv.removeEventListener('pointerdown', down);
            cv.removeEventListener('pointermove', move);
            cv.removeEventListener('pointerup', up);
            cv.removeEventListener('pointercancel', up);
        };
    }, []);

    return (
        <canvas ref={ref} role="img" aria-label={label || `3D staircase: ${progress}% climbed. Drag to turn it.`}
            style={{ width: '100%', height: '100%', display: 'block', cursor: 'grab', touchAction: 'pan-y' }} />
    );
}
