// Ambermere Vale — the island's fixed geography: landmarks, roads, houses,
// trees and props. Everything is placed by hand so every frame of the world
// reads as a designed place, and a seeded scatter fills the gaps.

export const WORLD = { w: 2600, h: 1800 };

// The island outline, a hand-shaped blob. Points run clockwise.
export const ISLAND = [
  [330, 620], [380, 430], [560, 300], [820, 215], [1120, 175], [1450, 185],
  [1760, 230], [2050, 320], [2280, 470], [2400, 680], [2380, 920],
  [2260, 1160], [2050, 1360], [1760, 1500], [1420, 1570], [1080, 1560],
  [760, 1500], [520, 1380], [370, 1180], [300, 920],
];

export const LANDMARKS = [
  { id: 'harbor',   name: 'Saltwind Harbor', x: 560,  y: 1280, icon: 'anchor' },
  { id: 'market',   name: 'Market Village',  x: 1240, y: 1120, icon: 'stall' },
  { id: 'windmill', name: 'Windmill Hill',   x: 900,  y: 520,  icon: 'mill' },
  { id: 'lighthouse', name: 'Gullspire Light', x: 2210, y: 560, icon: 'light' },
  { id: 'shrine',   name: 'Ember Shrine',    x: 1980, y: 1180, icon: 'shrine' },
  { id: 'pinewood', name: 'Pinewood Camp',   x: 1560, y: 460,  icon: 'pine' },
  { id: 'orchard',  name: 'Honey Orchard',   x: 760,  y: 900,  icon: 'apple' },
  { id: 'beach',    name: 'Shellshore',      x: 1520, y: 1430, icon: 'shell' },
];
export const landmark = (id) => LANDMARKS.find((l) => l.id === id);

// Roads join the landmarks; the route line the player follows is drawn over
// these, so choosing the road is always the fast, readable choice.
export const ROADS = [
  ['harbor', 'market'], ['market', 'orchard'], ['orchard', 'windmill'],
  ['windmill', 'pinewood'], ['pinewood', 'lighthouse'], ['market', 'beach'],
  ['beach', 'shrine'], ['shrine', 'lighthouse'], ['market', 'shrine'],
  ['orchard', 'harbor'],
];

// Houses: x, y, w, h, roof colour, wall colour. Village first, then harbor,
// then scattered farmsteads.
export const HOUSES = [
  // Market Village ring around the square
  [1120, 980, 92, 70, '#b5533c', '#f2e3c2'], [1265, 965, 84, 66, '#c96f3b', '#f6ead0'],
  [1405, 990, 90, 68, '#a84a3a', '#efe0bd'], [1095, 1140, 80, 64, '#c96f3b', '#f6ead0'],
  [1415, 1155, 86, 66, '#b5533c', '#f2e3c2'], [1160, 1285, 88, 66, '#9c5a34', '#f0e2c4'],
  [1330, 1295, 82, 62, '#b5533c', '#f6ead0'],
  // Saltwind Harbor
  [430, 1130, 84, 64, '#4f7d8c', '#eef0e2'], [575, 1115, 78, 60, '#b5533c', '#f2e3c2'],
  [700, 1180, 80, 62, '#c96f3b', '#f6ead0'], [470, 1330, 76, 58, '#7a6a4f', '#efe0bd'],
  // Farmsteads and camps
  [820, 820, 80, 60, '#9c5a34', '#f0e2c4'], [660, 980, 72, 56, '#b5533c', '#f2e3c2'],
  [1500, 560, 78, 58, '#6d7f4a', '#eef0e2'], [1660, 380, 70, 54, '#9c5a34', '#f0e2c4'],
  [1860, 1050, 76, 58, '#7a5a7d', '#f2e3c2'], [2100, 1300, 80, 60, '#b5533c', '#f6ead0'],
  [1020, 380, 72, 54, '#c96f3b', '#f2e3c2'],
];

// Market stalls with striped awnings around the village square.
export const STALLS = [
  [1195, 1060, '#c94f4f', '#f6ead0'], [1310, 1052, '#3f7d6b', '#f6ead0'],
  [1200, 1195, '#d9a441', '#8c4a2f'], [1315, 1200, '#4f6d9c', '#f6ead0'],
  [1255, 1130, '#8c4a6b', '#f6ead0'],
];

// Beacons the courier lights in task three.
export const BEACONS = [
  { x: 700, y: 640, name: 'West Beacon' },
  { x: 1740, y: 760, name: 'Middle Beacon' },
  { x: 2050, y: 1420, name: 'South Beacon' },
];

// Shells scattered along Shellshore for task two.
export const SHELLS = [
  [1360, 1470], [1455, 1505], [1540, 1460], [1630, 1500], [1715, 1455],
];

// Herbs in Pinewood for task five.
export const HERBS = [
  [1460, 420], [1565, 360], [1650, 480], [1490, 545],
];

// Villagers who wander their home patch and greet the courier.
export const VILLAGERS = [
  { x: 1240, y: 1100, r: 130, coat: '#c94f4f', name: 'Mira the baker' },
  { x: 1300, y: 1170, r: 110, coat: '#3f7d6b', name: 'Old Tam' },
  { x: 560, y: 1220, r: 120, coat: '#4f6d9c', name: 'Fisher June' },
  { x: 900, y: 600, r: 90, coat: '#d9a441', name: 'Miller Pip' },
  { x: 1980, y: 1240, r: 90, coat: '#8c4a6b', name: 'Keeper Sella' },
  { x: 760, y: 950, r: 100, coat: '#6d7f4a', name: 'Orchard Wren' },
];

// A tiny deterministic RNG so the scatter is the same island every visit.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function pointInIsland(x, y, shrink = 0) {
  // Ray cast against the outline, optionally pulled toward the centroid.
  const cx = 1350, cy = 890;
  const pts = ISLAND.map(([px, py]) => [
    px + (cx - px) * shrink, py + (cy - py) * shrink,
  ]);
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

export function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  const ex = ax + t * dx - px, ey = ay + t * dy - py;
  return Math.hypot(ex, ey);
}

export function roadDistance(x, y) {
  let best = 1e9;
  for (const [a, b] of ROADS) {
    const A = landmark(a), B = landmark(b);
    // Roads bow through a midpoint so they curve like worn tracks.
    const mx = (A.x + B.x) / 2 + (B.y - A.y) * 0.08;
    const my = (A.y + B.y) / 2 - (B.x - A.x) * 0.08;
    best = Math.min(best,
      distanceToSegment(x, y, A.x, A.y, mx, my),
      distanceToSegment(x, y, mx, my, B.x, B.y));
  }
  return best;
}

export function roadMidpoint(a, b) {
  const A = landmark(a), B = landmark(b);
  return [(A.x + B.x) / 2 + (B.y - A.y) * 0.08, (A.y + B.y) / 2 - (B.x - A.x) * 0.08];
}
