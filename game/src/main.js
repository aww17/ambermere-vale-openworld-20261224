// Ambermere Vale — game flow: input, movement with terrain feel, camera,
// task completion, particles and the render loop. The world itself lives in
// world-data / terrain / landmarks; this file only runs the day.

import { WORLD, VILLAGERS, pointInIsland, roadDistance } from './world-data.js';
import { SHEEP, colliders } from './props.js';
import { renderTerrain } from './terrain.js';
import { worldDrawables, drawFences } from './landmarks.js';
import { drawCourier, drawCart, drawVillager, drawSheep, drawButterflies } from './actors.js';
import { TASKS, activeSteps, drawRouteAndMarkers } from './tasks.js';
import {
  VIEW, drawLandmarkLabels, drawObjective, drawMinimap, drawFullMap,
  drawControlsBar, drawPrompt, drawToast, drawStartScreen,
  drawFestivalScreen, drawEdgeArrow,
} from './hud.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const terrain = renderTerrain();
const solids = colliders();
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

function freshState() {
  return {
    started: false, mapOpen: false, finished: false,
    taskIndex: 0, stepsDone: [], beaconsLit: [false, false, false],
    lighthouseLit: false, bellRung: false,
    elapsed: 0, distanceWalked: 0, toast: null, prompt: '',
    greeted: new Set(), particles: [],
    player: {
      x: 1186, y: 1172, vx: 0, vy: 0, angle: -0.5, faceX: 1,
      speedNow: 0, inCart: false, clickTarget: null, stepTimer: 0,
    },
    cart: { x: 1426, y: 1318, angle: 0.5, speedNow: 0, wheel: 0 },
    villagers: VILLAGERS.map((v, i) => ({
      ...v, homeX: v.x, homeY: v.y, tx: v.x, ty: v.y,
      phase: i * 1.7, wait: i * 0.8,
    })),
    sheep: SHEEP.map((s) => ({ ...s })),
  };
}

let state = freshState();
const keys = new Set();
let cam = { x: 640, y: 760 };
let time = 0;
let lastStamp = performance.now();

function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
  canvas.style.width = `${Math.floor(VIEW.w * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * scale)}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

function toast(text) {
  state.toast = { text, until: time + 3.6 };
}

function sparkle(x, y, color = '#ffd66e', count = 22) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 90;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: 0.9 + Math.random() * 0.5, max: 1.4, color, size: 3 + Math.random() * 4,
    });
  }
}

function terrainFactor(x, y, inCart) {
  if (roadDistance(x, y) < 36) return inCart ? 1.38 : 1.22;
  if (Math.hypot(x - 1560, y - 460) < 380) return 0.8; // pinewood undergrowth
  if (!pointInIsland(x, y, 0.05)) return 0.82; // soft sand
  return 1;
}

function blocked(x, y, radius) {
  if (!pointInIsland(x, y, 0.012)) return true; // the sea
  const pond = ((x - 1830) / 148) ** 2 + ((y - 880) / 90) ** 2;
  if (pond < 1) return true;
  for (const s of solids) {
    const d = Math.hypot(x - s.x, y - s.y);
    if (d < s.r + radius) return true;
  }
  return false;
}

function moveActor(p, dx, dy, radius) {
  const nx = p.x + dx, ny = p.y + dy;
  if (!blocked(nx, p.y, radius)) p.x = nx;
  if (!blocked(p.x, ny, radius)) p.y = ny;
  p.x = Math.max(60, Math.min(WORLD.w - 60, p.x));
  p.y = Math.max(60, Math.min(WORLD.h - 60, p.y));
}

function completeStep(step) {
  const task = TASKS[state.taskIndex];
  const idx = task.steps.indexOf(step);
  if (idx < 0 || state.stepsDone.includes(idx)) return;
  state.stepsDone.push(idx);
  sparkle(step.x, step.y);
  if (step.kind === 'beacon') { state.beaconsLit[step.beaconIndex] = true; sfx.beacon(); }
  else if (step.kind === 'lighthouse') { state.lighthouseLit = true; sfx.deliver(); }
  else if (step.kind === 'bell') { state.bellRung = true; sfx.bell(); }
  else if (step.kind === 'shell' || step.kind === 'herb') sfx.collect();
  else if (step.kind === 'deliver') sfx.deliver();
  else sfx.pickup();

  if (state.stepsDone.length >= task.steps.length) {
    toast(task.done);
    state.taskIndex += 1;
    state.stepsDone = [];
    if (state.taskIndex >= TASKS.length) {
      state.finished = true;
      sparkle(state.player.x, state.player.y - 30, '#f2a7bb', 60);
    } else {
      const next = TASKS[state.taskIndex];
      setTimeout(() => toast(`New task: ${next.title} — from ${next.giver}`), 3800);
    }
  } else if (step.kind === 'pickup') {
    toast('Got it! Follow the amber route.');
  }
}

function interactStep() {
  const p = state.player;
  return activeSteps(state).find((s) =>
    ['beacon', 'bell', 'lighthouse'].includes(s.kind) &&
    Math.hypot(s.x - p.x, s.y - p.y) < s.r);
}

function pressE() {
  if (!state.started || state.mapOpen) return;
  const p = state.player;
  if (p.inCart) {
    p.inCart = false;
    p.x = state.cart.x + Math.cos(state.cart.angle + Math.PI / 2) * 56;
    p.y = state.cart.y + Math.sin(state.cart.angle + Math.PI / 2) * 56;
    if (blocked(p.x, p.y, 16)) { p.x = state.cart.x; p.y = state.cart.y + 64; }
    sfx.cart();
    return;
  }
  const step = interactStep();
  if (step) { completeStep(step); return; }
  if (Math.hypot(state.cart.x - p.x, state.cart.y - p.y) < 96) {
    p.inCart = true;
    p.clickTarget = null;
    sfx.cart();
    toast('The pony knows every road in the vale. E to hop off.');
  }
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (!state.started && (k === 'enter' || k === ' ')) { state.started = true; return; }
  if (k === 'm') { state.mapOpen = !state.mapOpen; return; }
  if (k === 'escape') { state.mapOpen = false; return; }
  if (k === 'e') { pressE(); return; }
  if (k === 'n') { toast(toggleMute() ? 'Sound off' : 'Sound on'); return; }
  if (k === 'r' && state.finished) { state = freshState(); state.started = true; return; }
  keys.add(k);
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const sx = (e.clientX - rect.left) * (VIEW.w / rect.width);
  const sy = (e.clientY - rect.top) * (VIEW.h / rect.height);
  if (!state.started) { state.started = true; return; }
  if (state.mapOpen) { state.mapOpen = false; return; }
  // Clicking the minimap sets a far destination; clicking ground walks there.
  if (sx > VIEW.w - 326 && sy < 272) {
    state.player.clickTarget = {
      x: (sx - (VIEW.w - 318)) / (300 / WORLD.w),
      y: (sy - 16) / (300 / WORLD.w),
    };
  } else {
    state.player.clickTarget = { x: cam.x + sx, y: cam.y + sy };
    sparkle(cam.x + sx, cam.y + sy, '#fff3d6', 8);
  }
});

function update(dt) {
  const p = state.player;
  if (state.started && !state.finished) state.elapsed += dt;

  // Villagers amble around their home patch.
  for (const v of state.villagers) {
    v.wait -= dt;
    const d = Math.hypot(v.tx - v.x, v.ty - v.y);
    if (d < 8 && v.wait <= 0) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * v.r;
      v.tx = v.homeX + Math.cos(a) * r;
      v.ty = v.homeY + Math.sin(a) * r * 0.7;
      v.wait = 1.5 + Math.random() * 3;
    } else if (d >= 8) {
      v.x += ((v.tx - v.x) / d) * 34 * dt;
      v.y += ((v.ty - v.y) / d) * 34 * dt;
    }
    if (state.started && !state.greeted.has(v.name) &&
        Math.hypot(v.x - p.x, v.y - p.y) < 74) {
      state.greeted.add(v.name);
      toast(`${v.name}: “Fine festival morning, courier!”`);
      sfx.greet();
    }
  }
  for (const s of state.sheep) {
    s.x += Math.sin(time * 0.24 + s.phase) * 7 * dt;
    s.y += Math.cos(time * 0.19 + s.phase) * 5 * dt;
  }

  if (!state.started || state.mapOpen) { p.speedNow = 0; state.cart.speedNow = 0; return; }

  let ix = 0, iy = 0;
  if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
  if (keys.has('d') || keys.has('arrowright')) ix += 1;
  if (keys.has('w') || keys.has('arrowup')) iy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) iy += 1;
  if (ix || iy) p.clickTarget = null;
  else if (p.clickTarget) {
    const dx = p.clickTarget.x - p.x, dy = p.clickTarget.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 16) p.clickTarget = null;
    else { ix = dx / d; iy = dy / d; }
  }
  const len = Math.hypot(ix, iy);
  const hurry = keys.has('shift');
  const baseSpeed = p.inCart ? 335 : 196;
  const speed = baseSpeed * (hurry ? 1.45 : 1) * terrainFactor(p.x, p.y, p.inCart);
  const tx = len ? (ix / len) * speed : 0;
  const ty = len ? (iy / len) * speed : 0;
  const ease = p.inCart ? 3.2 : 9;
  p.vx += (tx - p.vx) * Math.min(1, ease * dt);
  p.vy += (ty - p.vy) * Math.min(1, ease * dt);
  const beforeX = p.x, beforeY = p.y;
  moveActor(p, p.vx * dt, p.vy * dt, p.inCart ? 30 : 15);
  const moved = Math.hypot(p.x - beforeX, p.y - beforeY);
  state.distanceWalked += moved;
  p.speedNow = dt > 0 ? moved / dt : 0;
  if (p.speedNow > 14) {
    p.angle = Math.atan2(p.vy, p.vx);
    if (Math.abs(p.vx) > 18) p.faceX = Math.sign(p.vx);
    if (!p.inCart) {
      p.stepTimer -= dt;
      if (p.stepTimer <= 0) { sfx.step(); p.stepTimer = hurry ? 0.24 : 0.34; }
    } else if (Math.random() < dt * 16) {
      state.particles.push({
        x: state.cart.x - Math.cos(state.cart.angle) * 40 + (Math.random() - 0.5) * 26,
        y: state.cart.y - Math.sin(state.cart.angle) * 40 + (Math.random() - 0.5) * 26,
        vx: -p.vx * 0.12, vy: -14 - Math.random() * 16,
        life: 0.8, max: 0.8, color: 'rgba(232,211,168,0.85)', size: 6 + Math.random() * 7,
      });
    }
  }

  if (p.inCart) {
    state.cart.x = p.x; state.cart.y = p.y;
    state.cart.speedNow = p.speedNow;
    state.cart.wheel += (moved / 17) * Math.sign(p.vx * Math.cos(state.cart.angle) + p.vy * Math.sin(state.cart.angle) || 1);
    if (p.speedNow > 20) {
      let diff = p.angle - state.cart.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.cart.angle += diff * Math.min(1, 5.5 * dt);
    }
  } else state.cart.speedNow = 0;

  // Auto-complete gentle steps; beacons, lamp and bell ask for E.
  for (const step of activeSteps(state)) {
    if (['beacon', 'bell', 'lighthouse'].includes(step.kind)) continue;
    if (Math.hypot(step.x - p.x, step.y - p.y) < step.r) completeStep(step);
  }
  const step = interactStep();
  if (p.inCart) state.prompt = '';
  else if (step) {
    state.prompt = step.kind === 'beacon' ? 'Press E to light the beacon'
      : step.kind === 'bell' ? 'Press E to ring the Ember Bell'
      : 'Press E to fill the great lamp';
  } else if (Math.hypot(state.cart.x - p.x, state.cart.y - p.y) < 96) {
    state.prompt = 'Press E to ride the pony cart — much faster on roads';
  } else state.prompt = '';

  for (const pt of state.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy -= 26 * dt; pt.life -= dt;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);
}

function draw() {
  const p = state.player;
  const lookX = p.x + p.vx * 0.32 - VIEW.w / 2;
  const lookY = p.y + p.vy * 0.32 - VIEW.h / 2;
  cam.x += (Math.max(0, Math.min(WORLD.w - VIEW.w, lookX)) - cam.x) * 0.14;
  cam.y += (Math.max(0, Math.min(WORLD.h - VIEW.h, lookY)) - cam.y) * 0.14;
  if (shotMode) {
    cam.x = Math.max(0, Math.min(WORLD.w - VIEW.w, p.x - VIEW.w / 2));
    cam.y = Math.max(0, Math.min(WORLD.h - VIEW.h, p.y - VIEW.h / 2));
  }

  ctx.save();
  ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
  ctx.drawImage(terrain, 0, 0);
  drawFences(ctx);
  drawRouteAndMarkers(ctx, state, time);

  const drawables = worldDrawables(state, time);
  for (const v of state.villagers) {
    drawables.push({ y: v.y + 16, draw: (c) => drawVillager(c, v, time) });
  }
  for (const s of state.sheep) {
    drawables.push({ y: s.y + 14, draw: (c) => drawSheep(c, s, time) });
  }
  drawables.push({
    y: state.cart.y + 34,
    draw: (c) => drawCart(c, state.cart, time, p.inCart),
  });
  if (!p.inCart) {
    drawables.push({ y: p.y + 20, draw: (c) => drawCourier(c, p, time) });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) {
    if (d.y < cam.y - 220 || d.y > cam.y + VIEW.h + 260) continue;
    d.draw(ctx);
  }
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.max);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawButterflies(ctx, time, cam);
  ctx.restore();

  // Golden-hour wash and a soft vignette, kept off the HUD.
  const glow = ctx.createRadialGradient(1120, 60, 60, 1120, 60, 900);
  glow.addColorStop(0, 'rgba(255,196,96,0.20)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const vig = ctx.createRadialGradient(640, 360, 430, 640, 360, 860);
  vig.addColorStop(0, 'rgba(30,24,14,0)');
  vig.addColorStop(1, 'rgba(30,24,14,0.26)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  drawLandmarkLabels(ctx, cam);
  if (state.started && !state.mapOpen) {
    drawObjective(ctx, state);
    drawMinimap(ctx, state);
    drawEdgeArrow(ctx, state, cam, time);
    drawToast(ctx, state.toast, time);
    drawPrompt(ctx, state.prompt);
    drawControlsBar(ctx, state);
  }
  if (state.mapOpen) drawFullMap(ctx, state);
  if (!state.started) drawStartScreen(ctx, time);
  if (state.finished) drawFestivalScreen(ctx, state, time);
}

// Screenshot staging: deterministic poses that show the whole game at a
// glance — village route, cart on the road, the full map, the lit light.
function stageShot(name) {
  const p = state.player;
  state.started = true;
  time = 12.35;
  if (name === 'start') {
    state.started = false;
    p.x = 1186; p.y = 1172;
  } else if (name === 'village') {
    state.stepsDone = [0]; // parcel collected, route runs to Windmill Hill
    p.x = 1128; p.y = 1168; p.angle = -2.25; p.faceX = -1; p.speedNow = 90;
    state.cart.x = 1426; state.cart.y = 1318; state.cart.angle = 0.5;
  } else if (name === 'cart') {
    state.stepsDone = [0];
    p.inCart = true; p.x = 1042; p.y = 792; p.angle = -2.08; p.speedNow = 300;
    p.vx = -140; p.vy = -260;
    state.cart.x = p.x; state.cart.y = p.y;
    state.cart.angle = -2.08; state.cart.speedNow = 300; state.cart.wheel = 1.2;
  } else if (name === 'map') {
    state.taskIndex = 2;
    state.beaconsLit = [true, false, false];
    state.stepsDone = [0];
    p.x = 1246; p.y = 1136; p.angle = -0.7;
    state.cart.x = 1348; state.cart.y = 1246; state.cart.angle = -2.8;
    state.mapOpen = true;
  } else if (name === 'lighthouse') {
    state.taskIndex = 3;
    state.stepsDone = [0];
    state.beaconsLit = [true, true, true];
    state.lighthouseLit = true;
    p.inCart = true; p.x = 1978; p.y = 768; p.angle = -0.5; p.speedNow = 290;
    p.vx = 260; p.vy = -120;
    state.cart.x = p.x; state.cart.y = p.y;
    state.cart.angle = -0.5; state.cart.speedNow = 290; state.cart.wheel = 2.1;
    time = 14.63;
  } else if (name === 'harbor') {
    state.taskIndex = 3;
    state.beaconsLit = [true, true, true];
    p.x = 636; p.y = 1246; p.angle = 2.7; p.faceX = -1; p.speedNow = 80;
    state.cart.x = 742; state.cart.y = 1310; state.cart.angle = 2.9;
  }
  cam.x = Math.max(0, Math.min(WORLD.w - VIEW.w, p.x - VIEW.w / 2));
  cam.y = Math.max(0, Math.min(WORLD.h - VIEW.h, p.y - VIEW.h / 2));
}

if (shotMode) {
  stageShot(shotMode);
  draw();
} else {
  const frame = (stamp) => {
    const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
    lastStamp = stamp;
    time += dt;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
