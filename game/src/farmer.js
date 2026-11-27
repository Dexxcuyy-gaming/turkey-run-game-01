// Turkey Run — the farmer. He runs behind the turkey and never stops. The gap
// between them is the chase pressure: it closes when the turkey stumbles (a hit,
// a "SPOTTED!" burst) and re-opens slowly while the turkey runs clean — and a
// little with every corn eaten. If the gap closes to the grab distance, the
// farmer catches the turkey on the spot, lives or no lives.
import {
  FARMER_CORN_BACK, FARMER_HIT_CLOSE, FARMER_MAX_GAP, FARMER_MIN_GAP,
  FARMER_RECOVER, FARMER_START_GAP, PLAYER_X,
} from './config.js';

export function createFarmer() {
  const farmer = {
    gap: FARMER_START_GAP,
    lungeLeft: 0, // seconds of burst speed after a stumble
    spottedFlash: 0, // seconds the SPOTTED! banner shows
    stride: 0, // leg animation phase

    reset() {
      farmer.gap = FARMER_START_GAP;
      farmer.lungeLeft = 0;
      farmer.spottedFlash = 0;
      farmer.stride = 0;
    },

    get x() { return PLAYER_X - farmer.gap; },

    // called when the turkey is hit: the farmer lunges forward and shouts
    stumble() {
      farmer.gap = Math.max(FARMER_MIN_GAP, farmer.gap - FARMER_HIT_CLOSE);
      farmer.lungeLeft = 0.55;
      farmer.spottedFlash = 1.1;
    },

    cornEaten() {
      farmer.gap = Math.min(FARMER_MAX_GAP, farmer.gap + FARMER_CORN_BACK);
    },

    update(dt, speed) {
      if (farmer.lungeLeft > 0) farmer.lungeLeft -= dt;
      if (farmer.spottedFlash > 0) farmer.spottedFlash -= dt;
      // clean running slowly re-opens the gap; a lunge holds it shut
      if (farmer.lungeLeft <= 0 && farmer.gap < FARMER_MAX_GAP) {
        farmer.gap = Math.min(FARMER_MAX_GAP, farmer.gap + FARMER_RECOVER * dt);
      }
      farmer.stride += dt * (speed / 34);
    },

    // true the moment the farmer is close enough to grab the turkey
    hasCaught() { return farmer.gap <= FARMER_MIN_GAP; },
    isLunging() { return farmer.lungeLeft > 0; },
    isSpotted() { return farmer.spottedFlash > 0; },
  };
  farmer.reset();
  return farmer;
}
