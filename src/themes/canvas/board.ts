type Box = { id: string; x: number; y: number; w: number; h: number };

/** Pan, zoom, rulers and the visiting agent. Tiles stay real HTML, so links, text search and screen readers work. */
export function board() {
  const boxes: Box[] = JSON.parse(document.getElementById('boxes')!.textContent!), el = document.querySelector<HTMLElement>('.board')!, world = el.querySelector<HTMLElement>('.world')!, rule = el.querySelector<HTMLCanvasElement>('.rule')!, agent = world.querySelector<HTMLElement>('.agent')!, tools = document.querySelector<HTMLElement>('.tools')!, g = rule.getContext('2d')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, by = (id: string) => boxes.find((b) => b.id === id)!, now = { x: 0, y: 0, z: 1 }, to = { ...now }; let touched = false, raf = 0;
  const rulers = () => {
    const w = el.clientWidth, h = el.clientHeight, dpr = Math.min(devicePixelRatio, 2), T = 22; if (rule.width !== w * dpr || rule.height !== h * dpr) { rule.width = w * dpr; rule.height = h * dpr; } g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    g.fillStyle = '#e4e6e3'; g.fillRect(0, 0, w, T); g.fillRect(0, 0, T, h); g.fillStyle = g.strokeStyle = '#0c0e0c'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, T + 0.5); g.lineTo(w, T + 0.5); g.moveTo(T + 0.5, 0); g.lineTo(T + 0.5, h); g.font = '10.5px "Geist Mono", monospace';
    const step = [40, 80, 200, 400, 800].find((s) => s * now.z >= 62) ?? 1600;
    for (let v = Math.ceil((T - now.x) / now.z / step) * step; v * now.z + now.x < w; v += step) { const p = Math.round(v * now.z + now.x) + 0.5; g.moveTo(p, 0); g.lineTo(p, T); g.fillText(String(v), p + 4, 14); }
    for (let v = Math.ceil((T - now.y) / now.z / step) * step; v * now.z + now.y < h; v += step) { const p = Math.round(v * now.z + now.y) + 0.5; g.moveTo(0, p); g.lineTo(T, p); g.save(); g.translate(14, p + 4); g.rotate(Math.PI / 2); g.fillText(String(v), 0, 0); g.restore(); }
    g.stroke(); g.fillStyle = '#e4e6e3'; g.fillRect(0, 0, T, T);
  };
  const draw = () => {
    raf = 0; let far = 0; for (const k of ['x', 'y', 'z'] as const) { const d = to[k] - now[k]; now[k] += d * (still ? 1 : 0.17); far += Math.abs(d) * (k === 'z' ? 500 : 1); }
    world.style.transform = `translate(${now.x}px,${now.y}px) scale(${now.z})`; world.classList.toggle('far', now.z < 0.52); let s = 40 * now.z; while (s < 18) s *= 2; el.style.backgroundPosition = `${now.x}px ${now.y}px`; el.style.backgroundSize = `${s}px ${s}px`; tools.querySelector('output')!.textContent = `${Math.round(now.z * 100)}%`; rulers(); if (far > 0.3) go();
  };
  const go = () => { raf ||= requestAnimationFrame(draw); };
  const fit = (list: Box[], jump = false) => { // On a phone, a group shows its first tile at a readable size.
    const w = el.clientWidth, h = el.clientHeight, narrow = w < 720, l = narrow && list.length < boxes.length ? list.slice(0, 1) : list, x = Math.min(...l.map((b) => b.x)), y = Math.min(...l.map((b) => b.y)), W = Math.max(...l.map((b) => b.x + b.w)) - x, H = Math.max(...l.map((b) => b.y + b.h)) - y;
    to.z = Math.min((w - (narrow ? 44 : 100)) / W, (h - 150) / H, 1.2); to.x = (w + 22 - W * to.z) / 2 - x * to.z; to.y = (narrow && l.length === 1 ? 60 : (h - 44 - H * to.z) / 2) - y * to.z; if (jump) Object.assign(now, to); go();
  };
  const zoom = (f: number, cx = el.clientWidth / 2, cy = el.clientHeight / 2) => { const z = Math.min(2.2, Math.max(0.14, to.z * f)), k = z / to.z; to.x = cx - (cx - to.x) * k; to.y = cy - (cy - to.y) * k; to.z = z; go(); };
  const work = boxes.filter((b) => /^w\d/.test(b.id)), posts = boxes.filter((b) => !/^(me|term|about|days|w\d+)$/.test(b.id)), home = [by('me'), by('term'), ...posts.slice(0, 2)];
  tools.addEventListener('click', (e) => { const t = (e.target as HTMLElement).dataset.go; if (!t) return; touched = true; if (t === 'in') zoom(1.35); else if (t === 'out') zoom(0.74); else fit({ me: home, posts, work, about: [by('about'), by('days')], all: boxes }[t]!); });
  el.addEventListener('wheel', (e) => {
    const zoomKey = e.ctrlKey || e.metaKey; // At the page's edge a plain wheel still scrolls down to the list.
    if (zoomKey) { e.preventDefault(); touched = true; zoom(Math.exp(-e.deltaY * 0.008), e.clientX, e.clientY); } else if (scrollY < 2 && !(e.deltaY > 0 && touchedEnd())) { e.preventDefault(); touched = true; to.x -= e.deltaX; to.y -= e.deltaY; go(); }
  }, { passive: false });
  const touchedEnd = () => to.y + Math.max(...boxes.map((b) => b.y + b.h)) * to.z < el.clientHeight * 0.6;
  const fingers = new Map<number, PointerEvent>(); let moved = 0;
  el.addEventListener('pointerdown', (e) => { if (e.button) return; fingers.set(e.pointerId, e); if (fingers.size === 1) moved = 0; });
  el.addEventListener('pointermove', (e) => {
    const p = fingers.get(e.pointerId); if (!p) return; const other = [...fingers.values()].find((q) => q.pointerId !== e.pointerId), dx = e.clientX - p.clientX, dy = e.clientY - p.clientY; moved += Math.abs(dx) + Math.abs(dy); if (moved <= 6) return;
    touched = true; try { el.setPointerCapture(e.pointerId); } catch {} el.classList.add('drag'); to.x += dx / (other ? 2 : 1); to.y += dy / (other ? 2 : 1); if (other) { const d = (q: PointerEvent) => Math.hypot(q.clientX - other.clientX, q.clientY - other.clientY); zoom(d(e) / (d(p) || 1), (e.clientX + other.clientX) / 2, (e.clientY + other.clientY) / 2); }
    fingers.set(e.pointerId, e); Object.assign(now, to); go();
  });
  for (const t of ['pointerup', 'pointercancel'] as const) el.addEventListener(t, (e) => { fingers.delete(e.pointerId); el.classList.remove('drag'); });
  el.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true); el.addEventListener('dragstart', (e) => e.preventDefault());
  el.addEventListener('keydown', (e) => { const m: Record<string, [number, number]> = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }; if (m[e.key]) { e.preventDefault(); touched = true; to.x += m[e.key][0]; to.y += m[e.key][1]; go(); } if (e.key === '+' || e.key === '=') zoom(1.2); if (e.key === '-') zoom(0.83); });
  el.addEventListener('focusin', (e) => { const t = (e.target as HTMLElement).closest<HTMLElement>('.tile'); el.scrollTo(0, 0); if (t?.matches(':focus-visible')) fit([by(t.dataset.id!)]); });
  addEventListener('resize', () => { touched ? go() : fit(home, true); });
  const tag = agent.querySelector('span')!, tour: [Box, string][] = [[posts[0], 'reading the newest post'], [by('term'), 'checking the log'], [work[0], 'opening Urðr'], [by('days'), 'counting commits'], [by('me'), 'back home']].filter(([b]) => b) as [Box, string][]; let stop = 0;
  const visit = () => { const [b, t] = tour[stop++ % tour.length]; tag.textContent = `agent: ${t}`; agent.style.transform = `translate(${b.x + b.w * 0.55}px,${b.y + b.h * 0.86}px)`; world.querySelector('.tile.on')?.classList.remove('on'); setTimeout(() => world.querySelector(`[data-id="${b.id}"]`)?.classList.add('on'), 1300); };
  agent.hidden = still; if (!still) { agent.style.transform = `translate(${by('me').x + 430}px,${by('me').y + 190}px)`; setTimeout(visit, 900); setInterval(() => document.hidden || visit(), 4600); }
  fit(home, true); document.fonts.ready.then(rulers);
}
