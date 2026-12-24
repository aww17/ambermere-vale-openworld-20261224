// Landmark and prop drawing, all top-down: roofs seen from above, tree
// canopies as clustered discs, ground-contact shadows only — nothing floats
// and there is no horizon anywhere in Ambermere Vale.

import { HOUSES, STALLS, BEACONS, landmark } from './world-data.js';
import { TREES, PINES, BLOSSOMS, ROCKS, FENCES } from './props.js';

export function groundShadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(46,64,38,0.28)';
  ctx.beginPath(); ctx.ellipse(x + rx * 0.35, y + ry * 0.55, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawHouse(ctx, [x, y, w, h, roof, wall]) {
  groundShadow(ctx, x, y + h * 0.28, w * 0.58, h * 0.34);
  ctx.fillStyle = wall;
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 7); ctx.fill();
  // Roof from above: two slopes meeting at a ridge, tiled lines across.
  ctx.fillStyle = roof;
  roundRect(ctx, x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.fillRect(x - w / 2 + 4, y - h / 2 + 4, w - 8, (h - 8) / 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.20)'; ctx.lineWidth = 2;
  for (let ty = y - h / 2 + 14; ty < y + h / 2 - 6; ty += 11) {
    ctx.beginPath(); ctx.moveTo(x - w / 2 + 7, ty); ctx.lineTo(x + w / 2 - 7, ty); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(60,32,20,0.75)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - w / 2 + 8, y); ctx.lineTo(x + w / 2 - 8, y); ctx.stroke();
  // Eave shadow on the south wall and a door awning.
  ctx.fillStyle = 'rgba(90,60,32,0.35)';
  ctx.fillRect(x - w / 2 + 4, y + h / 2 - 12, w - 8, 5);
  ctx.fillStyle = '#3f7d6b';
  ctx.beginPath();
  ctx.moveTo(x - 15, y + h / 2 - 2); ctx.lineTo(x + 15, y + h / 2 - 2);
  ctx.lineTo(x + 10, y + h / 2 + 9); ctx.lineTo(x - 10, y + h / 2 + 9);
  ctx.closePath(); ctx.fill();
  // Chimney and a warm window glow on the south wall.
  ctx.fillStyle = '#8a7a68'; ctx.fillRect(x + w * 0.24, y - h * 0.34, 13, 13);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + w * 0.24, y - h * 0.34, 13, 5);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x - 16, y + h / 2 - 7, 11, 6); ctx.fillRect(x + 8, y + h / 2 - 7, 11, 6);
  ctx.fillStyle = '#6d4a2f'; ctx.fillRect(x - 6, y + h / 2 - 8, 12, 8);
}

export function drawStall(ctx, [x, y, stripe, cloth]) {
  groundShadow(ctx, x, y + 16, 42, 18);
  ctx.fillStyle = '#7a5a38'; roundRect(ctx, x - 36, y - 24, 72, 48, 5); ctx.fill();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? stripe : cloth;
    ctx.fillRect(x - 38 + i * 13, y - 27, 13, 54);
  }
  ctx.strokeStyle = 'rgba(70,44,24,0.7)'; ctx.lineWidth = 3;
  roundRect(ctx, x - 38, y - 27, 76, 54, 5); ctx.stroke();
  // Goods peeking at the front edge: fruit and bread dots.
  const goods = ['#e2574c', '#f2a541', '#7fb069', '#e8c872'];
  goods.forEach((g, i) => {
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x - 24 + i * 16, y + 30, 6.5, 0, Math.PI * 2); ctx.fill();
  });
}

export function drawTree(ctx, t, kind) {
  const { x, y, tone } = t;
  const s = t.s * 0.8;
  groundShadow(ctx, x, y + 10 * s, 30 * s, 13 * s);
  ctx.fillStyle = '#6d4a2f';
  ctx.beginPath(); ctx.arc(x, y + 8 * s, 5.5 * s, 0, Math.PI * 2); ctx.fill();
  if (kind === 'pine') {
    const greens = ['#2f5d3a', '#386b42', '#417a4a'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = greens[i];
      ctx.beginPath();
      ctx.arc(x, y - i * 7 * s, (30 - i * 7) * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.arc(x - 8 * s, y - 18 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const base = kind === 'blossom'
    ? ['#e5b3c6', '#efc6d4', '#f6dce6']
    : tone > 0.72 ? ['#c97b3d', '#dd9148', '#eda95e']
    : ['#4e7d3a', '#5d9046', '#71a855'];
  const puffs = [[0, 0, 30], [-19, 9, 21], [19, 9, 21], [-11, -15, 20], [13, -13, 19], [0, -4, 22]];
  puffs.forEach(([dx, dy, r], i) => {
    ctx.fillStyle = base[Math.min(2, Math.floor(i / 2))];
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = 'rgba(255,255,230,0.20)';
  ctx.beginPath(); ctx.arc(x - 10 * s, y - 14 * s, 12 * s, 0, Math.PI * 2); ctx.fill();
  if (kind === 'blossom') {
    ctx.fillStyle = '#d94f6a';
    for (const [dx, dy] of [[-14, 2], [8, -12], [16, 10], [-4, 14]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, 2.7 * s, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawRock(ctx, r) {
  groundShadow(ctx, r.x, r.y + 6, 20 * r.s, 9 * r.s);
  ctx.fillStyle = '#9aa0a3';
  ctx.beginPath();
  ctx.moveTo(r.x - 18 * r.s, r.y + 8 * r.s);
  ctx.lineTo(r.x - 8 * r.s, r.y - 12 * r.s);
  ctx.lineTo(r.x + 9 * r.s, r.y - 15 * r.s);
  ctx.lineTo(r.x + 19 * r.s, r.y + 6 * r.s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b7bcbe';
  ctx.beginPath();
  ctx.moveTo(r.x - 8 * r.s, r.y - 12 * r.s);
  ctx.lineTo(r.x + 9 * r.s, r.y - 15 * r.s);
  ctx.lineTo(r.x + 4 * r.s, r.y - 2 * r.s);
  ctx.closePath(); ctx.fill();
}

export function drawFences(ctx) {
  ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of FENCES) {
    const len = Math.hypot(x2 - x1, y2 - y1), steps = Math.floor(len / 34);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.fillStyle = '#6d5133';
    for (let i = 0; i <= steps; i++) {
      const x = x1 + (x2 - x1) * (i / steps), y = y1 + (y2 - y1) * (i / steps);
      ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawWindmill(ctx, time) {
  const { x, y } = landmark('windmill');
  groundShadow(ctx, x, y + 30, 78, 30);
  ctx.fillStyle = '#d9c9a3';
  ctx.beginPath(); ctx.arc(x, y, 76, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.beginPath(); ctx.arc(x, y, 52, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(150,128,90,0.6)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#b5533c';
  ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.arc(x - 10, y - 12, 18, 0, Math.PI * 2); ctx.fill();
  // Four lattice sails turning slowly in the plane of the hilltop.
  ctx.save(); ctx.translate(x, y); ctx.rotate(time * 0.22);
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate((i * Math.PI) / 2);
    ctx.fillStyle = 'rgba(250,244,224,0.94)';
    ctx.beginPath();
    ctx.moveTo(6, -4); ctx.lineTo(94, -16); ctx.lineTo(94, 12); ctx.lineTo(6, 6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.lineWidth = 2;
    for (const fx of [30, 52, 74]) {
      ctx.beginPath(); ctx.moveTo(fx, -11); ctx.lineTo(fx, 10); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = '#6d4a2f';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawLighthouse(ctx, time, lit) {
  const { x, y } = landmark('lighthouse');
  groundShadow(ctx, x, y + 34, 72, 28);
  ctx.fillStyle = '#d9c9a3';
  ctx.beginPath(); ctx.arc(x, y, 68, 0, Math.PI * 2); ctx.fill();
  // Rotating light wedge sweeping the sea, drawn on the ground plane.
  if (lit) {
    const a = time * 0.45;
    const grad = ctx.createRadialGradient(x, y, 30, x, y, 430);
    grad.addColorStop(0, 'rgba(255,224,138,0.75)');
    grad.addColorStop(0.7, 'rgba(255,224,138,0.34)');
    grad.addColorStop(1, 'rgba(255,224,138,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.arc(x, y, 460, a - 0.25, a + 0.25); ctx.closePath(); ctx.fill();
  }
  const rings = [[54, '#f6ead0'], [46, '#c94f4f'], [38, '#f6ead0'], [30, '#c94f4f'], [22, '#f6ead0']];
  for (const [r, col] of rings) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = lit ? '#ffe08a' : '#5a6a72';
  ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3c4a50'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.stroke();
}

export function drawShrine(ctx, time, rung) {
  const { x, y } = landmark('shrine');
  groundShadow(ctx, x, y + 26, 84, 30);
  ctx.fillStyle = '#cfc4ae';
  ctx.beginPath(); ctx.arc(x, y, 92, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(120,104,80,0.55)'; ctx.lineWidth = 3;
  for (const r of [58, 80]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  }
  // Standing stones around a bell frame with ember crystals.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    const sx = x + Math.cos(a) * 74, sy = y + Math.sin(a) * 74;
    ctx.fillStyle = '#8f969a';
    roundRect(ctx, sx - 11, sy - 16, 22, 32, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(sx - 11, sy - 16, 22, 9);
  }
  ctx.strokeStyle = '#6d4a2f'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 34, y + 26); ctx.lineTo(x - 34, y - 30);
  ctx.moveTo(x + 34, y + 26); ctx.lineTo(x + 34, y - 30);
  ctx.moveTo(x - 44, y - 30); ctx.lineTo(x + 44, y - 30); ctx.stroke();
  const swing = rung ? Math.sin(time * 5) * 0.35 : Math.sin(time * 0.8) * 0.05;
  ctx.save(); ctx.translate(x, y - 30); ctx.rotate(swing);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(-17, 34); ctx.quadraticCurveTo(-15, 6, 0, 2);
  ctx.quadraticCurveTo(15, 6, 17, 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b9822e'; ctx.fillRect(-19, 32, 38, 7);
  ctx.restore();
  const glow = 0.55 + Math.sin(time * 2.4) * 0.2;
  for (const [dx, dy] of [[-52, 34], [52, 34], [0, 52]]) {
    ctx.fillStyle = `rgba(255,140,66,${glow})`;
    ctx.beginPath();
    ctx.moveTo(x + dx, y + dy - 16); ctx.lineTo(x + dx + 9, y + dy + 8);
    ctx.lineTo(x + dx - 9, y + dy + 8); ctx.closePath(); ctx.fill();
  }
}

export function drawHarbor(ctx, time) {
  const boats = [
    [330, 1430, 0.7, '#c94f4f'], [430, 1520, 0.35, '#3f7d6b'],
    [255, 1320, 1.1, '#d9a441'], [620, 1470, -0.4, '#4f6d9c'],
  ];
  for (const [x, y, ang, hull] of boats) {
    const bob = Math.sin(time * 1.3 + x) * 3;
    ctx.save(); ctx.translate(x, y + bob); ctx.rotate(ang);
    ctx.fillStyle = 'rgba(20,60,80,0.30)';
    ctx.beginPath(); ctx.ellipse(6, 10, 62, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(-58, 0); ctx.quadraticCurveTo(-30, -24, 34, -20);
    ctx.quadraticCurveTo(62, -8, 66, 0); ctx.quadraticCurveTo(62, 8, 34, 20);
    ctx.quadraticCurveTo(-30, 24, -58, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath(); ctx.ellipse(2, 0, 44, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6d4a2f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-6, -34); ctx.stroke();
    ctx.fillStyle = 'rgba(250,244,224,0.95)';
    ctx.beginPath();
    ctx.moveTo(-4, -34); ctx.lineTo(30, -4); ctx.lineTo(-4, -4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Crates and barrels on the quay.
  const crates = [[640, 1260], [676, 1284], [610, 1300], [700, 1240], [520, 1180]];
  for (const [x, y] of crates) {
    groundShadow(ctx, x, y + 10, 22, 9);
    ctx.fillStyle = '#a87c4c'; roundRect(ctx, x - 17, y - 17, 34, 34, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,32,0.8)'; ctx.lineWidth = 3;
    ctx.strokeRect(x - 17, y - 17, 34, 34);
    ctx.beginPath(); ctx.moveTo(x - 17, y - 17); ctx.lineTo(x + 17, y + 17);
    ctx.moveTo(x + 17, y - 17); ctx.lineTo(x - 17, y + 17); ctx.stroke();
  }
  for (const [x, y] of [[586, 1330], [622, 1352], [486, 1216]]) {
    groundShadow(ctx, x, y + 8, 17, 8);
    ctx.fillStyle = '#8a6844';
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5d4226'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
  }
}

export function drawCampAndOrchard(ctx, time) {
  const camp = landmark('pinewood');
  for (const [dx, dy, col] of [[-70, 40, '#c96f3b'], [60, 66, '#3f7d6b'], [10, -78, '#d9a441']]) {
    const x = camp.x + dx, y = camp.y + dy;
    groundShadow(ctx, x, y + 18, 46, 17);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - 44, y + 26); ctx.lineTo(x, y - 34); ctx.lineTo(x + 44, y + 26);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.moveTo(x, y - 34); ctx.lineTo(x + 44, y + 26); ctx.lineTo(x, y + 26);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a3421';
    ctx.beginPath();
    ctx.moveTo(x - 11, y + 26); ctx.lineTo(x, y + 2); ctx.lineTo(x + 11, y + 26);
    ctx.closePath(); ctx.fill();
  }
  // Campfire with a breathing glow.
  const fx = camp.x, fy = camp.y + 30;
  const glow = ctx.createRadialGradient(fx, fy, 4, fx, fy, 70);
  glow.addColorStop(0, 'rgba(255,170,70,0.55)'); glow.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(fx, fy, 70, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6d4a2f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const a of [0.4, 2.2, 4.1]) {
    ctx.beginPath();
    ctx.moveTo(fx + Math.cos(a) * 20, fy + Math.sin(a) * 12);
    ctx.lineTo(fx - Math.cos(a) * 20, fy - Math.sin(a) * 12); ctx.stroke();
  }
  const flick = Math.sin(time * 9) * 3;
  ctx.fillStyle = '#f28c3c';
  ctx.beginPath(); ctx.ellipse(fx, fy - 8, 11, 17 + flick, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.ellipse(fx, fy - 5, 6, 10 + flick * 0.6, 0, 0, Math.PI * 2); ctx.fill();

  // Orchard rows: neat blossom lines with honey hives between.
  const orch = landmark('orchard');
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4; i++) {
      drawTree(ctx, {
        x: orch.x - 150 + i * 92, y: orch.y - 120 + row * 86,
        s: 0.92, tone: 0.4,
      }, 'blossom');
    }
  }
  for (const [dx, dy] of [[-60, 96], [40, 110], [130, 88]]) {
    const x = orch.x + dx, y = orch.y + dy;
    groundShadow(ctx, x, y + 10, 20, 8);
    ctx.fillStyle = '#e3b959'; roundRect(ctx, x - 15, y - 15, 30, 30, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(150,110,40,0.8)'; ctx.lineWidth = 3;
    for (const oy of [-6, 3, 12]) {
      ctx.beginPath(); ctx.moveTo(x - 15, y + oy); ctx.lineTo(x + 15, y + oy); ctx.stroke();
    }
  }
}

export function drawBeacon(ctx, beacon, lit, time) {
  const { x, y } = beacon;
  groundShadow(ctx, x, y + 16, 34, 14);
  ctx.fillStyle = '#8f969a';
  ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#aab1b5';
  ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 95);
    glow.addColorStop(0, 'rgba(255,190,80,0.65)'); glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 95, 0, Math.PI * 2); ctx.fill();
    const flick = Math.sin(time * 8 + x) * 3;
    ctx.fillStyle = '#f28c3c';
    ctx.beginPath(); ctx.ellipse(x, y - 6, 13, 20 + flick, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath(); ctx.ellipse(x, y - 3, 7, 12 + flick * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#7d8489';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 24, y + Math.sin(a) * 15, 6.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#5d4226'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const a of [0.3, 2.4, 4.4]) {
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 15, y + Math.sin(a) * 9);
      ctx.lineTo(x - Math.cos(a) * 15, y - Math.sin(a) * 9); ctx.stroke();
    }
  }
}

// Everything solid, y-sorted with the actors by the caller through entries.
export function worldDrawables(state, time) {
  const list = [];
  for (const h of HOUSES) list.push({ y: h[1] + h[3] / 2, draw: (ctx) => drawHouse(ctx, h) });
  for (const s of STALLS) list.push({ y: s[1] + 30, draw: (ctx) => drawStall(ctx, s) });
  for (const t of TREES) list.push({ y: t.y + 16 * t.s, draw: (ctx) => drawTree(ctx, t, 'tree') });
  for (const t of PINES) list.push({ y: t.y + 16 * t.s, draw: (ctx) => drawTree(ctx, t, 'pine') });
  for (const t of BLOSSOMS) list.push({ y: t.y + 16 * t.s, draw: (ctx) => drawTree(ctx, t, 'blossom') });
  for (const r of ROCKS) list.push({ y: r.y + 10, draw: (ctx) => drawRock(ctx, r) });
  BEACONS.forEach((b, i) => list.push({
    y: b.y + 24, draw: (ctx) => drawBeacon(ctx, b, state.beaconsLit[i], time),
  }));
  const mill = landmark('windmill'), light = landmark('lighthouse'), shrine = landmark('shrine');
  list.push({ y: mill.y + 60, draw: (ctx) => drawWindmill(ctx, time) });
  list.push({ y: light.y + 60, draw: (ctx) => drawLighthouse(ctx, time, state.lighthouseLit) });
  list.push({ y: shrine.y + 70, draw: (ctx) => drawShrine(ctx, time, state.bellRung) });
  list.push({ y: 1500, draw: (ctx) => drawHarbor(ctx, time) });
  list.push({ y: 640, draw: (ctx) => drawCampAndOrchard(ctx, time) });
  return list;
}
