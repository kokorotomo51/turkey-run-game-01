// The run's three stages: the farmyard, the barn, and the kitchen. Each
// stage is a stretch of distance with its own scroll speed, its own look,
// and a banner when the turkey crosses into it. The escape ends at the
// woods past the kitchen door.

export const STAGE_LENGTH_M = 900;
export const STAGE_COUNT = 3;
export const ESCAPE_DISTANCE_M = STAGE_LENGTH_M * STAGE_COUNT;

export const STAGES = [
  {
    name: 'The Farmyard',
    subtitle: 'Dodge the fences. Mind the mud.',
    speed: 265,
    gapDrain: 7.5,
  },
  {
    name: 'The Barn',
    subtitle: 'Hay bales hide you. Crates do not.',
    speed: 305,
    gapDrain: 8.5,
  },
  {
    name: 'The Kitchen',
    subtitle: 'Ovens breathe fire. Knives fall.',
    speed: 345,
    gapDrain: 9.5,
  },
];

export function stageAt(distanceM) {
  const index = Math.min(STAGE_COUNT - 1, Math.floor(distanceM / STAGE_LENGTH_M));
  return { index, def: STAGES[index] };
}

export function stageProgress(distanceM) {
  const index = Math.min(STAGE_COUNT - 1, Math.floor(distanceM / STAGE_LENGTH_M));
  return {
    index,
    intoStage: distanceM - index * STAGE_LENGTH_M,
    stageLeft: STAGE_LENGTH_M - (distanceM - index * STAGE_LENGTH_M),
  };
}

export function makeRun() {
  return {
    distanceM: 0,
    score: 0,
    corn: 0,
    lives: 3,
    maxLives: 5,
    stageIndex: 0,
    banner: null,
    bannerTimer: 0,
    finished: false,
  };
}

export function showStageBanner(run, index) {
  run.banner = STAGES[index];
  run.bannerTimer = 2.4;
}
