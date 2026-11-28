// Tilly the turkey: the player. Runs, jumps, hunkers, and hides in hay.
// Physics are deliberately forgiving: a generous jump, a short landing
// squash, and a brief grace period after a stumble.

import { GROUND_Y } from './scenery.js';

export const TURKEY_START_X = 340;
export const TURKEY_MIN_X = 130;
export const TURKEY_MAX_X = 780;
const GRAVITY = 2500;
const JUMP_SPEED = 920;
const WALK_SPEED = 330;
const BODY_W = 74;
const BODY_H = 56;

export function makeTurkey() {
  return {
    x: TURKEY_START_X,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    hunkered: false,
    hidden: false,
    hideTimer: 0,
    invuln: 0,
    squash: 0,
    runPhase: 0,
    facing: 1,
    gobbleTimer: 2 + Math.random() * 3,
  };
}

export function turkeyHitbox(t) {
  const crouch = t.hunkered ? 0.62 : 1;
  return {
    x: t.x - BODY_W * 0.42,
    y: t.y - BODY_H * crouch - 26,
    w: BODY_W * 0.84,
    h: (BODY_H + 26) * crouch,
  };
}

export function updateTurkey(t, input, dt, speedScale, onJump) {
  if (t.invuln > 0) t.invuln -= dt;
  if (t.squash > 0) t.squash -= dt * 4;
  t.gobbleTimer -= dt;

  // Horizontal drift: the turkey can pace back and forth on screen.
  let drift = 0;
  if (input.left) drift -= WALK_SPEED;
  if (input.right) drift += WALK_SPEED;
  t.x += drift * dt * speedScale;
  if (t.x < TURKEY_MIN_X) t.x = TURKEY_MIN_X;
  if (t.x > TURKEY_MAX_X) t.x = TURKEY_MAX_X;
  if (drift !== 0) t.facing = drift > 0 ? 1 : -1;

  t.hunkered = input.down && t.onGround;
  if (t.hunkered) {
    t.hideTimer += dt;
  } else {
    t.hideTimer = 0;
    t.hidden = false;
  }

  if (input.jumpPressed && t.onGround && !t.hunkered) {
    t.vy = -JUMP_SPEED;
    t.onGround = false;
    t.squash = -0.35;
    if (onJump) onJump();
  }
  if (!t.onGround) {
    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.onGround = true;
      t.squash = 0.4;
    }
  }
  t.runPhase += dt * (t.onGround ? 11 : 4) * speedScale;
}

function drawTailFan(ctx, x, y, phase, palette) {
  const feathers = 5;
  for (let i = 0; i < feathers; i++) {
    const spread = (i - (feathers - 1) / 2) * 0.42;
    const wobble = Math.sin(phase * 1.7 + i) * 0.05;
    const angle = -Math.PI / 2 + spread + wobble;
    const len = 52 - Math.abs(i - 2) * 6;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = palette[i % palette.length];
    ctx.beginPath();
    ctx.ellipse(0, -len / 2, 11, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(232,217,176,0.9)';
    ctx.beginPath();
    ctx.ellipse(0, -len + 12, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawTurkey(ctx, t, time) {
  const bob = t.onGround ? Math.sin(t.runPhase) * 3 : 0;
  const stretch = t.onGround ? 1 : 1 + Math.min(0.14, Math.abs(t.vy) / 9000);
  const squashY = 1 - Math.max(0, t.squash) * 0.25 + Math.min(0, t.squash) * 0.2;
  const squashX = 1 + Math.max(0, t.squash) * 0.2 - Math.min(0, t.squash) * 0.12;
  const blink = Math.sin(time * 0.7) > 0.97;

  ctx.save();
  ctx.translate(t.x, t.y + bob * 0.4);
  ctx.scale(t.facing * squashX, squashY * stretch);

  // Shadow.
  ctx.fillStyle = 'rgba(30,18,10,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, GROUND_Y - t.y + 8, 40, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (t.invuln > 0 && Math.floor(time * 14) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  if (t.hidden) {
    // Tucked inside the hay: only the tail fan and a beak peek out.
    drawTailFan(ctx, -6, -34, t.runPhase, ['#8a5a2b', '#a06a33', '#6e4520']);
    ctx.fillStyle = '#c9a06b';
    ctx.beginPath();
    ctx.ellipse(6, -30, 34, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Tail fan behind the body.
  drawTailFan(ctx, -30, -44, t.runPhase, ['#8a5a2b', '#a06a33', '#6e4520', '#a06a33', '#8a5a2b']);

  // Legs: two-step run cycle, tucked when airborne.
  ctx.strokeStyle = '#d98a1f';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const step = t.onGround ? Math.sin(t.runPhase) * 12 : 6;
  for (const side of [-1, 1]) {
    const lift = t.onGround ? Math.max(0, Math.sin(t.runPhase + side * Math.PI)) * 10 : 8;
    ctx.beginPath();
    ctx.moveTo(side * 10, -14);
    ctx.lineTo(side * 10 + step * side * 0.4, -lift);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(side * 10 + step * side * 0.4, -lift);
    ctx.lineTo(side * 10 + step * side * 0.7, 0);
    ctx.stroke();
  }

  // Body.
  const crouch = t.hunkered ? 0.72 : 1;
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(0, -34 * crouch, 38, 28 * crouch, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(-6, -38 * crouch, 26, 20 * crouch, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing, flapping gently.
  const flap = Math.sin(t.runPhase * 0.9) * 0.18 - (t.onGround ? 0 : 0.5);
  ctx.save();
  ctx.translate(-4, -36 * crouch);
  ctx.rotate(flap);
  ctx.fillStyle = '#5e3718';
  ctx.beginPath();
  ctx.ellipse(-8, 0, 24, 13, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  const neckLean = t.hunkered ? 10 : 2;
  ctx.strokeStyle = '#7a4a22';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(24, -48 * crouch);
  ctx.quadraticCurveTo(34 + neckLean, -66 * crouch, 40, -74 * crouch);
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(42, -78 * crouch, 15, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e0a83c';
  ctx.beginPath();
  ctx.moveTo(54, -80 * crouch);
  ctx.lineTo(70, -76 * crouch);
  ctx.lineTo(54, -72 * crouch);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#c93a22';
  ctx.beginPath();
  ctx.ellipse(52, -68 * crouch, 5, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#241811';
  if (blink) {
    ctx.fillRect(44, -82 * crouch, 7, 2);
  } else {
    ctx.beginPath();
    ctx.arc(47, -81 * crouch, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Head feather tuft.
  ctx.strokeStyle = '#5e3718';
  ctx.lineWidth = 3;
  for (const a of [-0.4, 0, 0.4]) {
    ctx.beginPath();
    ctx.moveTo(42, -91 * crouch);
    ctx.lineTo(42 + a * 22, -102 * crouch);
    ctx.stroke();
  }
  ctx.restore();
}
