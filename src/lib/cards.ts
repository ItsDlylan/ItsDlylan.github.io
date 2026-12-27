import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import wawoff from 'wawoff2';
import { fmt, type Post } from './posts';
import { guilloche, scan, wave } from './draw';
import { road } from './ascii';
import { track } from './seed';
import commits from '../data/commits.json';
import { site } from '../data/site';

/**
 * The picture that shows when a link is pasted into Messages, WhatsApp, Discord, X, Slack or LinkedIn.
 * A skin (one per theme) draws the background and the frame. A template (one per card type) fills it.
 */
export type Format = 'og' | 'story';
export const SIZE = { og: [1200, 630], story: [1080, 1920] } as const;

type Node = { type: string; props: Record<string, unknown> };
type Style = Record<string, string | number>;
const h = (style: Style, ...children: (Node | string | null | false)[]): Node => ({
  type: 'div', props: { style: { display: 'flex', boxSizing: 'border-box', ...style }, children: children.filter(Boolean).length ? children.filter(Boolean) : undefined },
});
const img = (src: string, width: number, height: number, style: Style = {}): Node => ({ type: 'img', props: { src, width, height, style: { width, height, ...style } } });
const svg = (w: number, hh: number, body: string) =>
  img('data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}">${body}</svg>`).toString('base64'), w, hh, { position: 'absolute', left: 0, top: 0 });

const req = createRequire(process.cwd() + '/package.json');
const fontCache = new Map<string, Promise<{ name: string; data: Buffer; weight: 400 | 700 | 800 | 900; style: 'normal' }>>();
function font(name: string, pkg: string, weight: 400 | 700 | 800 | 900) {
  const file = `@fontsource/${pkg}/files/${pkg}-latin-${weight}-normal.woff2`;
  if (!fontCache.has(file)) fontCache.set(file, readFile(req.resolve(file)).then(async (b) => ({ name, data: Buffer.from(await wawoff.decompress(b)), weight, style: 'normal' as const })));
  return fontCache.get(file)!;
}

type Skin = {
  fonts: Parameters<typeof font>[]; display: string; text: string; weight: number; caps?: boolean; lead: number; scale: number;
  ink: string; soft: string; mark: string; markInk: string; panel: string; panelInk: string;
  frame: (p: Post, w: number, hh: number, story: boolean, body: Node) => Node;
};
const abs = { position: 'absolute' as const };
const page = (w: number, hh: number, background: string, ...c: Node[]) => h({ width: w, height: hh, background, position: 'relative' }, ...c);

/* ---------- skins ---------- */
const foot = (s: { text: string; ink: string }, size: number, color: string, ...t: string[]) => h({ justifyContent: 'space-between', fontFamily: s.text, fontWeight: 400, fontSize: size, color }, ...t.map((x) => h({}, x)));
const line = (x: number, y: number, w: number, hh: number, c: string) => h({ ...abs, left: x, top: y, width: w, height: hh, background: c });
const kept = (p: Post) => (p.draft || p.slug === 'home' ? '' : fmt(p.date));

const ride: Skin = {
  fonts: [['Archivo', 'archivo', 700], ['Martian Mono', 'martian-mono', 400]], display: 'Archivo', text: 'Martian Mono', weight: 700, lead: 0.99, scale: 1,
  ink: '#f1efe8', soft: '#b3b0a6', mark: '#ffb800', markInk: '#050505', panel: '#f1efe8', panelInk: '#050505',
  frame(p, w, hh, story, body) {
    const y = story ? 900 : 300;
    return page(w, hh, '#050505', svg(w, hh, `<g transform="translate(0 ${y})">${scan(p.slug, w, hh - y, (hh - y) * (story ? 0.34 : 0.42), story ? 0.62 : 0.72)}</g>`),
      h({ ...abs, left: 52, top: story ? 230 : 44, width: w - 104, flexDirection: 'column', gap: story ? 34 : 22 }, body),
      h({ ...abs, left: 52, bottom: story ? 260 : 40, background: '#050505', padding: '8px 14px', marginLeft: -14, fontFamily: 'Martian Mono', fontWeight: 400, fontSize: story ? 30 : 23, letterSpacing: '-0.04em', color: '#f1efe8' }, `${site.name}${kept(p) ? ', ' + kept(p) : ''}`));
  },
};
const ascii: Skin = {
  fonts: [['Geist Mono', 'geist-mono', 700], ['Geist Mono', 'geist-mono', 400]], display: 'Geist Mono', text: 'Geist Mono', weight: 700, lead: 1.04, scale: 1,
  ink: '#f1efe8', soft: '#b3b0a6', mark: '#ffb800', markInk: '#050505', panel: '#1b1b18', panelInk: '#f1efe8',
  frame(p, w, hh, story, body) {
    const cols = story ? 78 : 104, fs = w / cols / 0.6, y = story ? 760 : 236, rows = Math.ceil((hh - y) / (fs * 1.1)), art = road(p.slug, cols, rows, story ? 0.36 : 0.4);
    const layer = (t: string, color: string) => h({ ...abs, left: 0, top: y, flexDirection: 'column', fontFamily: 'Geist Mono', fontWeight: 700, fontSize: fs, lineHeight: 1.1, color }, ...t.trimEnd().split('\n').map((l) => h({ whiteSpace: 'pre', height: fs * 1.1, flexShrink: 0 }, l.trimEnd() || ' ')));
    return page(w, hh, '#050505', layer(art.text, '#d3d0c6'), layer(art.paint, '#ffb800'), h({ ...abs, left: 44, top: story ? 230 : 36, width: w - 88, flexDirection: 'column', gap: story ? 30 : 16 }, body),
      h({ ...abs, left: 30, bottom: story ? 260 : 30, background: '#050505', padding: '6px 14px', fontFamily: 'Geist Mono', fontWeight: 700, fontSize: story ? 34 : 26, color: '#f1efe8' }, `${site.name}${kept(p) ? ', ' + kept(p) : ''}`));
  },
};
const canvas: Skin = {
  fonts: [['Geist Sans', 'geist-sans', 700], ['Geist Mono', 'geist-mono', 400]], display: 'Geist Sans', text: 'Geist Mono', weight: 700, lead: 1, scale: 1,
  ink: '#0c0e0c', soft: '#535a53', mark: '#0b35ff', markInk: '#fff', panel: '#0c0e0c', panelInk: '#e4e6e3',
  frame(p, w, hh, story, body) {
    let g = ''; for (let i = 30; i < w; i += 30) g += `M${i + 0.5} 0V${hh}`; for (let i = 30; i < hh; i += 30) g += `M0 ${i + 0.5}H${w}`;
    const x = 60, y = story ? 330 : 60, W = w - 120, HH = story ? 1050 : 450, b = y + HH, k = story ? 90 : 30;
    const art = `<path d="${g}" stroke="#cbd0ca" fill="none"/><path d="M180 ${b}V${b + k}M${w - 330} ${b}V${b + k}M0 ${y + 90}H${x}M${x + W} ${y + 90}H${w}" stroke="#0c0e0c" stroke-width="2.5"/><path d="M${x + W} ${y + 90}h42" stroke="#0b35ff" stroke-width="7"/><rect x="120" y="${b + k}" width="300" height="400" fill="#0c0e0c"/><rect x="${w - 450}" y="${b + k}" width="330" height="400" fill="#f2f3f1" stroke="#0c0e0c" stroke-width="2.5"/>${commits.slice(0, 7).map((c, i) => `<rect x="138" y="${b + k + 20 + i * 24}" width="${Math.min(262, c.text.length * 5)}" height="6" fill="${i ? '#6b746a' : '#8ea2ff'}"/>`).join('')}`;
    return page(w, hh, '#e4e6e3', svg(w, hh, art), h({ ...abs, left: x, top: y, width: W, height: HH, background: '#f2f3f1', border: '2.5px solid #0c0e0c', flexDirection: 'column' },
      h({ borderBottom: '2.5px solid #0c0e0c', padding: story ? '20px 28px' : '12px 26px', justifyContent: 'space-between', fontFamily: 'Geist Mono', fontWeight: 400, fontSize: story ? 31 : 24, color: '#0c0e0c' }, h({}, site.name), h({}, kept(p) || `${p.words || commits.length} ${p.words ? 'words' : 'commits'}`)),
      h({ flex: 1, padding: story ? '36px 28px' : '24px 26px', flexDirection: 'column', gap: 18 }, body)));
  },
};
const beat: Skin = {
  fonts: [['Chivo', 'chivo', 700], ['Chivo Mono', 'chivo-mono', 400]], display: 'Chivo', text: 'Chivo Mono', weight: 700, lead: 0.99, scale: 1,
  ink: '#121211', soft: '#4b4b46', mark: '#ff2a00', markInk: '#0b0c0b', panel: '#121211', panelInk: '#e4e4df',
  frame(p, w, hh, story, body) {
    const st = track(p.slug, p.no), pad = 44, lh = story ? 520 : 150, cw = (w - pad * 2) / 16, y = story ? 230 : pad, sy = y + lh + 14;
    const art = `<rect x="${pad}" y="${y}" width="${w - pad * 2}" height="${lh}" rx="4" fill="#0b0c0b"/><g transform="translate(${pad} ${y})">${wave(st, w - pad * 2, lh)}</g>${st.map((v, i) => `<rect x="${pad + i * cw}" y="${sy}" width="${cw - 7}" height="${story ? 46 : 26}" rx="2" fill="${v ? '#ff2a00' : i % 4 ? '#b2b2ab' : '#a0a099'}"/>`).join('')}`, top = sy + (story ? 46 : 26) + (story ? 70 : 26);
    return page(w, hh, '#c9c9c4', svg(w, hh, art), h({ ...abs, left: pad, top, width: w - pad * 2, height: hh - top - (story ? 270 : 34), flexDirection: 'column', justifyContent: 'space-between' }, h({ flexDirection: 'column', gap: 16 }, body), foot(beat, story ? 32 : 24, '#121211', site.name, kept(p))));
  },
};
const foil: Skin = {
  fonts: [['Barlow Condensed', 'barlow-condensed', 700], ['Barlow', 'barlow', 400], ['Geist Mono', 'geist-mono', 400]], display: 'Barlow Condensed', text: 'Barlow', weight: 700, lead: 0.93, scale: 1,
  ink: '#eef0f1', soft: '#a9b1b5', mark: '#9fe8ff', markInk: '#08090a', panel: '#171b1d', panelInk: '#e9ebec',
  frame(p, w, hh, story, body) {
    const gw = story ? w : p.card.type === 'code' ? 330 : 560, gh = story ? 980 : hh, x = story ? 0 : w - gw;
    const art = `<defs><linearGradient id="f" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${gw}" y2="${gh}"><stop offset="0" stop-color="#7df0ff"/><stop offset=".25" stop-color="#b9a4ff"/><stop offset=".5" stop-color="#ff9ed2"/><stop offset=".73" stop-color="#ffe28a"/><stop offset="1" stop-color="#8dffc4"/></linearGradient><clipPath id="c"><rect width="${gw}" height="${gh}"/></clipPath></defs><g transform="translate(${x} 0)" clip-path="url(#c)" fill="none" stroke="url(#f)" stroke-width="1.7">${guilloche(p.slug, gw, gh, story ? 26 : 21).map((d) => `<path d="${d}"/>`).join('')}</g><path d="${story ? `M0 ${gh}H${w}` : `M${x} 0V${hh}`}" stroke="#535b5f" stroke-width="2"/>`;
    return page(w, hh, '#08090a', svg(w, hh, art), h({ ...abs, left: 48, top: story ? gh + 50 : 40, width: story ? w - 96 : x - 90, height: story ? hh - gh - 310 : hh - 76, flexDirection: 'column', justifyContent: 'space-between' }, h({ flexDirection: 'column', gap: 18 }, body), foot(foil, story ? 36 : 27, '#eef0f1', site.name, kept(p))));
  },
};
const log: Skin = {
  fonts: [['Hanken Grotesk', 'hanken-grotesk', 700], ['Hanken Grotesk', 'hanken-grotesk', 400], ['Geist Mono', 'geist-mono', 400]], display: 'Hanken Grotesk', text: 'Hanken Grotesk', weight: 700, lead: 0.97, scale: 1,
  ink: '#0a0a0a', soft: '#2a2a28', mark: '#eaff00', markInk: '#0a0a0a', panel: '#0a0a0a', panelInk: '#fff',
  frame(p, w, hh, story, body) { // The post in its real place in the log, with the commits on either side of it.
    const day = p.date.toISOString().slice(0, 10), hit = commits.findIndex((c) => c.at.slice(0, 10) <= day), i = hit < 0 ? commits.length : hit, n = story ? 9 : 2, fs = story ? 33 : 25, rh = story ? 58 : 41;
    const row = (c: (typeof commits)[number]) => h({ height: rh, alignItems: 'center', fontSize: fs, color: '#5c5c58', fontFamily: 'Hanken Grotesk', fontWeight: 400, whiteSpace: 'nowrap', overflow: 'hidden' }, h({ width: story ? 170 : 150, flexShrink: 0 }, fmt(new Date(c.at.slice(0, 10)), c.at.slice(0, 4) === day.slice(0, 4) ? { month: 'short', day: 'numeric' } : { month: 'short', year: 'numeric' })), h({}, c.text.length > (story ? 46 : 72) ? c.text.slice(0, story ? 45 : 71) + '…' : c.text));
    const after = commits.slice(i, i + n + Math.max(0, n - i)), before = commits.slice(Math.max(0, i - n - (n - Math.min(n, after.length))), i), pad = 36;
    return page(w, hh, '#fff', h({ ...abs, left: 0, top: story ? 190 : 0, width: w, height: story ? hh - 390 : hh, flexDirection: 'column' },
      h({ flexDirection: 'column', padding: `${story ? 0 : 10}px ${pad}px` }, ...before.map(row)),
      h({ flex: 1, background: '#eaff00', borderTop: '2px solid #0a0a0a', borderBottom: '2px solid #0a0a0a', padding: story ? '40px 36px' : '22px 36px 18px', flexDirection: 'column', justifyContent: 'space-between' }, h({ flexDirection: 'column', gap: 14 }, body), h({ justifyContent: 'space-between', fontFamily: 'Hanken Grotesk', fontWeight: 700, fontSize: story ? 38 : 28 }, h({}, site.name), h({}, kept(p)))),
      h({ flexDirection: 'column', padding: `${story ? 0 : 10}px ${pad}px` }, ...after.map(row))));
  },
};
export const skins = { ascii, ride, canvas, beat, foil, log };
export type Theme = keyof typeof skins;

/* ---------- templates ---------- */
/** Average character width of each display face, as a share of its size. */
const wide: Record<Theme, number> = { ascii: 0.6, ride: 0.56, canvas: 0.565, beat: 0.56, foil: 0.43, log: 0.545 };
/** Width and height left for the text in each frame: [link preview, story]. */
const room: Record<Theme, [number, number][]> = { ascii: [[1112, 200], [992, 520]], ride: [[1090, 250], [970, 640]], canvas: [[1020, 335], [900, 860]], beat: [[1108, 262], [990, 660]], foil: [[545, 470], [980, 520]], log: [[1120, 330], [1000, 560]] };
/** Largest size at which the words wrap inside the box. */
function fit(text: string, t: Theme, [w, hh]: [number, number], max: number) {
  const { lead } = skins[t];
  for (let size = max; size > 24; size -= 2) {
    const cw = size * wide[t]; let lines = 1, x = 0, ok = true;
    for (const word of text.split(/\s+/)) { const l = (word.length + (word.match(/[A-Z]/g)?.length ?? 0) * 0.28) * cw; if (l > w) ok = false; if (x && x + cw * 0.5 + l > w) { lines++; x = l; } else x += (x ? cw * 0.5 : 0) + l; }
    if (ok && lines * size * lead <= hh) return size;
  }
  return 24;
}

function body(p: Post, t: Theme, s: Skin, story: boolean): Node {
  const [rw, rh] = room[t][story ? 1 : 0], big = (text: string, max: number, k = 1, color = s.ink): Node =>
    h({ fontFamily: s.display, fontWeight: s.weight, fontSize: fit(text, t, [rw, rh * k], max), lineHeight: s.lead, letterSpacing: t === 'foil' ? '-0.01em' : t === 'ascii' ? '-0.05em' : '-0.03em', color }, text);
  const c = p.card;
  if (c.type === 'quote') return h({ flexDirection: 'column', gap: 18 }, big(c.text, story ? 190 : 150, 0.72), h({ fontFamily: s.text, fontWeight: 400, fontSize: story ? 42 : 32, color: s.soft }, p.title));
  if (c.type === 'stat') return h({ flexDirection: 'column', gap: 10 },
    h({ fontFamily: s.display, fontWeight: s.weight, fontSize: (story ? 340 : t === 'beat' ? 150 : t === 'ascii' ? 116 : 190) * s.scale * Math.min(1, 4.5 / c.number.length), lineHeight: 0.95, color: t === 'ride' || t === 'ascii' ? s.mark : s.ink }, c.number), big(c.label, story ? 84 : 54, 0.4));
  if (c.type === 'code') {
    const lines = c.text.trimEnd().split('\n'), longest = Math.max(...lines.map((l) => l.length));
    const W = (t === 'foil' ? (story ? 830 : 720) : story ? 820 : 960), size = Math.min(story ? 40 : 30, (W / longest) * (t === 'ride' ? 1.38 : 1.6));
    return h({ flexDirection: 'column', gap: 14 }, big(p.title, story ? 76 : 48, t === 'foil' ? 0.45 : t === 'beat' ? 0.2 : 0.3),
      h({ flexDirection: 'column', background: s.panel, color: s.panelInk, borderRadius: 2, padding: '14px 18px', fontFamily: t === 'foil' || t === 'log' ? 'Geist Mono' : s.text, fontWeight: 400, fontSize: size, lineHeight: 1.28 },
        ...lines.filter((l, i) => story || l.trim() || i === 0).slice(0, story ? 14 : 5).map((l) => {
          const hot = c.highlight && l.includes(c.highlight);
          return h({ ...(hot ? { background: s.mark, color: s.markInk, borderRadius: 0 } : {}), padding: '0 8px', opacity: /^\s*(#|\/\/)/.test(l) ? 0.65 : 1, whiteSpace: 'pre', minHeight: size * 0.6 }, l || ' ');
        })));
  }
  return big(p.title, story ? 168 : 124);
}

/** Photo cards let the picture fill the frame; the skin keeps a title band so the post is still named. */
async function photo(p: Post, t: Theme, s: Skin, w: number, hh: number, story: boolean): Promise<Node> {
  const ph = story ? Math.round(hh * 0.6) : hh, pw = story ? w : Math.round(w * 0.5);
  const jpg = await sharp(p.coverPath!).resize(pw, ph, { fit: 'cover', position: 'left top' }).jpeg({ quality: 82 }).toBuffer();
  const bg = { ascii: '#050505', ride: '#050505', canvas: '#f2f3f1', beat: '#c9c9c4', foil: '#08090a', log: '#eaff00' }[t];
  const tw = story ? w : w - pw, th = story ? hh - ph : hh;
  return h({ width: w, height: hh, background: bg, flexDirection: story ? 'column' : 'row' },
    img(`data:image/jpeg;base64,${jpg.toString('base64')}`, pw, ph),
    h({ width: tw, height: th, padding: story ? '64px 64px 250px' : '48px 44px 42px', flexDirection: 'column', justifyContent: 'space-between' },
      h({ fontFamily: s.display, fontWeight: s.weight, fontSize: fit(p.title, t, story ? [940, 380] : [505, 450], story ? 104 : 80), lineHeight: s.lead, letterSpacing: t === 'foil' ? '-0.01em' : t === 'ascii' ? '-0.05em' : '-0.03em', color: s.ink }, p.title),
      h({ justifyContent: 'space-between', fontFamily: s.text, fontWeight: 400, fontSize: story ? 36 : 27, color: s.ink }, h({}, site.name), h({}, kept(p)))));
}

export async function renderCard(p: Post, theme: Theme, format: Format): Promise<Buffer> {
  const [w, hh] = SIZE[format], s = skins[theme], story = format === 'story';
  const tree = p.card.type === 'photo' && p.coverPath ? await photo(p, theme, s, w, hh, story) : s.frame(p, w, hh, story, body(p, theme, s, story));
  const out = await satori(tree as never, { width: w, height: hh, fonts: await Promise.all(s.fonts.map((f) => font(...f))) });
  const png = new Resvg(out, { fitTo: { mode: 'width', value: w } }).render().asPng();
  // Palette PNG keeps flat artwork far below the size where chat apps skip a picture.
  return sharp(png).png({ palette: true, quality: 90, effort: 7 }).toBuffer();
}

/** The card for the home page and anything else that isn't a post. */
export const homeCard = (no: number): Post => ({ slug: 'home', no, title: site.description.replace(/\.$/, ''), description: '', date: new Date(), tags: [], draft: false, minutes: 1, words: 0, card: { type: 'title' }, entry: null as never });
