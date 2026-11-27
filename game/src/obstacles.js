// Turkey Run — hazards and pickups. Obstacles scroll in from the right and the
// turkey jumps over the low ones or slides under the tall hanging blade. Corn is
// worth points (and pushes the farmer back); a rare heart restores a life.
// Spawning is distance-based with a seeded RNG, so a screenshot seed replays
// the same farm every time.
import { CORN_SCORE, GROUND_Y } from './config.js';

// kind: what it is, w/h in px, how to beat it, points for clearing it.
export const OBSTACLE_KINDS = {
  fence:  { w: 46,  h: 58,  beat: 'jump', label: 'Fence' },
  hay:    { w: 74,  h: 66,  beat: 'jump', label: 'Hay bale' },
  crate:  { w: 88,  h: 60,  beat: 'jump', label: 'Pumpkin crate' },
  puddle: { w: 130, h: 22,  beat: 'jump', label: 'Mud puddle' },
  oven:   { w: 118, h: 128, beat: 'jump', label: 'Oven' },
  knife:  { w: 44,  h: 150, beat: 'slide', label: 'Carving knife' },
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createObstacles(seed = 1) {
  const rng = mulberry32(seed);
  const field = {
    items: [], // {kind, x, passed, wobble}
    pickups: [], // {kind: 'corn'|'heart', x, y, taken, bob}
    nextSpawnAt: 420, // distance (px scrolled) of the next spawn
    scrolled: 0,

    reset() {
      field.items = [];
      field.pickups = [];
      field.nextSpawnAt = 420;
      field.scrolled = 0;
    },

    // Pick the next hazard for a stage. Early farmyard is gentle; the kitchen
    // throws ovens and knives at you. Never two tall hazards back to back.
    pickKind(stageIndex, lastKind) {
      const roll = rng();
      const tables = [
        ['fence', 'fence', 'hay', 'crate', 'puddle', 'fence', 'hay'],
        ['fence', 'hay', 'crate', 'puddle', 'knife', 'hay', 'crate'],
        ['oven', 'knife', 'crate', 'oven', 'knife', 'hay', 'puddle'],
      ];
      const table = tables[Math.min(stageIndex, 2)];
      let kind = table[Math.floor(roll * table.length)];
      if ((kind === 'oven' || kind === 'knife') && (lastKind === 'oven' || lastKind === 'knife')) {
        kind = 'hay';
      }
      return kind;
    },

    spawnAt(x, kind, stageIndex) {
      const def = OBSTACLE_KINDS[kind];
      field.items.push({ kind, x, w: def.w, h: def.h, passed: false, wobble: rng() * 6.28 });
      // corn trails: sometimes a little arc of corn over the hazard, sometimes
      // a line of corn on the ground between hazards.
      if (rng() < 0.55) {
        const arc = rng() < 0.5;
        for (let i = 0; i < 3; i++) {
          const cx = x + 10 + i * 34;
          const cy = arc ? GROUND_Y - 120 - Math.sin((i / 2) * Math.PI) * 60 : GROUND_Y - 34;
          field.pickups.push({ kind: 'corn', x: cx, y: cy, taken: false, bob: rng() * 6.28 });
        }
      }
      // a rare heart, always floating where a jump can reach it
      if (stageIndex > 0 && rng() < 0.10) {
        field.pickups.push({ kind: 'heart', x: x + 170, y: GROUND_Y - 150, taken: false, bob: 0 });
      }
    },

    update(dt, speed, stageIndex) {
      const step = speed * dt;
      field.scrolled += step;
      for (const item of field.items) item.x -= step;
      for (const p of field.pickups) p.x -= step;
      field.items = field.items.filter((item) => item.x + item.w > -80);
      field.pickups = field.pickups.filter((p) => p.x > -60 && !p.taken);

      // spawn while the next spawn distance has been scrolled past
      let guard = 0;
      while (field.scrolled >= field.nextSpawnAt && guard++ < 4) {
        const last = field.items[field.items.length - 1];
        const kind = field.pickNext(stageIndex, last ? last.kind : null);
        field.spawnAt(1280 + 80, kind, stageIndex);
        // the gap to the next hazard shrinks as stages get harder
        const gap = 430 + rng() * 260 - stageIndex * 55;
        field.nextSpawnAt = field.scrolled + Math.max(360, gap);
      }
    },

    pickNext(stageIndex, lastKind) { return field.pickKind(stageIndex, lastKind); },

    // AABB overlap between the turkey box and a hazard box. The knife hangs
    // from above: only its low blade can hit a standing turkey, so a slide
    // passes under it; the oven is tall and must be jumped.
    hitBox(item) {
      if (item.kind === 'knife') {
        return { x: item.x + 8, y: GROUND_Y - 108, w: 28, h: 108 };
      }
      return { x: item.x, y: GROUND_Y - item.h, w: item.w, h: item.h };
    },

    // Returns {hit} / {corn} / {heart} events for this frame.
    collide(turkeyBox, invulnerable) {
      const events = [];
      for (const item of field.items) {
        if (item.passed) continue;
        const box = field.hitBox(item);
        const overlap = turkeyBox.x < box.x + box.w && turkeyBox.x + turkeyBox.w > box.x &&
          turkeyBox.y < box.y + box.h && turkeyBox.y + turkeyBox.h > box.y;
        if (overlap && !invulnerable) {
          item.passed = true; // one hit per hazard, then it is spent
          events.push({ type: 'hit', kind: item.kind });
        } else if (!overlap && item.x + item.w < turkeyBox.x && !item.passed) {
          item.passed = true;
          events.push({ type: 'cleared', kind: item.kind });
        }
      }
      for (const p of field.pickups) {
        if (p.taken) continue;
        const dx = p.x - (turkeyBox.x + turkeyBox.w / 2);
        const dy = p.y - (turkeyBox.y + turkeyBox.h / 2);
        if (Math.abs(dx) < 52 && Math.abs(dy) < 56) {
          p.taken = true;
          events.push({ type: p.kind, x: p.x, y: p.y });
        }
      }
      return events;
    },

    cornScore() { return CORN_SCORE; },
  };
  field.reset();
  return field;
}
