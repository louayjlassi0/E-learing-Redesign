/**
 * Eight tiny looping scenes that play inside the letters of the STEPWISE wordmark.
 * Each one is drawn live on a canvas (no video files): books, a pencil, a certificate, graduation caps,
 * a page-turning book, a checklist, a paper plane and a staircase. Coordinates are a 100 x 130 stage,
 * centred and scaled to cover whatever letter they sit in, so keep the story in the middle 60 units.
 */
const INDIGO = '#5B54E8', VIOLET = '#9C97FF', TEAL = '#2EC4B6', PINK = '#FF8FA3', AMBER = '#FFB938', NAVY = '#14173A', CREAM = '#FBF6EA';
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const bounce = (x) => {
    const n1 = 7.5625, d1 = 2.75;
    if (x < 1 / d1) return n1 * x * x;
    if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
    if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
    return n1 * (x -= 2.625 / d1) * x + 0.984375;
};
const seg = (t, a, b) => clamp((t - a) / (b - a));

function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
}
function star(c, x, y, r, rot = 0) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
        const a = rot + (i * Math.PI) / 5 - Math.PI / 2, rad = i % 2 ? r * 0.45 : r;
        c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    c.closePath();
}
function sparkle(c, x, y, r, col, a = 1) {
    c.save(); c.globalAlpha = a; c.fillStyle = col;
    c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
    c.restore();
}
function cap(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.fillStyle = NAVY;
    c.beginPath(); c.moveTo(0, -9); c.lineTo(20, -1); c.lineTo(0, 7); c.lineTo(-20, -1); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-11, 3); c.lineTo(-11, 11); c.quadraticCurveTo(0, 17, 11, 11); c.lineTo(11, 3); c.lineTo(0, 7); c.closePath(); c.fill();
    c.strokeStyle = AMBER; c.lineWidth = 1.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(18, 0); c.lineTo(18, 12); c.stroke();
    c.fillStyle = AMBER; c.beginPath(); c.arc(18, 13, 2, 0, TAU); c.fill();
    c.restore();
}

/* 1. S: books drop in and stack up */
const books = {
    bg: [INDIGO, '#3A33C8'],
    draw(c, t) {
        t %= 4.4;
        const cols = [AMBER, PINK, TEAL, CREAM], widths = [58, 52, 56, 48];
        const out = easeInOut(seg(t, 3.7, 4.3));
        cols.forEach((col, i) => {
            const t0 = 0.15 + i * 0.7, k = seg(t, t0, t0 + 0.65);
            if (k <= 0) return;
            const y0 = 100 - i * 13, y = y0 - (1 - bounce(k)) * 90 + out * 150;
            const tilt = (1 - k) * 0.25 * (i % 2 ? 1 : -1);
            c.save(); c.translate(50 + (i % 2 ? 3 : -2), y); c.rotate(tilt);
            const w = widths[i];
            c.fillStyle = col; rr(c, -w / 2, -6, w, 12, 2.5); c.fill();
            c.fillStyle = 'rgba(20,23,58,.22)'; rr(c, -w / 2, -6, 6, 12, 2.5); c.fill();
            c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(w / 2 - 9, -3, 6, 1.4); c.fillRect(w / 2 - 9, 1, 6, 1.4);
            c.restore();
        });
        const top = seg(t, 3.0, 3.3) * (1 - out);
        if (top > 0) for (let i = 0; i < 4; i++) sparkle(c, 50 + Math.sin(i * 2.1) * 26, 46 - ((t * 20 + i * 11) % 18), 3.2, CREAM, top);
    },
};

/* 2. T: a pencil writes a looping line */
const pencil = {
    bg: [AMBER, '#FF9F1C'],
    draw(c, t) {
        t %= 4;
        const prog = easeInOut(seg(t, 0.2, 2.9)), fade = 1 - seg(t, 3.4, 3.95);
        const P = (s) => [10 + s * 80, 72 + Math.sin(s * 11) * 12 * (0.4 + s * 0.6)];
        c.save(); c.globalAlpha = fade;
        c.strokeStyle = NAVY; c.lineWidth = 3.2; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath();
        const N = 90;
        for (let i = 0; i <= N * prog; i++) { const [x, y] = P(i / N); c[i ? 'lineTo' : 'moveTo'](x, y); }
        c.stroke();
        const [hx, hy] = P(prog), [bx, by] = P(Math.max(0, prog - 0.02));
        c.translate(hx, hy); c.rotate(Math.atan2(hy - by, hx - bx) * 0.4 - 0.9);
        c.fillStyle = NAVY; rr(c, 0, -3.6, 46, 7.2, 1.6); c.fill();
        c.fillStyle = PINK; rr(c, 42, -3.6, 8, 7.2, 2); c.fill();
        c.fillStyle = CREAM; c.beginPath(); c.moveTo(0, -3.6); c.lineTo(-10, 0); c.lineTo(0, 3.6); c.closePath(); c.fill();
        c.fillStyle = NAVY; c.beginPath(); c.moveTo(-6, -1.4); c.lineTo(-10, 0); c.lineTo(-6, 1.4); c.closePath(); c.fill();
        c.restore();
        // dust where it writes
        if (prog > 0 && prog < 1) for (let i = 0; i < 3; i++) sparkle(c, hx - 4 - i * 5, hy + 6 + Math.sin(t * 9 + i) * 3, 2, NAVY, 0.5 - i * 0.14);
    },
};

/* 3. E: a certificate appears and gets stamped */
const certificate = {
    bg: [TEAL, '#13988C'],
    draw(c, t) {
        t %= 4;
        const inK = easeOut(seg(t, 0.1, 0.7)), out = seg(t, 3.5, 3.95);
        c.save(); c.translate(50, 64); c.rotate((1 - inK) * -0.3 + Math.sin(t * 1.4) * 0.02);
        const sc = (0.35 + 0.65 * inK) * (1 - out * 0.3); c.scale(sc, sc); c.globalAlpha = inK * (1 - out);
        c.fillStyle = 'rgba(20,23,58,.2)'; rr(c, -37, -25, 78, 56, 4); c.fill();
        c.fillStyle = CREAM; rr(c, -40, -30, 80, 56, 4); c.fill();
        c.strokeStyle = AMBER; c.lineWidth = 1.5; rr(c, -36, -26, 72, 48, 2); c.stroke();
        c.fillStyle = NAVY; rr(c, -22, -17, 44, 3.4, 1.7); c.fill();
        c.fillStyle = 'rgba(20,23,58,.35)';
        for (let i = 0; i < 3; i++) rr(c, -26 + i * 2, -7 + i * 6.5, 40 - i * 7, 2.4, 1.2), c.fill();
        // seal with a thud
        const k = seg(t, 1.3, 1.65), s = k < 1 ? 2.4 - 1.4 * easeOut(k) : 1;
        if (k > 0) {
            c.save(); c.translate(24, 14); c.scale(s, s); c.globalAlpha = Math.min(1, k * 2);
            c.fillStyle = PINK; c.beginPath(); c.moveTo(-6, 6); c.lineTo(-9, 22); c.lineTo(-3, 18); c.lineTo(0, 23); c.lineTo(1, 6); c.fill();
            c.beginPath(); c.moveTo(2, 6); c.lineTo(5, 22); c.lineTo(8, 17); c.lineTo(11, 21); c.lineTo(8, 6); c.fill();
            c.fillStyle = AMBER; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill();
            c.fillStyle = '#E39A0B'; star(c, 0, 0, 7, t * 0.0); c.fill();
            c.restore();
        }
        c.restore();
        const r = seg(t, 1.62, 2.3);
        if (r > 0 && r < 1) { c.save(); c.strokeStyle = CREAM; c.globalAlpha = (1 - r) * 0.8; c.lineWidth = 2; c.beginPath(); c.arc(50 + 24 * sc, 64 + 14 * sc, 10 + r * 40, 0, TAU); c.stroke(); c.restore(); }
    },
};

/* 4. P: caps tossed into the air */
const caps = {
    bg: [PINK, '#FF6F8C'],
    draw(c, t) {
        for (let i = 0; i < 4; i++) {
            const T = 2.6, ph = ((t + i * 0.65) % T) / T;
            const vx = [-22, 6, 26, -8][i], dir = [1, -1, 1, -1][i];
            const x = 50 + vx * (ph * 1.4 - 0.2) + Math.sin(i) * 6, y = 112 - 118 * Math.sin(ph * Math.PI) * (0.8 + (i % 2) * 0.35) + (ph > 0.9 ? (ph - 0.9) * 60 : 0);
            c.save(); c.globalAlpha = ph < 0.06 ? ph / 0.06 : ph > 0.92 ? (1 - ph) / 0.08 : 1;
            cap(c, x, y, 0.62 + i * 0.04, ph * TAU * 1.4 * dir);
            c.restore();
        }
        for (let i = 0; i < 6; i++) { const ph = ((t * 0.7 + i / 6) % 1); sparkle(c, 12 + i * 15 + Math.sin(i * 3 + t) * 4, 120 - ph * 110, 2.2 + (i % 2), CREAM, 1 - ph); }
    },
};

/* 5. W: a book turning its pages */
const book = {
    bg: [NAVY, '#262B6B'],
    draw(c, t) {
        const cx = 50, cy = 70;
        c.save(); c.translate(cx, cy);
        c.fillStyle = INDIGO; rr(c, -46, -30, 92, 62, 5); c.fill();
        c.fillStyle = CREAM; c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(-22, -32, -42, -26); c.lineTo(-42, 26); c.quadraticCurveTo(-22, 20, 0, 28); c.closePath(); c.fill();
        c.fillStyle = '#EDE6D2'; c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(22, -32, 42, -26); c.lineTo(42, 26); c.quadraticCurveTo(22, 20, 0, 28); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(20,23,58,.28)'; c.lineWidth = 1.6; c.lineCap = 'round';
        for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-34, -14 + i * 9); c.lineTo(-10, -14 + i * 9 + 2); c.stroke(); }
        for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(10, -14 + i * 9 + 2); c.lineTo(34, -14 + i * 9); c.stroke(); }
        // the turning page
        const f = (t % 1.7) / 1.7, a = easeInOut(f) * Math.PI;
        const w = Math.cos(a) * 42, lift = Math.sin(a) * 6;
        c.fillStyle = f < 0.5 ? CREAM : '#F3EDDA'; c.strokeStyle = 'rgba(20,23,58,.22)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(w * 0.5, -32 - lift, w, -26 - lift * 0.6); c.lineTo(w, 26 - lift * 0.6); c.quadraticCurveTo(w * 0.5, 20 - lift, 0, 28); c.closePath(); c.fill(); c.stroke();
        c.restore();
        for (let i = 0; i < 6; i++) { const ph = (t * 0.55 + i / 6) % 1; sparkle(c, 50 + Math.sin(i * 2.7 + t * 0.8) * 30, 40 - ph * 36, 2.4 + (i % 3) * 0.6, AMBER, Math.sin(ph * Math.PI)); }
    },
};

/* 6. I: a checklist that ticks itself off (kept narrow so it fits a thin letter) */
const checklist = {
    bg: [VIOLET, '#7C75FF'],
    draw(c, t) {
        t %= 4.2;
        const out = seg(t, 3.7, 4.15);
        c.save(); c.globalAlpha = 1 - out;
        for (let i = 0; i < 3; i++) {
            const y = 36 + i * 24, k = seg(t, 0.4 + i * 0.8, 0.8 + i * 0.8), pop = k < 1 ? 1 + Math.sin(k * Math.PI) * 0.25 : 1;
            c.save(); c.translate(36, y); c.scale(pop, pop);
            c.fillStyle = k > 0.3 ? TEAL : 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill();
            if (k > 0.3) { c.strokeStyle = CREAM; c.lineWidth = 2.6; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-3.6, 0.4); c.lineTo(-0.8, 3.2); c.lineTo(4, -2.8); c.stroke(); }
            c.restore();
            c.fillStyle = CREAM; rr(c, 49, y - 2.6, 18 + (i % 2) * 5, 5.2, 2.6); c.fill();
        }
        c.fillStyle = 'rgba(20,23,58,.28)'; rr(c, 28, 112, 44, 6, 3); c.fill();
        c.fillStyle = AMBER; rr(c, 28, 112, 44 * easeInOut(seg(t, 0.3, 3.2)), 6, 3); c.fill();
        c.restore();
    },
};

/* 7. S: an application flies off as a paper plane */
const plane = {
    bg: ['#F4647A', '#E0405C'],
    draw(c, t) {
        t %= 3.4;
        const k = seg(t, 0, 2.6), s = easeInOut(k);
        const P = (u) => [-12 + u * 124, 100 - u * 64 + Math.sin(u * 7) * 9];
        c.save(); c.setLineDash([2, 6]); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2;
        c.beginPath(); for (let i = 0; i <= 60 * s; i++) { const [x, y] = P(i / 60); c[i ? 'lineTo' : 'moveTo'](x, y); } c.stroke(); c.restore();
        const [x, y] = P(s), [px, py] = P(Math.max(0, s - 0.015));
        c.save(); c.translate(x, y); c.rotate(Math.atan2(y - py, x - px)); c.scale(1.5, 1.5);
        c.fillStyle = CREAM; c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -9); c.lineTo(-5, 0); c.closePath(); c.fill();
        c.fillStyle = '#E9E2CF'; c.beginPath(); c.moveTo(14, 0); c.lineTo(-5, 0); c.lineTo(-10, 9); c.closePath(); c.fill();
        c.fillStyle = '#C9C2AD'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(-1, 3.5); c.lineTo(-10, 9); c.closePath(); c.fill();
        c.restore();
        // delivered: a check blooms
        const d = seg(t, 2.6, 3.0);
        if (d > 0) { c.save(); c.translate(80, 36); c.globalAlpha = d * (1 - seg(t, 3.2, 3.4)); const sc = 0.5 + easeOut(d) * 0.7; c.scale(sc, sc);
            c.fillStyle = CREAM; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fill();
            c.strokeStyle = '#E0405C'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-5.5, 0.5); c.lineTo(-1.4, 4.6); c.lineTo(6, -4.4); c.stroke(); c.restore(); }
    },
};

/* 8. E: a ball hops up the steps, the way Stepwise does */
const steps = {
    bg: ['#0E8F86', '#0A6F72'],
    draw(c, t) {
        t %= 5;
        const N = 5, sw = 17, sh = 12, x0 = 8, yb = 112;
        for (let i = 0; i < N; i++) {
            const k = easeOut(seg(t, i * 0.12, i * 0.12 + 0.45));
            const x = x0 + i * sw, h = (i + 1) * sh * k;
            c.fillStyle = [CREAM, '#BDEFE9', '#8FE3D9', '#62D8CC', AMBER][i]; rr(c, x, yb - h, sw - 1.5, h, 2); c.fill();
        }
        const hopT = 0.7, start = 0.9;
        let i = Math.min(N - 1, Math.floor((t - start) / hopT)), f = ((t - start) / hopT) - i;
        let bx, by, sq = 1;
        if (t < start) { bx = x0 + sw / 2; by = yb - sh - 6; }
        else if (i >= N - 1 && t - start >= (N - 1) * hopT) { bx = x0 + (N - 1) * sw + sw / 2; by = yb - N * sh - 6 - Math.abs(Math.sin((t - start - (N - 1) * hopT) * 5)) * 5; }
        else {
            const ax = x0 + i * sw + sw / 2, bx2 = x0 + (i + 1) * sw + sw / 2, ay = yb - (i + 1) * sh - 6, by2 = yb - (i + 2) * sh - 6;
            bx = ax + (bx2 - ax) * f; by = ay + (by2 - ay) * f - Math.sin(f * Math.PI) * 15; sq = 1 + Math.sin(f * Math.PI) * 0.12;
        }
        c.fillStyle = 'rgba(20,23,58,.25)'; c.beginPath(); c.ellipse(bx, yb - 2, 6, 2, 0, 0, TAU); c.fill();
        c.save(); c.translate(bx, by); c.scale(1 / sq, sq); c.fillStyle = PINK; c.beginPath(); c.arc(0, 0, 6.4, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(-2, -2, 2, 0, TAU); c.fill(); c.restore();
        const fin = seg(t, start + (N - 1) * hopT + 0.1, start + (N - 1) * hopT + 1.4);
        if (fin > 0 && t < 4.7) for (let k = 0; k < 10; k++) { const a = k * 0.63, d = fin * 36 + 4; sparkle(c, bx + Math.cos(a) * d, by - 8 + Math.sin(a) * d * 0.9 + fin * 14, 2.6, [AMBER, PINK, CREAM][k % 3], 1 - fin); }
    },
};

export const LETTER_SCENES = [books, pencil, certificate, caps, book, checklist, plane, steps];
