// HUD, minimap, full island map, start and festival screens. Panels are
// warm parchment with dark ink so text stays readable shrunk to a thumbnail.

import { WORLD, ISLAND, LANDMARKS, ROADS, landmark, roadMidpoint } from './world-data.js';
import { TASKS, progressLabel, nearestStep } from './tasks.js';

export const VIEW = { w: 1280, h: 720 };

function panel(ctx, x, y, w, h, alpha = 0.93) {
  ctx.save();
  ctx.fillStyle = `rgba(43,32,22,${alpha * 0.35})`;
  ctx.beginPath(); ctx.roundRect(x + 3, y + 5, w, h, 14); ctx.fill();
  ctx.fillStyle = `rgba(250,241,220,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(122,90,56,0.85)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy); line = word; yy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

// Landmark name pills in the world itself, so screenshots name the places.
export function drawLandmarkLabels(ctx, cam) {
  ctx.save();
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const l of LANDMARKS) {
    const cx = l.x - cam.x, cy = l.y - cam.y;
    if (cx < 90 || cx > VIEW.w - 90 || cy < 70 || cy > VIEW.h - 110) continue;
    const w0 = ctx.measureText(l.name).width + 30;
    const x = cx;
    let y = cy - 112;
    // Labels that would hide under a HUD panel drop below their landmark.
    if (y < 64 || (y < 150 && x - w0 / 2 < 445) || (y < 285 && x + w0 / 2 > 938)) {
      y = cy + 104;
    }
    if (y > VIEW.h - 70) continue;
    const w = w0;
    ctx.fillStyle = 'rgba(43,32,22,0.55)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 16, w, 32, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,180,0.75)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(l.name, x, y + 1);
  }
  ctx.restore();
}

export function drawObjective(ctx, state) {
  const task = TASKS[state.taskIndex];
  panel(ctx, 18, 16, 408, 118);
  ctx.save();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#8c5a1d';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(task ? `TASK ${state.taskIndex + 1} OF 6 · ${task.giver.toUpperCase()}` : 'AMBERMERE VALE', 38, 46);
  ctx.fillStyle = '#3a2a1c';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(task ? task.title : 'The Festival Has Begun', 38, 76);
  ctx.font = '17.5px Georgia, serif';
  ctx.fillStyle = '#5d4630';
  wrapText(ctx, progressLabel(state), 38, 103, 372, 21);
  // Six task pips along the panel foot.
  for (let i = 0; i < 6; i++) {
    const x = 44 + i * 30, y = 122;
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < state.taskIndex ? '#7fb069'
      : i === state.taskIndex ? '#e8a33d' : 'rgba(122,90,56,0.3)';
    ctx.fill();
    if (i === state.taskIndex) {
      ctx.strokeStyle = '#8c5a1d'; ctx.lineWidth = 2.4; ctx.stroke();
    }
  }
  const near = nearestStep(state);
  if (near) {
    const d = Math.round(Math.hypot(near.x - state.player.x, near.y - state.player.y) / 10);
    ctx.fillStyle = '#8c5a1d';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${d} m away`, 408, 128);
  }
  ctx.restore();
}

function islandOnMap(ctx, ox, oy, scale, shrink = 0) {
  ctx.beginPath();
  ISLAND.forEach(([x, y], i) => {
    const sx = x + (1350 - x) * shrink, sy = y + (890 - y) * shrink;
    const px = ox + sx * scale, py = oy + sy * scale;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.closePath();
}

function mapBase(ctx, ox, oy, scale, detailed) {
  ctx.fillStyle = '#2b7f9c';
  ctx.fillRect(ox, oy, WORLD.w * scale, WORLD.h * scale);
  islandOnMap(ctx, ox, oy, scale);
  ctx.fillStyle = '#ecd29a'; ctx.fill();
  islandOnMap(ctx, ox, oy, scale, 0.045);
  ctx.fillStyle = '#8fbf62'; ctx.fill();
  ctx.strokeStyle = '#e0c48c'; ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2, 26 * scale);
  for (const [a, b] of ROADS) {
    const A = landmark(a), B = landmark(b), [mx, my] = roadMidpoint(a, b);
    ctx.beginPath();
    ctx.moveTo(ox + A.x * scale, oy + A.y * scale);
    ctx.quadraticCurveTo(ox + mx * scale, oy + my * scale, ox + B.x * scale, oy + B.y * scale);
    ctx.stroke();
  }
  if (detailed) {
    ctx.fillStyle = '#5d8a4c';
    ctx.beginPath();
    ctx.ellipse(ox + 1560 * scale, oy + 460 * scale, 300 * scale, 210 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#63bcd2';
    ctx.beginPath();
    ctx.ellipse(ox + 1830 * scale, oy + 880 * scale, 140 * scale, 86 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

const ICON_GLYPH = {
  anchor: '⚓', stall: '⌂', mill: '✳', light: '☀',
  shrine: '♨', pine: '♣', apple: '❀', shell: '◠',
};

export function drawMinimap(ctx, state) {
  const mw = 300, mh = 208, x = VIEW.w - mw - 18, y = 16;
  panel(ctx, x - 8, y - 8, mw + 16, mh + 40);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, mw, mh, 9); ctx.clip();
  const scale = mw / WORLD.w;
  mapBase(ctx, x, y, scale, false);
  // Route to the active target.
  const near = nearestStep(state);
  if (near) {
    ctx.strokeStyle = '#e8a33d'; ctx.lineWidth = 3.4;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(x + state.player.x * scale, y + state.player.y * scale);
    ctx.lineTo(x + near.x * scale, y + near.y * scale);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath(); ctx.arc(x + near.x * scale, y + near.y * scale, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('!', x + near.x * scale, y + near.y * scale + 4);
  }
  for (const l of LANDMARKS) {
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.arc(x + l.x * scale, y + l.y * scale, 5.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a5a38'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  // Cart marker, then the courier as a bold arrow.
  ctx.fillStyle = '#c94f4f';
  ctx.fillRect(x + state.cart.x * scale - 4.5, y + state.cart.y * scale - 4.5, 9, 9);
  const px = x + state.player.x * scale, py = y + state.player.y * scale;
  ctx.save(); ctx.translate(px, py); ctx.rotate(state.player.angle);
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(11, 0); ctx.lineTo(-8, -7.5); ctx.lineTo(-4, 0); ctx.lineTo(-8, 7.5);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = '#5d4630';
  ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('AMBERMERE VALE · M = full map', x + mw / 2, y + mh + 26);
}

export function drawFullMap(ctx, state) {
  ctx.fillStyle = 'rgba(24,34,40,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const mw = 980, mh = 598, x = (VIEW.w - mw) / 2, y = 72;
  panel(ctx, x - 14, y - 14, mw + 28, mh + 28, 0.98);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, mw, mh, 12); ctx.clip();
  const scale = Math.min(mw / WORLD.w, mh / WORLD.h);
  const ox = x + (mw - WORLD.w * scale) / 2, oy = y + (mh - WORLD.h * scale) / 2;
  ctx.fillStyle = '#2b7f9c'; ctx.fillRect(x, y, mw, mh);
  mapBase(ctx, ox, oy, scale, true);
  const near = nearestStep(state);
  if (near) {
    ctx.strokeStyle = '#e8a33d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(ox + state.player.x * scale, oy + state.player.y * scale);
    ctx.lineTo(ox + near.x * scale, oy + near.y * scale);
    ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.textAlign = 'center';
  for (const l of LANDMARKS) {
    const lx = ox + l.x * scale, ly = oy + l.y * scale;
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.arc(lx, ly, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a5a38'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = '#8c5a1d';
    ctx.font = '17px Georgia, serif';
    ctx.fillText(ICON_GLYPH[l.icon] || '•', lx, ly + 6);
    ctx.font = 'bold 19px Georgia, serif';
    const w = ctx.measureText(l.name).width + 22;
    ctx.fillStyle = 'rgba(250,241,220,0.94)';
    ctx.beginPath(); ctx.roundRect(lx - w / 2, ly + 19, w, 28, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(122,90,56,0.7)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#3a2a1c';
    ctx.fillText(l.name, lx, ly + 39);
  }
  if (near) {
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath(); ctx.arc(ox + near.x * scale, oy + near.y * scale, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('!', ox + near.x * scale, oy + near.y * scale + 6);
  }
  ctx.fillStyle = '#c94f4f';
  ctx.fillRect(ox + state.cart.x * scale - 7, oy + state.cart.y * scale - 7, 14, 14);
  ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 2.4;
  ctx.strokeRect(ox + state.cart.x * scale - 7, oy + state.cart.y * scale - 7, 14, 14);
  const px = ox + state.player.x * scale, py = oy + state.player.y * scale;
  ctx.save(); ctx.translate(px, py); ctx.rotate(state.player.angle);
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(18, 0); ctx.lineTo(-13, -12); ctx.lineTo(-6, 0); ctx.lineTo(-13, 12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#3a2a1c';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('You', px, py - 24);
  ctx.restore();
  panel(ctx, VIEW.w / 2 - 230, 14, 460, 44, 0.97);
  ctx.fillStyle = '#3a2a1c';
  ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Ambermere Vale — the courier’s map', VIEW.w / 2, 43);
}

export function drawControlsBar(ctx, state) {
  const text = state.player.inCart
    ? 'WASD / arrows drive the pony cart · E hop off · M map · Shift hurry · click to steer there'
    : 'WASD / arrows walk · E ride the pony cart · M map · Shift run · click to walk there';
  ctx.save();
  ctx.font = 'bold 16.5px Georgia, serif';
  const w = ctx.measureText(text).width + 44;
  panel(ctx, (VIEW.w - w) / 2, VIEW.h - 52, w, 38, 0.88);
  ctx.fillStyle = '#4a3826'; ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.w / 2, VIEW.h - 27);
  ctx.restore();
}

export function drawPrompt(ctx, text) {
  if (!text) return;
  ctx.save();
  ctx.font = 'bold 19px Georgia, serif';
  const w = ctx.measureText(text).width + 46;
  panel(ctx, (VIEW.w - w) / 2, VIEW.h - 108, w, 42, 0.96);
  ctx.fillStyle = '#3a2a1c'; ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.w / 2, VIEW.h - 80);
  ctx.restore();
}

export function drawToast(ctx, toast, time) {
  if (!toast || time > toast.until) return;
  const remain = toast.until - time;
  const alpha = Math.min(1, remain / 0.5, (3.6 - remain) / 0.3 + 0.2);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.font = 'italic bold 21px Georgia, serif';
  const w = Math.min(860, ctx.measureText(toast.text).width + 60);
  panel(ctx, (VIEW.w - w) / 2, 148, w, 52, 0.96);
  ctx.fillStyle = '#5d3a16'; ctx.textAlign = 'center';
  ctx.fillText(toast.text, VIEW.w / 2, 181, w - 36);
  ctx.restore();
}

export function drawStartScreen(ctx, time) {
  ctx.fillStyle = 'rgba(24,34,40,0.42)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 66, 74, 560, 572, 0.97);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8c5a1d';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('AN OPEN-WORLD COURIER TALE', 108, 140);
  ctx.fillStyle = '#3a2a1c';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Ambermere', 104, 206);
  ctx.fillText('Vale', 104, 272);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#5d4630';
  wrapText(ctx,
    'Festival day on a golden island. You are its courier: cross the vale on foot or by pony cart, follow the amber route, and finish six errands before the Ember Bell rings.',
    108, 316, 476, 28);
  const rows = [
    ['Walk / drive', 'WASD or arrow keys'],
    ['Ride the pony cart', 'E beside the cart'],
    ['Island map', 'M'],
    ['Hurry', 'hold Shift'],
    ['Walk to a place', 'click the ground'],
  ];
  ctx.font = '19px Georgia, serif';
  rows.forEach(([a, b], i) => {
    const y = 452 + i * 34;
    ctx.fillStyle = '#3a2a1c'; ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(a, 108, y);
    ctx.fillStyle = '#7a5a38'; ctx.font = '19px Georgia, serif';
    ctx.fillText(b, 330, y);
  });
  const pulse = 1 + Math.sin(time * 3.4) * 0.02;
  ctx.save();
  ctx.translate(346, 640); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath(); ctx.roundRect(-196, -30, 392, 60, 30); ctx.fill();
  ctx.strokeStyle = '#e3b959'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 25px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Begin the festival day  →', 0, 9);
  ctx.restore();
  ctx.restore();
}

export function drawFestivalScreen(ctx, state, time) {
  ctx.fillStyle = 'rgba(24,34,40,0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 340, 128, 600, 430, 0.97);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8c5a1d';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('THE EMBER BELL HAS RUNG', VIEW.w / 2, 196);
  ctx.fillStyle = '#3a2a1c';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('Festival Day', VIEW.w / 2, 258);
  ctx.fillText('Complete!', VIEW.w / 2, 318);
  ctx.font = '21px Georgia, serif';
  ctx.fillStyle = '#5d4630';
  wrapText(ctx,
    'Parcel delivered, shells gathered, beacons lit, Gullspire shining, herbs in the pot — Ambermere Vale celebrates because its courier crossed it all.',
    VIEW.w / 2 - 240, 362, 480, 29);
  const mins = Math.floor(state.elapsed / 60), secs = Math.floor(state.elapsed % 60);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = '#3a2a1c';
  ctx.fillText(`Your crossing took ${mins}:${String(secs).padStart(2, '0')} · ${Math.round(state.distanceWalked / 10)} m travelled`,
    VIEW.w / 2, 478);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#7a5a38';
  ctx.fillText('Keep wandering the vale, or press R for a new festival day.', VIEW.w / 2, 516);
  ctx.restore();
  // Confetti drifting over the panel.
  const cols = ['#e8a33d', '#c94f4f', '#3f7d6b', '#4f6d9c', '#f2a7bb'];
  for (let i = 0; i < 90; i++) {
    const x = (i * 173 + time * 40 * (1 + (i % 5) * 0.2)) % VIEW.w;
    const y = (i * 97 + time * 85) % VIEW.h;
    ctx.save(); ctx.translate(x, y); ctx.rotate(time * 2 + i);
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }
}

export function drawEdgeArrow(ctx, state, cam, time) {
  const near = nearestStep(state);
  if (!near) return;
  const sx = near.x - cam.x, sy = near.y - cam.y;
  if (sx > 40 && sx < VIEW.w - 40 && sy > 40 && sy < VIEW.h - 40) return;
  const cx = VIEW.w / 2, cy = VIEW.h / 2;
  const ang = Math.atan2(sy - cy, sx - cx);
  const ex = Math.max(56, Math.min(VIEW.w - 56, cx + Math.cos(ang) * (VIEW.w / 2 - 70)));
  const ey = Math.max(192, Math.min(VIEW.h - 96, cy + Math.sin(ang) * (VIEW.h / 2 - 70)));
  const bounce = Math.sin(time * 4) * 5;
  ctx.save();
  ctx.translate(ex + Math.cos(ang) * bounce, ey + Math.sin(ang) * bounce);
  ctx.rotate(ang);
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(26, 0); ctx.lineTo(-14, -17); ctx.lineTo(-6, 0); ctx.lineTo(-14, 17);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8c5a1d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}
