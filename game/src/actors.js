// Actors: the courier on foot, the pony cart she can drive, villagers and
// sheep. All drawn from above with ground-contact shadows; walk cycles are
// bob, sway and stepping feet rather than floating sprites.

import { groundShadow } from './landmarks.js';

export function drawCourier(ctx, p, time) {
  const moving = p.speedNow > 8;
  const bob = moving ? Math.abs(Math.sin(time * (p.inCart ? 6 : 11))) * 3.2 : Math.sin(time * 2) * 0.8;
  const flip = p.faceX < 0 ? -1 : 1;
  groundShadow(ctx, p.x, p.y + 16, 17, 7);
  ctx.save(); ctx.translate(p.x, p.y - bob); ctx.scale(flip * 1.28, 1.28);
  // Stepping boots.
  if (!p.inCart) {
    const step = moving ? Math.sin(time * 11) * 7 : 0;
    ctx.fillStyle = '#4a3421';
    ctx.beginPath(); ctx.ellipse(-6 + step * 0.4, 17, 5.5, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6 - step * 0.4, 17, 5.5, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Teal cloak, wider at the hem, with a golden trim line.
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.quadraticCurveTo(15, -12, 14, 8);
  ctx.quadraticCurveTo(13, 18, 0, 18);
  ctx.quadraticCurveTo(-13, 18, -14, 8);
  ctx.quadraticCurveTo(-15, -12, 0, -16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e3b959'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-12, 13); ctx.quadraticCurveTo(0, 18, 12, 13); ctx.stroke();
  // Satchel with the day's parcel corner peeking out.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(6, -2, 13, 13);
  ctx.fillStyle = '#f2e3c2'; ctx.fillRect(9, -7, 9, 7);
  ctx.strokeStyle = '#5d4226'; ctx.lineWidth = 2; ctx.strokeRect(6, -2, 13, 13);
  // Arms swinging against the stride.
  const swing = moving ? Math.sin(time * 11) * 5 : 0;
  ctx.strokeStyle = '#285c57'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(-16, 6 + swing); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(11, -6); ctx.lineTo(16, 6 - swing); ctx.stroke();
  // Head under an amber hood, face toward the viewer, scarf trailing.
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(-13, 2); ctx.quadraticCurveTo(-16, -14, 0, -22);
  ctx.quadraticCurveTo(16, -14, 13, 2); ctx.quadraticCurveTo(0, -4, -13, 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(0, -9, 8.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath(); ctx.arc(-3.2, -10, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(3.2, -10, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a86a42'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(0, -6.5, 3.4, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath();
  ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-24, 4 + Math.sin(time * 6) * 2.5, -27, 12);
  ctx.quadraticCurveTo(-16, 12, -8, 8); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawCart(ctx, cart, time, occupied) {
  const { x, y, angle } = cart;
  groundShadow(ctx, x, y + 22, 62, 20);
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(1.14, 1.14);
  // Pony ahead of the shafts, trotting when the cart rolls.
  const trot = cart.speedNow > 8 ? Math.sin(time * 13) * 6 : 0;
  ctx.strokeStyle = '#7a5a38'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(18, -13); ctx.lineTo(52, -9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, 13); ctx.lineTo(52, 9); ctx.stroke();
  ctx.fillStyle = '#b98a5c';
  ctx.beginPath(); ctx.ellipse(74, 0, 27, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath(); ctx.ellipse(70, 0, 15, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f6ead0';
  ctx.beginPath(); ctx.ellipse(70, 0, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a87c50';
  ctx.beginPath(); ctx.ellipse(103, 0, 15, 9.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.ellipse(113, 0, 7, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4226';
  for (const ey of [-7, 7]) {
    ctx.beginPath();
    ctx.moveTo(94, ey); ctx.lineTo(88, ey * 1.7); ctx.lineTo(100, ey * 1.25);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#5d4226';
  ctx.beginPath(); ctx.ellipse(88, -8, 16, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(50, 0, 12, 5, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath(); ctx.arc(108, -4, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 5.5;
  for (const [lx, ly, ph] of [[58, -11, 0], [58, 11, 1], [90, -10, 1], [90, 10, 0]]) {
    const lift = cart.speedNow > 8 ? Math.sin(time * 13 + ph * Math.PI) * 6 : 0;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + lift, ly * 1.45); ctx.stroke();
  }
  void trot;
  // Wheels with spokes, turning with distance travelled.
  for (const wy of [-30, 30]) {
    ctx.save(); ctx.translate(-6, wy);
    ctx.fillStyle = '#5d4226';
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 3.4;
    for (let i = 0; i < 4; i++) {
      const a = cart.wheel + (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -11, Math.sin(a) * -11);
      ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); ctx.stroke();
    }
    ctx.fillStyle = '#6d4a2f';
    ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Wooden bed, striped canopy, cargo and lanterns.
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.roundRect(-46, -27, 78, 54, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(70,44,24,0.7)'; ctx.lineWidth = 3;
  for (const py of [-14, 0, 14]) {
    ctx.beginPath(); ctx.moveTo(-44, py); ctx.lineTo(30, py); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#c94f4f' : '#f6ead0';
    ctx.fillRect(-44 + i * 12.4, -29, 12.4, 58);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.10)'; ctx.fillRect(-44, 6, 74, 23);
  ctx.strokeStyle = '#7a3b34'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.roundRect(-44, -29, 74, 58, 8); ctx.stroke();
  ctx.fillStyle = '#a87c4c'; ctx.fillRect(-40, -20, 20, 17);
  ctx.strokeStyle = 'rgba(90,60,32,0.85)'; ctx.lineWidth = 2.4;
  ctx.strokeRect(-40, -20, 20, 17);
  ctx.fillStyle = '#7fb069';
  ctx.beginPath(); ctx.arc(-28, 14, 10, 0, Math.PI * 2); ctx.fill();
  for (const ly of [-34, 34]) {
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(34, ly, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6d4a2f'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(34, ly, 6.5, 0, Math.PI * 2); ctx.stroke();
  }
  if (occupied) {
    // The courier's hood and shoulders above the bench.
    ctx.fillStyle = '#2e6f6a';
    ctx.beginPath(); ctx.ellipse(22, 0, 13, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath(); ctx.arc(24, 0, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(27, 0, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawVillager(ctx, v, time) {
  const bob = Math.abs(Math.sin(time * 8 + v.phase)) * 2.2;
  groundShadow(ctx, v.x, v.y + 13, 14, 6);
  ctx.save(); ctx.translate(v.x, v.y - bob);
  ctx.fillStyle = v.coat;
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.quadraticCurveTo(12, -9, 11, 7);
  ctx.quadraticCurveTo(10, 15, 0, 15);
  ctx.quadraticCurveTo(-10, 15, -11, 7);
  ctx.quadraticCurveTo(-12, -9, 0, -13);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(0, -11, 7.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4226';
  ctx.beginPath(); ctx.arc(0, -14.5, 7.4, Math.PI, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawSheep(ctx, s, time) {
  const graze = Math.sin(time * 0.9 + s.phase) > 0.2;
  ctx.save(); ctx.translate(s.x, s.y); ctx.scale(0.82, 0.82); ctx.translate(-s.x, -s.y);
  groundShadow(ctx, s.x, s.y + 10, 19, 7);
  ctx.fillStyle = '#f4efe2';
  for (const [dx, dy, r] of [[0, 0, 15], [-11, 4, 11], [11, 4, 11], [-6, -7, 11], [7, -7, 11]]) {
    ctx.beginPath(); ctx.arc(s.x + dx, s.y + dy, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#4a4238';
  ctx.beginPath();
  ctx.ellipse(s.x + 17, s.y + (graze ? 8 : 1), 7.5, 5.8, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4efe2';
  ctx.beginPath(); ctx.arc(s.x + 13, s.y + (graze ? 4 : -3), 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawButterflies(ctx, time, cam) {
  const spots = [[-260, -120], [180, 160], [420, -260], [-480, 240], [60, -380]];
  for (const [ox, oy] of spots) {
    const x = cam.x + 640 + ox + Math.sin(time * 0.7 + ox) * 46;
    const y = cam.y + 360 + oy + Math.cos(time * 0.9 + oy) * 34;
    const flap = Math.abs(Math.sin(time * 14 + ox)) * 0.8 + 0.2;
    ctx.fillStyle = 'rgba(242,167,187,0.9)';
    ctx.beginPath(); ctx.ellipse(x - 5 * flap, y, 6 * flap, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 5 * flap, y, 6 * flap, 4, 0.5, 0, Math.PI * 2); ctx.fill();
  }
}
