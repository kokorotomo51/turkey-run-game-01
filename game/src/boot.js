// Gobble Gallop: boot, the main loop, and the rules that tie the turkey,
// the farmer, the hazards, and the stages together. The game runs at a
// fixed logical size of 1280x720; the page scales the canvas to the window.

import { drawScenery, GROUND_Y, VIEW_W, VIEW_H } from './scenery.js';
import { makeTurkey, updateTurkey, drawTurkey, turkeyHitbox } from './turkey.js';
import {
  makeFarmer,
  updateFarmer,
  drawFarmer,
  farmerStartSearch,
  farmerLunge,
  farmerPushBack,
  farmerCaught,
  START_GAP,
} from './farmer.js';
import {
  makeHazards,
  spawnHazard,
  nextSpawnGap,
  updateHazards,
  hazardContact,
  drawHazards,
} from './hazards.js';
import {
  makePickups,
  spawnCornArc,
  spawnFeatherPickup,
  spawnPickup,
  pickupContact,
  updatePickups,
  drawPickups,
} from './pickups.js';
import {
  makeParticles,
  updateParticles,
  drawParticles,
  spawnDust,
  spawnFeatherBurst,
  spawnLeaf,
  spawnAlert,
  spawnSparkle,
} from './particles.js';
import { makeRun, stageAt, showStageBanner, ESCAPE_DISTANCE_M } from './stages.js';
import {
  drawHud,
  drawStageBanner,
  drawTitleScreen,
  drawPausedScreen,
  drawCaughtScreen,
  drawEscapedScreen,
} from './hud.js';
import {
  keys,
  pressed,
  attachInput,
  clearButtons,
  takeClick,
  endFrameInput,
} from './input.js';
import {
  unlockAudio,
  toggleMute,
  playJump,
  playGobble,
  playCorn,
  playFeather,
  playStumble,
  playAlarm,
  playStageClear,
  playCaught,
  playEscaped,
  playClick,
} from './sounds.js';

const PX_PER_METER = 40;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = 'title';
let time = 0;
let scroll = 0;
let shake = 0;
let photo = false;

let turkey = makeTurkey();
let farmer = makeFarmer();
let hazards = makeHazards();
let pickups = makePickups();
let particles = makeParticles();
let run = makeRun();
let nextHazardAt = 0;
let nextCornAt = 0;
let leafTimer = 0;
let rngState = 1234567;

function rng() {
  rngState = (rngState * 1103515245 + 12345) & 0x7fffffff;
  return rngState / 0x7fffffff;
}

function resetRun() {
  turkey = makeTurkey();
  farmer = makeFarmer();
  hazards = makeHazards();
  pickups = makePickups();
  particles = makeParticles();
  run = makeRun();
  scroll = 0;
  shake = 0;
  rngState = 1234567;
  nextHazardAt = 780;
  nextCornAt = 620;
  showStageBanner(run, 0);
}

function startGame() {
  resetRun();
  tapJump = false;
  state = 'playing';
  playClick();
  playGobble();
}

function endRunCaught() {
  state = 'caught';
  playCaught();
}

function endRunEscaped() {
  state = 'escaped';
  run.score += run.lives * 200;
  playEscaped();
}

function stageSpeed(stageIndex, inMud, hunkered) {
  const def = [265, 305, 345][stageIndex];
  let speed = def;
  if (inMud) speed *= 0.55;
  if (hunkered) speed *= 0.65;
  return speed;
}

function spawnAhead() {
  const horizon = scroll + VIEW_W + 240;
  while (nextHazardAt < horizon) {
    const { index } = stageAt(nextHazardAt / PX_PER_METER);
    spawnHazard(hazards, index, nextHazardAt, rng);
    nextHazardAt += nextSpawnGap(index, rng);
  }
  while (nextCornAt < horizon) {
    if (rng() < 0.08) {
      spawnFeatherPickup(pickups, nextCornAt, rng);
    } else if (rng() < 0.6) {
      spawnCornArc(pickups, nextCornAt, rng);
    } else {
      spawnPickup(pickups, 'corn', nextCornAt, GROUND_Y - 120, rng);
      spawnPickup(pickups, 'corn', nextCornAt + 56, GROUND_Y - 120, rng);
      spawnPickup(pickups, 'corn', nextCornAt + 112, GROUND_Y - 120, rng);
    }
    nextCornAt += 520 + rng() * 320;
  }
}

function updatePlaying(dt) {
  const box = turkeyHitbox(turkey);
  const { index: stageIndex } = stageAt(run.distanceM);

  // Hazard contacts first: mud and hay shape this frame's speed.
  let inMud = false;
  let nearHay = null;
  for (const h of hazards) {
    const contact = hazardContact(h, h.worldX - scroll, box, turkey);
    if (contact === 'mud') inMud = true;
    if (contact === 'hay') nearHay = h;
  }

  const input = {
    left: keys.left,
    right: keys.right,
    down: keys.down,
    jumpPressed: pressed.jump || tapJump,
  };
  tapJump = false;
  const speed = stageSpeed(stageIndex, inMud, input.down);
  const speedScale = speed / 265;

  updateTurkey(turkey, input, dt, speedScale, () => {
    playJump();
    spawnDust(particles, turkey.x, turkey.y, 5);
  });
  updateFarmer(farmer, dt, true, turkey.hidden, speedScale, () => {
    playAlarm();
    spawnAlert(particles, turkey.x - farmer.gap + 6, GROUND_Y - 168);
  });

  // Hiding: hunker beside a hay bale and the farmer loses the trail.
  if (nearHay && input.down && !turkey.hidden && farmer.gap < 340) {
    turkey.hidden = true;
    farmerStartSearch(farmer, 2.2);
    farmerPushBack(farmer, 45);
    spawnSparkle(particles, turkey.x, turkey.y - 60);
    playGobble();
  }
  if (turkey.hidden) {
    if (!input.down || turkey.hideTimer > 2.8) turkey.hidden = false;
    if (nearHay === null) turkey.hidden = false;
  }

  // Hunkering is a breather: the farmer falls a little behind.
  if (input.down && turkey.onGround && !turkey.hidden) {
    farmerPushBack(farmer, 10 * dt);
  }
  if (inMud) {
    farmer.gap -= 26 * dt;
    if (Math.random() < dt * 8) spawnDust(particles, turkey.x, GROUND_Y, 2, '#5a3a20');
  }

  // Collisions that cost a life, skipped while hidden or untouchable.
  if (!turkey.hidden && turkey.invuln <= 0) {
    for (const h of hazards) {
      const contact = hazardContact(h, h.worldX - scroll, box, turkey);
      if (contact === 'stumble') {
        run.lives -= 1;
        turkey.invuln = 1.2;
        shake = 0.35;
        farmerLunge(farmer);
        farmerPushBack(farmer, -90);
        spawnFeatherBurst(particles, turkey.x, turkey.y - 30);
        spawnDust(particles, turkey.x, turkey.y, 8);
        playStumble();
        if (h.type !== 'oven' && h.type !== 'knife') h.dead = true;
        break;
      }
    }
  }

  // Pickups.
  const got = pickupContact(pickups, scroll, box);
  if (got && !turkey.hidden) {
    if (got.kind === 'corn') {
      run.corn += 1;
      run.score += 50;
      farmerPushBack(farmer, 8);
      spawnSparkle(particles, got.worldX - scroll, got.y);
      playCorn();
    } else {
      run.lives = Math.min(run.maxLives, run.lives + 1);
      spawnSparkle(particles, got.worldX - scroll, got.y);
      playFeather();
    }
  }

  // World motion and distance.
  scroll += speed * dt;
  const distDelta = (speed * dt) / PX_PER_METER;
  run.distanceM += distDelta;
  run.score += distDelta;
  spawnAhead();
  updateHazards(hazards, dt, scroll, stageIndex, turkey.x);
  updatePickups(pickups, scroll);

  // Stage crossings.
  const now = stageAt(run.distanceM);
  if (now.index !== run.stageIndex) {
    run.stageIndex = now.index;
    showStageBanner(run, now.index);
    run.score += 500;
    farmer.hatOff = 0.5;
    playStageClear();
  }
  if (run.bannerTimer > 0) run.bannerTimer -= dt;

  // Ambient leaves.
  leafTimer -= dt;
  if (leafTimer <= 0) {
    leafTimer = 0.5 + Math.random() * 0.9;
    spawnLeaf(particles, VIEW_W + 20, 120 + Math.random() * 300);
  }
  updateParticles(particles, dt);

  // Endings.
  if (run.lives <= 0 || farmerCaught(farmer)) {
    endRunCaught();
    return;
  }
  if (run.distanceM >= ESCAPE_DISTANCE_M) {
    endRunEscaped();
  }
}

let tapJump = false;

function handleClicks() {
  const click = takeClick();
  if (click === null) return;
  if (click.button !== null) {
    click.button.onClick();
    return;
  }
  if (state === 'playing') tapJump = true;
}

function update(dt) {
  if (pressed.mute) toggleMute();
  if (state === 'title') {
    turkey.runPhase += dt * 3;
    farmer.runPhase += dt * 3;
    leafTimer -= dt;
    if (leafTimer <= 0) {
      leafTimer = 0.6 + Math.random();
      spawnLeaf(particles, VIEW_W + 20, 120 + Math.random() * 300);
    }
    updateParticles(particles, dt);
    if (pressed.enter) startGame();
    return;
  }
  if (state === 'paused') {
    if (pressed.pause || pressed.enter) {
      state = 'playing';
      playClick();
    }
    return;
  }
  if (state === 'caught' || state === 'escaped') {
    if (pressed.enter) startGame();
    updateParticles(particles, dt);
    return;
  }
  if (pressed.pause) {
    state = 'paused';
    playClick();
    return;
  }
  updatePlaying(dt);
}

function render() {
  ctx.save();
  if (shake > 0) {
    ctx.translate((Math.random() - 0.5) * 12 * shake, (Math.random() - 0.5) * 10 * shake);
  }
  const { index: stageIndex } = stageAt(run.distanceM);
  drawScenery(ctx, state === 'title' ? 0 : stageIndex, scroll, time);
  drawPickups(ctx, pickups, scroll, time);
  drawHazards(ctx, hazards, scroll, time);
  drawFarmer(ctx, farmer, turkey.x, time);
  drawTurkey(ctx, turkey, time);
  drawParticles(ctx, particles);
  ctx.restore();

  if (state === 'playing' || state === 'paused') {
    drawHud(ctx, run, farmer.gap, stageIndex, time, () => {
      state = 'paused';
      playClick();
    }, () => toggleMute());
    drawStageBanner(ctx, run);
  }
  if (state === 'title') {
    drawTitleScreen(ctx, time, startGame, () => toggleMute());
  } else if (state === 'paused') {
    drawPausedScreen(
      ctx,
      () => {
        state = 'playing';
        playClick();
      },
      startGame,
      () => toggleMute(),
    );
  } else if (state === 'caught') {
    drawCaughtScreen(ctx, run, startGame);
  } else if (state === 'escaped') {
    drawEscapedScreen(ctx, run, startGame);
  }
}

let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (last === 0) last = now;
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.05) dt = 0.05;
  time += dt;
  if (shake > 0) shake -= dt;

  clearButtons();
  handleClicks();
  if (!photo) update(dt);
  render();
  endFrameInput();
}

// Screenshot staging: ?stage=title|chase|kitchen|escaped|caught freezes the
// game in a composed moment of its own code, for the maker's screenshots.
function stageScene(name) {
  photo = true;
  resetRun();
  if (name === 'title') {
    state = 'title';
    return;
  }
  if (name === 'chase') {
    state = 'playing';
    run.distanceM = 320;
    run.score = 1250;
    run.corn = 6;
    run.stageIndex = 0;
    scroll = 320 * PX_PER_METER;
    turkey.x = 400;
    turkey.y = GROUND_Y - 120;
    turkey.vy = -120;
    turkey.onGround = false;
    farmer.gap = 150;
    hazards.length = 0;
    pickups.length = 0;
    spawnHazard(hazards, 0, scroll + 660, rng);
    hazards[0].type = 'fence';
    spawnHazard(hazards, 0, scroll + 900, rng);
    hazards[1].type = 'mud';
    spawnCornArc(pickups, scroll + 520, rng);
  }
  if (name === 'kitchen') {
    state = 'playing';
    run.distanceM = 2050;
    run.score = 4300;
    run.corn = 21;
    run.lives = 2;
    run.stageIndex = 2;
    scroll = 2050 * PX_PER_METER;
    turkey.x = 430;
    turkey.hunkered = true;
    farmer.gap = 190;
    hazards.length = 0;
    pickups.length = 0;
    const oven = spawnHazard(hazards, 2, scroll + 560, rng);
    oven.type = 'oven';
    oven.phase = 'flame';
    oven.timer = 0.5;
    const knife = spawnHazard(hazards, 2, scroll + 700, rng);
    knife.type = 'knife';
    knife.y = 300;
    knife.vy = 900;
    spawnCornArc(pickups, scroll + 880, rng);
  }
  if (name === 'escaped') {
    state = 'escaped';
    run.distanceM = ESCAPE_DISTANCE_M;
    run.score = 6250;
    run.corn = 34;
    run.lives = 2;
    run.stageIndex = 2;
    scroll = ESCAPE_DISTANCE_M * PX_PER_METER;
  }
  if (name === 'caught') {
    state = 'caught';
    run.distanceM = 1240;
    run.score = 2100;
    run.corn = 9;
    run.lives = 0;
    run.stageIndex = 1;
    scroll = 1240 * PX_PER_METER;
    farmer.gap = 58;
  }
  // Staged moments never show the stage banner: the HUD already names the
  // stage, and the banner would cover the middle of the picture.
  run.banner = null;
  run.bannerTimer = 0;
}

attachInput(canvas, unlockAudio);

const params = new URLSearchParams(window.location.search);
const staged = params.get('stage');
if (staged !== null) {
  stageScene(staged);
} else {
  showStageBanner(run, 0);
  run.bannerTimer = 0;
}

// Read-only state for play-testing: the page's own code, nothing the game needs.
window.__turkeyGame = {
  get state() {
    return state;
  },
  get score() {
    return Math.floor(run.score);
  },
  get distance() {
    return Math.floor(run.distanceM);
  },
  get lives() {
    return run.lives;
  },
  get gap() {
    return Math.round(farmer.gap);
  },
  get stage() {
    return run.stageIndex;
  },
  start() {
    startGame();
  },
};

requestAnimationFrame(frame);
