// The HUD and the menu screens: the score bar, the farmer-proximity meter,
// the title screen, the pause screen, and both end screens. Buttons are
// canvas rectangles registered fresh every frame so clicks always match
// what is on screen.

import { registerButton, hoverButton, mousePosition } from './input.js';
import { isMuted } from './sounds.js';
import { ESCAPE_DISTANCE_M, STAGES } from './stages.js';
import { VIEW_W } from './scenery.js';

const BAR_H = 62;

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,217,168,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 900) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawButton(ctx, id, x, y, w, h, label, onClick, accent) {
  const mouse = mousePosition();
  const hot = hoverButton(mouse.x, mouse.y) && mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  ctx.fillStyle = hot ? (accent || '#e0a83c') : '#c96a1e';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#f5d9a8';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 24, '#fff8e6', 'center');
  registerButton(id, x, y, w, h, onClick);
  return hot;
}

function drawFeatherIcon(ctx, x, y, scale, gold) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = gold ? '#ffd94d' : '#e8d9b0';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 16, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(3, 15);
  ctx.lineTo(-3, -15);
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, run, farmerGap, stageIndex, time, onPause, onMute) {
  ctx.fillStyle = 'rgba(30,18,10,0.62)';
  ctx.fillRect(0, 0, VIEW_W, BAR_H);
  ctx.fillStyle = 'rgba(245,217,168,0.25)';
  ctx.fillRect(0, BAR_H, VIEW_W, 2);

  text(ctx, `SCORE ${String(Math.floor(run.score)).padStart(5, '0')}`, 24, 24, 26, '#fff8e6');
  text(ctx, `CORN ${run.corn}`, 24, 48, 17, '#f2c230', 'left', 700);

  // Distance progress across the whole escape.
  const barX = 330;
  const barW = 460;
  const barY = 20;
  ctx.fillStyle = 'rgba(245,217,168,0.25)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 14, 7);
  ctx.fill();
  const frac = Math.min(1, run.distanceM / ESCAPE_DISTANCE_M);
  ctx.fillStyle = '#e0a83c';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW * frac, 14, 7);
  ctx.fill();
  for (let i = 1; i < 3; i++) {
    const sx = barX + (barW * i) / 3;
    ctx.fillStyle = '#2b1a12';
    ctx.fillRect(sx - 1, barY, 3, 14);
  }
  text(ctx, STAGES[stageIndex].name.toUpperCase(), barX + barW / 2, 50, 16, '#f5d9a8', 'center', 700);
  text(ctx, `${Math.floor(run.distanceM)}m / ${ESCAPE_DISTANCE_M}m`, barX + barW + 14, 27, 17, '#fff8e6', 'left', 700);

  // Lives as feathers.
  for (let i = 0; i < run.maxLives; i++) {
    const lx = 950 + i * 30;
    if (i < run.lives) drawFeatherIcon(ctx, lx, 26, 1, false);
    else {
      ctx.globalAlpha = 0.25;
      drawFeatherIcon(ctx, lx, 26, 1, false);
      ctx.globalAlpha = 1;
    }
  }
  // Farmer proximity meter: label above the bar so it never runs under
  // the pause and mute buttons.
  const meterX = 950;
  const meterW = 150;
  text(ctx, 'FARMER', meterX + meterW, 36, 13, '#f5d9a8', 'right', 700);
  ctx.fillStyle = 'rgba(245,217,168,0.25)';
  ctx.beginPath();
  ctx.roundRect(meterX, 44, meterW, 10, 5);
  ctx.fill();
  const danger = 1 - Math.max(0, Math.min(1, (farmerGap - 56) / 364));
  ctx.fillStyle = danger > 0.66 ? '#e33d1f' : danger > 0.33 ? '#e0a83c' : '#3d7a3a';
  ctx.beginPath();
  ctx.roundRect(meterX, 44, meterW * danger, 10, 5);
  ctx.fill();

  // Pause and mute buttons.
  drawButton(ctx, 'pause', 1160, 8, 48, 44, 'II', onPause);
  drawButton(ctx, 'mute', 1216, 8, 48, 44, isMuted() ? 'X' : '♪', onMute);
  void time;
}

export function drawStageBanner(ctx, run) {
  if (!run.banner || run.bannerTimer <= 0) return;
  const alpha = Math.min(1, run.bannerTimer / 0.5, (2.4 - run.bannerTimer) / 0.3 + 0.4);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  panel(ctx, VIEW_W / 2 - 320, 130, 640, 108, 'rgba(30,18,10,0.78)');
  text(ctx, run.banner.name.toUpperCase(), VIEW_W / 2, 172, 40, '#ffd94d', 'center');
  text(ctx, run.banner.subtitle, VIEW_W / 2, 208, 20, '#f5d9a8', 'center', 700);
  ctx.restore();
}

function controlsBlock(ctx, cx, y) {
  const rows = [
    ['← → / A D', 'pace back and forth'],
    ['↑ / SPACE / CLICK', 'jump'],
    ['↓ / S', 'hunker — hide in hay, catch breath'],
    ['P', 'pause      M  mute'],
  ];
  let ry = y;
  for (const [key, what] of rows) {
    text(ctx, key, cx - 250, ry, 20, '#ffd94d', 'left', 900);
    text(ctx, what, cx - 20, ry, 20, '#fff8e6', 'left', 700);
    ry += 32;
  }
}

export function drawTitleScreen(ctx, time, onStart, onMute) {
  ctx.fillStyle = 'rgba(30,18,10,0.45)';
  ctx.fillRect(0, 0, VIEW_W, 720);
  const bob = Math.sin(time * 1.6) * 6;
  panel(ctx, VIEW_W / 2 - 430, 96 + bob * 0.3, 860, 520, 'rgba(43,26,18,0.92)');
  text(ctx, 'GOBBLE GALLOP', VIEW_W / 2, 168, 72, '#ffd94d', 'center');
  text(ctx, "Tilly's Thanksgiving Escape", VIEW_W / 2, 218, 28, '#f5d9a8', 'center', 700);
  text(
    ctx,
    'Farmer Bram is coming for dinner — and Tilly is dinner. Run from the farmyard,',
    VIEW_W / 2,
    262,
    20,
    '#fff8e6',
    'center',
    700,
  );
  text(
    ctx,
    'through the barn, and out of the kitchen before he closes in.',
    VIEW_W / 2,
    288,
    20,
    '#fff8e6',
    'center',
    700,
  );
  controlsBlock(ctx, VIEW_W / 2, 340);
  drawButton(ctx, 'start', VIEW_W / 2 - 150, 486, 300, 62, 'START RUNNING', onStart, '#3d7a3a');
  text(ctx, 'or press ENTER', VIEW_W / 2, 572, 17, '#f5d9a8', 'center', 700);
  drawButton(ctx, 'mute-title', 1216, 8, 48, 44, isMuted() ? 'X' : '♪', onMute);
}

export function drawPausedScreen(ctx, onResume, onRestart, onMute) {
  ctx.fillStyle = 'rgba(30,18,10,0.6)';
  ctx.fillRect(0, 0, VIEW_W, 720);
  panel(ctx, VIEW_W / 2 - 300, 210, 600, 300, 'rgba(43,26,18,0.94)');
  text(ctx, 'PAUSED', VIEW_W / 2, 268, 52, '#ffd94d', 'center');
  text(ctx, 'Tilly is catching her breath.', VIEW_W / 2, 312, 20, '#f5d9a8', 'center', 700);
  drawButton(ctx, 'resume', VIEW_W / 2 - 250, 352, 230, 56, 'RESUME', onResume, '#3d7a3a');
  drawButton(ctx, 'restart-pause', VIEW_W / 2 + 20, 352, 230, 56, 'RESTART', onRestart);
  drawButton(ctx, 'mute-pause', 1216, 8, 48, 44, isMuted() ? 'X' : '♪', onMute);
  text(ctx, 'P / ESC to resume', VIEW_W / 2, 452, 17, '#f5d9a8', 'center', 700);
}

export function drawCaughtScreen(ctx, run, onRetry) {
  ctx.fillStyle = 'rgba(60,12,6,0.55)';
  ctx.fillRect(0, 0, VIEW_W, 720);
  panel(ctx, VIEW_W / 2 - 360, 170, 720, 380, 'rgba(43,26,18,0.94)');
  text(ctx, 'CAUGHT!', VIEW_W / 2, 238, 68, '#e33d1f', 'center');
  text(ctx, 'Farmer Bram serves dinner at six. Tilly was the main course.', VIEW_W / 2, 292, 21, '#fff8e6', 'center', 700);
  text(ctx, `SCORE ${Math.floor(run.score)}`, VIEW_W / 2, 348, 30, '#ffd94d', 'center');
  text(
    ctx,
    `Distance ${Math.floor(run.distanceM)}m  •  Corn ${run.corn}  •  ${STAGES[Math.min(2, run.stageIndex)].name}`,
    VIEW_W / 2,
    388,
    19,
    '#f5d9a8',
    'center',
    700,
  );
  drawButton(ctx, 'retry', VIEW_W / 2 - 150, 428, 300, 62, 'TRY AGAIN', onRetry, '#3d7a3a');
  text(ctx, 'or press ENTER', VIEW_W / 2, 516, 17, '#f5d9a8', 'center', 700);
}

export function drawEscapedScreen(ctx, run, onRetry) {
  ctx.fillStyle = 'rgba(20,40,18,0.5)';
  ctx.fillRect(0, 0, VIEW_W, 720);
  panel(ctx, VIEW_W / 2 - 360, 160, 720, 400, 'rgba(43,26,18,0.94)');
  text(ctx, 'ESCAPED!', VIEW_W / 2, 228, 68, '#7ac74f', 'center');
  text(ctx, 'Tilly slips into the woods, free, fat, and full of corn.', VIEW_W / 2, 282, 21, '#fff8e6', 'center', 700);
  text(ctx, 'No turkey was served this Thanksgiving.', VIEW_W / 2, 310, 21, '#f5d9a8', 'center', 700);
  text(ctx, `SCORE ${Math.floor(run.score)}`, VIEW_W / 2, 362, 30, '#ffd94d', 'center');
  text(
    ctx,
    `Distance ${Math.floor(run.distanceM)}m  •  Corn ${run.corn}  •  Lives left ${run.lives}`,
    VIEW_W / 2,
    402,
    19,
    '#f5d9a8',
    'center',
    700,
  );
  drawButton(ctx, 'again', VIEW_W / 2 - 150, 442, 300, 62, 'RUN AGAIN', onRetry, '#3d7a3a');
  text(ctx, 'or press ENTER', VIEW_W / 2, 530, 17, '#f5d9a8', 'center', 700);
}
