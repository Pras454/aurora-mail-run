// Aurora Mail Run: route, aircraft limits and scoring constants.
export const VIEW = { w: 1280, h: 720, horizon: 318 };
export const ROUTE = [
  { name: 'Harbour Ring',   at: 900,  x: -0.28, alt: 620,  note: 'over the fishing harbour' },
  { name: 'Pine Ring',      at: 2100, x: 0.34,  alt: 840,  note: 'above the black pines' },
  { name: 'Fjord Ring',     at: 3400, x: -0.42, alt: 560,  note: 'low over mirror water' },
  { name: 'Summit Ring',    at: 4700, x: 0.18,  alt: 1180, note: 'past the snow summit' },
  { name: 'Village Ring',   at: 6000, x: -0.16, alt: 760,  note: 'over the lit village' },
  { name: 'Aurora Ring',    at: 7300, x: 0.30,  alt: 1020, note: 'under the green curtains' },
];
export const STRIP = { at: 8800, name: 'Fjord Post ice strip', heading: 90 };
export const PLANE = {
  cruise: 118, stall: 62, maxSpeed: 176, climb: 260,
  fuelBurn: 0.55, ringRadius: 0.34, ringAltBand: 190,
};
export const SCORE = { ring: 120, cleanRing: 40, landing: 300, fuelBonus: 2, hullBonus: 3 };
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
