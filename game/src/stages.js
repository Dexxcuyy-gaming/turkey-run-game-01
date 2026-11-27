// Turkey Run — the escape route. Three stages, each harder than the last:
// the farmyard, the barn, then the kitchen — and past the kitchen, the woods.
import { GOAL_DISTANCE_M } from './config.js';

export const STAGES = [
  {
    index: 0,
    name: 'THE FARMYARD',
    fromM: 0,
    toM: 300,
    banner: 'THE FARMYARD — RUN!',
    skyTop: '#5fb6f0',
    skyBottom: '#cfeeff',
    grass: '#58b368',
    grassDark: '#3f9e52',
    ground: '#c98d4b',
    accent: '#ff7a1a', // pumpkins
    speedMul: 1.0,
  },
  {
    index: 1,
    name: 'THE BARN',
    fromM: 300,
    toM: 700,
    banner: 'THE BARN — HE IS RIGHT BEHIND YOU!',
    skyTop: '#f2a65e',
    skyBottom: '#ffe3b3',
    grass: '#d9a441',
    grassDark: '#b9832f',
    ground: '#a9713a',
    accent: '#e23b3b', // barn red
    speedMul: 1.12,
  },
  {
    index: 2,
    name: 'THE KITCHEN',
    fromM: 700,
    toM: GOAL_DISTANCE_M,
    banner: 'THE KITCHEN — DODGE THE OVEN!',
    skyTop: '#8a6f5c',
    skyBottom: '#e8d5b5',
    grass: '#c9b18c',
    grassDark: '#a98f68',
    ground: '#8a6f5c',
    accent: '#ff9d2e', // oven glow
    speedMul: 1.24,
  },
];

export function stageFor(distanceM) {
  for (const stage of STAGES) {
    if (distanceM < stage.toM) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function stageProgress(distanceM, stage) {
  const span = stage.toM - stage.fromM;
  return Math.max(0, Math.min(1, (distanceM - stage.fromM) / span));
}
