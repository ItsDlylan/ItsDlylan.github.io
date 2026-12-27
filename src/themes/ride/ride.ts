import type * as T from 'three';
import { fbm, noise } from '../../lib/draw';

type Sign = { no: number; title: string; text: string; date: string; min: number; href: string };
const GAP = 110;

/** Retroreflective, so in a scan the plate is the brightest thing on the road. */
function plate(s: Sign) {
  const c = document.createElement('canvas'); c.width = 1400; c.height = 760; const g = c.getContext('2d')!;
  g.fillStyle = '#f4f2ea'; g.fillRect(0, 0, 1400, 760); g.fillStyle = '#050505'; g.textBaseline = 'alphabetic';
  let size = 158, lines: string[] = [];
  for (; size > 60; size -= 4) { g.font = `660 ${size}px "Archivo Variable"`; lines = []; let l = ''; for (const w of s.title.split(' ')) { const n = l ? l + ' ' + w : w; if (g.measureText(n).width > 1270 && l) { lines.push(l); l = w; } else l = n; } lines.push(l); if (lines.length * size <= 520 && lines.every((x) => g.measureText(x).width <= 1270)) break; }
  try { (g as any).letterSpacing = '-3px'; } catch {}
  lines.forEach((l, i) => g.fillText(l, 60, 50 + size * (0.8 + i))); (g as any).letterSpacing = '0px';
  g.fillRect(60, 650, 1280, 4); g.font = '400 38px "Martian Mono Variable"'; g.fillText(s.date, 60, 716); g.textAlign = 'right'; g.fillText(`${s.min} min read`, 1340, 716); return c;
}

export async function ride() {
  const box = document.querySelector<HTMLElement>('.ride')!, stage = box.querySelector<HTMLElement>('.stage')!, canvas = stage.querySelector('canvas')!, panel = stage.querySelector<HTMLElement>('.now')!, route = [...stage.querySelectorAll<HTMLElement>('.route a')];
  const signs: Sign[] = JSON.parse(document.getElementById('signs')!.textContent!), still = matchMedia('(prefers-reduced-motion: reduce)').matches, n = signs.length, small = innerWidth < 860;
  const [THREE] = await Promise.all([import('three'), document.fonts.load('660 40px "Archivo Variable"'), document.fonts.load('400 38px "Martian Mono Variable"')]);
  let renderer: T.WebGLRenderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch { return; } // Every post is also a link in the route list.
  renderer.setClearColor('#050505'); const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(54, 1, 0.1, 400), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const LEN = (n + 1) * GAP + 260, X = (d: number) => 13 * Math.sin(d / 83) + 6 * Math.sin(d / 47 + 1), E = (d: number) => 3.4 * Math.sin(d / 96) + 1.6 * Math.sin(d / 53 + 2), dX = (d: number) => (X(d + 1) - X(d - 1)) / 2, dE = (d: number) => (E(d + 1) - E(d - 1)) / 2;
  // Ground relief: rolling Ozarks at the start, stepped desert mesas by the end.
  const relief = (o: number, x: number, d: number) => {
    const t = Math.min(1, d / LEN), k = Math.min(1, Math.max(0, (o - 7) / 60)), ramp = k * k * (3 - 2 * k), f = fbm(x / 46 + 40, d / 46), hills = 26 * f * f, m = Math.min(1, Math.max(0, (noise(x / 58 + 7, d / 70) - 0.42) * 7)), mesa = m * 34 + 5 * fbm(x / 9, d / 9) * m;
    return ramp * (hills * (1 - t * 0.6) + mesa * Math.min(1, Math.max(0, t * 1.9 - 0.55))) + ramp * 1.1 * noise(x / 5, d / 5);
  };
  const pos: number[] = [], val: number[] = [], dash: number[] = []; let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, dot = (x: number, y: number, d: number, i: number) => { pos.push(x, y, -d); val.push(i); };
  const row = small ? 1.35 : 0.95, per = small ? 210 : 390;
  for (let d = -10; d < LEN; d += row) {
    const c = X(d), e = E(d);
    for (let i = 0; i < per; i++) { const s = i % 2 ? 1 : -1, u = (Math.floor(i / 2) + rnd()) / (per / 2), o = 5.6 + Math.pow(u, 1.9) * 135, x = c + s * o, y = relief(o, x, d), up = relief(o + 0.8, x + s * 0.8, d) - y; dot(x, e + y, d + (rnd() - 0.5) * 0.12, Math.min(0.85, 0.15 + Math.abs(up) * 0.5 + rnd() * 0.13)); }
    for (let i = 0; i < per / 9; i++) dot(c + (rnd() - 0.5) * 10.4, e, d + (rnd() - 0.5) * 0.5, 0.07 + rnd() * 0.12);
  }
  for (let d = -10; d < LEN; d += small ? 0.3 : 0.17) for (const s of [-4.7, 4.7]) dot(X(d) + s + (rnd() - 0.5) * 0.14, E(d) + 0.02, d, 0.95);
  for (let d = 0; d < LEN; d += 9) for (let i = 0; i < (small ? 60 : 130); i++) { const q = d + rnd() * 3.4; dash.push(X(q) + (rnd() - 0.5) * 0.24, E(q) + 0.03, -q); }
  for (let t = 0; t < (small ? 90 : 170); t++) { // Trees come back from a scan as loose crowns on a thin trunk.
    const d = Math.pow(rnd(), 1.5) * LEN * 0.62, s = rnd() < 0.5 ? -1 : 1, o = (d < 60 ? 22 : 11) + rnd() ** 1.5 * 60, x = X(d) + s * o, y = E(d) + relief(o, x, d), k = 0.75 + rnd() * 0.8, blobs = Array.from({ length: 6 }, () => [(rnd() - 0.5) * 3.4 * k, (3.6 + rnd() * 3.4) * k, (rnd() - 0.5) * 3.4 * k, (0.9 + rnd() * 1.1) * k]);
    for (let i = 0; i < 22; i++) dot(x + (rnd() - 0.5) * 0.2, y + rnd() * 4 * k, d, 0.4);
    for (let i = 0; i < (small ? 130 : 300); i++) { const b = blobs[i % 6], a = rnd() * 6.283, z = rnd() * 2 - 1, q = Math.sqrt(1 - z * z), r = b[3] * (0.72 + rnd() * 0.36); dot(x + b[0] + Math.cos(a) * q * r, y + b[1] + z * r * 0.8, d + b[2] + Math.sin(a) * q * r, 0.22 + Math.max(0, z) * 0.42 + rnd() * 0.12); }
  }
  for (let d = 14; d < LEN - 34; d += 34) { const x = X(d) - 11.5, y = E(d), x2 = X(d + 34) - 11.5, y2 = E(d + 34); for (let i = 0; i < 90; i++) dot(x + (rnd() - 0.5) * 0.12, y + (i / 90) * 9.4, d, 0.55); for (let i = 0; i < 40; i++) dot(x + (i / 40 - 0.5) * 2.6, y + 8.7, d, 0.6); for (const w of [-1.2, 0, 1.2]) for (let i = 0; i < (small ? 46 : 90); i++) { const t = i / 90 * (small ? 1.95 : 1); dot(x + (x2 - x) * t + w, y + 8.8 + (y2 - y) * t - 5 * t * (1 - t), d + t * 34, 0.33); } }
  const faces: T.Mesh[] = [], dirAt = (d: number) => -Math.atan(dX(d));
  signs.forEach((s, i) => {
    const d = (i + 1) * GAP, tex = new THREE.CanvasTexture(plate(s)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.514), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(X(d), E(d) + 8.1, -d); m.rotation.y = dirAt(d); m.userData.href = s.href; scene.add(m); faces.push(m); const tilt = Math.tan(dirAt(d));
    for (const x of [-7.4, 7.4]) for (let j = 0; j < 240; j++) dot(X(d) + x + (rnd() - 0.5) * 0.34, E(d) + rnd() * 11.7, d + x * tilt + 0.25 + rnd() * 0.3, 0.75); for (const y of [5.6, 10.6]) for (let j = 0; j < 190; j++) { const x = (rnd() - 0.5) * 14.8; dot(X(d) + x, E(d) + y + (rnd() - 0.5) * 0.2, d + x * tilt + 0.35 + rnd() * 0.2, 0.6); }
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('v', new THREE.Float32BufferAttribute(val, 1));
  const uni = { t: { value: 0 }, px: { value: 1 }, me: { value: V(0, 0, 0) } };
  const cloud = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float t, px; uniform vec3 me; attribute float v; varying float a; varying vec3 c;
      void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); float z = -p.z, d = distance(position.xz, me.xz), ph = d - mod(t * 62., 260.);
        float sweep = ph < 0. ? exp(ph * .055) : 0.; float paint = step(1.5, v);
        a = min(v, 1.) * (1. - smoothstep(90., 235., d)) * (.72 + sweep * 1.5); if (paint > .5) a = (1. - smoothstep(110., 235., d));
        c = mix(vec3(.945, .937, .91), vec3(1., .72, 0.), max(paint, 0.)); gl_Position = projectionMatrix * p; gl_PointSize = clamp(px * (paint > .5 ? .085 : .062) / z, 1.15, 4.2); if (z < 1.6) a = 0.; }`,
    fragmentShader: `varying float a; varying vec3 c; void main(){ gl_FragColor = vec4(c, a); }` })); cloud.frustumCulled = false; scene.add(cloud);
  // Painted dashes are opaque: added together they would burn out to yellow.
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(dash, 3)); pg.setAttribute('v', new THREE.Float32BufferAttribute(dash.map(() => 2).slice(0, dash.length / 3), 1));
  const pm = cloud.material.clone(); pm.uniforms = uni; pm.blending = THREE.NormalBlending; const paint = new THREE.Points(pg, pm); paint.frustumCulled = false; scene.add(paint);

  let dist = 22, tall = false, live = true, at = 0, speed = 0, lean = 0, last = 0, shown = -1, hudAt = -999; const read = Object.fromEntries([...stage.querySelectorAll<HTMLElement>('[data-r]')].map((e) => [e.dataset.r!, e])); read.p.textContent = ((pos.length + dash.length) / 3).toLocaleString('en-US');
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(devicePixelRatio, 2); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; tall = w / h < 0.85; cam.fov = tall ? 68 : 52; dist = tall ? 24 : 21; cam.updateProjectionMatrix(); uni.px.value = (h * dpr) / (2 * Math.tan((cam.fov * Math.PI) / 360)); };
  const goal = () => { const r = box.getBoundingClientRect(), span = r.height - innerHeight, t = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) * n : 0, i = Math.floor(t), f = t - i, e = f * f * f * (f * (f * 6 - 15) + 10); return i === 0 ? 8 + e * (GAP - dist - 8) : (i + e) * GAP - dist; }; // Slows at each sign so there is time to read it.
  at = goal();
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016), was = at; last = now; at += (goal() - at) * (still ? 1 : 1 - Math.exp(-dt * 4.5)); speed += ((at - was) / dt - speed) * 0.15;
    const bend = dX(at + 9) - dX(at), roll = Math.max(-0.42, Math.min(0.42, bend * speed * 0.09)); lean += (roll - lean) * 0.08; const idle = still ? 0 : now / 1000;
    cam.position.set(X(at) + 1.2 + Math.sin(idle * 0.4) * 0.05, E(at) + 1.75 + Math.sin(idle * 1.1) * 0.02, -at); cam.lookAt(X(at + 26) + 0.4, E(at + 26) + (tall ? 5.2 : 5), -at - 26); cam.rotateZ(-lean);
    uni.t.value = still ? 2 : now / 1000; uni.me.value.copy(cam.position);
    const i = Math.round((at + dist) / GAP), near = i >= 1 && i <= n && Math.abs(at + dist - i * GAP) < 34; stage.classList.toggle('away', at > 24); panel.classList.toggle('on', near);
    if (near && i !== shown) { shown = i; panel.children[0].textContent = signs[i - 1].text; (panel.children[1] as HTMLAnchorElement).href = signs[i - 1].href; route.forEach((a, j) => a.classList.toggle('on', j === i - 1)); }
    faces.forEach((f, j) => { f.visible = (j + 1) * GAP > at + 2 && (j + 1) * GAP < at + 235; ((f.material as T.MeshBasicMaterial).color as T.Color).setScalar(Math.max(0.12, 1 - Math.max(0, (j + 1) * GAP - at - 40) / 190)); });
    if (now - hudAt > 90) { hudAt = now; read.v.textContent = `${Math.abs(Math.round(speed))} m/s`; read.l.textContent = `${((lean * 180) / Math.PI).toFixed(1)}°`; read.h.textContent = `${Math.round(270 + (Math.atan(dX(at)) * 180) / Math.PI)}°`; read.g.textContent = `${(dE(at) * 100).toFixed(1)}%`; }
    renderer.render(scene, cam);
  };
  const run = () => { if (still) return frame(0); renderer.setAnimationLoop(live && !document.hidden ? frame : null); };
  size(); addEventListener('resize', () => { size(); if (still) frame(0); }); new IntersectionObserver(([e]) => { live = e.isIntersecting; run(); }).observe(stage); document.addEventListener('visibilitychange', run);
  canvas.addEventListener('click', (e) => { const r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), cam); const hit = ray.intersectObjects(faces.filter((f) => f.visible))[0]; if (hit) location.href = hit.object.userData.href; });
}
