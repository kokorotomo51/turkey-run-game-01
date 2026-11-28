// Farmer Bram: the chaser. He never leaves the screen; the gap between him
// and the turkey is the run's real health bar. He chases, he searches the
// hay when the turkey hides, and he lunges whenever the turkey stumbles.

import { GROUND_Y } from './scenery.js';

export const START_GAP = 300;
export const CATCH_GAP = 56;

export function makeFarmer() {
  return {
    gap: START_GAP,
    mode: 'chase',
    modeTimer: 0,
    runPhase: 0,
    searchLook: 0,
    hatOff: 0,
    alertShown: false,
  };
}

// The farmer closes in while the turkey runs; hiding and corn push him back.
export function updateFarmer(f, dt, playing, hidden, speedScale, onAlert) {
  f.runPhase += dt * 10 * speedScale;
  if (f.hatOff > 0) f.hatOff -= dt;
  if (!playing) return;

  if (f.mode === 'search') {
    f.modeTimer -= dt;
    f.searchLook = Math.sin(f.modeTimer * 6) * 0.5;
    if (f.modeTimer <= 0) {
      f.mode = 'chase';
    }
    return;
  }
  if (f.mode === 'lunge') {
    f.modeTimer -= dt;
    f.gap -= 150 * dt;
    if (f.modeTimer <= 0) f.mode = 'chase';
  } else {
    f.gap -= 7.5 * dt * speedScale;
  }
  if (f.gap < 150 && !f.alertShown) {
    f.alertShown = true;
    if (onAlert) onAlert();
  }
  if (f.gap >= 200) f.alertShown = false;
}

export function farmerStartSearch(f, seconds) {
  f.mode = 'search';
  f.modeTimer = seconds;
}

export function farmerLunge(f) {
  if (f.mode !== 'search') {
    f.mode = 'lunge';
    f.modeTimer = 0.45;
  }
}

export function farmerPushBack(f, px) {
  f.gap = Math.min(420, f.gap + px);
}

export function farmerCaught(f) {
  return f.gap <= CATCH_GAP;
}

function drawPitchfork(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -78);
  ctx.stroke();
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 4;
  for (const dx of [-9, 0, 9]) {
    ctx.beginPath();
    ctx.moveTo(dx, -78);
    ctx.lineTo(dx, -96);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFarmer(ctx, f, turkeyX, time) {
  const x = turkeyX - f.gap;
  const y = GROUND_Y;
  const running = f.mode !== 'search';
  const step = running ? Math.sin(f.runPhase) * 10 : 0;
  const lean = f.mode === 'lunge' ? 0.22 : 0.08;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);

  // Shadow.
  ctx.fillStyle = 'rgba(30,18,10,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 42, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs: overalls, mid-stride.
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const lift = running ? Math.max(0, Math.sin(f.runPhase + side * Math.PI)) * 12 : 0;
    ctx.beginPath();
    ctx.moveTo(side * 8, -52);
    ctx.lineTo(side * 8 + step * side * 0.5, -lift);
    ctx.stroke();
  }
  // Boots.
  ctx.fillStyle = '#4a2f18';
  for (const side of [-1, 1]) {
    const lift = running ? Math.max(0, Math.sin(f.runPhase + side * Math.PI)) * 12 : 0;
    ctx.fillRect(side * 8 + step * side * 0.5 - 9, -lift - 6, 20, 8);
  }

  // Torso: red checked shirt under denim overalls.
  ctx.fillStyle = '#b03a22';
  ctx.beginPath();
  ctx.ellipse(0, -78, 30, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a4a6b';
  ctx.fillRect(-24, -96, 48, 44);
  ctx.fillStyle = '#2e3c58';
  ctx.fillRect(-24, -96, 10, 44);
  ctx.fillRect(14, -96, 10, 44);
  // Arms pumping; one hand grips the pitchfork.
  ctx.strokeStyle = '#b03a22';
  ctx.lineWidth = 9;
  const swing = running ? Math.sin(f.runPhase) * 0.5 : 0.2;
  ctx.beginPath();
  ctx.moveTo(-22, -88);
  ctx.lineTo(-34, -58 + swing * 14);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(22, -88);
  ctx.lineTo(38, -62 - swing * 14);
  ctx.stroke();

  drawPitchfork(ctx, 44, -52, 0.12 + swing * 0.08);

  // Head with a big nose, moustache, and a straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(2, -116, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(18, -112, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(10, -106, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: narrowed when chasing, scanning when searching.
  ctx.fillStyle = '#241811';
  const look = f.mode === 'search' ? f.searchLook * 4 : 2;
  ctx.beginPath();
  ctx.arc(6 + look, -120, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(14 + look, -120, 2.8, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat, flying off when the turkey clears a stage.
  const hatY = f.hatOff > 0 ? -150 - (0.5 - f.hatOff) * 120 : -130;
  ctx.save();
  ctx.translate(2, hatY);
  ctx.rotate(f.hatOff > 0 ? 0.6 : -0.06);
  ctx.fillStyle = '#d9b878';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-20, -14, 40, 14);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-20, -4, 40, 4);
  ctx.restore();
  // Searching: a hand shading the eyes.
  if (f.mode === 'search') {
    ctx.strokeStyle = '#e8b98a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-18, -92);
    ctx.lineTo(-4, -128);
    ctx.stroke();
  }
  ctx.restore();

  // Alert mark when he is closing in.
  if (f.mode !== 'search' && f.gap < 170) {
    const pulse = 1 + Math.sin(time * 9) * 0.12;
    ctx.save();
    ctx.translate(x + 6, y - 178);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#e33d1f';
    ctx.font = '900 44px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 0);
    ctx.restore();
  }
}
