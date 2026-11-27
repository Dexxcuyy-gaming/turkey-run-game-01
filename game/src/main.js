// Turkey Run — game loop and state machine. States: title → playing ⇄ paused
// → caught | escaped → (restart) → playing. The loop is a plain
// requestAnimationFrame with a clamped delta; every module above owns one job.
import {
  BASE_SPEED, GOAL_DISTANCE_M, GROUND_Y, INVULN_TIME, MAX_LIVES,
  MAX_SPEED, METERS_PER_PX, SPEED_PER_M, STAGE_BONUS, START_LIVES, VIEW_H, VIEW_W,
} from './config.js';
import { createAudio } from './audio.js';
import { createFarmer } from './farmer.js';
import { createInput } from './input.js';
import { createObstacles } from './obstacles.js';
import { stageFor, STAGES } from './stages.js';
import { createTurkey } from './turkey.js';
import {
  drawBackground, drawBanner, drawCaught, drawEscaped, drawFarmer,
  drawHUD, drawObstacle, drawPause, drawPickup, drawTitle, drawTurkey,
} from './draw.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot'); // title | play | caught | escaped (screenshots)
const seed = Number(params.get('seed') || 1) || 1;

const input = createInput(canvas);
const audio = createAudio();
const turkey = createTurkey();
const farmer = createFarmer();
const obstacles = createObstacles(seed);

const game = {
  state: 'title', // title | playing | paused | caught | escaped
  time: 0,
  scrollX: 0,
  distanceM: 0,
  score: 0,
  lives: START_LIVES,
  speed: BASE_SPEED,
  bestM: 0,
  shakeLeft: 0,
  bannerText: '',
  bannerLeft: 0,
  frozen: false, // screenshot modes render one fixed frame
};

function stage() { return stageFor(game.distanceM); }

function resetRun() {
  turkey.reset();
  farmer.reset();
  obstacles.reset();
  game.distanceM = 0;
  game.score = 0;
  game.lives = START_LIVES;
  game.speed = BASE_SPEED;
  game.scrollX = 0;
  game.shakeLeft = 0;
  game.bannerText = stage().banner;
  game.bannerLeft = 2.2;
  game.state = 'playing';
}

function startGame() {
  audio.unlock();
  audio.click();
  resetRun();
}

function endRun(kind) {
  game.state = kind;
  game.bestM = Math.max(game.bestM, game.distanceM);
  if (kind === 'caught') audio.caught();
  else audio.escaped();
}

function onHit(kind) {
  if (turkey.isInvulnerable()) return;
  game.lives -= 1;
  turkey.hurt(INVULN_TIME);
  farmer.stumble();
  game.shakeLeft = 0.35;
  audio.hit();
  audio.spotted();
  if (game.lives <= 0) endRun('caught');
}

function update(dt) {
  const current = stage();

  // speed grows with distance and with the stage
  game.speed = Math.min(MAX_SPEED, (BASE_SPEED + game.distanceM * SPEED_PER_M) * current.speedMul);
  const step = game.speed * dt;
  game.scrollX += step;
  game.distanceM += step * METERS_PER_PX;
  game.score += step * METERS_PER_PX * 2;

  // entering a new stage: banner, bonus, fanfare
  const next = stageFor(game.distanceM);
  if (next.index !== current.index) {
    game.score += STAGE_BONUS;
    game.bannerText = next.banner;
    game.bannerLeft = 2.4;
    audio.stage();
  }

  turkey.update(dt, input, audio);
  farmer.update(dt, game.speed);
  obstacles.update(dt, game.speed, next.index);

  for (const event of obstacles.collide(turkey.box(), turkey.isInvulnerable())) {
    if (event.type === 'hit') onHit(event.kind);
    else if (event.type === 'corn') {
      game.score += obstacles.cornScore();
      farmer.cornEaten();
      audio.pickup();
    } else if (event.type === 'heart') {
      game.lives = Math.min(MAX_LIVES, game.lives + 1);
      audio.heart();
    }
  }

  if (farmer.hasCaught()) {
    endRun('caught');
    return;
  }
  if (game.distanceM >= GOAL_DISTANCE_M) {
    game.distanceM = GOAL_DISTANCE_M;
    endRun('escaped');
    return;
  }

  if (game.bannerLeft > 0) game.bannerLeft -= dt;
  if (game.shakeLeft > 0) game.shakeLeft -= dt;
}

function render() {
  ctx.save();
  if (game.shakeLeft > 0) {
    const mag = game.shakeLeft * 22;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  const current = stage();
  // escaping swaps the kitchen for the woods: the farmyard background reads
  // as green fields and trees once you are free
  const bgStage = game.state === 'escaped' ? STAGES[0] : current;
  drawBackground(ctx, bgStage, game.scrollX, game.time);

  if (game.state === 'title') {
    const buttons = drawTitle(ctx, game.bestM, game.time);
    input.setButtons(buttons);
    ctx.restore();
    return;
  }

  // world: pickups, hazards, farmer, turkey — the end screens stage their own
  // figures at the side of the panel, so the world pair is hidden once the
  // run is over (it would sit behind the panel)
  for (const p of obstacles.pickups) drawPickup(ctx, p, game.time);
  for (const item of obstacles.items) drawObstacle(ctx, item, game.time);
  if (game.state === 'playing' || game.state === 'paused') {
    drawFarmer(ctx, farmer, game.time);
    drawTurkey(ctx, turkey, game.time);
  }

  drawHUD(ctx, {
    lives: game.lives,
    score: Math.floor(game.score),
    distanceM: game.distanceM,
    stage: current,
    speed: game.speed,
    spotted: farmer.isSpotted(),
    time: game.time,
  });

  if (game.bannerLeft > 0) {
    drawBanner(ctx, game.bannerText, Math.min(1, game.bannerLeft));
  }

  if (game.state === 'paused') {
    drawPause(ctx);
    input.setButtons([]);
  } else if (game.state === 'caught') {
    const buttons = drawCaught(ctx, { distanceM: game.distanceM, score: Math.floor(game.score), bestM: game.bestM });
    input.setButtons(buttons);
  } else if (game.state === 'escaped') {
    const buttons = drawEscaped(ctx, { distanceM: game.distanceM, score: Math.floor(game.score), bestM: game.bestM }, game.time);
    input.setButtons(buttons);
  } else {
    input.setButtons([]);
  }
  ctx.restore();
}

function handleInput() {
  if (input.muteQueued()) {
    const muted = audio.toggleMute();
    void muted;
  }
  if (game.state === 'title') {
    const click = input.takeClick();
    if (click?.id === 'play') { startGame(); return; }
    if (input.jumpQueued() || click) { audio.unlock(); startGame(); }
    return;
  }
  if (game.state === 'playing') {
    if (input.pauseQueued()) { game.state = 'paused'; return; }
    return; // jump/slide are consumed inside turkey.update
  }
  if (game.state === 'paused') {
    if (input.pauseQueued() || input.jumpQueued()) game.state = 'playing';
    return;
  }
  // caught / escaped
  const click = input.takeClick();
  if (click?.id === 'restart' || input.jumpQueued() || click) startGame();
}

// ------------------------------------------------------------- screenshot setup
// ?shot=title|play|caught|escaped&seed=N renders one fixed, deterministic
// frame of the game's own code — how the four screenshots are taken.
function setupShot(kind) {
  game.frozen = true;
  game.time = 1.0;
  if (kind === 'title') {
    game.state = 'title';
    game.bestM = 432;
  } else if (kind === 'play') {
    // mid-run in the kitchen: turkey mid-jump right over the oven, the
    // farmer closing in behind, corn arcing over the hazard
    game.state = 'playing';
    game.distanceM = 742;
    game.score = 1250;
    game.lives = 3;
    game.speed = 470;
    game.scrollX = 37100;
    turkey.y = GROUND_Y - 150;
    turkey.vy = -220;
    turkey.grounded = false;
    farmer.gap = 130;
    farmer.spottedFlash = 0.8;
    obstacles.reset();
    obstacles.items.push(
      { kind: 'oven', x: 250, w: 118, h: 128, passed: false, wobble: 0.7 },
      { kind: 'knife', x: 800, w: 44, h: 150, passed: false, wobble: 1.9 },
      { kind: 'hay', x: 1080, w: 74, h: 66, passed: false, wobble: 2.6 },
    );
    obstacles.pickups.push(
      { kind: 'corn', x: 280, y: GROUND_Y - 190, taken: false, bob: 0.4 },
      { kind: 'corn', x: 320, y: GROUND_Y - 210, taken: false, bob: 1.1 },
      { kind: 'corn', x: 360, y: GROUND_Y - 190, taken: false, bob: 2.0 },
    );
    game.bannerText = 'THE KITCHEN — DODGE THE OVEN!';
    game.bannerLeft = 0;
  } else if (kind === 'caught') {
    game.state = 'caught';
    game.distanceM = 432;
    game.score = 914;
    game.lives = 0;
    game.bestM = 432;
  } else if (kind === 'escaped') {
    game.state = 'escaped';
    game.distanceM = GOAL_DISTANCE_M;
    game.score = 2480;
    game.lives = 2;
    game.bestM = GOAL_DISTANCE_M;
  }
  render();
}

if (shotMode) {
  setupShot(shotMode);
} else {
  // One simulation step: input, update, render. The live loop drives it from
  // requestAnimationFrame; the test driver calls window.__step directly, so
  // the game can be played headlessly even where rAF is throttled.
  const step = (dt) => {
    game.time += dt;
    handleInput();
    if (game.state === 'playing') update(dt);
    render();
  };
  window.__step = step;
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Test hook: the play-test driver reads the live state through this.
window.__game = game;
window.__turkey = turkey;
window.__farmer = farmer;
window.__obstacles = obstacles;
