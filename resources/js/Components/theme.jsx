import { useEffect, useState } from 'react';

const KEY = 'stepwise-theme';

/**
 * Dark mode that "takes over" the page: the new theme grows out of the toggle as an
 * expanding circle (View Transitions API, with an overlay fallback for older browsers).
 *
 * The dark palette is generated from the site's own stylesheets: every light surface,
 * dark text colour and border is re-mapped to a charcoal equivalent (near-black page,
 * clearly lighter cards, near-white text), pastel tints become deep tints of the same hue,
 * and accent colours (indigo, amber, teal, coral) stay as they are.
 */
const SEL = 'html[data-theme="dark"]';
const NAVY_HUE = 235;

function parse(v) {
    let m = v.match(/^#([0-9a-f]{3,8})$/i);
    if (m) {
        let h = m[1];
        if (h.length < 6) h = h.split('').map((c) => c + c).join('');
        return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? (parseInt(h.slice(6, 8), 16) / 255).toFixed(3) : null };
    }
    m = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*(.+?))?\s*\)$/i);
    if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] ?? null };
    return null;
}

function toHsl({ r, g, b }) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    const l = (mx + mn) / 2;
    let h = 0;
    if (d) {
        if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
        h *= 60; if (h < 0) h += 360;
    }
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    return { h, s, l, chroma: d };
}

function hsl(h, s, l, a) {
    s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
    const k = (n) => (n + h / 30) % 12, aa = s * Math.min(l, 1 - l);
    const f = (n) => Math.round(255 * (l - aa * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
    return `rgb(${f(0)} ${f(8)} ${f(4)}${a != null ? ` / ${a}` : ''})`;
}

/** kind: 'text' | 'bg' | 'border'. Returns a replacement colour string or null to keep. */
function remap(c, kind) {
    const x = toHsl(c);
    const a = c.a;
    if (kind === 'text') {
        const vivid = x.s > 0.5 && x.chroma > 0.25;
        if (x.l < 0.7 && vivid) return hsl(x.h, 0.95, x.h > 200 && x.h < 290 ? 0.77 : 0.66, a);
        if (x.l < 0.3) return hsl(NAVY_HUE, 0.3, 0.96, a);                                  // headings and body
        if (x.l < 0.75) return hsl(x.chroma < 0.2 ? NAVY_HUE : x.h, x.chroma < 0.2 ? 0.22 : 0.5, 0.8, a); // secondary
        return null;
    }
    if (kind === 'border') {
        if (x.l < 0.35 || x.chroma < 0.08 && x.l > 0.75) {
            const al = a == null ? (x.l < 0.35 ? 0.85 : 0.18) : Math.min(1, Number.parseFloat(a) * (x.l < 0.35 ? 1.6 : 1));
            return x.l < 0.35 && a == null ? hsl(NAVY_HUE, 0.3, 0.82) : `rgb(255 255 255 / ${al})`;
        }
        if (x.l > 0.75) return hsl(x.h, 0.45, 0.38, a);
        return null;
    }
    // surfaces
    if (x.l > 0.75) {
        // Bright accent colours (coral dots, amber chips) are not surfaces: leave them alone
        if (x.chroma >= 0.25 && x.l < 0.86) return null;
        if (x.chroma < 0.1) {
            // The page is near-black and white cards sit clearly above it
            if (x.l > 0.985) return hsl(NAVY_HUE, 0.26, 0.17, a);
            return hsl(NAVY_HUE, 0.26, 0.075 + Math.max(0, x.l - 0.9) * 0.5, a);
        }
        return hsl(x.h, Math.min(x.s, 0.75) * 0.7, 0.23, a);
    }
    return null;
}

function splitTop(s, ch) {
    const out = []; let d = 0, q = '', cur = '';
    for (const c of s) {
        if (q) { cur += c; if (c === q) q = ''; continue; }
        if (c === '"' || c === "'") { q = c; cur += c; continue; }
        if (c === '(' || c === '[') d++;
        if (c === ')' || c === ']') d--;
        if (c === ch && d === 0) { out.push(cur); cur = ''; } else cur += c;
    }
    if (cur.trim()) out.push(cur);
    return out;
}

const COLOR_TOKEN = /#[0-9a-f]{3,8}\b|rgba?\((?:[^()]|\([^()]*\))*\)/gi;

function kindOf(prop) {
    if (prop.startsWith('--')) {
        if (/paper|bg|surface|halo|card|panel/i.test(prop)) return 'bg';
        if (/line|border|rule/i.test(prop)) return 'border';
        if (/ink|text|fg|muted/i.test(prop)) return 'text';
        return null;
    }
    if (/^(background|background-color|background-image)$/.test(prop)) return 'bg';
    if (/^(border|outline|column-rule)(-[a-z]+)*(-color)?$/.test(prop) && !/radius|width|style|spacing|collapse|image/.test(prop)) return 'border';
    if (/^(color|fill|stroke|caret-color|text-decoration-color|-webkit-text-fill-color)$/.test(prop)) return 'text';
    return null;
}

function mapDecl(prop, value, force) {
    const kind = force || kindOf(prop);
    if (!kind) return null;
    COLOR_TOKEN.lastIndex = 0;
    let changed = false;
    const out = value.replace(COLOR_TOKEN, (tok) => {
        const c = parse(tok);
        if (!c) return tok;
        const n = remap(c, kind);
        if (!n) return tok;
        changed = true;
        return n;
    });
    return changed ? out : null;
}

function prefix(selector) {
    return splitTop(selector, ',').map((s) => {
        s = s.trim();
        if (!s || s === '*' || s.startsWith('::')) return null;
        if (/^(html|:root)(?![\w-])/.test(s)) return s.replace(/^(html|:root)/, SEL);
        return `${SEL} ${s}`;
    }).filter(Boolean).join(',');
}

function ruleCss(rule) {
    if (rule.type === 1) {
        // Rules written by hand for dark mode are already final; do not recolour them.
        if (rule.selectorText && rule.selectorText.trim().startsWith(SEL)) return '';
        const decls = [];
        const parts = splitTop(rule.style.cssText, ';');
        // A rule that paints a light or mid-tone fill keeps its dark text so it stays readable.
        const lightFill = parts.some((d) => {
            const i = d.indexOf(':');
            if (i < 0 || kindOf(d.slice(0, i).trim()) !== 'bg') return false;
            COLOR_TOKEN.lastIndex = 0;
            return (d.slice(i + 1).match(COLOR_TOKEN) || []).some((tok) => { const c = parse(tok); return c && c.a == null && toHsl(c).l >= 0.45 && toHsl(c).chroma >= 0.1; });
        });
        for (const d of parts) {
            const i = d.indexOf(':');
            if (i < 0) continue;
            const prop = d.slice(0, i).trim(), val = d.slice(i + 1).trim();
            if (lightFill && kindOf(prop) === 'text') continue;
            const n = mapDecl(prop, val);
            if (n) decls.push(`${prop}:${n}${/!important/.test(val) && !/!important/.test(n) ? ' !important' : ''}`);
        }
        const sel = prefix(rule.selectorText);
        return decls.length && sel ? `${sel}{${decls.join(';')}}` : '';
    }
    if (rule.type === 4 || rule.type === 12) {
        const inner = [...rule.cssRules].map(ruleCss).join('');
        return inner ? `@${rule.type === 4 ? 'media' : 'supports'} ${rule.conditionText || rule.media.mediaText}{${inner}}` : '';
    }
    return '';
}


/* Colours written straight into style="" attributes (tints, tags, stat cards) are mapped one element at a time. */
let inlineId = 0;
function scanInline() {
    let css = '';
    document.querySelectorAll('[style*="#"],[style*="rgb"]').forEach((el) => {
        if (el.dataset.swd || el.closest('[data-sw-keep]')) return;
        const out = [];
        for (const d of splitTop(el.getAttribute('style') || '', ';')) {
            const i = d.indexOf(':');
            if (i < 0) continue;
            const prop = d.slice(0, i).trim(), val = d.slice(i + 1).trim();
            let kind = kindOf(prop);
            if (!kind && prop.startsWith('--') && !/cream|white|light|ink|text/i.test(prop)) kind = 'bg';
            if (!kind) continue;
            const n = mapDecl(prop, val, kind);
            if (n) out.push(`${prop}:${n} !important`);
        }
        if (out.length) {
            el.dataset.swd = String(++inlineId);
            css += `${SEL} [data-swd="${inlineId}"]{${out.join(';')}}`;
        }
    });
    if (!css) return;
    let el = document.getElementById('sw-dark-inline');
    if (!el) { el = document.createElement('style'); el.id = 'sw-dark-inline'; document.head.appendChild(el); }
    el.textContent += css;
}

/* Safety net: text that would end up unreadable (light on a light fill, dark on a dark fill) is corrected. */
const checked = new WeakSet();
function lum(r, g, b) { return toHsl({ r, g, b }).l; }
function rgbaOf(s) { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
function fillBehind(el) {
    for (let n = el, i = 0; n && i < 8; n = n.parentElement, i++) {
        const cs = getComputedStyle(n);
        if (cs.backgroundImage !== 'none') return null;
        const c = rgbaOf(cs.backgroundColor);
        if (c && c.a >= 0.6) return c;
    }
    return null;
}
function contrastPass() {
    if (document.documentElement.dataset.theme !== 'dark') return;
    document.querySelectorAll('[data-swc]').forEach((e) => e.removeAttribute('data-swc'));
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const els = new Set();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (n.nodeValue.trim() && n.parentElement) els.add(n.parentElement);
    }
    for (const el of els) {
        if (el.closest('script,style,svg,canvas')) continue;
        const cs = getComputedStyle(el);
        const fg = rgbaOf(cs.color), bg = fillBehind(el);
        if (!fg || !bg) continue;
        const lf = lum(fg.r, fg.g, fg.b), lb = lum(bg.r, bg.g, bg.b);
        if (lb > 0.6 && lf > 0.62) el.dataset.swc = 'dark';
        else if (lb < 0.3 && lf < 0.32 && fg.a > 0.5) el.dataset.swc = 'light';
    }
}

let timer = 0;
let inlineTimer = 0;
let contrastTimer = 0;
function build() {
    let css = '';
    for (const sheet of document.styleSheets) {
        if (sheet.ownerNode?.id === 'sw-dark' || sheet.ownerNode?.id === 'sw-dark-inline') continue;
        let rules;
        try { rules = sheet.cssRules; } catch { continue; }
        for (const r of rules) { try { css += ruleCss(r); } catch { /* skip odd rule */ } }
    }
    let el = document.getElementById('sw-dark');
    if (!el) { el = document.createElement('style'); el.id = 'sw-dark'; document.head.appendChild(el); }
    if (el.textContent !== css + EXTRA) el.textContent = css + EXTRA;
    scanInline();
    clearTimeout(contrastTimer);
    contrastTimer = setTimeout(contrastPass, 900);
}

function schedule() {
    clearTimeout(timer);
    timer = setTimeout(build, 60);
}

/* Fixes that need a human eye: places where the same variable is used both as text and as a fill. */
const EXTRA = `
${SEL}{color-scheme:dark;background:#0F1019}
/* light buttons that sit on dark panels stay light */
${SEL} .hm-root .hm-crow .hm-go,${SEL} .hm-root .hm-cfeat .hm-go{background:#F4F4FB !important;color:#14173A !important}
${SEL} .hm-root .hm-crow:hover .hm-go,${SEL} .hm-root .hm-cfeat:hover .hm-go{background:#F0B44C !important}
${SEL} .sv-streak{background:linear-gradient(120deg,#3A2D12,#4A3514) !important;border:1px solid rgba(255,206,110,.28)}
${SEL} .sv-streak b{color:#FFF4DA !important}
${SEL} .sv-streak small{color:#FFCE6E !important}
${SEL} .sv-streak p{color:#F3E3BF !important}
${SEL} .mc-btn.is-cream,${SEL} .tx-go,${SEL} .ad-go{background:#FBF6EA !important;color:#14173A !important}
/* small dark dots and italic accents that would disappear */
${SEL} .bw-chip i[style*="20, 23, 58"],${SEL} .bw-chip i[style*="#14173A"]{background:#D5D7F2 !important}
${SEL} .dt h2 em,${SEL} .dt h3 em{color:#A9A4FF}
${SEL} .hm-root{--indigo:#9C97FF;--muted:rgba(244,244,251,.8);--line:rgba(255,255,255,.18)}
${SEL} [data-swc="dark"]{color:#14173A !important}
${SEL} [data-swc="light"]{color:#F4F4FB !important}
${SEL} .dt{--ink:#F4F4FB;--cream:#11121C}
${SEL} .dt-hero{background:#14173A}
${SEL} .hm-btn-fill{color:#14173A}
${SEL} .hm-phone-top span{color:#FFC857}
${SEL} .tg{color:#E9EAF7}
${SEL} .bn-feed .ic svg{stroke:#14173A}
${SEL} .ax-btn.hot,${SEL} .bn-verdict .q .kd{color:#14173A}
`;

export const THEME_CSS = `
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}
::view-transition-old(root){z-index:1}::view-transition-new(root){z-index:2}
.tg{position:relative;display:inline-grid;place-items:center;width:2.25rem;height:2.25rem;border-radius:999px;border:1px solid currentColor;
  background:transparent;color:inherit;cursor:pointer;overflow:hidden;transition:transform .3s cubic-bezier(.3,1.5,.5,1),background .3s;opacity:.9}
.tg.tg-nav{color:#fff!important;background:rgba(255,255,255,.18)!important;border-color:rgba(255,255,255,.55)!important;box-shadow:0 0 0 3px rgba(255,255,255,.06)}
.tg.tg-nav:hover{background:rgba(255,255,255,.3)!important}
.tg:hover{transform:rotate(14deg) scale(1.08);background:rgba(127,127,127,.18)}
.tg svg{position:absolute;width:1.1rem;height:1.1rem;transition:transform .6s cubic-bezier(.3,1.4,.5,1),opacity .35s}
.tg .sun{transform:rotate(0) scale(1)}.tg .moon{transform:rotate(-90deg) scale(.3);opacity:0}
.tg[data-mode="dark"] .sun{transform:rotate(90deg) scale(.3);opacity:0}.tg[data-mode="dark"] .moon{transform:rotate(0) scale(1);opacity:1}
.tg-fx{position:fixed;z-index:2147483000;border-radius:50%;pointer-events:none;transform:scale(0);will-change:transform}
`;

function read() {
    try {
        const s = window.localStorage.getItem(KEY);
        if (s) return s;
    } catch { /* ignore */ }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function apply(mode) {
    document.documentElement.dataset.theme = mode;
    try { window.localStorage.setItem(KEY, mode); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent('stepwise-theme', { detail: mode }));
    if (mode === 'dark') { scanInline(); clearTimeout(contrastTimer); contrastTimer = setTimeout(contrastPass, 1100); }
}

/** Switches theme with the circular takeover starting at (x, y). */
export function switchTheme(x, y) {
    if (!document.getElementById('sw-dark')) build();
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    if (still) return apply(next);

    if (document.startViewTransition) {
        const t = document.startViewTransition(() => apply(next));
        t.ready.then(() => {
            document.documentElement.animate(
                { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
                { duration: 950, easing: 'cubic-bezier(.65,0,.25,1)', pseudoElement: '::view-transition-new(root)' },
            );
        }).catch(() => {});
        return;
    }

    // Fallback: a growing disc in the new background colour, then swap underneath it.
    const d = document.createElement('div');
    d.className = 'tg-fx';
    const size = r * 2;
    Object.assign(d.style, { width: `${size}px`, height: `${size}px`, left: `${x - r}px`, top: `${y - r}px`, background: next === 'dark' ? '#0F1019' : '#FBF6EA' });
    document.body.appendChild(d);
    const a = d.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 800, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' });
    a.onfinish = () => {
        apply(next);
        d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => d.remove();
    };
}

export function useTheme() {
    const [mode, setMode] = useState('light');
    useEffect(() => {
        build();
        const m = read();
        document.documentElement.dataset.theme = m;
        setMode(m);
        const on = (e) => setMode(e.detail);
        window.addEventListener('stepwise-theme', on);
        const mo = new MutationObserver((list) => {
            if (list.some((r) => [...r.addedNodes, ...r.removedNodes].some((n) => n.nodeName === 'STYLE' && !String(n.id).startsWith('sw-dark')))) schedule();
            else { clearTimeout(inlineTimer); inlineTimer = setTimeout(scanInline, 150); clearTimeout(contrastTimer); contrastTimer = setTimeout(contrastPass, 900); }
        });
        mo.observe(document.head, { childList: true });
        mo.observe(document.body, { childList: true, subtree: true });
        return () => { window.removeEventListener('stepwise-theme', on); mo.disconnect(); };
    }, []);
    return mode;
}

export function ThemeToggle({ className = '' }) {
    const mode = useTheme();
    const go = (e) => {
        const b = e.currentTarget.getBoundingClientRect();
        switchTheme(b.left + b.width / 2, b.top + b.height / 2);
    };
    return (
        <button type="button" onClick={go} data-mode={mode} className={`tg ${className}`} aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
            <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
            <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>
        </button>
    );
}
