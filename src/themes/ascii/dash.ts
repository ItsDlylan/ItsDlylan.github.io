/** A Yamaha R6 dash and clip-ons. Shapes go on a small canvas that joins the 3D picture before it turns into characters; words and digits are set straight onto the character grid. */
export type Put = (col: number, row: number, text: string, light?: number, amber?: boolean) => void;
export type State = { mph: number; rpm: number; gear: number; lean: number; trip: number; line: string };

const DIGITS: Record<string, string[]> = { 0: ['#####', '#   #', '#   #', '#   #', '#####'], 1: ['    #', '    #', '    #', '    #', '    #'], 2: ['#####', '    #', '#####', '#    ', '#####'], 3: ['#####', '    #', '#####', '    #', '#####'], 4: ['#   #', '#   #', '#####', '    #', '    #'], 5: ['#####', '#    ', '#####', '    #', '#####'], 6: ['#####', '#    ', '#####', '#   #', '#####'], 7: ['#####', '    #', '    #', '    #', '    #'], 8: ['#####', '#   #', '#####', '#   #', '#####'], 9: ['#####', '#   #', '#####', '    #', '#####'], N: ['#   #', '##  #', '# # #', '#  ##', '#   #'] };
const LIT = '#f00', AMBER = '#ff0', A0 = Math.PI * 0.75, SWEEP = Math.PI * 1.42, REDLINE = 16.5, SHIFT = 14500; // Red channel is brightness, green marks amber.
const TOP = [0, 78, 102, 122, 140, 155, 170]; // The most each gear pulls, in mph.

/** Turns scroll speed into a bike: gears change on the way up and down, and the needle has some weight. */
export function engine() {
  let gear = 0, rpm = 1300, mph = 0;
  return (speed: number, dt: number, still: boolean) => {
    const want = 168 * (1 - Math.exp(-Math.abs(speed) / 110)); mph += (want - mph) * (still ? 1 : 1 - Math.exp(-dt * 7)); if (mph < 2) gear = 0; else { if (!gear) gear = 1; const at = (g: number) => (mph / TOP[g]) * 16200; if (gear < 6 && at(gear) > 15200) gear++; else if (gear > 1 && at(gear) < 7200) gear--; }
    const r = gear ? Math.max(1300, (mph / TOP[gear]) * 16200) : 1300; rpm += (r - rpm) * (still ? 1 : 1 - Math.exp(-dt * 13)); return { mph: gear ? Math.round(mph) : 0, rpm, gear };
  };
}

export function dash() {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d')!; let C = 0, W = 0, H = 0, rows = 0, base = 0, x0 = 0;
  return {
    canvas, get rows() { return rows; },
    /** `foot` is how many rows to leave free under the dash. */
    size(cols: number, foot: number) { C = cols; W = Math.min(76, C - 2); H = W < 74 ? 18 : 19; base = foot; rows = H + base + 9; x0 = Math.round((C - W) / 2); canvas.width = C * 4; canvas.height = rows * 6; },
    /** True where the dash covers the picture, counting rows from the bottom. */
    covers: (col: number, up: number) => up < H + base + 1 && col >= x0 && col < x0 + W,
    draw(s: State, put: Put) {
      const k = 6 / (4 * 1.8333), w = W * 4, h = (H * 6) / k, top = (9 * 6) / k; // Units are square: a character is 4 wide and 7.33 tall.
      g.setTransform(1, 0, 0, k, 0, 0); g.clearRect(0, 0, C * 4, canvas.height / k); g.translate(x0 * 4, top); g.lineCap = 'butt'; g.lineJoin = 'round';
      const mid = w / 2, line = (width: number, col = LIT) => { g.lineWidth = width; g.strokeStyle = col; g.stroke(); };
      // Clip-ons turn with the lean, behind the fixed dash.
      g.save(); g.translate(mid, h * 0.5); g.rotate(s.lean * 0.22);
      for (const e of [-1, 1]) { g.save(); g.scale(e, 1); g.beginPath(); g.moveTo(w * 0.4, 12); g.lineTo(w * 0.62, 18); g.lineTo(w * 0.62, 34); g.lineTo(w * 0.4, 28); g.closePath(); g.fillStyle = '#000'; g.fill(); line(3); g.beginPath(); g.moveTo(w * 0.62, 11); g.lineTo(w * 0.98, 23); g.lineTo(w * 0.98, 49); g.lineTo(w * 0.62, 39); g.closePath(); g.fill(); line(3.4); for (let i = 1; i < 9; i++) { const x = w * (0.62 + i * 0.04), y = 11 + i * 1.35; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x, y + 23); line(1.8, '#900'); } g.beginPath(); g.moveTo(w * 0.6, 4); g.quadraticCurveTo(w * 0.72, -10, w * 1.0, 4); line(3.6); g.beginPath(); g.rect(w * 0.53, -20, 22, 20); g.fill(); line(3); g.restore(); }
      g.restore();
      // Screen, then the housing in front of it.
      g.beginPath(); g.moveTo(-6, h * 0.42); g.bezierCurveTo(w * 0.08, -top * 0.42, w * 0.3, -top * 0.86, mid, -top * 0.86); g.bezierCurveTo(w * 0.7, -top * 0.86, w * 0.92, -top * 0.42, w + 6, h * 0.42); line(2.6, '#b00');
      g.beginPath(); g.moveTo(2, h * 2); g.lineTo(2, h * 0.42); g.quadraticCurveTo(4, 5, w * 0.17, 3); g.lineTo(w * 0.86, 3); g.quadraticCurveTo(w - 3, 5, w - 2, h * 0.42); g.lineTo(w - 2, h * 2); g.closePath(); g.fillStyle = '#000'; g.fill(); line(3.4);
      // Tachometer.
      const r = Math.min(h * 0.45, w * 0.235), cx = r + 13, cy = h * 0.53, ang = (v: number) => A0 + (v / 18) * SWEEP, ray = (a: number, i: number, o: number) => { g.beginPath(); g.moveTo(cx + Math.cos(a) * i, cy + Math.sin(a) * i); g.lineTo(cx + Math.cos(a) * o, cy + Math.sin(a) * o); };
      g.beginPath(); g.arc(cx, cy, r, A0 - 0.06, A0 + SWEEP + 0.06); line(3); g.beginPath(); g.arc(cx, cy, r - 5, ang(REDLINE), ang(18)); line(9, AMBER); for (let v = 2; v <= 16; v += 2) { ray(ang(v), r - 7, r); line(3); }
      const a = ang(Math.min(18, s.rpm / 1000)); ray(a, 0, r - 7); line(5, AMBER); g.beginPath(); g.arc(cx, cy, 6.5, 0, 7); g.fillStyle = LIT; g.fill();
      // Shift light and the digital panel.
      const lx = cx * 2 + 1, lw = w - lx - 13, ly = h * 0.24, lh = h * 0.56, flash = s.rpm > SHIFT; g.beginPath(); g.arc(lx + 5, h * 0.125, 6, 0, 7); if (flash) { g.fillStyle = AMBER; g.fill(); } line(2.6, flash ? AMBER : LIT); g.beginPath(); g.rect(lx, ly, lw, lh); line(2.6, '#c00');

      const col = (x: number) => x0 + Math.round(x / 4), row = (y: number) => H + base - 1 - Math.floor(y / 7.333), up = (y: number, n: number) => row(y) - n; // Rows count up from the bottom.
      for (let v = 0; v <= 18; v += 2) { const t = String(v), q = r - (v === 18 ? 24 : 17); put(Math.round(x0 + (cx + Math.cos(ang(v)) * q) / 4 - t.length / 2), row(cy + Math.sin(ang(v)) * q), t, 1, v > REDLINE); }
      put(col(cx) - 2, row(cy + r * 0.4), 'x1000', 0.6); const L = col(lx) + 2, E = col(lx + lw) - 2, T = ly + 8;
      put(L + 2, row(h * 0.125), 'SHIFT', flash ? 1 : 0.5, flash); put(E - 7, row(h * 0.125), 'NEUTRAL', s.gear ? 0.35 : 1, !s.gear);
      put(L, row(T), 'MPH', 0.6); put(E - 5, row(T), 'GEAR', 0.6); const n = String(s.mph).padStart(3); [...n].forEach((c, i) => c !== ' ' && DIGITS[c].forEach((l, j) => [...l].forEach((ch, x) => ch !== ' ' && put(L + i * 6 + x, up(T, 1 + j), ch)))); DIGITS[s.gear || 'N'].forEach((l, j) => [...l].forEach((ch, x) => ch !== ' ' && put(E - 5 + x, up(T, 1 + j), ch)));
      put(L, up(T, 7), s.line.slice(0, E - L), 1); const y = row(h * 0.91); put(L, y, 'YAMAHA R6', 1); const t = `TRIP ${s.trip.toFixed(2)} mi`; put(E - t.length, y, t, 0.6);
    },
  };
}
