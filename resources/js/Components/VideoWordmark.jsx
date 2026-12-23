import { useEffect, useRef } from 'react';

/**
 * Video text mask: a giant word whose letters are windows onto short clips.
 * Hover (or touch) a letter and its own clip plays inside it. When nobody is
 * touching it, the letters take turns on their own so the effect is discoverable.
 *
 * Instead of video files you can pass `scenes`: an array of { bg:[c1,c2], draw(ctx, t) } drawn live on a
 * 100 x 130 stage (see letterScenes.js). Scenes win over clips.
 *
 * Put your own footage in public/videos/letters/ and list it in `clips`
 * (each entry is a path without extension; both .webm and .mp4 are tried).
 * Until a clip has loaded, the letter shows a moving gradient instead.
 */
export default function VideoWordmark({
    word = 'STEPWISE',
    clips = [],
    scenes = null,
    className = '',
    colors = ['#5B54E8', '#2EC4B6', '#FF8FA3', '#FFB938'],
    family = '"Bricolage Grotesque","Inter","Helvetica Neue",Arial,sans-serif',
    weight = 800,
}) {
    const wrap = useRef(null);
    const cv = useRef(null);

    useEffect(() => {
        const host = wrap.current;
        const canvas = cv.current;
        if (!host || !canvas) return undefined;
        const ctx = canvas.getContext('2d');
        const letters = word.split('');
        const n = letters.length;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // one <video> per letter, created lazily once the word is near the screen
        const vids = [];
        let loaded = false;
        const load = () => {
            if (loaded) return;
            loaded = true;
            letters.forEach((_, i) => {
                const base = clips.length ? clips[i % clips.length] : null;
                if (!base) { vids.push(null); return; }
                const v = document.createElement('video');
                v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
                v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
                ['webm', 'mp4'].forEach((ext) => {
                    const s = document.createElement('source');
                    s.src = `${base}.${ext}`; s.type = `video/${ext}`;
                    v.appendChild(s);
                });
                v.load();
                vids.push(v);
            });
        };

        // geometry
        let W = 0, H = 0, dpr = 1, fs = 100, boxes = [], font = '';
        const FONT = family;
        const layout = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = host.clientWidth;
            // measure the word at a known size, then scale it to fill the width
            const probe = 100;
            ctx.font = `${weight} ${probe}px ${FONT}`;
            const gap = -0.015 * probe;
            const adv = letters.map((ch) => ctx.measureText(ch).width + gap);
            const total = adv.reduce((a, b) => a + b, 0) - gap;
            fs = (W / total) * probe;
            font = `${weight} ${fs}px ${FONT}`;
            const k = fs / probe;
            ctx.font = font;
            const cap = ctx.measureText('H').actualBoundingBoxAscent || fs * 0.72;
            H = Math.ceil(cap * 1.04);
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
            canvas.style.width = `${W}px`;
            canvas.style.height = `${H}px`;
            let x = 0;
            boxes = adv.map((a) => { const b = { x, w: a * k - gap * k * 0 }; x += a * k; return b; });
            host.style.height = `${H}px`;
        };

        // state
        const alpha = new Float32Array(n);
        const startAt = new Float32Array(n);
        let hover = -1, lastTouch = -1e9, auto = 0, running = false, raf = 0, t0 = performance.now(), prevT = t0;
        let visible = false;
        const off = document.createElement('canvas');
        const octx = off.getContext('2d');

        const inkColor = () => getComputedStyle(host).color || '#F6EFDD';

        const drawLetter = (i, time) => {
            const b = boxes[i];
            const pad = 4;
            const bw = Math.ceil(b.w + pad * 2), bh = H + pad * 2;
            if (off.width !== Math.round(bw * dpr) || off.height !== Math.round(bh * dpr)) { off.width = Math.round(bw * dpr); off.height = Math.round(bh * dpr); }
            octx.setTransform(dpr, 0, 0, dpr, 0, 0);
            octx.globalCompositeOperation = 'source-over';
            octx.clearRect(0, 0, bw, bh);
            octx.font = font; octx.textBaseline = 'alphabetic'; octx.textAlign = 'left';
            octx.fillStyle = '#fff';
            octx.fillText(letters[i], pad, H + pad - (H * 0.02));
            octx.globalCompositeOperation = 'source-in';
            const v = vids[i];
            const sc = scenes && scenes.length ? scenes[i % scenes.length] : null;
            if (sc) {
                const g = octx.createLinearGradient(0, 0, bw * 0.4, bh);
                g.addColorStop(0, sc.bg[0]); g.addColorStop(1, sc.bg[1]);
                octx.fillStyle = g; octx.fillRect(0, 0, bw, bh);
                octx.globalCompositeOperation = 'source-atop';
                octx.save();
                const k = Math.max(bw / 100, bh / 130);
                octx.translate((bw - 100 * k) / 2, (bh - 130 * k) / 2); octx.scale(k, k);
                sc.draw(octx, Math.max(0, time - startAt[i]));
                octx.restore();
            } else if (v && v.readyState >= 2 && v.videoWidth) {
                const s = Math.max(bw / v.videoWidth, bh / v.videoHeight);
                const dw = v.videoWidth * s, dh = v.videoHeight * s;
                octx.drawImage(v, (bw - dw) / 2, (bh - dh) / 2, dw, dh);
            } else {
                // stand-in until the clip is ready: a slow-moving palette gradient
                const sh = Math.sin(time * 0.8 + i) * 0.5 + 0.5;
                const g = octx.createLinearGradient(bw * sh, 0, bw * (1 - sh), bh);
                colors.forEach((c, k) => g.addColorStop(k / (colors.length - 1), c));
                octx.fillStyle = g; octx.fillRect(0, 0, bw, bh);
            }
            octx.globalCompositeOperation = 'source-over';
            return { bw, bh, pad };
        };

        const render = (now) => {
            const time = (now - t0) / 1000;
            const dt = Math.min(0.05, (now - prevT) / 1000); prevT = now;
            // who is "on": the hovered letter, else the auto-cycling one when idle
            const idle = now - lastTouch > 2500 && !reduce;
            const on = hover >= 0 ? hover : idle ? Math.floor(time / 1.7) % n : -1;
            let busy = false;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, W, H);
            ctx.font = font; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
            const ink = inkColor();
            for (let i = 0; i < n; i++) {
                const target = i === on ? 1 : 0;
                if (target === 1 && alpha[i] === 0) startAt[i] = time;
                alpha[i] += (target - alpha[i]) * Math.min(1, dt * 9);
                if (Math.abs(target - alpha[i]) < 0.004) alpha[i] = target;
                if (alpha[i] !== target) busy = true;
                const v = vids[i];
                if (v) {
                    if (alpha[i] > 0.02 && v.paused) v.play().catch(() => {});
                    else if (alpha[i] === 0 && !v.paused) v.pause();
                }
                const b = boxes[i];
                // base letter
                ctx.globalAlpha = 1 - alpha[i] * 0.0;
                ctx.fillStyle = ink;
                ctx.fillText(letters[i], b.x, H - H * 0.02);
                if (alpha[i] > 0.004) {
                    const { bw, bh, pad } = drawLetter(i, time);
                    ctx.globalAlpha = alpha[i];
                    ctx.drawImage(off, 0, 0, off.width, off.height, b.x - pad, -pad, bw, bh);
                    ctx.globalAlpha = 1;
                }
            }
            ctx.globalAlpha = 1;
            return busy || on >= 0;
        };

        const loop = (now) => {
            raf = 0;
            if (!visible || document.hidden) { running = false; return; }
            const keep = render(now);
            if (keep) raf = requestAnimationFrame(loop); else running = false;
        };
        const kick = () => { if (!running && visible) { running = true; prevT = performance.now(); raf = requestAnimationFrame(loop); } };

        const pick = (e) => {
            const r = canvas.getBoundingClientRect();
            const x = e.clientX - r.left;
            let k = boxes.findIndex((b) => x >= b.x && x < b.x + b.w);
            if (k < 0 || e.clientY < r.top || e.clientY > r.bottom) k = -1;
            return k;
        };
        const onMove = (e) => { lastTouch = performance.now(); hover = pick(e); canvas.style.cursor = hover >= 0 ? 'pointer' : 'default'; kick(); };
        const onLeave = () => { hover = -1; lastTouch = performance.now(); kick(); };
        canvas.addEventListener('pointermove', onMove);
        canvas.addEventListener('pointerdown', onMove);
        canvas.addEventListener('pointerleave', onLeave);
        canvas.addEventListener('pointercancel', onLeave);

        const redraw = () => { layout(); render(performance.now()); kick(); };
        const ro = new ResizeObserver(redraw);
        ro.observe(host);
        // the wordmark font loads itself (no change to app.blade.php needed)
        if (!document.getElementById('vw-font')) {
            const lk = document.createElement('link');
            lk.id = 'vw-font'; lk.rel = 'stylesheet';
            lk.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&display=swap';
            document.head.appendChild(lk);
        }
        const ready = document.fonts && document.fonts.load
            ? Promise.race([document.fonts.load(`${weight} 100px ${family}`), new Promise((r) => setTimeout(r, 4000))]).then(() => document.fonts.ready)
            : Promise.resolve();
        ready.then(() => { layout(); redraw(); });

        const io = new IntersectionObserver(([en]) => {
            visible = en.isIntersecting;
            if (visible) { load(); redraw(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; running = false; vids.forEach((v) => v && !v.paused && v.pause()); }
        }, { rootMargin: '200px' });
        io.observe(host);

        // theme flips change the ink colour: repaint
        const mo = new MutationObserver(() => { render(performance.now()); });
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

        layout();
        return () => {
            cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect();
            canvas.removeEventListener('pointermove', onMove);
            canvas.removeEventListener('pointerdown', onMove);
            canvas.removeEventListener('pointerleave', onLeave);
            canvas.removeEventListener('pointercancel', onLeave);
            vids.forEach((v) => { if (v) { v.pause(); v.removeAttribute('src'); v.load(); } });
        };
    }, [word, clips.join('|'), !!scenes]);

    return (
        <div className={`vw ${className}`} ref={wrap}>
            <span className="vw-sr">{word}</span>
            <canvas ref={cv} aria-hidden="true" />
            <style>{`
.vw{position:relative;width:100%;color:#F6EFDD;touch-action:pan-y}
.vw canvas{display:block}
.vw-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
`}</style>
        </div>
    );
}
