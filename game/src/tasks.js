// The courier's day: six linked tasks that pull the player across the whole
// island — village, shore, beacons, harbor, lighthouse, pinewood, shrine.
// Each task is a list of steps; collect-steps can be finished in any order.

import { landmark, BEACONS, SHELLS, HERBS } from './world-data.js';

const at = (id, dx = 0, dy = 0) => {
  const l = landmark(id);
  return { x: l.x + dx, y: l.y + dy };
};

export const TASKS = [
  {
    title: 'A Parcel for the Miller',
    giver: 'Mira the baker',
    steps: [
      { label: 'Collect Mira’s parcel at Market Village', ...at('market', -60, 66), r: 62, kind: 'pickup' },
      { label: 'Deliver the parcel to Windmill Hill', ...at('windmill', 0, 96), r: 78, kind: 'deliver' },
    ],
    done: 'The miller grins: “Flour for the festival, right on time!”',
  },
  {
    title: 'Shells for the Festival Garland',
    giver: 'Old Tam',
    steps: SHELLS.map(([x, y], i) => ({
      label: `Gather festival shells at Shellshore (${i} of 5)`,
      x, y, r: 44, kind: 'shell', anyOrder: true,
    })),
    done: 'Five perfect shells — the garland will shine tonight.',
  },
  {
    title: 'Light the Three Beacons',
    giver: 'Keeper Sella',
    steps: BEACONS.map((b, i) => ({
      label: `Light the beacons (${i} of 3) — next: ${b.name}`,
      x: b.x, y: b.y, r: 66, kind: 'beacon', beaconIndex: i, anyOrder: true,
    })),
    done: 'Three flames answer each other across the vale.',
  },
  {
    title: 'Lamp Oil for Gullspire',
    giver: 'Fisher June',
    steps: [
      { label: 'Pick up lamp oil at Saltwind Harbor', ...at('harbor', 84, 8), r: 66, kind: 'pickup' },
      { label: 'Carry the oil to Gullspire Light', ...at('lighthouse', -30, 92), r: 82, kind: 'lighthouse' },
    ],
    done: 'Gullspire turns its great eye over the evening sea.',
  },
  {
    title: 'Pinewood Herbs for the Feast',
    giver: 'Orchard Wren',
    steps: HERBS.map(([x, y], i) => ({
      label: `Gather sweet herbs in Pinewood (${i} of 4)`,
      x, y, r: 46, kind: 'herb', anyOrder: true,
    })),
    done: 'The feast pots will smell of pine and honey.',
  },
  {
    title: 'Ring the Ember Bell',
    giver: 'Everyone',
    steps: [
      { label: 'Ring the bell at Ember Shrine to open the festival', ...at('shrine', 0, 66), r: 80, kind: 'bell' },
    ],
    done: 'The bell rolls over the vale — the festival begins!',
  },
];

// The step(s) currently asking for attention. Collect tasks expose every
// remaining step so the route can point at the nearest one.
export function activeSteps(state) {
  const task = TASKS[state.taskIndex];
  if (!task) return [];
  const remaining = task.steps.filter((_, i) => !state.stepsDone.includes(i));
  if (!remaining.length) return [];
  return remaining[0].anyOrder ? remaining : [remaining[0]];
}

export function nearestStep(state) {
  const steps = activeSteps(state);
  if (!steps.length) return null;
  const p = state.player;
  return steps.reduce((best, s) =>
    (Math.hypot(s.x - p.x, s.y - p.y) < Math.hypot(best.x - p.x, best.y - p.y) ? s : best));
}

export function progressLabel(state) {
  const task = TASKS[state.taskIndex];
  if (!task) return 'Festival day complete';
  const done = state.stepsDone.length;
  if (task.steps[0].anyOrder) {
    return task.steps[Math.min(done, task.steps.length - 1)].label
      .replace(/\(\d+ of/, `(${done} of`);
  }
  return task.steps[Math.min(done, task.steps.length - 1)].label;
}

// Pulsing ground ring, bouncing pin and label over the active target, plus
// the dashed route line from the courier with chevrons showing the way.
export function drawRouteAndMarkers(ctx, state, time) {
  const steps = activeSteps(state);
  const near = nearestStep(state);
  const p = state.player;
  if (near) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.setLineDash([4, 20]); ctx.lineDashOffset = -time * 46;
    ctx.strokeStyle = 'rgba(90,58,22,0.55)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(near.x, near.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,110,0.98)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(near.x, near.y); ctx.stroke();
    ctx.setLineDash([]);
    // Chevrons marching along the route.
    const dx = near.x - p.x, dy = near.y - p.y;
    const dist = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    ctx.fillStyle = 'rgba(255,214,110,0.95)';
    for (let d = 90 + ((time * 90) % 110); d < dist - 50; d += 110) {
      const x = p.x + (dx / dist) * d, y = p.y + (dy / dist) * d;
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(11, 0); ctx.lineTo(-7, -8); ctx.lineTo(-3, 0); ctx.lineTo(-7, 8);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  for (const s of steps) drawMarker(ctx, s, time, s === near);
}

function drawMarker(ctx, s, time, primary) {
  const pulse = 1 + Math.sin(time * 3.4) * 0.14;
  ctx.save();
  ctx.strokeStyle = primary ? 'rgba(255,214,110,0.95)' : 'rgba(255,240,200,0.75)';
  ctx.lineWidth = primary ? 5 : 3.4;
  ctx.beginPath(); ctx.ellipse(s.x, s.y + 6, 40 * pulse, 17 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(s.x, s.y + 6, 24 * pulse, 10 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  if (s.kind === 'shell') {
    ctx.fillStyle = '#f7d3e0';
    ctx.beginPath(); ctx.arc(s.x, s.y, 11, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#d98cae'; ctx.lineWidth = 2.4;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.beginPath(); ctx.moveTo(s.x, s.y + 2);
      ctx.lineTo(s.x + Math.sin(a) * 11, s.y - Math.cos(a) * 11); ctx.stroke();
    }
  } else if (s.kind === 'herb') {
    ctx.strokeStyle = '#3f7d4a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const a of [-0.7, -0.3, 0.1, 0.5]) {
      ctx.beginPath(); ctx.moveTo(s.x, s.y + 8);
      ctx.quadraticCurveTo(s.x + Math.sin(a) * 16, s.y - 8, s.x + Math.sin(a) * 22, s.y - 20);
      ctx.stroke();
    }
    ctx.fillStyle = '#b7e39a';
    ctx.beginPath(); ctx.arc(s.x, s.y - 14, 6, 0, Math.PI * 2); ctx.fill();
  }
  if (primary) {
    const bounce = Math.abs(Math.sin(time * 3.2)) * 9;
    const py = s.y - 52 - bounce;
    ctx.fillStyle = 'rgba(46,64,38,0.30)';
    ctx.beginPath(); ctx.ellipse(s.x, s.y - 26, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(s.x, py + 34);
    ctx.quadraticCurveTo(s.x - 17, py + 8, s.x - 15, py - 6);
    ctx.quadraticCurveTo(s.x - 13, py - 22, s.x, py - 22);
    ctx.quadraticCurveTo(s.x + 13, py - 22, s.x + 15, py - 6);
    ctx.quadraticCurveTo(s.x + 17, py + 8, s.x, py + 34);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8c5a1d'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.arc(s.x, py - 7, 8.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b5533c';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', s.x, py - 6);
  }
  ctx.restore();
}
