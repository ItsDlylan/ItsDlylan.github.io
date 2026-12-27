/** Small, repeatable randomness from a slug, so a post looks the same on its page and on its card. */
export function seeded(slug: string) {
  let h = 2166136261;
  for (const c of slug) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
/** The part a post plays depends on its number, so any run of posts makes a full kit. */
export const VOICES = ['Kick', 'Hat', 'Snare', 'Bass', 'Keys', 'Rim', 'Lead', 'Pad'] as const;
const EUCLID = [[4, 0], [8, 1], [2, 4], [5, 0], [5, 2], [3, 3], [7, 0], [2, 0]];
/** 16 steps. 0 is off; for pitched voices 1 to 5 picks the note. */
export function track(slug: string, no: number): number[] {
  const r = seeded(slug), v = (no - 1) % 8, [n, shift] = EUCLID[v];
  return Array.from({ length: 16 }, (_, i) => { const on = ((i - shift + 16) * n) % 16 < n || r() < 0.05; return on ? (v < 3 || v === 5 ? 1 : 1 + Math.floor(r() * 5)) : 0; });
}
