// Hazards: everything the turkey must dodge, jump, or hide from. Fences,
// mud, pumpkins, crates, pitchforks, hay bales to hide in, oven vents with
// timed flame jets, and carving knives that drop from above. Each hazard
// lives at a world x; the screen x is world x minus the scroll.

import { GROUND_Y } from './scenery.js';

export function makeHazards() {
  return [];
}

// Pixels of world travel between spawns, per stage (farmyard, barn, kitchen).
const SPAWN_GAP = [430, 380, 340];
const TYPE_TABLE = [
  ['fence', 'mud', 'pumpkin', 'hay', 'fence', 'mud'],
  ['crate', 'pitchfork', 'hay', 'crate', 'pumpkin', 'hay'],
  ['oven', 'knife', 'oven', 'crate', 'knife', 'mud'],
];

export function nextSpawnGap(stage, rng) {
  const base = SPAWN_GAP[Math.min(stage, 2)];
  return base + rng() * 160;
}

export function spawnHazard(list, stage, worldX, rng) {
  const table = TYPE_TABLE[Math.min(stage, 2)];
  const type = table[Math.floor(rng() * table.length)];
  const h = { type, worldX, dead: false, timer: 0, vy: 0, seed: rng() };
  if (type === 'pumpkin') {
    h.y = GROUND_Y - 26;
    h.vx = -120 - rng() * 60;
  }
  if (type === 'knife') {
    h.y = -60;
    h.vy = 0;
    h.targetX = worldX;
  }
  if (type === 'oven') {
    h.timer = 0.6 + rng() * 1.2;
    h.phase = 'idle';
  }
  list.push(h);
  return h;
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function hazardBox(h, screenX) {
  switch (h.type) {
    case 'fence':
      return { x: screenX - 13, y: GROUND_Y - 72, w: 26, h: 72 };
    case 'mud':
      return { x: screenX - 45, y: GROUND_Y - 10, w: 90, h: 12 };
    case 'pumpkin':
      return { x: screenX - 24, y: h.y - 24, w: 48, h: 48 };
    case 'crate':
      return { x: screenX - 22, y: GROUND_Y - 46, w: 44, h: 46 };
    case 'pitchfork':
      return { x: screenX - 9, y: GROUND_Y - 62, w: 18, h: 62 };
    case 'hay':
      return { x: screenX - 46, y: GROUND_Y - 72, w: 92, h: 72 };
    case 'oven':
      return { x: screenX - 34, y: GROUND_Y - 46, w: 68, h: 46 };
    case 'knife':
      return { x: screenX - 8, y: h.y, w: 16, h: 48 };
    default:
      return { x: screenX, y: GROUND_Y, w: 0, h: 0 };
  }
}

// Returns 'stumble', 'mud', 'hay', or null. Mud and hay never cost a life.
export function hazardContact(h, screenX, box, turkey) {
  if (h.dead) return null;
  if (h.type === 'oven') {
    if (h.phase !== 'flame') return null;
    const flame = { x: screenX - 20, y: GROUND_Y - 150, w: 40, h: 150 };
    return rectsOverlap(box, flame) ? 'stumble' : null;
  }
  if (h.type === 'knife') {
    if (h.y < 40) return null;
    return rectsOverlap(box, hazardBox(h, screenX)) ? 'stumble' : null;
  }
  const hit = rectsOverlap(box, hazardBox(h, screenX));
  if (!hit) return null;
  if (h.type === 'mud') return 'mud';
  if (h.type === 'hay') return 'hay';
  return 'stumble';
}

export function updateHazards(list, dt, scroll, stage, turkeyX) {
  for (const h of list) {
    const screenX = h.worldX - scroll;
    if (h.type === 'pumpkin') {
      h.worldX += h.vx * dt;
      h.y = GROUND_Y - 26 + Math.sin(h.worldX / 26) * 2;
    }
    if (h.type === 'knife') {
      if (h.y < 40) {
        // Telegraph: the knife hangs, glinting, above its target.
        h.timer += dt;
        if (h.timer > 0.55) h.vy = 1400;
      }
      h.y += h.vy * dt;
      if (h.y > GROUND_Y - 8) {
        h.y = GROUND_Y - 8;
        h.vy = 0;
        h.stuck = true;
      }
    }
    if (h.type === 'oven') {
      h.timer -= dt;
      if (h.phase === 'idle' && h.timer <= 0) {
        h.phase = 'warn';
        h.timer = 0.7;
      } else if (h.phase === 'warn' && h.timer <= 0) {
        h.phase = 'flame';
        h.timer = 0.85;
      } else if (h.phase === 'flame' && h.timer <= 0) {
        h.phase = 'idle';
        h.timer = 1.1 + h.seed * 1.2;
      }
    }
    // Retire anything far behind the camera.
    if (screenX < -220) h.dead = true;
    void stage;
    void turkeyX;
  }
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i].dead) list.splice(i, 1);
  }
}

function drawFence(ctx, x) {
  ctx.strokeStyle = '#7c4a21';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 16, GROUND_Y - 70);
  ctx.lineTo(x + 16, GROUND_Y - 70);
  ctx.moveTo(x - 16, GROUND_Y - 40);
  ctx.lineTo(x + 16, GROUND_Y - 40);
  ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 18, GROUND_Y - 78, 9, 78);
  ctx.fillRect(x + 9, GROUND_Y - 78, 9, 78);
  ctx.fillStyle = '#a06a33';
  ctx.beginPath();
  ctx.moveTo(x - 18, GROUND_Y - 78);
  ctx.lineTo(x - 13, GROUND_Y - 88);
  ctx.lineTo(x - 8, GROUND_Y - 78);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 9, GROUND_Y - 78);
  ctx.lineTo(x + 14, GROUND_Y - 88);
  ctx.lineTo(x + 19, GROUND_Y - 78);
  ctx.closePath();
  ctx.fill();
}

function drawMud(ctx, x) {
  ctx.fillStyle = '#5a3a20';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y + 2, 48, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(x - 18, GROUND_Y, 20, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 20, GROUND_Y + 3, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.arc(x - 8, GROUND_Y - 2, 4, 0, Math.PI * 2);
  ctx.arc(x + 14, GROUND_Y - 1, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawPumpkin(ctx, x, y, seed, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 2 + seed * 6);
  ctx.fillStyle = '#c96a1e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a83c14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 22, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(0, 22);
  ctx.stroke();
  ctx.fillStyle = '#3d7a3a';
  ctx.fillRect(-3, -30, 6, 10);
  // A grinning face, because the pumpkin is enjoying this.
  ctx.fillStyle = '#241811';
  ctx.beginPath();
  ctx.moveTo(-12, -6);
  ctx.lineTo(-6, -1);
  ctx.lineTo(-12, 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, -6);
  ctx.lineTo(6, -1);
  ctx.lineTo(12, 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.quadraticCurveTo(0, 14, 8, 8);
  ctx.stroke();
  ctx.restore();
}

function drawCrate(ctx, x) {
  ctx.fillStyle = '#a8763a';
  ctx.fillRect(x - 22, GROUND_Y - 46, 44, 46);
  ctx.strokeStyle = '#7c4a21';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 22, GROUND_Y - 46, 44, 46);
  ctx.beginPath();
  ctx.moveTo(x - 22, GROUND_Y - 46);
  ctx.lineTo(x + 22, GROUND_Y);
  ctx.moveTo(x + 22, GROUND_Y - 46);
  ctx.lineTo(x - 22, GROUND_Y);
  ctx.stroke();
}

function drawPitchforkStuck(ctx, x) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.rotate(-0.08);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -58);
  ctx.stroke();
  ctx.strokeStyle = '#d8d8d8';
  ctx.lineWidth = 4;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(dx, -58);
    ctx.lineTo(dx, -76);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHay(ctx, x) {
  ctx.fillStyle = '#d9b878';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y - 30, 48, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a06b';
  ctx.beginPath();
  ctx.ellipse(x - 12, GROUND_Y - 40, 30, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a8894a';
  ctx.lineWidth = 3;
  for (const dx of [-26, -8, 10, 28]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, GROUND_Y - 58);
    ctx.quadraticCurveTo(x + dx + 6, GROUND_Y - 34, x + dx - 2, GROUND_Y - 8);
    ctx.stroke();
  }
  // A little sign: this bale is a hiding spot.
  ctx.fillStyle = '#f5d9a8';
  ctx.fillRect(x - 16, GROUND_Y - 84, 32, 18);
  ctx.fillStyle = '#7c4a21';
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HIDE', x, GROUND_Y - 74);
}

function drawOven(ctx, x, h, time) {
  // The vent box.
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(x - 34, GROUND_Y - 46, 68, 46);
  ctx.fillStyle = '#565656';
  ctx.fillRect(x - 28, GROUND_Y - 40, 56, 12);
  ctx.fillStyle = '#1e1e1e';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(x - 26 + i * 12, GROUND_Y - 38, 6, 8);
  }
  ctx.fillStyle = '#c96a1e';
  ctx.font = '900 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', x, GROUND_Y - 12);
  if (h.phase === 'warn') {
    const glow = 0.4 + 0.3 * Math.sin(time * 18);
    ctx.fillStyle = `rgba(255,120,30,${glow})`;
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y - 50, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (h.phase === 'flame') {
    const flick = Math.sin(time * 31) * 8 + Math.sin(time * 47 + 1) * 5;
    const grad = ctx.createLinearGradient(0, GROUND_Y - 150, 0, GROUND_Y);
    grad.addColorStop(0, '#ffd94d');
    grad.addColorStop(0.5, '#ff7a1e');
    grad.addColorStop(1, '#c93a22');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x - 20, GROUND_Y - 46);
    ctx.quadraticCurveTo(x - 26 - flick, GROUND_Y - 100, x - 8, GROUND_Y - 148);
    ctx.quadraticCurveTo(x, GROUND_Y - 128, x + 8, GROUND_Y - 148);
    ctx.quadraticCurveTo(x + 26 + flick, GROUND_Y - 100, x + 20, GROUND_Y - 46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(x - 9, GROUND_Y - 46);
    ctx.quadraticCurveTo(x - 12, GROUND_Y - 86, x, GROUND_Y - 104);
    ctx.quadraticCurveTo(x + 12, GROUND_Y - 86, x + 9, GROUND_Y - 46);
    ctx.closePath();
    ctx.fill();
  }
}

function drawKnife(ctx, x, h, time) {
  if (h.y < 40) {
    // Telegraph: shadow on the ground and a glint above.
    const pulse = 0.35 + 0.25 * Math.sin(time * 10);
    ctx.fillStyle = `rgba(30,18,10,${0.3 + pulse * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 4, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${pulse})`;
    ctx.beginPath();
    ctx.arc(x, 44, 5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.save();
  ctx.translate(x, h.y + 24);
  ctx.rotate(Math.PI);
  // Blade, outlined dark so it reads against any background.
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.moveTo(-7, -24);
  ctx.lineTo(7, -24);
  ctx.lineTo(4, 14);
  ctx.lineTo(-4, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a5a5a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#a8a8a8';
  ctx.fillRect(-7, -24, 3, 38);
  // Handle.
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(-6, 14, 12, 12);
  ctx.restore();
}

export function drawHazards(ctx, list, scroll, time) {
  for (const h of list) {
    const x = h.worldX - scroll;
    if (x < -160 || x > 1440) continue;
    switch (h.type) {
      case 'fence':
        drawFence(ctx, x);
        break;
      case 'mud':
        drawMud(ctx, x);
        break;
      case 'pumpkin':
        drawPumpkin(ctx, x, h.y, h.seed, time);
        break;
      case 'crate':
        drawCrate(ctx, x);
        break;
      case 'pitchfork':
        drawPitchforkStuck(ctx, x);
        break;
      case 'hay':
        drawHay(ctx, x);
        break;
      case 'oven':
        drawOven(ctx, x, h, time);
        break;
      case 'knife':
        drawKnife(ctx, x, h, time);
        break;
      default:
        break;
    }
  }
}
