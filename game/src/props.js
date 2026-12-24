// Seeded scatter: trees, pines, rocks, flowers, fences and sheep. The same
// island grows every visit, kept clear of roads, houses and landmark hearts
// so the playable routes always stay open and readable.

import {
  WORLD, HOUSES, LANDMARKS, seededRandom, pointInIsland, roadDistance,
} from './world-data.js';

const rand = seededRandom(20261224);

function clearOf(x, y, pad) {
  if (!pointInIsland(x, y, 0.035)) return false;
  if (roadDistance(x, y) < 52 + pad) return false;
  for (const l of LANDMARKS) if (Math.hypot(x - l.x, y - l.y) < 105 + pad) return false;
  for (const [hx, hy, hw, hh] of HOUSES) {
    if (Math.abs(x - hx) < hw / 2 + 34 + pad && Math.abs(y - hy) < hh / 2 + 34 + pad) return false;
  }
  return true;
}

function scatter(count, accept) {
  const out = [];
  let guard = count * 60;
  while (out.length < count && guard-- > 0) {
    const x = 240 + rand() * (WORLD.w - 480);
    const y = 120 + rand() * (WORLD.h - 240);
    if (accept(x, y)) out.push({ x, y, s: 0.8 + rand() * 0.55, tone: rand() });
  }
  return out;
}

// Round orchard-and-meadow trees, denser away from the shore.
export const TREES = scatter(150, (x, y) => clearOf(x, y, 6));
// Dark pines crowd Pinewood and the north ridge.
export const PINES = scatter(110, (x, y) =>
  clearOf(x, y, 2) && (Math.hypot(x - 1560, y - 460) < 430 || y < 430));
// Blossom trees near the orchard and village.
export const BLOSSOMS = scatter(15, (x, y) =>
  clearOf(x, y, 4) && (Math.hypot(x - 760, y - 900) < 300 || Math.hypot(x - 1240, y - 1120) < 330));
export const ROCKS = scatter(46, (x, y) => pointInIsland(x, y, 0.01) && roadDistance(x, y) > 44);
export const FLOWERS = scatter(260, (x, y) => pointInIsland(x, y, 0.05) && roadDistance(x, y) > 30);
export const GRASS_TUFTS = scatter(420, (x, y) => pointInIsland(x, y, 0.04));

// Fence runs around two meadows and the orchard edge: [x1,y1,x2,y2].
export const FENCES = [
  [980, 760, 1180, 720], [1180, 720, 1210, 880], [980, 760, 960, 920],
  [560, 760, 560, 1040], [560, 1040, 860, 1060],
  [1720, 980, 1980, 940], [1980, 940, 2010, 1120],
  [640, 1420, 920, 1400], [920, 1400, 940, 1520],
];

// Sheep drift in the west meadow; positions are animated in main.js.
export const SHEEP = Array.from({ length: 9 }, (_, i) => ({
  x: 1010 + (i % 3) * 70 + rand() * 30,
  y: 790 + Math.floor(i / 3) * 55 + rand() * 24,
  phase: rand() * Math.PI * 2,
}));

// Solid circles the courier and cart bump against.
export function colliders() {
  const list = [];
  for (const [hx, hy, hw, hh] of HOUSES) list.push({ x: hx, y: hy + 6, r: Math.max(hw, hh) * 0.46 });
  for (const t of [...TREES, ...PINES, ...BLOSSOMS]) list.push({ x: t.x, y: t.y + 8, r: 13 * t.s });
  for (const r of ROCKS) list.push({ x: r.x, y: r.y, r: 15 * r.s });
  return list;
}
