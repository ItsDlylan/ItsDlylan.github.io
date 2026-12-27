import { seeded } from './seed';

/** Smooth, repeatable noise. Shared by the pages, the 3D scene and the cards. */
const h2 = (x: number, y: number) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function noise(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b;
}
export const fbm = (x: number, y: number) => noise(x, y) * 0.55 + noise(x * 2.1 + 9, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3 + 5) * 0.17;

/** A road through scanned hills, drawn as dots. Returns SVG for the lower part of a w by h frame. */
export function scan(slug: string, w: number, h: number, horizon: number, step = 1) {
  const r = seeded(slug), ox = r() * 500, bend = (r() - 0.5) * 1.6, bins = ['', '', '', ''];
  let paint = '';
  const f = h * 0.9, cam = 2.1, X = (z: number) => bend * 9 * Math.sin(z / 46);
  for (let z = 3.2; z < 150; z *= 1 + 0.034 * step) {
    const sy = (y: number) => horizon + ((cam - y) * f) / z, halfW = ((w / 2) * z) / f + 14, n = Math.round((w / 4.6) / step);
    for (let i = 0; i < n; i++) {
      const x = (i / n - 0.5) * 2 * halfW + (r() - 0.5) * (halfW / n), o = Math.abs(x - X(z)), ramp = Math.min(1, Math.max(0, (o - 6) / 34)), y = ramp * ramp * 30 * Math.pow(fbm(x / 30 + ox, z / 30), 1.6);
      const px = w / 2 + ((x - 1.2) * f) / z, py = sy(y); if (px < 0 || px > w || py > h || py < 0) continue;
      const lit = Math.min(3, Math.floor((o < 5 ? 0.12 : 0.2 + y * 0.075) * (1.25 - z / 190) * 4 + r() * 0.9));
      bins[lit] += `M${px.toFixed(1)} ${py.toFixed(1)}h.1`;
    }
    for (const e of [-5, 5]) { const px = w / 2 + ((X(z) + e - 1.2) * f) / z; if (px > 0 && px < w && sy(0) < h) bins[3] += `M${px.toFixed(1)} ${sy(0).toFixed(1)}h.1`; }
  }
  for (let z = 3; z < 130; z += 7) { const a = w / 2 + ((X(z) - 1.2) * f) / z, b = w / 2 + ((X(z + 2.8) - 1.2) * f) / (z + 2.8), y1 = horizon + (cam * f) / z, y2 = horizon + (cam * f) / (z + 2.8), t = (0.1 * f) / z, u = (0.1 * f) / (z + 2.8); if (y2 < h) paint += `M${(a - t).toFixed(1)} ${y1.toFixed(1)}L${(a + t).toFixed(1)} ${y1.toFixed(1)}L${(b + u).toFixed(1)} ${y2.toFixed(1)}L${(b - u).toFixed(1)} ${y2.toFixed(1)}Z`; }
  return bins.map((d, i) => `<path d="${d}" stroke="#f1efe8" stroke-opacity="${[0.2, 0.38, 0.62, 0.95][i]}" stroke-width="${[1.5, 1.7, 1.9, 2.2][i]}" stroke-linecap="round" fill="none"/>`).join('') + `<path d="${paint}" fill="#ffb800"/>`;
}

/** Banknote engraving: nested rosettes whose petals and phase come from the slug. */
export function guilloche(slug: string, w: number, h: number, rings = 34) {
  const r = seeded(slug), k = 5 + Math.floor(r() * 9), k2 = k * (2 + Math.floor(r() * 3)), tw = 0.05 + r() * 0.12, amp = 0.16 + r() * 0.16, R = Math.hypot(w, h) / 2, out: string[] = [];
  for (let i = 1; i <= rings; i++) for (const s of [1, -1]) {
    let d = '';
    for (let j = 0; j <= 260; j++) { const a = (j / 260) * Math.PI * 2, q = ((R * i) / rings) * (1 + amp * Math.sin(k * a + s * i * tw * 3) * (1 - i / rings / 1.6) + 0.045 * Math.sin(k2 * a - s * i * tw * 5)); d += `${j ? 'L' : 'M'}${(w / 2 + Math.cos(a) * q).toFixed(1)} ${(h / 2 + Math.sin(a) * q).toFixed(1)}`; }
    out.push(d);
  }
  return out;
}

/** One bar of a post's part as an oscilloscope trace. */
export function wave(steps: number[], w: number, h: number) {
  let d = ''; const n = w; let grid = '';
  for (let i = 1; i < 16; i++) grid += `M${(i * w) / 16} 0V${h}`; for (let i = 1; i < 4; i++) grid += `M0 ${(i * h) / 4}H${w}`;
  for (let i = 0; i <= n; i += 1.5) { let y = 0; const t = (i / n) * 16; for (let s = 0; s < 16; s++) { const u = t - s; if (steps[s] && u >= 0) y += Math.exp(-u * 1.7) * Math.sin(u * (9 + steps[s] * 5) * 2.2 / (1 + u * 0.35)); } d += `${i ? 'L' : 'M'}${i.toFixed(1)} ${(h / 2 - Math.max(-1.1, Math.min(1.1, y)) * h * 0.41).toFixed(1)}`; }
  return `<path d="${grid}" stroke="#2c2f2c" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/><path d="${d}" stroke="#ff2a00" stroke-width="2.4" stroke-linejoin="round" fill="none" vector-effect="non-scaling-stroke"/>`;
}
