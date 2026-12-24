// Terrain: the whole island is pre-rendered once to an offscreen canvas —
// sea, sand, meadow, fields, forest floor, roads, square and dock — so the
// per-frame cost is one drawImage and the art can be as dense as we like.

import {
  WORLD, ISLAND, ROADS, landmark, roadMidpoint, seededRandom,
} from './world-data.js';
import { FLOWERS, GRASS_TUFTS } from './props.js';

function islandPath(ctx, shrink) {
  const cx = 1350, cy = 890;
  const pts = ISLAND.map(([x, y]) => [x + (cx - x) * shrink, y + (cy - y) * shrink]);
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    const [nx, ny] = pts[(i + 1) % pts.length];
    const mx = (x + nx) / 2, my = (y + ny) / 2;
    if (i === 0) ctx.moveTo(mx, my);
    else {
      const [px, py] = pts[i];
      ctx.quadraticCurveTo(px, py, mx, my);
    }
  });
  ctx.closePath();
}

function blob(ctx, x, y, rx, ry, color, rand) {
  ctx.fillStyle = color;
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const wob = 0.8 + rand() * 0.36;
    pts.push([x + Math.cos(a) * rx * wob, y + Math.sin(a) * ry * wob]);
  }
  ctx.beginPath();
  pts.forEach(([px, py], i) => {
    const [nx, ny] = pts[(i + 1) % pts.length];
    const mx = (px + nx) / 2, my = (py + ny) / 2;
    if (i === 0) ctx.moveTo(mx, my);
    else ctx.quadraticCurveTo(px, py, mx, my);
  });
  ctx.closePath();
  ctx.fill();
}

export function renderTerrain() {
  const c = document.createElement('canvas');
  c.width = WORLD.w; c.height = WORLD.h;
  const ctx = c.getContext('2d');
  const rand = seededRandom(777);

  // Sea: deep teal falling to turquoise at the shore, with wave flecks.
  const sea = ctx.createRadialGradient(1350, 890, 500, 1350, 890, 1750);
  sea.addColorStop(0, '#3d9db5'); sea.addColorStop(0.55, '#2b7f9c'); sea.addColorStop(1, '#1d5f7d');
  ctx.fillStyle = sea; ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 520; i++) {
    const x = rand() * WORLD.w, y = rand() * WORLD.h, len = 16 + rand() * 34;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 5 - rand() * 5, x + len, y); ctx.stroke();
  }

  // Foam rim, then sand, then grass — three nested island shapes.
  islandPath(ctx, -0.018); ctx.fillStyle = 'rgba(255,252,240,0.85)'; ctx.fill();
  islandPath(ctx, 0); ctx.fillStyle = '#ecd29a'; ctx.fill();
  islandPath(ctx, 0.045); ctx.fillStyle = '#8fbf62'; ctx.fill();

  ctx.save();
  islandPath(ctx, 0.045); ctx.clip();
  // Meadow patchwork in one golden-green family.
  const greens = ['#86b85a', '#9cc76d', '#7cab52', '#a5cf78', '#93c064'];
  for (let i = 0; i < 130; i++) {
    blob(ctx, 300 + rand() * 2000, 180 + rand() * 1440,
      90 + rand() * 230, 60 + rand() * 150, greens[i % greens.length], rand);
  }
  // Forest floor under Pinewood and the north ridge.
  for (let i = 0; i < 26; i++) {
    blob(ctx, 1560 + (rand() - 0.5) * 760, 460 + (rand() - 0.5) * 560,
      120 + rand() * 170, 80 + rand() * 110, i % 2 ? '#5d8a4c' : '#527e43', rand);
  }
  for (let i = 0; i < 14; i++) {
    blob(ctx, 700 + rand() * 1300, 240 + rand() * 220, 130, 70, '#5d8a4c', rand);
  }
  // Ploughed and wheat fields near Windmill Hill and the orchard.
  const field = (x, y, w, h, ang, base, stripe) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = base; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = stripe; ctx.lineWidth = 5;
    for (let fx = -w / 2 + 14; fx < w / 2; fx += 32) {
      ctx.beginPath(); ctx.moveTo(fx, -h / 2); ctx.lineTo(fx, h / 2); ctx.stroke();
    }
    ctx.restore();
  };
  field(700, 430, 340, 210, -0.18, '#e3b959', 'rgba(176,128,44,0.55)');
  field(1120, 620, 300, 190, 0.12, '#cdb071', 'rgba(160,128,72,0.38)');
  field(620, 1120, 260, 170, 0.3, '#e3b959', 'rgba(176,128,44,0.5)');
  field(1820, 1330, 320, 200, -0.1, '#c9a24e', 'rgba(150,110,40,0.55)');
  // A pond in the east meadow with a reed rim.
  blob(ctx, 1830, 880, 150, 92, '#4fa8bf', rand);
  blob(ctx, 1830, 880, 128, 76, '#63bcd2', rand);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const x = 1740 + rand() * 180, y = 845 + rand() * 70;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22 + rand() * 20, y); ctx.stroke();
  }
  ctx.restore();

  // Roads: pale worn tracks with a darker edge, bowed between landmarks.
  for (const pass of [[46, '#c8a76a'], [38, '#e0c48c'], [30, '#ecd6a4']]) {
    ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [a, b] of ROADS) {
      const A = landmark(a), B = landmark(b), [mx, my] = roadMidpoint(a, b);
      ctx.beginPath(); ctx.moveTo(A.x, A.y);
      ctx.quadraticCurveTo(mx, my, B.x, B.y); ctx.stroke();
    }
  }
  // Wheel ruts down the middle of every road.
  ctx.strokeStyle = 'rgba(160,124,72,0.35)'; ctx.lineWidth = 3; ctx.setLineDash([16, 22]);
  for (const [a, b] of ROADS) {
    const A = landmark(a), B = landmark(b), [mx, my] = roadMidpoint(a, b);
    ctx.beginPath(); ctx.moveTo(A.x, A.y);
    ctx.quadraticCurveTo(mx, my, B.x, B.y); ctx.stroke();
  }
  ctx.setLineDash([]);

  // Village square: cobbled disc with a fountain ring.
  ctx.fillStyle = '#d9c9a3';
  ctx.beginPath(); ctx.arc(1255, 1125, 118, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(150,128,90,0.5)'; ctx.lineWidth = 3;
  for (const r of [42, 72, 100]) {
    ctx.beginPath(); ctx.arc(1255, 1125, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#63bcd2';
  ctx.beginPath(); ctx.arc(1255, 1125, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8f6f8';
  ctx.beginPath(); ctx.arc(1255, 1125, 12, 0, Math.PI * 2); ctx.fill();

  // Harbor dock reaching into the water, planks and posts.
  ctx.save(); ctx.translate(455, 1345); ctx.rotate(0.62);
  ctx.fillStyle = '#8a6844'; ctx.fillRect(-190, -26, 300, 52);
  ctx.strokeStyle = 'rgba(70,48,28,0.65)'; ctx.lineWidth = 3;
  for (let x = -190; x < 110; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, -26); ctx.lineTo(x, 26); ctx.stroke();
  }
  ctx.fillStyle = '#6d5133';
  for (const [x, y] of [[-180, -32], [-180, 26], [-90, -32], [-90, 26], [0, -32], [0, 26], [95, -32], [95, 26]]) {
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Grass tufts and flower flecks for ground texture.
  ctx.strokeStyle = 'rgba(70,120,52,0.55)'; ctx.lineWidth = 2.4;
  for (const g of GRASS_TUFTS) {
    ctx.beginPath();
    ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - 4, g.y - 9 * g.s);
    ctx.moveTo(g.x + 4, g.y); ctx.lineTo(g.x + 7, g.y - 8 * g.s);
    ctx.stroke();
  }
  const petal = ['#f6e27a', '#f2a7bb', '#ffffff', '#e88ca0'];
  FLOWERS.forEach((f, i) => {
    ctx.fillStyle = petal[i % petal.length];
    ctx.beginPath(); ctx.arc(f.x, f.y, 3.4 * f.s, 0, Math.PI * 2); ctx.fill();
  });

  return c;
}
