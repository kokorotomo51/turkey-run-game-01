// Short-lived particles: kicked-up dust, feather bursts when the turkey
// stumbles, drifting leaves, and the farmer's alert marks. Pure decoration;
// nothing here affects the score or the collision checks.

export function makeParticles() {
  return [];
}

export function spawnDust(list, x, y, count, color) {
  for (let i = 0; i < count; i++) {
    list.push({
      kind: 'dust',
      x: x + (Math.random() - 0.5) * 26,
      y: y - Math.random() * 6,
      vx: -40 - Math.random() * 90,
      vy: -20 - Math.random() * 60,
      life: 0.45 + Math.random() * 0.25,
      age: 0,
      size: 4 + Math.random() * 7,
      color: color || '#c9a06b',
    });
  }
}

export function spawnFeatherBurst(list, x, y) {
  const shades = ['#8a5a2b', '#a06a33', '#e8d9b0', '#6e4520'];
  for (let i = 0; i < 16; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 170;
    list.push({
      kind: 'feather',
      x,
      y: y - 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 90,
      life: 0.7 + Math.random() * 0.5,
      age: 0,
      size: 5 + Math.random() * 6,
      spin: (Math.random() - 0.5) * 9,
      angle: Math.random() * Math.PI,
      color: shades[i % shades.length],
    });
  }
}

export function spawnLeaf(list, x, y) {
  const shades = ['#c96a1e', '#d98a1f', '#a83c14', '#e0a83c'];
  list.push({
    kind: 'leaf',
    x,
    y,
    vx: -30 - Math.random() * 40,
    vy: 18 + Math.random() * 22,
    life: 2.4 + Math.random() * 1.6,
    age: 0,
    size: 5 + Math.random() * 5,
    spin: (Math.random() - 0.5) * 4,
    angle: Math.random() * Math.PI,
    color: shades[Math.floor(Math.random() * shades.length)],
  });
}

export function spawnAlert(list, x, y) {
  list.push({
    kind: 'alert',
    x,
    y,
    vx: 0,
    vy: -46,
    life: 0.8,
    age: 0,
    size: 30,
    spin: 0,
    angle: 0,
    color: '#e33d1f',
  });
}

export function spawnSparkle(list, x, y) {
  for (let i = 0; i < 8; i++) {
    list.push({
      kind: 'sparkle',
      x: x + (Math.random() - 0.5) * 30,
      y: y + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 30,
      vy: -30 - Math.random() * 40,
      life: 0.5 + Math.random() * 0.3,
      age: 0,
      size: 3 + Math.random() * 3,
      spin: 0,
      angle: 0,
      color: '#ffd94d',
    });
  }
}

export function updateParticles(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.age += dt;
    if (p.age >= p.life) {
      list.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'feather' || p.kind === 'leaf') {
      p.vy += 190 * dt;
      p.vy = Math.min(p.vy, 90);
      p.angle += p.spin * dt;
      p.vx *= 1 - 1.4 * dt;
    }
    if (p.kind === 'dust') {
      p.vx *= 1 - 2.2 * dt;
      p.size += 14 * dt;
    }
  }
}

export function drawParticles(ctx, list) {
  for (const p of list) {
    const fade = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    if (p.kind === 'alert') {
      ctx.fillStyle = p.color;
      ctx.font = `900 ${p.size}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', p.x, p.y);
    } else if (p.kind === 'feather' || p.kind === 'leaf') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'sparkle') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * fade + 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
