import table from '../data/glyphs.json';
import { fbm, noise } from './draw';
import { seeded } from './seed';

/** How much ink each printable character (from space to ~) puts in each sixth of its cell: two columns, three rows. */
export const GLYPHS = table as number[][];
/** Punctuation makes better shading than letters, so letters have to match clearly better to be used. */
export const COST = GLYPHS.map((_, i) => { const c = String.fromCharCode(32 + i); return /[A-Za-z0-9]/.test(c) ? 0.075 : /[|!]/.test(c) ? 0.085 : /[{}[\]$&?]/.test(c) ? 0.04 : 0; });
/** The character whose ink is laid out most like the six brightness samples. */
export function pick(s: number[]) {
  let best = 0, low = 1e9; for (let i = 0; i < GLYPHS.length; i++) { let d = COST[i]; for (let k = 0; k < 6; k++) d += (GLYPHS[i][k] - s[k]) ** 2; if (d < low) { low = d; best = i; } } return String.fromCharCode(32 + best);
}

/** A still of the road for post headers and link cards. `paint` holds only the lane dashes, so they can be a second color. */
export function road(slug: string, cols: number, rows: number, horizon = 0.42) {
  const r = seeded(slug), ox = r() * 500, bend = (r() - 0.5) * 1.8, moon = 0.16 + r() * 0.6, W = cols * 2, H = rows * 3, k = 0.3 / 0.3667, f = Math.min(W * 0.62, H * 1.5), L = new Float32Array(W * H), P = new Uint8Array(W * H), top = new Int16Array(W).fill(H), hy = H * horizon, cam = 2.1, X = (z: number) => bend * 9 * Math.sin(z / 46);
  const Y = (x: number, z: number) => { const o = Math.abs(x - X(z)), q = Math.min(1, Math.max(0, (o - 6) / 36)); return q * q * 34 * Math.pow(fbm(x / 30 + ox, z / 30), 1.5); };
  let n = 0;
  for (let z = 2.4; z < 190; z *= 1.022, n++) for (let c = 0; c < W; c++) {
    const x = ((c - W / 2) * z) / f + 1.1, o = x - X(z), a = Math.abs(o), y = Y(x, z), sy = Math.max(0, Math.round(hy + ((cam - y) * f * k) / z)); if (sy >= top[c]) continue;
    const fog = 1 - z / 215, px = z / f, side = (y - Y(x + 0.9, z)) * 0.5 + (Y(x, z + 1) - y) * 0.35; let l = a < 5.4 ? 0.03 : (0.13 + Math.max(0, side) * 0.85 + noise(x * 1.3, z * 1.3) * 0.13 + (n % 5 === 0 ? 0.13 : 0)) * fog; if (Math.abs(a - 5) < Math.max(0.13, px * 0.55)) l = 0.95; const dash = a < Math.max(0.13, px * 0.5) && z % 9 < 3.6;
    for (let j = sy; j < top[c]; j++) { L[j * W + c] = dash ? 1 : l; P[j * W + c] = +dash; } if (y > 1 && sy < top[c] - 1) L[sy * W + c] = Math.max(L[sy * W + c], 0.72 * fog); top[c] = sy;
  }
  const mr = H * 0.13, mx = W * moon, my = Math.max(mr * 1.2, hy * 0.3);
  for (let c = 0; c < W; c++) for (let j = 0; j < top[c]; j++) { const u = (c - mx) / mr, v = (j - my) / (mr * k), q = u * u + v * v; if (q < 1) L[j * W + c] = Math.max(0.1, (0.95 - 0.6 * fbm(u * 1.9 + ox, v * 1.9)) * (0.55 + 0.45 * Math.sqrt(1 - q))); }
  let text = '', paint = '';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) { const s = [], m = []; for (let i = 0; i < 6; i++) { const q = (y * 3 + (i >> 1)) * W + x * 2 + (i & 1); s.push(L[q]); m.push(P[q]); } const dash = m.some(Boolean); const g = s.every((v) => v < 0.02) ? (y < rows * horizon - 2 && r() < 0.012 ? '.' : ' ') : pick(s); text += dash ? ' ' : g; paint += dash ? (g === ' ' ? '#' : g) : ' '; }
    text += '\n'; paint += '\n';
  }
  return { text, paint };
}
