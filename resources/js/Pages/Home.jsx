import BookCover, { BOOK_CSS } from '@/Components/BookCover';
import { A3_CSS, Briefcase, Cap, Diploma, Magnifier, OpenBook, PaperPlane } from '@/Components/Art3D';
import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { generate as traceText } from '@/lib/tig';
import VideoWordmark from '@/Components/VideoWordmark';
import { LETTER_SCENES } from '@/Components/letterScenes';

// Each letter plays a small live animation (see letterScenes.js). To use real video instead, pass clips={LETTER_CLIPS}.
const LETTER_CLIPS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/videos/letters/l${n}`);

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

const STEPS = [
    ['01', 'Learn', 'Lessons with real progress', 'Read, watch and download. Your percentage grows with every lesson you finish.'],
    ['02', 'Certify', 'Certificates', 'Finish a course and print a certificate to add to your CV.'],
    ['03', 'Apply', 'Apply with your CV', 'Send a PDF and a message to the teacher who posted the offer.'],
    ['04', 'Talk', 'Talk to teachers', 'Every application has its own conversation until a decision is made.'],
];

/* ------------------------------------------------------------------ */
/*  The ribbon camera script                                           */
/*  One cue per page section (same order as the sections in the page). */
/*  pts = 8 control points as x,y pairs in viewport fractions.         */
/*  The engine blends between neighbouring cues by scroll position.    */
/* ------------------------------------------------------------------ */

const CUES = [
    { w: 0.062, head: 1, pts: [-0.1, 1.0, 0.15, 0.92, 0.35, 1.02, 0.55, 0.9, 0.68, 0.6, 0.82, 0.25, 0.95, 0.4, 1.1, 0.15] },     // hero
    { w: 0.058, head: 1, pts: [1.1, 0.05, 0.88, 0.12, 0.66, 0.3, 0.72, 0.6, 0.92, 0.78, 0.8, 0.98, 0.55, 0.9, 0.5, 1.1] },       // layers
    { w: 0.04, head: 1, pts: [-0.1, 1.0, 0.15, 0.95, 0.35, 1.03, 0.55, 0.96, 0.75, 1.03, 0.95, 0.95, 1.1, 1.0, 1.15, 1.1] },      // courses
    { w: 0.06, head: 1, pts: [-0.1, 0.8, 0.08, 0.95, 0.3, 1.04, 0.5, 0.97, 0.7, 1.06, 0.9, 0.98, 1.1, 0.85, 1.15, 0.62] },   // internships (dark): kept along the bottom edge, away from the text
    { w: 0.056, head: 1, pts: [1.1, -0.05, 0.85, 0.05, 0.62, 0.04, 0.5, 0.2, 0.05, 0.95, 0.3, 1.02, 0.5, 0.96, 0.7, 1.05] },     // chat
    { w: 0.075, head: 1, pts: [0.15, 0.55, 0.2, 0.2, 0.5, 0.08, 0.82, 0.2, 0.88, 0.55, 0.7, 0.85, 0.4, 0.88, 0.2, 0.72] },       // closing (dark)
];

const INK = { light: '#6A63F5', dark: '#FFB938' };

/* ------------------------------------------------------------------ */
/*  Engine: one fixed canvas, one clock, everything driven from scroll */
/* ------------------------------------------------------------------ */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

function catmull(p, n) {
    // p: flat [x,y,...] -> dense polyline through all control points
    const out = [];
    const cnt = p.length / 2;
    const at = (i) => { const k = clamp(i, 0, cnt - 1) | 0; return [p[k * 2], p[k * 2 + 1]]; };
    for (let i = 0; i < cnt - 1; i++) {
        const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
        for (let s = 0; s < n; s++) {
            const t = s / n, t2 = t * t, t3 = t2 * t;
            out.push(
                0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
            );
        }
    }
    out.push(p[p.length - 2], p[p.length - 1]);
    return out;
}

function useInk(rootRef, canvasRef) {
    useEffect(() => {
        const root = rootRef.current;
        const cv = canvasRef.current;
        if (!root || !cv) return undefined;

        const ctx = cv.getContext('2d');
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const secs = [...root.querySelectorAll('[data-sec]')];
        const reveals = [...root.querySelectorAll('[data-rv]')];
        const explode = root.querySelector('[data-explode]');
        const hero = root.querySelector('[data-hero]');

        let vw = 0, vh = 0, dpr = 1, quality = 1, lowPower = false;
        const resize = () => {
            vw = window.innerWidth; vh = window.innerHeight;
            const cap = vw < 768 ? 1.25 : 1.5;                      // cap pixel ratio, less on phones
            dpr = Math.max(Math.min(window.devicePixelRatio || 1, 1), Math.min(window.devicePixelRatio || 1, cap) * quality);   // never below 1x, or lines go soft
            cv.width = Math.round(vw * dpr);
            cv.height = Math.round(vh * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();

        // current state, eased toward the target every frame
        const cur = new Float32Array(CUES[0].pts);
        const tgt = new Float32Array(16);
        let curW = CUES[0].w;
        let curHead = 0;

        // pointer
        const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
        let ptrSeen = false;
        const onMove = (e) => { ptrSeen = true; ptr.x = e.clientX / window.innerWidth - 0.5; ptr.y = e.clientY / window.innerHeight - 0.5; lastActive = performance.now(); };
        let lastActive = performance.now();
        const onScroll = () => { lastActive = performance.now(); };

        let raf = 0, last = performance.now(), t0 = last, frame = 0, accDt = 0, accN = 0;
        let lastP = -1, lastHX = 9, lastHY = 9;

        /* The trail: a thin path that draws itself as you scroll, with a glowing head,
           and numbered stops that light up once you have passed them. Same idea as the product: steps. */
        const STOPS = [245, 175, 300, 345, 400];
        const hue = (u) => {
            const x = clamp(u) * (STOPS.length - 1), i = Math.min(STOPS.length - 2, Math.floor(x));
            return STOPS[i] + (STOPS[i + 1] - STOPS[i]) * (x - i);
        };
        const col = (u, dark, al = 1) => `hsla(${hue(u).toFixed(0)},${dark ? 88 : 76}%,${dark ? 68 : 56}%,${al})`;

        const draw = (poly, headCount, base, dark, time) => {
            const total = poly.length / 2;
            const n = headCount;
            if (n < 2) return;
            // the thick ribbon: solid blue on light sections, yellow on dark ones, tapering up to a rounded head
            const colr = dark ? INK.dark : INK.light;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.fillStyle = colr;
            const wAt = (i) => {
                const s = i / (n - 1);
                return Math.max(3, base * (0.12 + 0.88 * Math.pow(s, 0.7)) * 0.62);
            };
            // draw as overlapping discs along the path: perfectly smooth edges, no joints
            ctx.beginPath();
            for (let i = 0; i < n; i++) {
                const x = poly[i * 2], y = poly[i * 2 + 1], r = wAt(i) / 2;
                ctx.moveTo(x + r, y);
                ctx.arc(x, y, r, 0, Math.PI * 2);
                if (i < n - 1) {
                    const dx = poly[i * 2 + 2] - x, dy = poly[i * 2 + 3] - y;
                    const steps = Math.min(40, Math.ceil(Math.hypot(dx, dy) / Math.max(1.5, r * 0.3)));
                    const r2 = wAt(i + 1) / 2;
                    for (let s = 1; s < steps; s++) {
                        const f = s / steps, rr = r + (r2 - r) * f;
                        ctx.moveTo(x + dx * f + rr, y + dy * f);
                        ctx.arc(x + dx * f, y + dy * f, rr, 0, Math.PI * 2);
                    }
                }
            }
            ctx.fill();
            // soft highlight along the top edge
            ctx.strokeStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.3)';
            ctx.lineWidth = Math.max(1.5, base * 0.05);
            ctx.beginPath();
            const off = (i) => wAt(i) * 0.22;
            ctx.moveTo(poly[0], poly[1] - off(0));
            for (let k = 1; k < n; k++) ctx.lineTo(poly[k * 2], poly[k * 2 + 1] - off(k));
            ctx.stroke();

            // the tassel: the cap's gold cord ends the ribbon. A knot caps the round end so the join is seamless,
            // then the strands hang from it and sway.
            const hx = poly[(n - 1) * 2], hy = poly[(n - 1) * 2 + 1];
            const hw = wAt(n - 1);
            const kr = hw * 0.42;
            const GOLD = '#FFB938', GOLD_D = '#C98400', GOLD_L = '#FFE08A', EDGE = dark ? '#14173A' : '#1B1F4B';
            const sway = lowPower ? 0 : Math.sin(time * 1.6) * 0.18 + Math.sin(time * 2.7) * 0.06;
            const L = Math.max(26, hw * 1.7);
            // cord collar wrapped over the ribbon end
            ctx.save();
            ctx.lineWidth = Math.max(2, kr * 0.22);
            ctx.strokeStyle = EDGE;
            ctx.fillStyle = GOLD;
            ctx.beginPath(); ctx.arc(hx, hy, kr * 1.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = GOLD_D; ctx.lineWidth = Math.max(1.5, kr * 0.16);
            for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.arc(hx, hy, kr * (0.78 + k * 0.2), -0.6, 2.4); ctx.stroke(); }
            ctx.restore();
            // strands
            ctx.save();
            ctx.translate(hx, hy + kr * 0.9);
            ctx.rotate(sway);
            const N = 11;
            ctx.lineCap = 'round';
            for (let s = 0; s < N; s++) {
                const f = s / (N - 1) - 0.5;
                const x0 = f * kr * 1.5;
                const bend = Math.sin(time * 1.9 + s * 0.5) * (lowPower ? 0 : kr * 0.12);
                ctx.beginPath();
                ctx.moveTo(x0, 0);
                ctx.bezierCurveTo(x0 * 1.3 + bend, L * 0.4, x0 * 1.7 + bend * 1.6, L * 0.75, x0 * 1.9 + bend * 2, L);
                ctx.lineWidth = Math.max(1.6, kr * 0.2);
                ctx.strokeStyle = s % 2 ? GOLD : GOLD_L;
                ctx.stroke();
            }
            // band that gathers the strands
            ctx.fillStyle = GOLD_D;
            ctx.strokeStyle = EDGE;
            ctx.lineWidth = Math.max(1.5, kr * 0.14);
            const bw = kr * 1.05, bh = Math.max(5, kr * 0.5);
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(-bw, L * 0.1, bw * 2, bh, bh / 2) : ctx.rect(-bw, L * 0.1, bw * 2, bh);
            ctx.fill(); ctx.stroke();
            ctx.restore();
        };

        const loop = (now) => {
            raf = requestAnimationFrame(loop);
            if (document.hidden) return;

            // idle: drop to ~30 fps
            const idle = now - lastActive > 2500;
            frame++;
            if (idle && frame % 2) return;

            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;

            // adaptive quality: if frames are slow, step the resolution down, then stop the wobble
            accDt += dt; accN++;
            if (accN >= 45) {
                if (accDt / accN > 0.028) {
                    if (quality > 0.85) { quality = Math.max(0.85, quality * 0.9); resize(); } else lowPower = true;
                }
                accDt = 0; accN = 0;
            }

            const rects = secs.map((s) => s.getBoundingClientRect());

            // 1. which two cues are we between? (cues are pinned to section centres)
            const cy = vh * 0.5;
            const mids = rects.map((r) => r.top + r.height / 2);
            let a = 0, b = 0, t = 0;
            if (cy <= mids[0]) { a = b = 0; }
            else if (cy >= mids[mids.length - 1]) { a = b = mids.length - 1; }
            else {
                for (let i = 0; i < mids.length - 1; i++) {
                    if (cy >= mids[i] && cy < mids[i + 1]) { a = i; b = i + 1; t = smooth((cy - mids[i]) / (mids[i + 1] - mids[i])); break; }
                }
            }
            const ca = CUES[Math.min(a, CUES.length - 1)], cb = CUES[Math.min(b, CUES.length - 1)];
            for (let k = 0; k < 16; k++) tgt[k] = ca.pts[k] * (1 - t) + cb.pts[k] * t;
            const tw = ca.w * (1 - t) + cb.w * t;
            const th = ca.head * (1 - t) + cb.head * t;

            // 2. the cursor nudges the ribbon's head
            ptr.sx += (ptr.x - ptr.sx) * 0.08; ptr.sy += (ptr.y - ptr.sy) * 0.08;
            tgt[14] += ptr.sx * 0.12; tgt[15] += ptr.sy * 0.12;

            // 3. ease toward the target (frame-rate independent)
            const k = reduce ? 1 : 1 - Math.exp(-dt * 4.5);
            for (let i = 0; i < 16; i++) cur[i] += (tgt[i] - cur[i]) * k;
            curW += (tw - curW) * k;
            const intro = reduce ? 1 : 1 - Math.pow(1 - clamp((now - t0) / 1900), 3);
            curHead += (th * intro - curHead) * (reduce ? 1 : 1 - Math.exp(-dt * 6));

            // 4. build the polyline in pixels, with a slow breathing wobble
            const time = (now - t0) / 1000;
            const wob = reduce || lowPower ? 0 : 1;
            const px = new Array(16);
            for (let i = 0; i < 8; i++) {
                px[i * 2] = (cur[i * 2] + Math.sin(time * 0.55 + i * 1.3) * 0.012 * wob) * vw;
                px[i * 2 + 1] = (cur[i * 2 + 1] + Math.cos(time * 0.47 + i * 1.7) * 0.012 * wob) * vh;
            }
            const poly = catmull(px, 12);
            const headCount = Math.floor((poly.length / 2) * clamp(curHead));
            const base = curW * Math.min(vw, 1500) * (vw < 640 ? 1.1 : 1);

            // 5. paint: each visible section gets its own ink colour (the flip at the edges)
            ctx.clearRect(0, 0, vw, vh);
            rects.forEach((r, i) => {
                if (r.bottom <= 0 || r.top >= vh) return;
                const dark = secs[i].dataset.dark === '1';
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, Math.max(0, r.top), vw, Math.min(vh, r.bottom) - Math.max(0, r.top));
                ctx.clip();
                draw(poly, headCount, base, dark, time);
                ctx.restore();
            });

            // 6. scroll-driven DOM: reveals, exploded view, hero parallax
            for (const el of reveals) {
                if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < vh * 0.9) el.classList.add('is-in');
            }
            if (explode) {
                const r = explode.getBoundingClientRect();
                const total = r.height - vh;
                const p = clamp(total > 0 ? -r.top / total : 0);
                if (Math.abs(p - lastP) > 0.0005) {
                    lastP = p;
                    const up = smooth((p - 0.1) / 0.32);
                    const down = smooth((p - 0.84) / 0.16);
                    const e = up * (1 - down);
                    explode.style.setProperty('--e', e.toFixed(4));
                    explode.style.setProperty('--p', p.toFixed(4));
                    explode.dataset.step = String(Math.min(3, Math.floor(clamp((p - 0.3) / 0.5) * 4)));
                    explode.dataset.open = e > 0.55 ? '1' : '0';
                }
            }
            if (hero && (Math.abs(ptr.sx - lastHX) > 0.001 || Math.abs(ptr.sy - lastHY) > 0.001)) {
                lastHX = ptr.sx; lastHY = ptr.sy;
                hero.style.setProperty('--px', ptr.sx.toFixed(3));
                hero.style.setProperty('--py', ptr.sy.toFixed(3));
            }
        };

        const onResize = () => resize();
        window.addEventListener('resize', onResize);
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('pointermove', onMove, { passive: true });
        raf = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', onResize);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('pointermove', onMove);
        };
    }, [rootRef, canvasRef]);
}

/* ------------------------------------------------------------------ */
/*  The object: a stack of four layers topped with a graduation cap.   */
/*  Pure SVG, no images, no WebGL.                                     */
/* ------------------------------------------------------------------ */

const T = 32; // slab thickness
const LAYERS = [
    { y: 470, lift: 0, dl: 0.378, top: '#6A63F5', left: '#3B35C4', right: '#4B45E8' },
    { y: 436, lift: -62, dl: 0.294, top: '#2EC4B6', left: '#12857A', right: '#1FA396' },
    { y: 402, lift: -124, dl: 0.19, top: '#FFC857', left: '#D9930F', right: '#F2AE2E' },
    { y: 368, lift: -186, dl: 0.084, top: '#FF8FA3', left: '#D9506B', right: '#F26A85' },
];
const CAP = { y: 310, lift: -250, dl: 0 };

/* Each layer is a hardcover book seen from a corner: spine on the left, page edges on the right.
   It is all vector, so it stays sharp at any size or zoom. */
const BOOKS = [
    { title: 'LEARN', dx: -5, hi: '#8A84FF', mid: '#5B54E8', lo: '#2F2A9E', ink: '#FFFFFF' },
    { title: 'CERTIFY', dx: 7, hi: '#5FDCCF', mid: '#22AFA1', lo: '#0E6D64', ink: '#FFFFFF' },
    { title: 'APPLY', dx: -6, hi: '#FFDA86', mid: '#F5B436', lo: '#B8770A', ink: '#4A2E00' },
    { title: 'TALK', dx: 4, hi: '#FFB1C0', mid: '#F4718C', lo: '#B43755', ink: '#FFFFFF' },
];
const GOLD = '#FFD77A';

/* a point on the spine (left face) or fore edge (right face): u runs along the edge, d is the depth below the top */
const spine = (y, u, d) => `${50 + 150 * u} ${y + 55 * u + d}`;
const edge = (y, u, d) => `${200 + 150 * u} ${y + 55 - 55 * u + d}`;
const diamond = (y, k = 1) => `M200 ${y - 55 * k} L${200 + 150 * k} ${y} L200 ${y + 55 * k} L${200 - 150 * k} ${y} Z`;

function Book({ y, b, id }) {
    const quad = (f, u0, u1, d0, d1) => `M${f(y, u0, d0)} L${f(y, u1, d0)} L${f(y, u1, d1)} L${f(y, u0, d1)} Z`;
    return (
        <g transform={`translate(${b.dx} 0)`} strokeLinejoin="round">
            {/* page block */}
            <path d={quad(edge, 0, 0.975, 5, 27)} fill={`url(#${id}p)`} />
            {[9.5, 13, 16.5, 20, 23.5].map((d, i) => (
                <path key={d} d={`M${edge(y, 0.01, d)} L${edge(y, 0.965, d + (i % 2 ? 0.6 : -0.4))}`} stroke="#B9A77E" strokeWidth="0.7" opacity=".75" fill="none" />
            ))}
            <path d={quad(edge, 0, 0.975, 5, 9)} fill="#000" opacity=".12" />
            {/* back cover */}
            <path d={quad(edge, 0, 1, 26.5, 32)} fill={b.lo} />
            {/* spine, shaded as a rounded surface */}
            <path d={`M${spine(y, 0, 0)} L${spine(y, 1, 0)} L${spine(y, 1, 32)} Q125 ${y + 66} ${spine(y, 0, 32)} Q40 ${y + 16} ${spine(y, 0, 0)} Z`} fill={`url(#${id}s)`} />
            {[0.09, 0.14, 0.86, 0.91].map((u) => <path key={u} d={quad(spine, u, u + 0.018, 1.5, 30.5)} fill={GOLD} opacity=".95" />)}
            <path d={quad(spine, 0.3, 0.7, 9, 23)} fill="#FFF6E2" />
            <path d={quad(spine, 0.34, 0.66, 13.4, 15.4)} fill={b.lo} opacity=".85" />
            <path d={quad(spine, 0.4, 0.6, 18, 19.6)} fill={b.lo} opacity=".5" />
            {/* front cover: thickness, face, gold frame and its title */}
            <path d={quad(edge, 0, 1, 0, 5.5)} fill={b.mid} />
            <path d={`M${edge(y, 0, 5.5)} L${edge(y, 1, 5.5)}`} stroke="rgba(0,0,0,.25)" strokeWidth="1" fill="none" />
            <path d={diamond(y)} fill={`url(#${id}t)`} stroke={b.hi} strokeWidth="1.2" />
            <path d={diamond(y, 0.83)} fill="none" stroke={GOLD} strokeWidth="1.4" opacity=".8" />
            <path d={`M55 ${y} L200 ${y - 53} L345 ${y}`} fill="none" stroke="#fff" strokeWidth="1.6" opacity=".45" />
            <text transform={`matrix(.939 .344 -.939 .344 200 ${y})`} textAnchor="middle" dominantBaseline="central" fontFamily="Inter, system-ui, sans-serif" fontSize="30" fontWeight="800" letterSpacing="5" fill={b.ink}>{b.title}</text>
        </g>
    );
}

function Stack() {
    const id = `bk${useId().replace(/:/g, '')}`;
    const cy = CAP.y;
    return (
        <svg viewBox="0 0 400 560" className="hm-stack" aria-hidden="true" shapeRendering="geometricPrecision" textRendering="geometricPrecision">
            <defs>
                {BOOKS.map((b, i) => (
                    <Fragment key={b.title}>
                        <linearGradient id={`${id}${i}t`} x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor={b.hi} /><stop offset=".55" stopColor={b.mid} /><stop offset="1" stopColor={b.lo} />
                        </linearGradient>
                        <linearGradient id={`${id}${i}s`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0" stopColor={b.lo} /><stop offset=".3" stopColor={b.hi} /><stop offset=".62" stopColor={b.mid} /><stop offset="1" stopColor={b.lo} />
                        </linearGradient>
                        <linearGradient id={`${id}${i}p`} x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0" stopColor="#E4D5AE" /><stop offset=".5" stopColor="#FFF8E6" /><stop offset="1" stopColor="#EFE2BF" />
                        </linearGradient>
                    </Fragment>
                ))}
                <linearGradient id={`${id}board`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#4A52A8" /><stop offset=".45" stopColor="#252B6B" /><stop offset="1" stopColor="#121540" />
                </linearGradient>
                <linearGradient id={`${id}skull`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#0E1138" /><stop offset=".4" stopColor="#343B8A" /><stop offset="1" stopColor="#0B0D2C" />
                </linearGradient>
                <radialGradient id={`${id}gold`} cx=".35" cy=".3" r=".8">
                    <stop offset="0" stopColor="#FFF3C4" /><stop offset=".5" stopColor="#FFC247" /><stop offset="1" stopColor="#B97400" />
                </radialGradient>
                <radialGradient id={`${id}shadow`}>
                    <stop offset="0" stopColor="#14173A" stopOpacity=".34" /><stop offset=".65" stopColor="#14173A" stopOpacity=".14" /><stop offset="1" stopColor="#14173A" stopOpacity="0" />
                </radialGradient>
            </defs>

            <ellipse cx="200" cy="548" rx="178" ry="30" fill={`url(#${id}shadow)`} />

            {LAYERS.map((l, i) => (
                <g key={l.y} className="hm-layer" style={{ '--lift': l.lift, '--dl': l.dl }}>
                    <Book y={l.y} b={BOOKS[i]} id={`${id}${i}`} />
                    {/* a ribbon bookmark hanging out of the pages */}
                    {i === 1 && <path d={`M296 ${l.y + 36} q10 22 2 52 l8 -8 l8 6 q6 -34 -6 -56 Z`} fill="#FF5D7E" />}
                </g>
            ))}

            <g className="hm-layer" style={{ '--lift': CAP.lift, '--dl': CAP.dl }}>
                <ellipse cx="200" cy={cy + 68} rx="92" ry="20" fill={`url(#${id}shadow)`} />
                {/* skull cap */}
                <path d={`M134 ${cy + 8} C132 ${cy + 38} 138 ${cy + 52} 142 ${cy + 56} Q200 ${cy + 86} 258 ${cy + 56} C262 ${cy + 52} 268 ${cy + 38} 266 ${cy + 8} Z`} fill={`url(#${id}skull)`} />
                <path d={`M142 ${cy + 47} Q200 ${cy + 76} 258 ${cy + 47}`} fill="none" stroke="#4C54A6" strokeWidth="3" opacity=".8" />
                {/* board */}
                <path d={`M68 ${cy} L200 ${cy + 46} L332 ${cy} L332 ${cy + 9} L200 ${cy + 56} L68 ${cy + 9} Z`} fill="#0B0E2E" />
                <path d={`M200 ${cy - 46} L332 ${cy} L200 ${cy + 46} L68 ${cy} Z`} fill={`url(#${id}board)`} stroke="#6B73C9" strokeWidth="1.4" strokeLinejoin="round" />
                <path d={`M80 ${cy} L200 ${cy - 42} L320 ${cy}`} fill="none" stroke="#fff" strokeWidth="1.5" opacity=".25" />
                {/* cord, knot and tassel */}
                <path d={`M200 ${cy} C244 ${cy - 6} 292 ${cy} 312 ${cy + 8} C320 ${cy + 14} 319 ${cy + 30} 319 ${cy + 50}`} fill="none" stroke="#FFC247" strokeWidth="4" strokeLinecap="round" />
                <ellipse cx="200" cy={cy} rx="12" ry="7" fill={`url(#${id}gold)`} />
                <g className="hm-tassel">
                    {[-9, -6.5, -4, -1.5, 1.5, 4, 6.5, 9].map((o, i) => (
                        <path key={o} d={`M${319 + o * 0.35} ${cy + 60} Q${319 + o * 0.9} ${cy + 76} ${319 + o * 1.35} ${cy + 94 + (i % 3) * 2}`} fill="none" stroke={i % 2 ? '#FFC247' : '#E59A10'} strokeWidth="2.4" strokeLinecap="round" />
                    ))}
                    <rect x="312" y={cy + 50} width="14" height="13" rx="5" fill={`url(#${id}gold)`} />
                </g>
            </g>
        </svg>
    );
}

const TAGS = [
    // [side, baseY, lift, delay, number, title, text]
    ['l', CAP.y + 10, CAP.lift, CAP.dl, '↑', 'You', 'The next step is yours.'],
    ['r', LAYERS[3].y + 16, LAYERS[3].lift, LAYERS[3].dl, '04', 'Talk', 'A conversation per application.'],
    ['l', LAYERS[2].y + 16, LAYERS[2].lift, LAYERS[2].dl, '03', 'Apply', 'Your CV, sent to the teacher.'],
    ['r', LAYERS[1].y + 16, LAYERS[1].lift, LAYERS[1].dl, '02', 'Certify', 'A certificate for every course.'],
    ['l', LAYERS[0].y + 16, LAYERS[0].lift, LAYERS[0].dl, '01', 'Learn', 'Lessons with real progress.'],
];

/* ------------------------------------------------------------------ */
/*  Sections                                                           */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/*  Venom button: ink tendrils grow out of the button toward the       */
/*  cursor. A tiny canvas that only runs while the cursor is near.     */
/* ------------------------------------------------------------------ */

function VenomButton({ href, children }) {
    const btn = useRef(null);
    const cv = useRef(null);

    useEffect(() => {
        const b = btn.current;
        const c = cv.current;
        if (!b || !c) return undefined;
        // mouse only; touch screens and reduced-motion get the plain button
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

        const PAD = 330, REACH = 320, N = 5, M = 18;
        const ctx = c.getContext('2d');
        const INK = '#14173A';
        let W = 0, H = 0, bw = 0, bh = 0;

        const size = () => {
            const r = b.getBoundingClientRect();
            bw = r.width; bh = r.height; W = bw + PAD * 2; H = bh + PAD * 2;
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
        const t0 = performance.now();
        const sm = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

        const frame = (now) => {
            const dt = Math.min(0.05, (now - last) / 1000); last = now;
            const cr = c.getBoundingClientRect();
            const x = mx - cr.left, y = my - cr.top;
            const dx = Math.max(PAD - x, 0, x - (PAD + bw));
            const dy = Math.max(PAD - y, 0, y - (PAD + bh));
            const d = Math.hypot(dx, dy);
            const target = d < REACH ? sm(Math.min(1, (1 - d / REACH) * 1.8)) : 0;   // reaches the cursor from ~2/3 of REACH away
            g += (target - g) * (1 - Math.exp(-dt * 8));

            ctx.clearRect(0, 0, W, H);
            if (g < 0.012 && target === 0) {            // fully retracted: sleep until the cursor returns
                running = false; fresh = true; b.style.transform = '';
                return;
            }

            // where the tendrils leave the button: the point of the pill nearest the cursor
            const rad = bh / 2;
            const cx = Math.min(PAD + bw - rad, Math.max(PAD + rad, x)), cy = PAD + rad;
            let ux = x - cx, uy = y - cy;
            const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
            const nx = -uy, ny = ux;
            const ox = cx + ux * (rad - 2), oy = cy + uy * (rad - 2);
            const time = (now - t0) / 1000;

            for (const st of strands) {
                const sx = ox + nx * st.off * 6, sy = oy + ny * st.off * 6;            // base, fanned a little
                const tx = sx + (x + nx * st.off * 9 - sx) * g;                          // tip: fans out like fingers
                const ty = sy + (y + ny * st.off * 9 - sy) * g;
                const pts = st.pts;
                if (fresh) for (const q of pts) { q.x = sx; q.y = sy; }
                const k = 1 - Math.exp(-dt * 16);
                for (let j = 0; j < M; j++) {
                    const s = j / (M - 1);
                    const bend = (st.off * 11 + Math.sin(time * 1.5 + st.seed) * 11) * Math.sin(Math.PI * s) * g;
                    const wob = Math.sin(time * 2.4 + s * 5 + st.seed) * 5 * s * g;
                    const wx = sx + (tx - sx) * s + nx * (bend + wob);
                    const wy = sy + (ty - sy) * s + ny * (bend + wob);
                    const q = pts[j];
                    const kk = j === 0 ? 1 : k * (1 - 0.45 * s);                          // the tip lags: that is the elastic feel
                    q.x += (wx - q.x) * kk; q.y += (wy - q.y) * kk;
                }
                // draw: thick at the root, thin at the tip, with a blob at the end
                const inkNow = document.documentElement.dataset.theme === 'dark' ? '#F6EFDD' : INK;
                ctx.strokeStyle = inkNow; ctx.fillStyle = inkNow; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                const base = (15 - Math.abs(st.off) * 2.6) * (0.35 + 0.65 * g);
                for (let j = 1; j < M; j++) {
                    const s = j / (M - 1);
                    ctx.lineWidth = Math.max(2.2, base * Math.pow(1 - s, 0.85) + 2.4);
                    ctx.beginPath(); ctx.moveTo(pts[j - 1].x, pts[j - 1].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
                }
                ctx.beginPath(); ctx.arc(pts[M - 1].x, pts[M - 1].y, 3.2 + 2.6 * g, 0, 6.2832); ctx.fill();
                ctx.beginPath(); ctx.arc(sx, sy, 7 + 4 * g, 0, 6.2832); ctx.fill();       // goo where it meets the button
            }
            fresh = false;

            // the button leans toward the cursor, as if it is being pulled
            b.style.transform = `translate(${(ux * 4 * g).toFixed(2)}px,${(uy * 3 * g).toFixed(2)}px) scale(${(1 + 0.025 * g).toFixed(3)})`;
            raf = requestAnimationFrame(frame);
        };

        const start = () => { if (!running) { running = true; last = performance.now(); size(); raf = requestAnimationFrame(frame); } };
        const onMove = (e) => {
            mx = e.clientX; my = e.clientY;
            if (running) return;
            const r = b.getBoundingClientRect();
            const dx = Math.max(r.left - mx, 0, mx - r.right), dy = Math.max(r.top - my, 0, my - r.bottom);
            if (Math.hypot(dx, dy) < REACH) start();
        };
        const onResize = () => size();
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('resize', onResize);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('resize', onResize);
        };
    }, []);

    return (
        <span className="hm-venomwrap">
            <canvas ref={cv} className="hm-venomcv" aria-hidden="true" />
            <span ref={btn} className="hm-venombtn">
                <Link href={href} className="hm-btn hm-btn-venom">{children}</Link>
            </span>
        </span>
    );
}

function Hero({ ticker }) {
    const items = [...ticker, ...ticker];
    return (
        <section data-sec data-hero className="hm-sec hm-hero">
            <div className="hm-c hm-top hm-in" style={{ '--d': '0ms' }}>
                <div className="hm-marq" aria-hidden="true">
                    <div className="hm-track">
                        {items.map((t, k) => <span key={k} className={`hm-tick c${k % 4}`}><i />{t}</span>)}
                    </div>
                </div>
            </div>

            <div className="hm-c hm-wrap hm-hero-grid">
                <div className="hm-hero-copy">
                    <p className="hm-eyebrow hm-in" style={{ '--d': '0ms' }}><i /> Stepwise · Courses and internships</p>
                    <h1 className="hm-h hm-hero-title" data-tig="hero">
                        Every career starts with a <em>first lesson.</em>
                    </h1>
                    <p className="hm-lead hm-in" style={{ '--d': '260ms' }}>
                        Courses, certificates and internships in one place. Learn from real teachers, then apply to the offers waiting for you.
                    </p>
                    <div className="hm-actions hm-in" style={{ '--d': '380ms' }}>
                        <VenomButton href={route('catalog.courses')}>Browse courses <span>→</span></VenomButton>
                        <Link href={route('catalog.internships')} className="hm-textlink">or find an internship</Link>
                    </div>
                </div>

                <div className="hm-hero-art hm-in" style={{ '--d': '300ms' }}>
                    <div className="hm-tilt">
                        <div className="hm-float"><div className="hm-stackbox"><Stack /></div></div>
                    </div>
                    <div className="hm-note n1"><div className="hm-bob"><b>Lesson 3 of 12</b><span className="hm-bar"><u style={{ width: '68%' }} /></span><small>68% complete</small></div></div>
                    <div className="hm-note n2"><div className="hm-bob b2"><i className="ok">✓</i><b>Certificate ready</b><small>Print it for your CV</small></div></div>
                    <div className="hm-note n3"><div className="hm-bob b3"><b>New offer</b><small>Paris · 3 months · Hybrid</small></div></div>
                </div>
            </div>
            <div className="hm-c hm-wrap hm-vtop hm-vbase hm-in" style={{ '--d': '60ms' }}>
                <VideoWordmark word="STEPWISE" scenes={LETTER_SCENES} />
            </div>
        </section>
    );
}

function Layers() {
    return (
        <section data-sec data-explode data-step="0" data-open="0" className="hm-sec hm-explode">
            <div className="hm-stage">
                <div className="hm-c hm-wrap hm-explode-grid">
                    <div className="hm-explode-copy">
                        <p className="hm-eyebrow" data-rv><i /> The platform · four layers</p>
                        <h2 className="hm-h hm-title" data-tig="">Four layers.<br /><em>One place.</em></h2>
                        <p className="hm-lead" data-rv style={{ '--d': '160ms' }}>
                            Take Stepwise apart and this is what you find: everything a student needs, from the first lesson to the first offer.
                        </p>
                        <ol className="hm-steps">
                            {STEPS.map(([n, short, title, text]) => (
                                <li key={n} className="hm-stepitem">
                                    <span className="hm-stepn">{n}</span>
                                    <div><b>{short} · {title}</b><p>{text}</p></div>
                                </li>
                            ))}
                        </ol>
                    </div>

                    <div className="hm-explode-art">
                        <div className="hm-stackbox big">
                            <Stack />
                            {TAGS.map(([side, y, lift, dl, n, title, text]) => (
                                <div key={title} className={`hm-tag ${side}`} style={{ '--y': y, '--lift': lift, '--dl': dl }}>
                                    <small>{n}</small><b>{title}</b><span>{text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

const TINT = {
    Tech: ['#EEF0FF', '#3B35C4', '#6A63F5'],
    Data: ['#E1F6F3', '#12857A', '#2EC4B6'],
    Design: ['#FFE8EE', '#C23F5B', '#FF8FA3'],
    Business: ['#FFF1D0', '#A8620A', '#FFC857'],
};
const tint = (cat) => TINT[cat] || TINT.Tech;

function Rating({ c }) {
    if (!c.rating) return <span className="hm-rate none">No reviews yet</span>;
    return <span className="hm-rate"><u>★</u> {c.rating} <small>({c.reviews})</small></span>;
}

function Courses({ courses, rows }) {
    const [first, ...rest] = courses.slice(0, 3);
    const style = (c) => { const [t1, t2, t3] = tint(c.category); return { '--t1': t1, '--t2': t2, '--t3': t3 }; };

    return (
        <section data-sec className="hm-sec hm-courses">
            <div className="hm-c hm-wrap">
                <div className="hm-head">
                    <div>
                        <p className="hm-eyebrow" data-rv><i /> Popular right now</p>
                        <h2 className="hm-h hm-title" data-tig="">What students are <em>learning</em> this week.</h2>
                    </div>
                    <Link href={route('catalog.courses')} className="hm-btn hm-btn-ghost" data-rv style={{ '--d': '160ms' }}>See all courses <span>→</span></Link>
                </div>

                <div className="hm-chips" data-rv style={{ '--d': '120ms' }}>
                    {rows.map(([name, count, href]) => (
                        <Link key={name} href={href} className="hm-chip">{name} <small>{count}</small></Link>
                    ))}
                </div>

                {first && (
                    <div className="hm-cgrid">
                        <div className="hm-cwrap feat" data-rv data-pop style={{ '--d': '0ms' }}>
                            <Link href={route('catalog.course', first.id)} className="hm-cfeat" style={style(first)}>
                                <div className="hm-cbook"><BookCover category={first.category} lessons={first.lessons} /></div>
                                <div className="hm-cpills"><span>{first.category}</span><span className="g">{first.level}</span></div>
                                <h3 className="hm-h">{first.title}</h3>
                                <p>{first.description}</p>
                                <small className="hm-by">by {first.teacher}</small>
                                <div className="hm-cfoot">
                                    <Rating c={first} />
                                    <span className="hm-stu">{first.students} {first.students === 1 ? 'student' : 'students'}</span>
                                    <i className="hm-go">→</i>
                                </div>
                            </Link>
                        </div>

                        {rest.map((c, k) => (
                            <div key={c.id} className="hm-cwrap" data-rv data-pop style={{ '--d': `${(k + 1) * 130}ms` }}>
                                <Link href={route('catalog.course', c.id)} className="hm-crow" style={style(c)}>
                                    <span className="hm-cbadge"><BookCover category={c.category} lessons={c.lessons} /></span>
                                    <div className="hm-cbody">
                                        <small>{c.category} · {c.level}</small>
                                        <h3>{c.title}</h3>
                                        <p>by {c.teacher} <Rating c={c} /></p>
                                    </div>
                                    <i className="hm-go">→</i>
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

function Internships({ places, offers, stats }) {
    const [i, setI] = useState(0);
    useEffect(() => {
        if (places.length < 2) return undefined;
        const t = setInterval(() => setI((v) => (v + 1) % places.length), 2600);
        return () => clearInterval(t);
    }, [places.length]);

    return (
        <section data-sec data-dark="1" className="hm-sec hm-dark hm-intern">
            <div className="hm-c hm-wrap hm-intern-grid">
                <div className="hm-intern-left">
                    <div className="hm-case" data-rv><Briefcase /></div>
                    <p className="hm-eyebrow" data-rv><i /> Internships open right now in</p>
                    <h2 key={i} className="hm-h hm-place hm-pop"><em>{places[i]}</em></h2>
                    <p className="hm-lead" data-rv>The offers we would take a train for.</p>
                    <div className="hm-count" data-rv><b>{stats.offers}</b><span>open offers waiting for students who finish a course</span></div>
                    <Link href={route('catalog.internships')} className="hm-btn hm-btn-amber" data-rv>See all internships <span>→</span></Link>
                </div>

                <ul className="hm-offerlist">
                    {offers.slice(0, 4).map((o, k) => (
                        <li key={o.id} data-rv data-pop style={{ '--d': `${k * 110}ms` }}>
                            <Link href={route('catalog.internship', o.id)} className="hm-offer">
                                <span className="hm-ologo">{o.company.charAt(0)}</span>
                                <div className="hm-obody">
                                    <div className="hm-otop"><h3>{o.title}</h3>{o.posted && <small>{o.posted}</small>}</div>
                                    <p>{o.company} · {o.location}</p>
                                    <div className="hm-otags">
                                        <span className="mode">{o.mode}</span>
                                        <span>{o.duration}</span>
                                        {(o.skills || []).slice(0, 3).map((sk) => <span key={sk}>{sk}</span>)}
                                    </div>
                                </div>
                                <i className="hm-go">→</i>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}


const HOW = [
    ['01', 'Pick a path', 'Browse courses by category or open an internship offer. Everything is free to look at before you sign up.'],
    ['02', 'Learn in small steps', 'Short lessons, quick checks and progress you can see. Pick up where you stopped on any device.'],
    ['03', 'Earn the proof', 'Finish a course and get a certificate with your name on it. Add it to the application you send.'],
    ['04', 'Apply and hear back', 'Send your CV with a message. The teacher answers in the same conversation until a decision is made.'],
];

function HowItWorks() {
    return (
        <section data-sec className="hm-sec hm-how">
            <div className="hm-c hm-wrap">
                <p className="hm-eyebrow" data-rv><i /> How it works</p>
                <h2 className="hm-h hm-title" data-tig="">Four steps, <em>no maze.</em></h2>
                <ol className="hm-how-list">
                                        {HOW.map(([n, t, d], i) => {
                        const Pic = [Magnifier, OpenBook, Diploma, PaperPlane][i];
                        return (
                        <li key={n} data-rv style={{ '--d': `${120 + i * 110}ms` }}>
                            <div className="hm-how-art"><Pic /></div>
                            <b>{n}</b>
                            <h3>{t}</h3>
                            <p>{d}</p>
                        </li>
                        );
                    })}
                </ol>
            </div>
        </section>
    );
}

/* Sample partners: replace with the real organisations that post offers. */
const PARTNERS = ['Northwind Labs', 'Atlas Studio', 'Bluepeak', 'Kernel & Co', 'Orbit Health', 'Lumen Bank', 'Tidal Works', 'Pixel Harbor'];

function Partners() {
    const row = [...PARTNERS, ...PARTNERS];
    return (
        <section data-sec className="hm-partners" aria-label="Organisations posting internships">
            <p className="hm-eyebrow hm-center" data-rv><i /> Teams that post internships here</p>
            <div className="hm-pt-mask" data-rv style={{ '--d': '100ms' }}>
                <div className="hm-pt-track">
                    {row.map((n, i) => <span key={i}><u />{n}</span>)}
                </div>
            </div>
        </section>
    );
}

/* Sample quotes: replace with real feedback from your students before launch. */
const QUOTES = [
    ['I did the data course in the evenings and used the certificate in my first application. I had an answer in three days.', 'Amira B.', 'Data analysis student', '#4B45E8'],
    ['Seeing my progress after every lesson kept me going. I finished two courses in a month.', 'Youssef K.', 'Web development student', '#2EC4B6'],
    ['Reading applications in one conversation per candidate saves me a lot of time as a teacher.', 'Ms. Karray', 'Teacher and mentor', '#FF8FA3'],
];

function Quotes() {
    return (
        <section data-sec className="hm-sec hm-quotes">
            <div className="hm-c hm-wrap">
                <p className="hm-eyebrow" data-rv><i /> What people say</p>
                <h2 className="hm-h hm-title" data-tig="">Small steps, <em>real results.</em></h2>
                <div className="hm-q-grid">
                    {QUOTES.map(([q, n, r, c], i) => (
                        <figure key={n} className="hm-q" data-rv style={{ '--d': `${120 + i * 120}ms`, '--tilt': `${[-1.2, 0.8, -0.6][i]}deg` }}>
                            <span className="hm-q-mark" aria-hidden="true">“</span>
                            <blockquote>{q}</blockquote>
                            <figcaption>
                                <i style={{ background: c }}>{n[0]}</i>
                                <span><b>{n}</b><small>{r}</small></span>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Chat() {
    return (
        <section data-sec className="hm-sec hm-chat">
            <div className="hm-c hm-wrap hm-chat-grid">
                <div>
                    <p className="hm-eyebrow" data-rv><i /> Talk to teachers</p>
                    <h2 className="hm-h hm-title" data-tig="">Ask, apply, <em>hear back.</em></h2>
                    <p className="hm-lead" data-rv style={{ '--d': '160ms' }}>
                        Send your CV and a message to the teacher who posted the offer. Every application has its own conversation until a decision is made.
                    </p>
                    <div className="hm-actions" data-rv style={{ '--d': '240ms' }}>
                        <Link href={route('register')} className="hm-btn hm-btn-fill">Create my account <span>→</span></Link>
                    </div>
                </div>

                <div className="hm-phone" data-rv style={{ '--d': '120ms' }}>
                    <div className="hm-plane"><PaperPlane /></div>
                    <div className="hm-phone-top"><i /> <b>Junior Frontend Intern</b><span>In review</span></div>
                    <p className="hm-bub me b1">Hi! Is the internship open to second-year students?</p>
                    <p className="hm-bub you b2">Yes. Send your CV and a short message and I will reply here.</p>
                    <p className="hm-bub me b3">Sent ✓ Thank you!</p>
                    <p className="hm-bub you b4"><span className="hm-dots"><u /><u /><u /></span></p>
                </div>
            </div>
        </section>
    );
}

function Closing() {
    return (
        <section data-sec data-dark="1" className="hm-sec hm-dark hm-closing">
            <div className="hm-c hm-wrap hm-center">
                <div className="hm-cap3d" data-rv><Cap /></div>
                <p className="hm-eyebrow" data-rv><i /> Ready when you are</p>
                <h2 className="hm-h hm-bigtitle" data-tig="">Start with<br /><em>a first lesson.</em></h2>
                <div className="hm-actions center" data-rv style={{ '--d': '200ms' }}>
                    <Link href={route('register')} className="hm-btn hm-btn-amber">Create my account <span>→</span></Link>
                    <Link href={route('catalog.courses')} className="hm-btn hm-btn-ghost-d">Browse courses</Link>
                </div>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

/* Headlines draw themselves: every glyph is traced along its outline in flowing dots, then the letters fade in. */
function useTrace(rootRef) {
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return undefined;
        const els = [...root.querySelectorAll('[data-tig]')];
        const runs = [];
        let io = null, off = false;
        const play = (el) => {
            const hero = el.dataset.tig === 'hero';
            runs.push(traceText(el, { variant: 'text', duration: hero ? 3000 : 2600, delay: hero ? 250 : 0 }));
            el.classList.add('tig-on');
        };
        const start = () => {
            if (off) return;
            if (!('IntersectionObserver' in window)) { els.forEach(play); return; }
            io = new IntersectionObserver((entries) => entries.forEach((en) => {
                if (en.isIntersecting) { io.unobserve(en.target); play(en.target); }
            }), { threshold: 0.5 });
            els.forEach((el) => io.observe(el));
        };
        const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        ready.then(start).catch(start);
        return () => { off = true; if (io) io.disconnect(); runs.forEach((r) => r && r.cancel && r.cancel()); els.forEach((el) => el.classList.add('tig-on')); };
    }, []);
}


const ART_CSS = `
html[data-theme="dark"] .hm-how-list li b{background:#FFB938;color:#14173A}
.hm-cfeat{position:relative}
.hm-cbook{position:absolute;right:1.6rem;top:1.4rem;height:12.5rem;pointer-events:none}
.hm-cfeat h3,.hm-cfeat p,.hm-cfeat .hm-by{max-width:calc(100% - 11rem)}
.hm-cbadge{background:none!important;width:4.6rem!important;height:5.6rem!important;padding:0!important;display:flex!important;justify-content:center}
.hm-how-list li b{margin-top:.4rem;width:2.4rem!important;height:2.4rem!important}
.hm-how-art{width:11rem;max-width:100%;margin-bottom:.4rem;transition:transform .5s cubic-bezier(.2,1.4,.4,1)}
.hm-how-list li:hover .hm-how-art{transform:translateY(-6px) rotate(-3deg) scale(1.05)}
.hm-case{width:11rem;margin:0 0 1.2rem}
.hm-cap3d{width:15rem;margin:0 auto 1.6rem}
.hm-phone{position:relative}
.hm-plane{position:absolute;right:-3.2rem;top:-6.4rem;width:9.5rem;pointer-events:none;z-index:2}
@media(max-width:700px){.hm-cbook{position:static;height:10rem;display:flex;justify-content:center;margin-bottom:.8rem}.hm-cfeat h3,.hm-cfeat p,.hm-cfeat .hm-by{max-width:none}.hm-plane{right:-.4rem;width:6.5rem;top:-4.6rem}.hm-case{width:8rem}.hm-cap3d{width:11rem}}
`;

export default function Home({ stats, featured, offers, categories, places }) {
    const root = useRef(null);
    const canvas = useRef(null);
    useInk(root, canvas);
    useTrace(root);

    const placeList = places.length ? places : ['Remote'];
    const rows = [
        ...categories.map((c) => [c.name, c.count, route('catalog.courses', { category: c.name })]),
        ['Internships', stats.offers, route('catalog.internships')],
    ];

    const ticker = [
        ...categories.map((c) => `${c.name} · ${c.count} ${c.count === 1 ? 'course' : 'courses'}`),
        ...STEPS.map((st) => st[2]),
        `${stats.offers} open internships`,
    ];

    return (
        <PublicLayout>
            <Head title="Find your next step">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    rel="stylesheet"
                    href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
                />
            </Head>
            <style>{CSS}{ART_CSS}{BOOK_CSS}{A3_CSS}</style>

            <div ref={root} className="hm-root">
                <canvas ref={canvas} className="hm-canvas" aria-hidden="true" />
                <Hero ticker={ticker} />
                <Layers />
                <Courses courses={featured} rows={rows} />
                <HowItWorks />
                <Internships places={placeList} offers={offers} stats={stats} />
                <Partners />
                <Quotes />
                <Chat />
                <Closing />
            </div>
        </PublicLayout>
    );
}

/* ------------------------------------------------------------------ */
/*  Styles (scoped, no Tailwind config needed)                         */
/* ------------------------------------------------------------------ */

const CSS = `
/* the page-enter fade on <main> would make it a stacking context and bury the canvas */
.page-enter{animation:none!important}

.hm-root{--paper:#FBF6EA;--paper2:#F3ECDB;--ink:#14173A;--navy:#0E1230;--indigo:#4B45E8;--amber:#FFB938;--cream:#F6EFDD;
  --muted:rgba(20,23,58,.66);--line:rgba(20,23,58,.14);
  position:relative;overflow-x:clip;font-family:Inter,system-ui,sans-serif;color:var(--ink);background:var(--paper)}
.hm-root *{box-sizing:border-box}
.hm-root :where(a){color:inherit;text-decoration:none}
.hm-canvas{position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;opacity:.96}
@media (max-width:640px){.hm-canvas{opacity:.8}}
.hm-sec{position:relative;background:var(--paper);--halo:var(--paper)}
.hm-dark{--halo:var(--navy);background:var(--navy);color:var(--cream);--muted:rgba(246,239,221,.7);--line:rgba(246,239,221,.18)}
.hm-c{position:relative;z-index:2}
.hm-wrap{width:min(1200px,100% - 3rem);margin-inline:auto}

/* type */
.hm-h{font-family:'Instrument Serif',Georgia,'Times New Roman',serif;font-weight:400;line-height:.96;letter-spacing:-.02em;margin:0}
.hm-h em{font-style:italic;color:var(--indigo)}
.hm-dark .hm-h em{color:var(--amber)}
.hm-title{font-size:clamp(2.6rem,6.2vw,5.6rem)}
.hm-bigtitle{font-size:clamp(3.4rem,10vw,9rem)}
.hm-eyebrow{display:flex;align-items:center;gap:.7rem;margin:0 0 1.4rem;font:500 .72rem/1 'JetBrains Mono',monospace;letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
.hm-eyebrow i{display:block;width:2rem;height:1px;background:var(--indigo)}
.hm-dark .hm-eyebrow i{background:var(--amber)}
.hm-lead{color:var(--muted);font-size:1.08rem;line-height:1.6;max-width:33rem;margin:1.4rem 0 0}
.hm-center{text-align:center;display:flex;flex-direction:column;align-items:center}
.hm-center .hm-lead{margin-inline:auto}

/* soft halo so a ribbon passing behind text never hurts reading */
.hm-h,.hm-lead,.hm-eyebrow,.hm-stepitem,.hm-count{text-shadow:0 0 .4em var(--halo),0 0 .12em var(--halo)}

/* buttons */
.hm-actions{display:flex;flex-wrap:wrap;gap:.8rem;margin-top:2rem}
.hm-actions.center{justify-content:center}
.hm-btn{display:inline-flex;align-items:center;gap:.6rem;padding:.95rem 1.5rem;border-radius:999px;font-weight:600;font-size:.93rem;transition:transform .25s,background .25s,box-shadow .25s}
.hm-btn:hover{transform:translateY(-2px)}
.hm-btn span{transition:transform .25s}.hm-btn:hover span{transform:translateX(4px)}
.hm-btn-fill{background:var(--indigo);color:#fff;box-shadow:0 12px 28px -14px rgba(75,69,232,.8)}
.hm-btn-fill:hover{background:#3B35C4}
.hm-btn-ghost{border:1px solid rgba(20,23,58,.25);color:var(--ink);background:rgba(251,246,234,.6)}
.hm-btn-ghost:hover{background:#fff}
.hm-btn-amber{background:var(--amber);color:#14173A}
.hm-btn-amber:hover{background:#FFC95E}
.hm-btn-ghost-d{border:1px solid rgba(246,239,221,.3);color:var(--cream)}
.hm-btn-ghost-d:hover{background:rgba(246,239,221,.1)}
.hm-center .hm-btn{margin-top:2rem}.hm-center .hm-actions .hm-btn{margin-top:0}

/* entrance + scroll-driven reveals */
.hm-in{opacity:0;transform:translateY(26px);animation:hm-in .9s cubic-bezier(.2,.7,.2,1) var(--d,0ms) forwards}
@keyframes hm-in{to{opacity:1;transform:none}}
[data-rv]{opacity:0;transform:translateY(28px);transition:opacity .8s cubic-bezier(.2,.7,.2,1) var(--d,0ms),transform .8s cubic-bezier(.2,.7,.2,1) var(--d,0ms)}
[data-rv].is-in{opacity:1;transform:none}
.hm-pop{animation:hm-pop .7s cubic-bezier(.2,.9,.3,1.15) both}
@keyframes hm-pop{from{opacity:0;transform:translateY(34px) scale(.96)}}

/* hero */
.hm-hero{min-height:100svh;display:flex;flex-direction:column;padding:5.2rem 0 3rem}
.hm-hero-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:2rem;align-items:center;flex:1;margin-top:1.2rem}
.hm-hero-title{font-size:clamp(2.6rem,5vw,4.5rem)}
.hm-hero-art{position:relative;display:grid;place-items:center;--px:0;--py:0}
.hm-tilt{perspective:900px;width:100%;display:grid;place-items:center}
.hm-float{animation:hm-float 8s ease-in-out infinite;transform:rotateX(calc(var(--py)*-8deg)) rotateY(calc(var(--px)*12deg));will-change:transform}
@keyframes hm-float{0%,100%{translate:0 0}50%{translate:0 -14px}}
.hm-stackbox{position:relative;width:min(34vw,380px);aspect-ratio:400/560}
.hm-stackbox.big{width:min(38vw,400px)}
.hm-stack{display:block;width:100%;height:100%;overflow:visible}.hm-tassel{transform-box:view-box;transform-origin:319px 362px;animation:hm-tassel 4s ease-in-out infinite}@keyframes hm-tassel{0%,100%{transform:rotate(5deg)}50%{transform:rotate(-6deg)}}@media(prefers-reduced-motion:reduce){.hm-tassel{animation:none}}
.hm-layer{transform:translateY(calc(var(--lift)*clamp(0,(var(--e,0) - var(--dl))/.58,1)*1px))}
.hm-hero-art .hm-layer{transform:none}

/* floating note cards (like the video's note cards) */
.hm-note{position:absolute;z-index:3;transform:translate(calc(var(--px)*30px),calc(var(--py)*22px))}
.hm-note>div{background:rgba(255,255,255,.92);backdrop-filter:blur(6px);border:1px solid rgba(20,23,58,.08);border-radius:16px;padding:.7rem .95rem;box-shadow:0 18px 34px -18px rgba(20,23,58,.45);display:grid;gap:.25rem;font-size:.84rem;min-width:9.5rem;animation:hm-bob 5.5s ease-in-out infinite}
.hm-note small{color:var(--muted);font-size:.72rem}
.hm-note b{font-weight:600}
.hm-note .ok{display:grid;place-items:center;width:1.4rem;height:1.4rem;border-radius:50%;background:#1FA396;color:#fff;font-style:normal;font-size:.78rem}
.hm-bar{display:block;height:6px;border-radius:99px;background:#E6E7F5;overflow:hidden}
.hm-bar u{display:block;height:100%;background:linear-gradient(90deg,#6A63F5,#2EC4B6);border-radius:99px;animation:hm-grow 1.6s .8s cubic-bezier(.2,.7,.2,1) both}
@keyframes hm-grow{from{width:0!important}}
.hm-note.n1{left:-2%;top:16%}.hm-note.n2{right:-3%;top:40%}.hm-note.n3{left:6%;bottom:6%}
.hm-bob.b2{animation-delay:-1.8s!important}.hm-bob.b3{animation-delay:-3.4s!important}
@keyframes hm-bob{0%,100%{translate:0 0}50%{translate:0 -9px}}

/* exploded view (sticky, scroll-driven) */
.hm-explode{height:300vh;--e:0;--p:0}
.hm-stage{position:sticky;top:0;z-index:2;height:100svh;display:flex;align-items:center}
.hm-explode-grid{display:grid;grid-template-columns:1fr 1fr;gap:3rem;align-items:center}
.hm-steps{list-style:none;margin:2.2rem 0 0;padding:0;display:grid;gap:.9rem}
.hm-stepitem{display:flex;gap:1rem;opacity:.35;transition:opacity .4s,transform .4s}
.hm-stepitem b{display:block;font-size:.98rem}.hm-stepitem p{margin:.15rem 0 0;color:var(--muted);font-size:.9rem;line-height:1.5}
.hm-stepn{font:500 .75rem/1.9 'JetBrains Mono',monospace;color:var(--indigo)}
.hm-explode[data-step="0"] .hm-stepitem:nth-child(1),.hm-explode[data-step="1"] .hm-stepitem:nth-child(2),
.hm-explode[data-step="2"] .hm-stepitem:nth-child(3),.hm-explode[data-step="3"] .hm-stepitem:nth-child(4){opacity:1;transform:translateX(6px)}
.hm-explode-art{display:grid;place-items:center}
.hm-explode-art .hm-stackbox{transform:translateY(calc(var(--e)*-1.5vh)) scale(calc(.94 + var(--e)*.06))}
.hm-tag{position:absolute;top:calc((var(--y) + var(--lift)*clamp(0,(var(--e,0) - var(--dl))/.58,1))/560*100%);transform:translateY(-50%);width:12rem;display:grid;gap:.1rem;opacity:0;transition:opacity .45s;pointer-events:none}
.hm-explode[data-open="1"] .hm-tag{opacity:1}
.hm-tag small{font:500 .68rem/1 'JetBrains Mono',monospace;color:var(--indigo);letter-spacing:.14em}
.hm-tag b{font:400 1.5rem/1.05 'Instrument Serif',Georgia,serif}
.hm-tag span{font-size:.8rem;color:var(--muted);line-height:1.35}
.hm-tag.l{right:92%;text-align:right}.hm-tag.r{left:92%}
.hm-tag::after{content:'';position:absolute;top:50%;width:2.6rem;height:1px;background:rgba(20,23,58,.35)}
.hm-tag.l::after{left:calc(100% + .4rem)}.hm-tag.r::after{right:calc(100% + .4rem)}

/* courses */
.hm-courses{padding:8rem 0}
.hm-head{display:flex;justify-content:space-between;align-items:flex-end;gap:1.5rem;flex-wrap:wrap}
.hm-chips{display:flex;flex-wrap:wrap;gap:.6rem;margin:2rem 0 2.5rem}
.hm-chip{display:inline-flex;align-items:center;gap:.5rem;border:1px solid rgba(20,23,58,.2);border-radius:999px;padding:.5rem 1rem;font-size:.86rem;font-weight:600;background:rgba(255,255,255,.55);transition:background .25s,transform .25s,border-color .25s}
.hm-chip small{color:var(--muted);font-weight:600}
.hm-chip:hover{background:#fff;transform:translateY(-2px);border-color:var(--indigo)}



/* ---- attention strip at the top of the hero ---- */
.hm-top{display:grid;justify-items:center;gap:.9rem;width:100%;margin-bottom:.3rem}
.hm-marq{width:100%;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent);mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}
.hm-track{display:flex;gap:2.6rem;width:max-content;animation:hm-marq 52s linear infinite}
.hm-marq:hover .hm-track{animation-play-state:paused}
@keyframes hm-marq{to{transform:translateX(-50%)}}
.hm-tick{display:inline-flex;align-items:center;gap:.7rem;white-space:nowrap;font:500 .7rem/1 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.hm-tick i{width:.42rem;height:.42rem;border-radius:1px;transform:rotate(45deg);background:#6A63F5}
.hm-tick.c1 i{background:#2EC4B6}.hm-tick.c2 i{background:#FFB938}.hm-tick.c3 i{background:#FF8FA3}

/* ---- venom button + quiet secondary link ---- */
.hm-venomwrap{position:relative;display:inline-flex;isolation:isolate}
.hm-venomcv{position:absolute;left:-330px;top:-330px;pointer-events:none;z-index:-1}
.hm-venombtn{position:relative;display:inline-flex;will-change:transform}
.hm-btn.hm-btn-venom{background:#14173A;color:#fff;padding:1.1rem 1.8rem;font-size:1rem;box-shadow:0 18px 34px -18px rgba(20,23,58,.8)}
.hm-btn.hm-btn-venom:hover{transform:none;background:#1b2052}
html[data-theme="dark"] .hm-btn.hm-btn-venom{background:#F6EFDD!important;color:#14173A!important;box-shadow:0 18px 40px -14px rgba(156,151,255,.55)}
html[data-theme="dark"] .hm-btn.hm-btn-venom:hover{background:#fff!important}
.hm-actions{align-items:center;gap:1.6rem}
.hm-textlink{position:relative;font-size:.95rem;font-weight:600;padding:.3rem 0}
.hm-textlink::after{content:'';position:absolute;left:0;right:0;bottom:0;height:1.5px;background:var(--ink);transform:scaleX(.35);transform-origin:left;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.hm-textlink:hover::after{transform:scaleX(1)}

/* ---- "pop up, but subtle" reveal for the new card layouts ---- */
[data-rv][data-pop]{transform:translateY(44px) scale(.955);transition:opacity .9s cubic-bezier(.2,.8,.2,1) var(--d,0ms),transform .95s cubic-bezier(.2,.95,.3,1.08) var(--d,0ms)}
[data-rv][data-pop].is-in{transform:none}

/* ---- courses: one featured card + two compact rows ---- */
.hm-cgrid{display:grid;grid-template-columns:1.2fr 1fr;grid-template-rows:1fr 1fr;gap:1.2rem}
.hm-cwrap{display:flex}.hm-cwrap.feat{grid-row:1 / span 2}
.hm-cfeat,.hm-crow{flex:1;position:relative;display:flex;border:1px solid rgba(20,23,58,.09);background:#fff;transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s,border-color .35s}
.hm-cfeat{flex-direction:column;gap:.6rem;border-radius:30px;padding:2rem;min-height:27rem;overflow:hidden;background:linear-gradient(160deg,var(--t1),#fff 78%)}
.hm-cnum{position:absolute;right:1.6rem;top:.8rem;text-align:right;line-height:1;pointer-events:none}
.hm-cnum b{display:block;font:400 9rem/.85 'Instrument Serif',Georgia,serif;color:var(--t3);opacity:.32}
.hm-cnum span{font:500 .68rem/1 'JetBrains Mono',monospace;letter-spacing:.2em;text-transform:uppercase;color:var(--t2)}
.hm-cpills{display:flex;gap:.5rem}
.hm-cpills span{padding:.3rem .8rem;border-radius:999px;background:var(--t3);color:#14173A;font-size:.74rem;font-weight:700}
.hm-cpills span.g{background:rgba(255,255,255,.75);border:1px solid rgba(20,23,58,.12);color:var(--t2)}
.hm-cfeat h3{font-size:clamp(2.1rem,3.4vw,3.1rem);margin-top:auto;padding-top:5rem;max-width:20ch}
.hm-cfeat p{margin:.3rem 0 0;color:var(--muted);line-height:1.55;max-width:34ch;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.hm-by{color:var(--muted);font-size:.84rem}
.hm-cfoot{display:flex;align-items:center;gap:1rem;margin-top:1rem;padding-top:1rem;border-top:1px solid rgba(20,23,58,.1);font-size:.88rem}
.hm-stu{color:var(--muted);margin-left:auto}
.hm-rate{font-weight:600}.hm-rate u{text-decoration:none;color:#F5A524}.hm-rate small{color:var(--muted);font-weight:500}.hm-rate.none{color:var(--muted);font-weight:500}
.hm-go{display:grid;place-items:center;width:2.4rem;height:2.4rem;flex:none;border-radius:50%;font-style:normal;background:var(--ink);color:#fff;transition:transform .3s,background .3s}
.hm-crow{align-items:center;gap:1.1rem;border-radius:24px;padding:1.25rem 1.4rem}
.hm-cbadge{display:grid;place-items:center;align-content:center;width:4.6rem;height:4.6rem;flex:none;border-radius:18px;background:var(--t1);color:var(--t2)}
.hm-cbadge b{font:400 2.1rem/1 'Instrument Serif',Georgia,serif}.hm-cbadge small{font:500 .56rem/1 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase}
.hm-cbody{flex:1;min-width:0}
.hm-cbody small{font:500 .68rem/1 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--t2)}
.hm-cbody h3{margin:.4rem 0 .3rem;font:400 1.7rem/1.05 'Instrument Serif',Georgia,serif}
.hm-cbody p{margin:0;color:var(--muted);font-size:.84rem;display:flex;flex-wrap:wrap;gap:.3rem .8rem;align-items:center}
.hm-cfeat:hover,.hm-crow:hover{transform:translateY(-6px);border-color:var(--t3);box-shadow:0 28px 44px -26px rgba(47,43,133,.45)}
.hm-cfeat:hover .hm-go,.hm-crow:hover .hm-go{transform:translateX(4px);background:var(--indigo)}

/* ---- internships: heading on the left, offers as a staggered list on the right ---- */
.hm-intern{padding:9rem 0 8rem}
.hm-intern-grid{display:grid;grid-template-columns:.9fr 1.1fr;gap:4rem;align-items:start}
.hm-intern-left{position:sticky;top:7rem}
.hm-place{font-size:clamp(3.4rem,8.4vw,8rem);margin-top:.2rem;overflow-wrap:anywhere}
.hm-count{display:flex;align-items:center;gap:1rem;margin:1.6rem 0 0;max-width:24rem;color:var(--muted);font-size:.9rem;line-height:1.4}
.hm-count b{font:400 3.6rem/1 'Instrument Serif',Georgia,serif;color:var(--amber)}
.hm-intern-left .hm-btn{margin-top:1.8rem}
.hm-offerlist{list-style:none;margin:0;padding:0;display:grid;gap:1rem}
.hm-offerlist li:nth-child(even){margin-left:2.2rem}
.hm-offer{display:grid;grid-template-columns:auto 1fr auto;gap:1.1rem;align-items:center;padding:1.2rem 1.4rem;border-radius:24px;background:rgba(246,239,221,.07);border:1px solid rgba(246,239,221,.15);transition:transform .35s cubic-bezier(.2,.8,.2,1),background .35s,border-color .35s,box-shadow .35s}
.hm-offer:hover{transform:translateY(-5px);background:rgba(246,239,221,.12);border-color:var(--amber);box-shadow:0 26px 44px -26px rgba(0,0,0,.7)}
.hm-ologo{display:grid;place-items:center;width:3.4rem;height:3.4rem;border-radius:16px;background:var(--amber);color:#14173A;font:400 1.7rem/1 'Instrument Serif',Georgia,serif}
.hm-otop{display:flex;justify-content:space-between;gap:1rem;align-items:baseline}
.hm-otop h3{margin:0;font-size:1.12rem;font-weight:600}.hm-otop small{color:var(--muted);font-size:.74rem;white-space:nowrap}
.hm-obody p{margin:.15rem 0 .6rem;color:var(--muted);font-size:.86rem}
.hm-otags{display:flex;flex-wrap:wrap;gap:.4rem}
.hm-otags span{padding:.2rem .65rem;border-radius:999px;border:1px solid rgba(246,239,221,.22);font-size:.72rem;font-weight:600}
.hm-otags span.mode{background:rgba(255,185,56,.18);border-color:rgba(255,185,56,.5);color:#FFD27A}
.hm-offer .hm-go{background:rgba(246,239,221,.14);color:var(--cream)}
.hm-offer:hover .hm-go{background:var(--amber);color:#14173A;transform:translateX(4px)}

/* chat */
.hm-chat{padding:9rem 0}
.hm-chat-grid{display:grid;grid-template-columns:1fr 1fr;gap:4rem;align-items:center}
.hm-phone{background:#fff;border:1px solid rgba(20,23,58,.1);border-radius:28px;padding:1.2rem;box-shadow:0 40px 70px -40px rgba(20,23,58,.5);display:grid;gap:.7rem;max-width:30rem;justify-self:center;width:100%}
.hm-phone-top{display:flex;align-items:center;gap:.6rem;padding:.2rem .3rem .9rem;border-bottom:1px solid var(--line);font-size:.9rem}
.hm-phone-top i{width:.55rem;height:.55rem;border-radius:50%;background:#1FA396}
.hm-phone-top span{margin-left:auto;font-size:.72rem;font-weight:700;background:#FFF0C4;color:#85500C;border-radius:99px;padding:.15rem .6rem}
.hm-bub{margin:0;padding:.7rem 1rem;border-radius:18px;font-size:.9rem;line-height:1.45;max-width:85%;opacity:0;transform:translateY(10px) scale(.97)}
.hm-bub.me{background:var(--indigo);color:#fff;justify-self:end;border-bottom-right-radius:6px}
.hm-bub.you{background:#EEF0FF;color:var(--ink);border-bottom-left-radius:6px}
.hm-phone.is-in .hm-bub{animation:hm-bub .5s cubic-bezier(.2,.9,.3,1.1) forwards}
.hm-phone.is-in .b1{animation-delay:.5s}.hm-phone.is-in .b2{animation-delay:1.5s}.hm-phone.is-in .b3{animation-delay:2.7s}.hm-phone.is-in .b4{animation-delay:3.5s}
@keyframes hm-bub{to{opacity:1;transform:none}}
.hm-dots{display:inline-flex;gap:.28rem;align-items:center}
.hm-dots u{width:.42rem;height:.42rem;border-radius:50%;background:#8D93B8;animation:hm-dot 1s ease-in-out infinite}
.hm-dots u:nth-child(2){animation-delay:.15s}.hm-dots u:nth-child(3){animation-delay:.3s}
@keyframes hm-dot{50%{transform:translateY(-4px);background:#4B45E8}}

/* closing */
.hm-closing{padding:9rem 0 7rem;overflow:hidden}
.hm-word{position:relative;z-index:2;font-family:'Instrument Serif',Georgia,serif;font-style:italic;text-align:center;font-size:clamp(5rem,21vw,19rem);line-height:.72;margin:4rem 0 -.12em;color:var(--cream);letter-spacing:-.04em;pointer-events:none;user-select:none}
.hm-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:1rem;padding:1.4rem 0 2rem;border-top:1px solid var(--line);font-size:.85rem;font-weight:500;background:var(--navy)}
.hm-foot nav{display:flex;gap:1.4rem}.hm-foot span{color:var(--muted)}.hm-foot a:hover{text-decoration:underline}

/* phones and tablets */
@media (max-width:900px){
  .hm-hero{padding-top:7rem}
  .hm-hero-grid,.hm-explode-grid,.hm-chat-grid{grid-template-columns:1fr}
  .hm-stackbox{width:min(66vw,320px)}.hm-stackbox.big{width:min(62vw,300px)}
  .hm-note.n1{left:0}.hm-note.n2{right:0}
  .hm-cgrid,.hm-intern-grid{grid-template-columns:1fr}
  .hm-cwrap.feat{grid-row:auto}
  .hm-offerlist li:nth-child(even){margin-left:0}
  .hm-intern-left{position:static}
  .hm-cnum b{font-size:6rem}
  .hm-explode{height:240vh}
  .hm-explode-grid{gap:1rem}
  .hm-explode-copy .hm-lead,.hm-steps{display:none}
  .hm-explode-copy{text-align:center}.hm-explode-copy .hm-eyebrow{justify-content:center}
  .hm-tag{display:none}
}
@media (prefers-reduced-motion:reduce){
  .hm-root *{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
  [data-rv],.hm-in,.hm-bub{opacity:1!important;transform:none!important}
}

.hm-how-list{position:relative;list-style:none;margin:3.5rem 0 0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:1.6rem}
.hm-how-line{position:absolute;left:2%;right:2%;top:1.6rem;height:2px;background:repeating-linear-gradient(90deg,var(--line) 0 8px,transparent 8px 16px)}
.hm-how-list li{position:relative;padding-top:0}
.hm-how-list li b{display:grid;place-items:center;width:3.2rem;height:3.2rem;border-radius:50%;background:var(--ink);color:var(--cream);font:500 .85rem 'JetBrains Mono',monospace;position:relative;z-index:1;transition:transform .4s cubic-bezier(.3,1.5,.5,1),background .3s}
.hm-how-list li:hover b{transform:scale(1.12) rotate(-6deg);background:var(--indigo)}
.hm-how-list h3{font:400 1.7rem/1.1 'Instrument Serif',serif;margin:1.1rem 0 .5rem}
.hm-how-list p{color:var(--muted);line-height:1.55;font-size:.95rem;margin:0}
.hm-partners{padding:3.5rem 0;background:var(--paper2);border-block:1px solid var(--line);overflow:hidden}
.hm-partners .hm-eyebrow{justify-content:center;display:flex}
.hm-pt-mask{margin-top:1.6rem;-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
.hm-pt-track{display:flex;gap:3.5rem;width:max-content;animation:hm-pt 38s linear infinite}
.hm-pt-mask:hover .hm-pt-track{animation-play-state:paused}
.hm-pt-track span{display:inline-flex;align-items:center;gap:.7rem;font:400 1.7rem 'Instrument Serif',serif;color:var(--ink);opacity:.55;white-space:nowrap;transition:opacity .3s}
.hm-pt-track span:hover{opacity:1}
.hm-pt-track u{width:.9rem;height:.9rem;border-radius:.3rem;background:var(--indigo);transform:rotate(45deg);display:block}
.hm-pt-track span:nth-child(3n+2) u{background:var(--amber)}.hm-pt-track span:nth-child(3n) u{background:#2EC4B6;border-radius:50%}
@keyframes hm-pt{to{transform:translateX(-50%)}}
.hm-q-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.4rem;margin-top:3rem;align-items:start}
.hm-q{margin:0;position:relative;background:#fff;border:1px solid var(--line);border-radius:1.4rem;padding:2rem 1.7rem 1.6rem;box-shadow:0 18px 40px -26px rgba(20,23,58,.35);transform:rotate(var(--tilt));transition:transform .45s cubic-bezier(.3,1.4,.5,1),box-shadow .3s}
.hm-q:nth-child(2){margin-top:2rem}
.hm-q:hover{transform:rotate(0) translateY(-6px);box-shadow:0 28px 50px -24px rgba(75,69,232,.4)}
.hm-q-mark{position:absolute;top:.2rem;right:1.2rem;font:400 6rem/1 'Instrument Serif',serif;color:var(--amber);opacity:.7}
.hm-q blockquote{margin:0 0 1.5rem;font:400 1.35rem/1.35 'Instrument Serif',serif;position:relative}
.hm-q figcaption{display:flex;align-items:center;gap:.8rem}
.hm-q figcaption i{width:2.4rem;height:2.4rem;border-radius:50%;display:grid;place-items:center;font:normal 600 .95rem Inter,sans-serif;color:#fff}
.hm-q figcaption b{display:block;font-size:.92rem}.hm-q figcaption small{color:var(--muted);font-size:.8rem}
@media(max-width:900px){.hm-how-list{grid-template-columns:1fr 1fr}.hm-how-line{display:none}.hm-q-grid{grid-template-columns:1fr}.hm-q:nth-child(2){margin-top:0}}
@media(max-width:520px){.hm-how-list{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.hm-pt-track{animation:none}}
html[data-perf="lite"] .hm-pt-track{animation-duration:70s}

/* ---- headline tracing: dotted glyph outlines, then the real letters (runtime from transitions.dev, see lib/tig.js) ---- */
:root{--tig-line:#8F89FF;--tig-strong:#F5A524;--tig-ink:rgba(106,99,245,.5);--tig-surface:#FBF6EA;--tig-text:#14173A;--tig-muted:#6C6F93;--tig-dot:2.2px;--tig-font:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace}
html[data-theme="dark"]{--tig-line:#9A95FF!important;--tig-strong:#FFC857!important;--tig-ink:rgba(246,239,221,.5)!important;--tig-surface:#14173A!important;--tig-text:#F6EFDD!important;--tig-muted:#A9AED6!important}
[data-tig]:not(.tig-on){opacity:0}
.t-tig { position: absolute; z-index: 2147483000; pointer-events: none; }
.t-tig-svg, .t-tig-canvas { position: absolute; left: 0; top: 0; overflow: visible; }

.t-tig-wireframe { stroke-width: var(--tig-dot); }
.t-tig-sketch { stroke-width: calc(var(--tig-dot) * 0.75); } /* an image's contour sketch: finer dots */
.t-tig-wire { fill: none; stroke: var(--tig-line); stroke-linecap: round; stroke-linejoin: round; } /* drawn as round dots */
.t-tig-guide { fill: none; stroke: var(--tig-line); stroke-width: 1.5; stroke-linecap: round; }
.t-tig-head, .t-tig-flyer { fill: var(--tig-strong); }
.t-tig-handle { fill: var(--tig-surface); stroke: var(--tig-strong); stroke-width: 1; }
.t-tig-reticle { fill: none; stroke: var(--tig-strong); stroke-width: 1.2; stroke-linecap: round; }
.t-tig-label { font-family: var(--tig-font); font-size: 9px; fill: var(--tig-line); letter-spacing: 0.04em; }
.t-tig-label--small { font-size: 7.5px; fill: var(--tig-strong); }
.t-tig-label--tag { font-size: 7.5px; fill: var(--tig-strong); letter-spacing: 0.05em; }

/* trace-texts: the agent log (beside or under the element) and the step line (under it) */
.t-tig-panel { position: absolute; top: 0; font-family: var(--tig-font); font-size: 7.5px; line-height: 11px; color: var(--tig-muted);
  letter-spacing: 0.03em; white-space: pre; overflow: hidden; opacity: 0; }
.t-tig-panel--left { text-align: right; }
.t-tig-panel--below { top: calc(100% + 64px); left: 0; right: 0; text-align: center; }
.t-tig-panel-head { color: var(--tig-text); letter-spacing: 0.08em; padding-bottom: 4px; margin-bottom: 4px;
  background: radial-gradient(circle, var(--tig-line) 0.6px, transparent 0.9px) 0 100% / 4px 2px repeat-x; }
.t-tig-steps { position: absolute; left: 50%; top: calc(100% + 24px); height: 18px; }
.t-tig-step { position: absolute; left: 0; top: 0; display: flex; align-items: center; gap: 8px; white-space: nowrap; opacity: 0;
  font-family: var(--tig-font); font-size: 11px; line-height: 18px; color: var(--tig-muted); }
.t-tig-step i { width: 6px; height: 6px; border-radius: 50%; background: var(--tig-line); animation: t-tig-pulse 560ms ease-in-out infinite alternate; }
.t-tig-step.is-done i { animation: none; }
@keyframes t-tig-pulse { from { transform: scale(0.6); } to { transform: scale(1); } }

@media (prefers-reduced-motion: reduce) {
  .t-tig { display: none; } /* text-image-generation.js also skips the drawing and fades the element in instead */
}

/* the big wordmark: every letter is a window onto its own clip */
.hm-vwrap{margin:6rem auto 0;padding:0 clamp(1rem,3vw,2.5rem);max-width:1700px}
.hm-vhint{display:flex;align-items:center;justify-content:center;gap:.55rem;margin:1.4rem 0 0;font:600 .72rem/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.hm-vhint i{width:.45rem;height:.45rem;border-radius:50%;background:#FFB938;animation:hm-vh 1.4s ease-in-out infinite alternate}
@keyframes hm-vh{from{transform:scale(.6);opacity:.5}to{transform:scale(1);opacity:1}}
@media (hover:none){.hm-vhint{display:none}}

/* wordmark at the front of the page */
.hm-vtop .vw{color:#1B1F4B}html[data-theme="dark"] .hm-vtop .vw{color:#F6EFDD}
.hm-vtop{margin-top:1.2rem}.hm-vbase{margin-top:auto;padding-top:.2rem}.hm-hero{padding-top:4.6rem;padding-bottom:0}.hm-hero-grid{margin-top:0;flex:0 1 auto;min-height:0}.hm-hero-art{transform:scale(.88);transform-origin:center top}
.hm-vtop .hm-vhint{justify-content:flex-start;margin-top:.7rem}
.hm-hero-grid{margin-top:.4rem}
@media(max-width:700px){}
.hm-vwrap{display:none}

/* room under "How it works" and "What people say" so nothing touches the next colour */
.hm-how{padding-top:5rem;padding-bottom:8rem}
.hm-quotes{padding-top:6rem;padding-bottom:9rem}
.hm-q{padding:2.7rem 1.7rem 1.6rem}
.hm-q-mark{top:.55rem;left:1.5rem;right:auto;font-size:4.2rem;line-height:.8;opacity:.9}
.hm-q-grid{margin-top:3.4rem;padding-bottom:1.5rem}
`;
