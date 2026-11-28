// Pickups: corn kernels worth score and breathing room, and rare golden
// feathers worth an extra life. They bob and spin so the eye catches them
// mid-run, and they always sit on a line the turkey can reach.

import { GROUND_Y } from './scenery.js';

export function makePickups() {
  return [];
}

export function spawnPickup(list, kind, worldX, y, rng) {
  list.push({ kind, worldX, y, taken: false, seed: rng() });
}

export function spawnCornArc(list, worldX, rng) {
  const baseY = GROUND_Y - 130;
  for (let i = 0; i < 4; i++) {
    const lift = [0, -46, -58, -30][i];
    spawnPickup(list, 'corn', worldX + i * 52, baseY + lift, rng);
  }
}

export function spawnFeatherPickup(list, worldX, rng) {
  spawnPickup(list, 'feather', worldX, GROUND_Y - 170, rng);
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Returns the pickup the turkey just touched, or null.
export function pickupContact(list, scroll, box) {
  for (const p of list) {
    if (p.taken) continue;
    const x = p.worldX - scroll;
    const hit = { x: x - 18, y: p.y - 18, w: 36, h: 36 };
    if (rectsOverlap(box, hit)) {
      p.taken = true;
      return p;
    }
  }
  return null;
}

export function updatePickups(list, scroll) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    if (p.taken || p.worldX - scroll < -160) list.splice(i, 1);
  }
}

function drawCorn(ctx, x, y, time, seed) {
  const bob = Math.sin(time * 3 + seed * 9) * 5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(time * 2 + seed * 7) * 0.14);
  // Husk leaves.
  ctx.fillStyle = '#3d7a3a';
  ctx.beginPath();
  ctx.moveTo(-12, 10);
  ctx.quadraticCurveTo(-20, -4, -10, -18);
  ctx.lineTo(-4, -8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, 10);
  ctx.quadraticCurveTo(20, -4, 10, -18);
  ctx.lineTo(4, -8);
  ctx.closePath();
  ctx.fill();
  // The cob.
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41e';
  for (const dy of [-9, -3, 3, 9]) {
    ctx.beginPath();
    ctx.ellipse(0, dy, 10, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGoldenFeather(ctx, x, y, time, seed) {
  const bob = Math.sin(time * 2.4 + seed * 9) * 6;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(time * 1.8 + seed * 5) * 0.2);
  // Glow.
  ctx.fillStyle = 'rgba(255,217,77,0.25)';
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 22, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(-2, -4, 3.5, 14, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a8894a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(4, 22);
  ctx.lineTo(-4, -22);
  ctx.stroke();
  ctx.restore();
}

export function drawPickups(ctx, list, scroll, time) {
  for (const p of list) {
    if (p.taken) continue;
    const x = p.worldX - scroll;
    if (x < -60 || x > 1340) continue;
    if (p.kind === 'corn') drawCorn(ctx, x, p.y, time, p.seed);
    else drawGoldenFeather(ctx, x, p.y, time, p.seed);
  }
}
