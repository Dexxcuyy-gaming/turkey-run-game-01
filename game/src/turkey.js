// Turkey Run — the player. A side-view runner: the turkey stays at a fixed
// screen x while the world scrolls; it jumps with gravity and slides low under
// the carving knife. Sliding and jumping are mutually exclusive.
import { GRAVITY, GROUND_Y, JUMP_VELOCITY, PLAYER_X, SLIDE_TIME } from './config.js';

export function createTurkey() {
  const turkey = {
    x: PLAYER_X,
    y: GROUND_Y, // feet on the ground
    vy: 0,
    sliding: false,
    slideLeft: 0,
    invulnLeft: 0, // blinking safety after a hit
    runCycle: 0, // leg-waddle animation phase
    grounded: true,

    reset() {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.sliding = false;
      turkey.slideLeft = 0;
      turkey.invulnLeft = 0;
      turkey.runCycle = 0;
      turkey.grounded = true;
    },

    // The turkey's collision box. Smaller than the art so near-misses feel fair.
    box() {
      if (turkey.sliding) return { x: turkey.x - 34, y: turkey.y - 34, w: 78, h: 34 };
      return { x: turkey.x - 26, y: turkey.y - 66, w: 58, h: 66 };
    },

    update(dt, input, audio) {
      // jump: only from the ground, and not while sliding
      if (input.jumpQueued() && turkey.grounded && !turkey.sliding) {
        turkey.vy = JUMP_VELOCITY;
        turkey.grounded = false;
        turkey.sliding = false;
        audio.jump();
      }
      // slide: only on the ground; a slide cancels a jump's landing crouch
      if (input.slideQueued() && turkey.grounded) {
        turkey.sliding = true;
        turkey.slideLeft = SLIDE_TIME;
        audio.slide();
      }
      if (turkey.sliding) {
        turkey.slideLeft -= dt;
        if (turkey.slideLeft <= 0) turkey.sliding = false;
      }

      if (!turkey.grounded) {
        turkey.vy += GRAVITY * dt;
        turkey.y += turkey.vy * dt;
        if (turkey.y >= GROUND_Y) {
          turkey.y = GROUND_Y;
          turkey.vy = 0;
          turkey.grounded = true;
        }
      }
      if (turkey.invulnLeft > 0) turkey.invulnLeft -= dt;
      turkey.runCycle += dt * (turkey.grounded ? 11 : 4);
    },

    isInvulnerable() { return turkey.invulnLeft > 0; },
    hurt(seconds) { turkey.invulnLeft = seconds; },
  };
  turkey.reset();
  return turkey;
}
