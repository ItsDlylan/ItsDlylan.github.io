import { guilloche } from '../../lib/draw';
type Card = { slug: string; href: string; title: string; text: string; date: string; no: number; of: number; words: number; min: number; parts: number; tags: string };

const VERT = `varying vec2 u; varying vec3 n, v, tx, ty; void main(){ u = uv; vec4 p = modelViewMatrix * vec4(position, 1.); v = -p.xyz; n = normalMatrix * normal; tx = normalMatrix * vec3(1., 0., 0.); ty = normalMatrix * vec3(0., 1., 0.); gl_Position = projectionMatrix * p; }`;
/** Diffraction grating. Each engraved line sends back the wavelengths where path difference = spacing * (sin in + sin out). */
const FRAG = `uniform sampler2D map; varying vec2 u; varying vec3 n, v, tx, ty; uniform float glow;
vec3 bump(vec3 x){ vec3 y = 1. - x * x; return max(y, 0.); }
vec3 wave(float w){ float x = clamp((w - 400.) / 300., 0., 1.); vec3 c = bump(vec3(3.54, 2.92, 2.41) * (x - vec3(.69, .53, .20))) + bump(vec3(3.9, 3.2, 3.96) * (x - vec3(.11, .86, .5))) * vec3(.55, .25, .3); return c * step(400., w) * step(w, 700.); }
vec3 light(vec3 L, vec3 N, vec3 V, vec3 T, float d){ vec3 H = L + V; float s = abs(dot(T, H)) * d; vec3 c = vec3(0.); for (int m = 1; m <= 5; m++) c += wave(s / float(m)); float w = dot(N, normalize(H)); return c * (.12 + .88 * pow(max(w, 0.), 6.)); }
void main(){
  vec4 t = texture2D(map, u); vec3 N = normalize(n), V = normalize(v), X = normalize(tx), Y = normalize(ty); vec2 q = u - vec2(.5, .62); q.y *= 1.4; float a = atan(q.y, q.x); vec3 T = normalize(X * cos(a) + Y * sin(a));
  vec3 A = normalize(vec3(-.5, .75, .9)), B = normalize(vec3(.85, .1, .65)), C = normalize(vec3(.1, -.9, .55));
  vec3 d = light(A, N, V, T, 1750.) + light(B, N, V, T, 1750.) * .7 + light(C, N, V, T, 1750.) * .5; float f = pow(1. - max(dot(N, V), 0.), 3.);
  float hot = pow(max(dot(N, normalize(A + V)), 0.), 90.) + .5 * pow(max(dot(N, normalize(B + V)), 0.), 60.), soft = pow(max(dot(N, normalize(A + V)), 0.), 7.);
  vec3 base = vec3(.022, .025, .028) + soft * .035 + f * .16; vec3 foil = vec3(.13) + d * .98 + hot * .9; vec3 ink = vec3(.93, .94, .94) * (.84 + soft * .22);
  vec3 c = mix(base + d * .05 + hot * .1, foil, t.r); c = mix(c, ink, t.g); gl_FragColor = vec4(pow(c * glow, vec3(.92)), t.b); if (t.b < .5) discard; }`;
const W = 1000, H = 1400;

/** Red is foil, green is ink, blue is the card's outline. */
function face(c: Card | null) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#00f'; g.beginPath(); g.roundRect(0, 0, W, H, 46); g.fill();
  const lines = (slug: string, x: number, y: number, w: number, h: number, n: number, lw: number) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.strokeStyle = '#f00'; g.lineWidth = lw; for (const d of guilloche(slug, w, h, n)) g.stroke(new Path2D(d)); g.restore(); };
  g.strokeStyle = '#f00'; g.lineWidth = 5; g.beginPath(); g.roundRect(30, 30, W - 60, H - 60, 24); g.stroke();
  if (!c) { lines('back-of-card', 52, 52, W - 104, H - 104, 60, 2.2); g.fillStyle = '#f00'; g.font = '600 330px "Barlow Condensed"'; g.textAlign = 'center'; g.save(); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#00f'; g.beginPath(); g.arc(W / 2, H / 2, 225, 0, 7); g.fill(); g.restore(); g.fillText('DS', W / 2, H / 2 + 112); g.lineWidth = 5; g.beginPath(); g.arc(W / 2, H / 2, 225, 0, 7); g.stroke(); return cv; }
  lines(c.slug, 52, 52, W - 104, 830, 46, 2.3); g.lineWidth = 3; g.strokeRect(52, 52, W - 104, 830);
  const wrap = (t: string, max: number) => { const o: string[] = []; let l = ''; for (const w of t.split(' ')) { const n = l ? l + ' ' + w : w; if (g.measureText(n).width > max && l) { o.push(l); l = w; } else l = n; } return [...o, l]; };
  g.fillStyle = '#0f0'; let s = 100, ls: string[] = []; for (; s > 50; s -= 3) { g.font = `600 ${s}px "Barlow Condensed"`; ls = wrap(c.title, W - 120); if (ls.length * s * 0.95 <= 205) break; } ls.forEach((l, i) => g.fillText(l, 58, 915 + s * (0.78 + i * 0.95)));
  let y = 915 + ls.length * s * 0.95 + 46; g.font = '400 34px "Barlow"'; for (const l of wrap(c.text, W - 120)) { if (y > 1245) break; g.fillText(l, 58, y); y += 43; }
  g.fillStyle = '#f00'; g.fillRect(58, 1284, W - 116, 3); g.fillStyle = '#0f0'; g.font = '500 32px "Barlow"'; g.fillText(c.date, 58, 1334); g.textAlign = 'right'; g.fillText(`${c.no} of ${c.of}`, W - 58, 1334); return cv;
}

export async function bench() {
  const cards: Card[] = JSON.parse(document.getElementById('cards')!.textContent!), view = document.querySelector<HTMLElement>('.view')!, canvas = view.querySelector('canvas')!, notes = view.querySelector<SVGElement>('.notes')!, list = [...document.querySelectorAll<HTMLAnchorElement>('.side li a')], out = Object.fromEntries([...view.querySelectorAll<HTMLElement>('[data-r]')].map((e) => [e.dataset.r!, e])), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [THREE] = await Promise.all([import('three'), ...['600 90px "Barlow Condensed"', '400 34px "Barlow"', '500 32px "Barlow"'].map((f) => document.fonts.load(f))]); let r; try { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return; } r.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60), w = 2.5, h = 3.5, T = 0.02, tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.anisotropy = r.capabilities.getMaxAnisotropy(); return t; }, cache = new Map<number, InstanceType<typeof THREE.CanvasTexture>>(), get = (i: number) => { if (!cache.has(i)) cache.set(i, tex(face(cards[i]))); return cache.get(i)!; };
  const mat = (t: unknown) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { map: { value: t }, glow: { value: 1 } } }), plane = new THREE.PlaneGeometry(w, h), fm = mat(get(0)), bm = mat(tex(face(null))), group = new THREE.Group(), f = new THREE.Mesh(plane, fm), b = new THREE.Mesh(plane, bm); f.position.z = T; b.position.z = -T; b.rotation.y = Math.PI;
  const R = 0.115, s = new THREE.Shape(); s.moveTo(-w / 2 + R, -h / 2); s.lineTo(w / 2 - R, -h / 2); s.absarc(w / 2 - R, -h / 2 + R, R, -Math.PI / 2, 0); s.lineTo(w / 2, h / 2 - R); s.absarc(w / 2 - R, h / 2 - R, R, 0, Math.PI / 2); s.lineTo(-w / 2 + R, h / 2); s.absarc(-w / 2 + R, h / 2 - R, R, Math.PI / 2, Math.PI); s.lineTo(-w / 2, -h / 2 + R); s.absarc(-w / 2 + R, -h / 2 + R, R, Math.PI, Math.PI * 1.5); const eg = new THREE.ExtrudeGeometry(s, { depth: T * 2 - 0.004, bevelEnabled: false, curveSegments: 12 }); eg.translate(0, 0, -T + 0.002); group.add(new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ color: '#596166' })), f, b); scene.add(group);
  let cur = 0, want = 0, yaw = 0, pitch = 0, ty = 0, tp = 0, base = 0, drag: { x: number; y: number; b: number } | null = null, live = true, flip = 0, touched = 0;
  const mark = () => list.forEach((a, i) => a.classList.toggle('on', i === want)), show = (i: number) => { if (i === want) return; want = i; base += Math.PI * 2; flip = 1; mark(); if (still) { cur = i; fm.uniforms.map.value = get(i); draw(0); } };
  const size = () => { const q = view.getBoundingClientRect(); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(q.width, q.height, false); cam.aspect = q.width / q.height; cam.position.z = Math.max(9.6, 7.4 / cam.aspect + 1.2); cam.position.y = -0.1; cam.updateProjectionMatrix(); notes.setAttribute('viewBox', `0 0 ${q.width} ${q.height}`); };
  const p = new THREE.Vector3(), at = (x: number, y: number) => { p.set(x, y, T).applyMatrix4(group.matrixWorld).project(cam); return [((p.x + 1) / 2) * view.clientWidth, ((1 - p.y) / 2) * view.clientHeight]; };
  // Callouts are measured from the post itself and stay pinned to the card as it turns.
  const label = () => { const c = cards[cur], W0 = view.clientWidth, wide = W0 > 640, front = Math.cos(yaw) > 0.55 && !flip; if (!wide || !front) { notes.innerHTML = ''; return; } const pts: [number, number, number, string, string][] = [[-0.62, 1.05, -1, `${c.words}`, 'words'], [1.12, 0.55, 1, `${c.parts || 1}`, c.parts === 1 ? 'section' : 'sections'], [1.12, -1.12, 1, `${c.min} min`, 'to read'], [-1.1, -0.72, -1, c.tags.split(', ')[0], 'topic']];
    notes.innerHTML = pts.map(([x, y, sd, big, small]) => { const [a, e] = at(x, y), ex = sd < 0 ? 24 : W0 - 24, k = a + sd * 46, anchor = sd < 0 ? 'start' : 'end'; return `<circle cx="${a}" cy="${e}" r="3"/><path d="M${a} ${e}L${k} ${e - 26}H${ex}"/><text x="${ex}" y="${e - 34}" text-anchor="${anchor}">${big} <tspan class="k">${small}</tspan></text>`; }).join(''); };
  const draw = (now: number) => {
    const t = now / 1000, idle = still ? 0 : 1; if (!drag && now - touched > 2500) { ty = Math.sin(t * 0.55) * 0.42 * idle - (still ? 0.3 : 0); tp = Math.cos(t * 0.43) * 0.16 * idle + (still ? 0.1 : 0); } const goal = base + ty; yaw += (goal - yaw) * (still ? 1 : flip ? 0.085 : 0.09); pitch += (tp - pitch) * (still ? 1 : 0.08);
    if (flip && cur !== want && goal - yaw < Math.PI) { cur = want; fm.uniforms.map.value = get(cur); } if (flip && Math.abs(goal - yaw) < 0.12) flip = 0;
    group.rotation.set(pitch, yaw, 0); group.updateMatrixWorld(); r!.render(scene, cam); label();
    out.x.textContent = `${((pitch * 180) / Math.PI).toFixed(1)}°`; const y = ((((yaw * 180) / Math.PI + 180) % 360) + 360) % 360 - 180; out.y.textContent = `${y.toFixed(1)}°`; // First-order wavelength toward the camera from the key light, for a line in the middle of the card.
    const nm = Math.abs(1750 * (0.3925 * Math.cos(yaw) + 1.7066 * Math.sin(yaw))); let k = nm; for (let m = 1; m <= 5; m++) if (nm / m >= 400 && nm / m <= 700) { k = nm / m; break; } out.w.textContent = k >= 400 && k <= 700 ? `${Math.round(k)} nm` : 'none visible';
  };
  const run = () => { if (still) return draw(0); r!.setAnimationLoop(live && !document.hidden ? draw : null); };
  view.addEventListener('pointermove', (e) => { const q = view.getBoundingClientRect(); if (drag) { ty = drag.b + (e.clientX - drag.x) * 0.012; tp = Math.max(-0.7, Math.min(0.7, (e.clientY - drag.y) * 0.006)); touched = performance.now() + 1500; } else if (e.pointerType === 'mouse') { ty = ((e.clientX - q.left) / q.width - 0.5) * 1.3; tp = ((e.clientY - q.top) / q.height - 0.5) * 0.7; touched = performance.now(); } });
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, b: ty }; try { canvas.setPointerCapture(e.pointerId); } catch {} }); const up = (e: PointerEvent) => { if (!drag) return; const d = Math.hypot(e.clientX - drag.x, e.clientY - drag.y); drag = null; if (Math.abs(ty) > Math.PI / 2) { base += Math.round(ty / Math.PI) * Math.PI; ty -= Math.round(ty / Math.PI) * Math.PI; } if (d < 5 && e.type === 'pointerup') show((want + 1) % cards.length); }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  list.forEach((a, i) => { a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(i); }); a.addEventListener('focus', () => show(i)); });
  mark(); size(); addEventListener('resize', () => { size(); if (still) draw(0); }); new IntersectionObserver(([e]) => { live = e.isIntersecting; run(); }).observe(view); document.addEventListener('visibilitychange', run); run();
}
