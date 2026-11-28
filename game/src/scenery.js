// Parallax scenery for the three stages: the farmyard, the barn, and the
// kitchen. Everything is drawn from shapes, no images, in one coherent
// autumn palette. Each layer scrolls at its own fraction of the world
// scroll so the run reads as movement.

export const GROUND_Y = 600;
export const VIEW_W = 1280;
export const VIEW_H = 720;

const SKIES = [
  { top: '#f7b267', mid: '#f9d976', low: '#f2e3b3' },
  { top: '#8a5a3b', mid: '#b07a4a', low: '#c99a5e' },
  { top: '#3d2b23', mid: '#6b4a33', low: '#8a6242' },
];

function sky(ctx, stage, time) {
  const s = SKIES[stage];
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, s.top);
  g.addColorStop(0.55, s.mid);
  g.addColorStop(1, s.low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);
  // Sun or hanging lamp glow, per stage.
  if (stage === 2) {
    ctx.save();
    ctx.fillStyle = '#ffd98a';
    ctx.globalAlpha = 0.25 + 0.05 * Math.sin(time * 2);
    ctx.beginPath();
    ctx.arc(1060, 90, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = stage === 0 ? '#fff3c4' : '#e8c98a';
    ctx.beginPath();
    ctx.arc(stage === 0 ? 1080 : 180, stage === 0 ? 92 : 84, 52, 0, Math.PI * 2);
    ctx.fill();
  }
  // Drifting clouds in the farmyard, dust motes in the barn, steam in the kitchen.
  ctx.fillStyle = stage === 0 ? 'rgba(255,250,235,0.85)' : 'rgba(240,220,180,0.16)';
  const speed = stage === 0 ? 12 : 4;
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 360 + time * speed) % (VIEW_W + 320)) - 160;
    const cy = 60 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 66, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 48, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 46, cy + 8, 42, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function hills(ctx, stage, scroll) {
  ctx.fillStyle = stage === 0 ? '#b57a3a' : stage === 1 ? '#5e3d26' : '#4a3226';
  const off = (scroll * 0.12) % 640;
  for (let i = -1; i < 4; i++) {
    const x = i * 640 - off;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.quadraticCurveTo(x + 160, GROUND_Y - 190, x + 320, GROUND_Y);
    ctx.quadraticCurveTo(x + 480, GROUND_Y - 150, x + 640, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
  if (stage === 0) {
    // A distant red barn and a windmill on the horizon.
    const bx = 900 - ((scroll * 0.12) % (VIEW_W + 500));
    ctx.fillStyle = '#a83c14';
    ctx.fillRect(bx, GROUND_Y - 150, 150, 150);
    ctx.beginPath();
    ctx.moveTo(bx - 12, GROUND_Y - 150);
    ctx.lineTo(bx + 75, GROUND_Y - 210);
    ctx.lineTo(bx + 162, GROUND_Y - 150);
    ctx.closePath();
    ctx.fillStyle = '#7c2a0e';
    ctx.fill();
    ctx.fillStyle = '#f5d9a8';
    ctx.fillRect(bx + 60, GROUND_Y - 110, 30, 40);
  }
  if (stage === 2) {
    // Kitchen window with night outside, far wall.
    ctx.fillStyle = '#241811';
    ctx.fillRect(120, 90, 300, 210);
    ctx.fillStyle = '#f7e6b0';
    ctx.fillRect(140, 110, 260, 170);
    ctx.fillStyle = '#241811';
    ctx.fillRect(262, 110, 16, 170);
    ctx.fillRect(140, 186, 260, 14);
    ctx.fillStyle = '#c96a1e';
    ctx.beginPath();
    ctx.arc(330, 200, 34, 0, Math.PI * 2);
    ctx.fill();
  }
}

function midground(ctx, stage, scroll) {
  const off = (scroll * 0.35) % 320;
  if (stage === 0) {
    // Fence rails marching past.
    ctx.strokeStyle = '#7c4a21';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    for (let i = -1; i < 6; i++) {
      const x = i * 320 - off;
      ctx.beginPath();
      ctx.moveTo(x - 60, GROUND_Y - 78);
      ctx.lineTo(x + 220, GROUND_Y - 92);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 60, GROUND_Y - 44);
      ctx.lineTo(x + 220, GROUND_Y - 58);
      ctx.stroke();
    }
    ctx.fillStyle = '#8a5a2b';
    for (let i = -1; i < 6; i++) {
      const x = i * 320 - off + 40;
      ctx.fillRect(x, GROUND_Y - 112, 16, 112);
    }
    // Pumpkins and corn stalks.
    ctx.fillStyle = '#c96a1e';
    for (let i = 0; i < 3; i++) {
      const x = ((i * 430 + 180 - scroll * 0.35) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      ctx.beginPath();
      ctx.ellipse(x, GROUND_Y - 16, 26, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - 3, GROUND_Y - 38, 6, 12);
    }
  } else if (stage === 1) {
    // Barn planks and hanging lanterns.
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(0, 120, VIEW_W, GROUND_Y - 120);
    ctx.fillStyle = '#5a3718';
    for (let y = 150; y < GROUND_Y; y += 64) {
      ctx.fillRect(0, y, VIEW_W, 5);
    }
    for (let i = -1; i < 5; i++) {
      const x = i * 330 - off;
      ctx.fillStyle = '#7c4a21';
      ctx.fillRect(x, 120, 12, GROUND_Y - 120);
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.arc(x + 120, 168, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2410';
      ctx.fillRect(x + 114, 152, 12, 6);
    }
  } else {
    // Kitchen cabinets, shelves and a wall clock.
    ctx.fillStyle = '#7a4a28';
    ctx.fillRect(0, 110, VIEW_W, 240);
    ctx.fillStyle = '#5e3620';
    for (let x = 0; x < VIEW_W; x += 190) {
      ctx.fillRect(x, 118, 6, 224);
    }
    ctx.fillStyle = '#e8d9b0';
    for (let i = 0; i < 4; i++) {
      const x = 90 + i * 300;
      ctx.fillRect(x, 250, 150, 10);
      ctx.fillStyle = '#c96a1e';
      ctx.beginPath();
      ctx.arc(x + 40, 232, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3d7a3a';
      ctx.fillRect(x + 80, 224, 26, 26);
      ctx.fillStyle = '#e8d9b0';
    }
    ctx.fillStyle = '#f5d9a8';
    ctx.beginPath();
    ctx.arc(640, 180, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b1a12';
    ctx.beginPath();
    ctx.arc(640, 180, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f5d9a8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(640, 180);
    ctx.lineTo(640, 156);
    ctx.moveTo(640, 180);
    ctx.lineTo(660, 180);
    ctx.stroke();
  }
}

function ground(ctx, stage, scroll) {
  if (stage === 0) {
    ctx.fillStyle = '#9a6a35';
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = '#8a5a2b';
    const off = scroll % 90;
    for (let x = -90; x < VIEW_W + 90; x += 90) {
      ctx.fillRect(x - off, GROUND_Y + 34, 46, 8);
      ctx.fillRect(x - off + 20, GROUND_Y + 78, 30, 7);
    }
    ctx.fillStyle = '#c9a06b';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 8);
  } else if (stage === 1) {
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = '#6b4526';
    const off = scroll % 120;
    for (let x = -120; x < VIEW_W + 120; x += 120) {
      ctx.fillRect(x - off, GROUND_Y, 4, VIEW_H - GROUND_Y);
    }
    ctx.fillStyle = '#d9b878';
    const straw = scroll % 70;
    for (let x = -70; x < VIEW_W + 70; x += 70) {
      ctx.fillRect(x - straw, GROUND_Y + 26, 34, 4);
      ctx.fillRect(x - straw + 12, GROUND_Y + 66, 26, 4);
    }
  } else {
    ctx.fillStyle = '#b8a888';
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = '#a3937a';
    const off = scroll % 80;
    for (let x = -80; x < VIEW_W + 80; x += 80) {
      ctx.fillRect(x - off, GROUND_Y, 4, VIEW_H - GROUND_Y);
    }
    for (let y = GROUND_Y + 40; y < VIEW_H; y += 40) {
      ctx.fillRect(0, y, VIEW_W, 3);
    }
    ctx.fillStyle = '#d8c8a8';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  }
}

export function drawScenery(ctx, stage, scroll, time) {
  sky(ctx, stage, time);
  hills(ctx, stage, scroll);
  midground(ctx, stage, scroll);
  ground(ctx, stage, scroll);
}
