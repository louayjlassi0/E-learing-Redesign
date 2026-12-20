import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { detectLite } from '@/Components/perf';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Real-time 3D scene (three.js) in the Stepwise palette.
 *   scene="hero"  graduation cap resting on a stack of books, paper plane orbiting, glossy spheres
 *   scene="cap"   graduation cap only
 *   scene="books" books with a spinning gold star
 *   scene="case"  briefcase with an orbiting paper plane
 *   scene="teacher" open book, apple and floating pencil
 * Fills its parent (position it yourself). It pauses when off-screen or when the tab is hidden,
 * caps the pixel ratio, and renders one still frame for visitors who prefer reduced motion.
 */

const C = { navy: 0x1e2260, navy2: 0x2a2f6b, indigo: 0x4b45e8, teal: 0x1fa396, amber: 0xffb938, gold: 0xf2ae2e, rose: 0xff8fa3, paper: 0xfbf6ea };

const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.7, ...o });
const shadowed = (m) => { m.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return m; };
const rbox = (w, h, d, r, m, seg = 4) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, r), m);

function pageTexture() {
    const c = document.createElement('canvas');
    c.width = 4; c.height = 64;
    const g = c.getContext('2d');
    for (let i = 0; i < 64; i++) { g.fillStyle = i % 4 === 0 ? '#d9cfb0' : '#fbf6ea'; g.fillRect(0, i, 4, 1); }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
}

function makeBook(color, w = 1.9, d = 1.35, h = 0.34) {
    const g = new THREE.Group();
    const cover = mat(color, { roughness: 0.55, clearcoat: 0.2 });
    const t = 0.05;
    const top = rbox(w, t, d, 0.02, cover, 3); top.position.y = h / 2 - t / 2;
    const bot = rbox(w, t, d, 0.02, cover, 3); bot.position.y = -h / 2 + t / 2;
    const spine = rbox(0.09, h, d, 0.04, cover, 4); spine.position.x = -w / 2 + 0.045;
    const pt = pageTexture(); pt.repeat.set(1, 3);
    const pages = rbox(w - 0.16, h - 2 * t + 0.01, d - 0.08, 0.012, new THREE.MeshStandardMaterial({ color: 0xffffff, map: pt, roughness: 0.9 }), 2);
    pages.position.x = 0.04;
    g.add(top, bot, spine, pages);
    return shadowed(g);
}

function makeCap() {
    const g = new THREE.Group();
    const navy = mat(C.navy2, { roughness: 0.6, clearcoat: 0.15 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.56, 0.62, 56, 1), navy);
    base.position.y = 0.31;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.035, 12, 64), navy);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.01;
    const board = rbox(2.3, 0.075, 2.3, 0.025, mat(C.navy, { roughness: 0.5, clearcoat: 0.4 }), 4);
    board.rotation.y = Math.PI / 4; board.position.y = 0.66;
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.07, 24), mat(C.amber, { metalness: 0.7, roughness: 0.28 }));
    knob.position.y = 0.73;
    const gold = mat(C.amber, { metalness: 0.55, roughness: 0.32 });
    const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.74, 0), new THREE.Vector3(0.45, 0.72, 0.1), new THREE.Vector3(0.98, 0.69, 0.2), new THREE.Vector3(1.06, 0.62, 0.22), new THREE.Vector3(1.07, 0.3, 0.22),
    ]), 48, 0.018, 8), gold);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.1, 0.34, 20), gold);
    tassel.position.set(1.07, 0.16, 0.22);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), gold);
    bead.position.set(1.07, 0.36, 0.22);
    g.add(base, rim, board, knob, cord, tassel, bead);
    return shadowed(g);
}

function makePlane() {
    const g = new THREE.Group();
    const geo = (pts) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); b.computeVertexNormals(); return b; };
    const paper = (c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.8 });
    const L = geo([0.5, 0, 0, -0.35, 0.06, 0.26, -0.35, -0.02, 0]);
    const R = geo([0.5, 0, 0, -0.35, -0.02, 0, -0.35, 0.06, -0.26]);
    const keel = geo([0.5, 0, 0, -0.35, -0.02, 0, -0.3, -0.16, 0]);
    g.add(new THREE.Mesh(L, paper(0xfbf6ea)), new THREE.Mesh(R, paper(0xe4dcc4)), new THREE.Mesh(keel, paper(0xcfc6aa)));
    g.scale.setScalar(1.3);
    return g;
}

function makeStar() {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.2 : 0.46, a = (i / 10) * Math.PI * 2 + Math.PI / 2; (i ? s.lineTo : s.moveTo).call(s, Math.cos(a) * r, Math.sin(a) * r); }
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4 });
    geo.center();
    return shadowed(new THREE.Mesh(geo, mat(0xffc94d, { metalness: 0.35, roughness: 0.3, emissive: 0x7a4a00, emissiveIntensity: 0.25 })));
}

function makeCase() {
    const g = new THREE.Group();
    const leather = mat(0xd98a1e, { roughness: 0.5, clearcoat: 0.4 });
    const metal = mat(0xe8e2d0, { metalness: 0.9, roughness: 0.25 });
    const body = rbox(2.3, 1.5, 0.85, 0.11, leather, 5);
    const seam = rbox(2.31, 0.03, 0.86, 0.01, mat(0x14173a, { roughness: 0.7 }), 1); seam.position.y = 0.12;
    const hdl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.42, 0.74, 0), new THREE.Vector3(-0.42, 1.08, 0), new THREE.Vector3(0.42, 1.08, 0), new THREE.Vector3(0.42, 0.74, 0),
    ]), 40, 0.055, 10), mat(0x8a5410, { roughness: 0.55 }));
    const mk = (x) => { const l = rbox(0.26, 0.14, 0.06, 0.02, metal, 2); l.position.set(x, 0.12, 0.45); return l; };
    const strap = rbox(0.55, 0.06, 0.03, 0.012, metal, 1); strap.position.set(0, 0.38, 0.435);
    g.add(body, seam, hdl, mk(-0.7), mk(0.7), strap);
    return shadowed(g);
}


function makeApple() {
    const g = new THREE.Group();
    const pts = [[0, -0.5], [0.22, -0.52], [0.45, -0.44], [0.58, -0.24], [0.6, 0.02], [0.54, 0.26], [0.38, 0.42], [0.16, 0.46], [0.06, 0.4], [0, 0.34]].map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat(0xe0483f, { roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide }));
    const stem = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.36, 0), new THREE.Vector3(0.02, 0.52, 0), new THREE.Vector3(0.07, 0.62, 0)]), 12, 0.022, 8), mat(0x5a3a1e, { roughness: 0.8 }));
    const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(0.14, 0.12, 0.3, 0.02); leafShape.quadraticCurveTo(0.14, -0.08, 0, 0);
    const leaf = new THREE.Mesh(new THREE.ExtrudeGeometry(leafShape, { depth: 0.012, bevelEnabled: false }), mat(0x2ea44f, { roughness: 0.5, side: THREE.DoubleSide }));
    leaf.position.set(0.07, 0.58, 0); leaf.rotation.set(0.3, 0.4, 0.2);
    g.add(body, stem, leaf);
    return shadowed(g);
}

function makePencil() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.5, 6), mat(0xffb938, { roughness: 0.45, clearcoat: 0.6 }));
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.13, 24), mat(0xd9d4c4, { metalness: 0.9, roughness: 0.25 }));
    ferrule.position.y = 0.82;
    const eraser = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 24), mat(0xff8fa3, { roughness: 0.8, clearcoat: 0 }));
    eraser.position.y = 0.94;
    const wood = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 6), mat(0xe9c99a, { roughness: 0.8, clearcoat: 0 }));
    wood.position.y = -0.88; wood.rotation.x = Math.PI;
    const lead = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.09, 12), mat(0x2b2d3a, { roughness: 0.5 }));
    lead.position.y = -1.04; lead.rotation.x = Math.PI;
    g.add(body, ferrule, eraser, wood, lead);
    return shadowed(g);
}

function makeOpenBook() {
    const g = new THREE.Group();
    const cover = mat(C.indigo, { roughness: 0.55, clearcoat: 0.25 });
    const base = rbox(3.7, 0.1, 2.5, 0.04, cover, 3); base.position.y = 0.05;
    const pt = pageTexture(); pt.repeat.set(1, 3);
    const pm = new THREE.MeshStandardMaterial({ color: 0xffffff, map: pt, roughness: 0.9 });
    const top = mat(0xfbf6ea, { roughness: 0.9, clearcoat: 0 });
    const mk = (side) => {
        const blk = new THREE.Group();
        const b = rbox(1.72, 0.2, 2.3, 0.02, top, 2);
        const edge = rbox(1.72, 0.17, 2.3, 0.015, pm, 2); edge.position.y = -0.01; edge.scale.set(0.995, 1, 0.995);
        blk.add(edge, b);
        blk.position.set(side * 0.88, 0.22, 0); blk.rotation.z = -side * 0.09;
        return blk;
    };
    g.add(base, mk(-1), mk(1));
    return shadowed(g);
}

function glossySpheres(n) {
    const out = new THREE.Group();
    const cols = [C.teal, C.rose, C.amber, 0x8d87ff];
    const items = [];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.4, r = 2.2 + (i % 3) * 0.25, s = 0.1 + (i % 3) * 0.05;
        const m = new THREE.Mesh(new THREE.SphereGeometry(s, 24, 18), mat(cols[i % 4], { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }));
        m.position.set(Math.cos(a) * r, 0.2 + (i % 3) * 0.7, Math.sin(a) * r);
        m.userData = { y: m.position.y, ph: i * 1.3 };
        items.push(m); out.add(m);
    }
    out.userData.items = items;
    return out;
}

function build(kind) {
    const world = new THREE.Group();
    const anim = []; // functions(t)
    let cam = { y: 1.8, z: 9, look: 0.6, fov: 32 };
    let floor = -1.1;

    if (kind === 'hero') {
        const stack = new THREE.Group();
        const b1 = makeBook(C.indigo); b1.position.y = 0.17;
        const b2 = makeBook(C.teal, 1.75, 1.25, 0.32); b2.position.y = 0.34 + 0.16; b2.rotation.y = 0.2;
        const b3 = makeBook(C.gold, 1.6, 1.15, 0.3); b3.position.y = 0.34 + 0.32 + 0.15; b3.rotation.y = -0.18;
        stack.add(b1, b2, b3);
        const cap = makeCap(); cap.scale.setScalar(0.78); cap.position.y = 0.34 + 0.32 + 0.3; cap.rotation.y = 0.5;
        stack.add(cap);
        stack.position.y = -1.05;
        world.add(stack);
        const sp = glossySpheres(7); world.add(sp); sp.position.y = -0.6;
        anim.push((t) => { sp.userData.items.forEach((m) => { m.position.y = m.userData.y + Math.sin(t * 1.2 + m.userData.ph) * 0.14; }); });
        const plane = makePlane(); world.add(plane);
        anim.push((t) => { const a = t * 0.6; plane.position.set(Math.cos(a) * 2.7, 1.2 + Math.sin(t * 1.4) * 0.12, Math.sin(a) * 2.7); plane.rotation.set(0.12, -a, Math.sin(t * 1.4) * 0.15); });
        world.userData.spin = stack;
        cam = { y: 2.2, z: 7.6, look: 0.1, fov: 32 };
        floor = -1.06;
    } else if (kind === 'cap') {
        const cap = makeCap(); cap.position.y = -0.3; world.add(cap);
        anim.push((t) => { cap.position.y = -0.3 + Math.sin(t * 1.1) * 0.09; });
        world.userData.spin = cap; cam = { y: 2.2, z: 6.2, look: 0.1, fov: 34 }; floor = -1.05;
    } else if (kind === 'books') {
        const st = new THREE.Group();
        const b1 = makeBook(C.indigo); b1.position.y = 0.17;
        const b2 = makeBook(C.teal, 1.75, 1.25, 0.32); b2.position.y = 0.5; b2.rotation.y = 0.2;
        const b3 = makeBook(C.gold, 1.6, 1.15, 0.3); b3.position.y = 0.81; b3.rotation.y = -0.18;
        st.add(b1, b2, b3); st.position.y = -0.95; world.add(st);
        const star = makeStar(); world.add(star);
        anim.push((t) => { star.position.y = 0.55 + Math.sin(t * 1.4) * 0.1; star.rotation.y = t * 1.6; });
        world.userData.spin = st; cam = { y: 2.2, z: 7, look: 0, fov: 34 }; floor = -0.97;
    } else if (kind === 'teacher') {
        const book = makeOpenBook(); book.position.y = -1.05; book.rotation.y = 0.1; world.add(book);
        const apple = makeApple(); apple.position.set(0.95, -0.28, 0.1); apple.scale.setScalar(0.95); world.add(apple);
        const pencil = makePencil(); world.add(pencil);
        anim.push((t) => { pencil.position.set(-0.9, 0.35 + Math.sin(t * 1.2) * 0.1, 0.2); pencil.rotation.set(0.15, 0.4, 0.9 + Math.sin(t * 0.9) * 0.05); apple.position.y = -0.28 + Math.sin(t * 1.0 + 1) * 0.06; });
        const sp = glossySpheres(5); sp.position.y = -0.5; world.add(sp);
        anim.push((t) => { sp.userData.items.forEach((m) => { m.position.y = m.userData.y + Math.sin(t * 1.2 + m.userData.ph) * 0.14; }); });
        world.userData.spin = book; cam = { y: 2.4, z: 7.6, look: 0, fov: 32 }; floor = -1.09;
    } else {
        const cs = makeCase(); cs.position.y = -0.35; world.add(cs);
        anim.push((t) => { cs.position.y = -0.35 + Math.sin(t * 1.1) * 0.07; });
        const plane = makePlane(); world.add(plane);
        anim.push((t) => { const a = t * 0.75; plane.position.set(Math.cos(a) * 2.2, 0.9 + Math.sin(t * 1.4) * 0.1, Math.sin(a) * 2.2); plane.rotation.set(0.12, -a, Math.sin(t * 1.4) * 0.15); });
        world.userData.spin = cs; cam = { y: 2, z: 7.4, look: 0, fov: 34 }; floor = -1.12;
    }
    return { world, anim, cam, floor };
}

export default function Scene3D({ scene = 'hero', className = '', style }) {
    const host = useRef(null);

    useEffect(() => {
        const el = host.current;
        if (!el) return;
        let renderer;
        const lite = detectLite();
        try {
            renderer = new THREE.WebGLRenderer({ antialias: !lite, alpha: true, powerPreference: 'low-power' });
        } catch { return; }
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5);
        renderer.setPixelRatio(dpr);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.shadowMap.enabled = !lite;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
        el.appendChild(renderer.domElement);

        const sc = new THREE.Scene();
        const pm = new THREE.PMREMGenerator(renderer);
        sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
        const { world, anim, cam, floor } = build(scene);
        sc.add(world);

        const key = new THREE.DirectionalLight(0xfff1dc, 2.4);
        key.position.set(4, 8, 5); key.castShadow = true;
        key.shadow.mapSize.set(lite ? 512 : 1024, lite ? 512 : 1024); key.shadow.radius = 6; key.shadow.bias = -0.0004;
        Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 24 });
        sc.add(key, new THREE.HemisphereLight(0xcfd6ff, 0x2a2060, 0.55));
        const rim = new THREE.DirectionalLight(0x8d87ff, 1.1); rim.position.set(-5, 3, -4); sc.add(rim);

        const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.3 }));
        ground.rotation.x = -Math.PI / 2; ground.position.y = floor; ground.receiveShadow = true;
        sc.add(ground);

        const camera = new THREE.PerspectiveCamera(cam.fov, 1, 0.1, 60);
        camera.position.set(0, cam.y, cam.z); camera.lookAt(0, cam.look, 0);

        const size = () => {
            const w = el.clientWidth || 1, h = el.clientHeight || 1;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.fov = cam.fov * (w / h < 0.9 ? 1.25 : 1);
            camera.updateProjectionMatrix();
        };
        size();
        const ro = new ResizeObserver(() => { size(); if (reduce) renderer.render(sc, camera); });
        ro.observe(el);

        const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
        const onMove = (e) => {
            const r = el.getBoundingClientRect();
            mouse.tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / innerWidth * 2.4));
            mouse.ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / innerHeight * 2.4));
        };
        window.addEventListener('pointermove', onMove, { passive: true });

        let raf = 0, visible = true, last = performance.now(), t = 0;
        const frame = (now) => {
            raf = requestAnimationFrame(frame);
            if (!visible || document.hidden) { last = now; return; }
            if (lite && now - last < 32) return; // about 30 fps on weaker devices
            const dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
            mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
            world.rotation.y = -0.5 + t * 0.22 + mouse.x * 0.5;
            world.rotation.x = mouse.y * 0.12;
            anim.forEach((f) => f(t));
            renderer.render(sc, camera);
        };
        if (reduce) { world.rotation.y = -0.5; anim.forEach((f) => f(1)); renderer.render(sc, camera); }
        else raf = requestAnimationFrame(frame);

        const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
        io.observe(el);

        return () => {
            cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
            window.removeEventListener('pointermove', onMove);
            sc.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
            pm.dispose(); renderer.dispose();
            renderer.domElement.remove();
        };
    }, [scene]);

    return <div ref={host} className={className} style={{ position: 'relative', ...style }} aria-hidden="true" />;
}
