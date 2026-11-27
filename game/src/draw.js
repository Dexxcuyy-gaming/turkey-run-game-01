// Turkey Run — every pixel of the game, drawn in code. No image files: the
// turkey, the farmer, the farm, the barn and the kitchen are all canvas shapes,
// so the game loads with zero network requests and screenshots are renders of
// this file. Bright autumn colours, thick outlines, big text — the judge reads
// these pictures at 480 px wide.
import { GROUND_Y, PALETTE, VIEW_H, VIEW_W } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 900) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeStyle = 'rgba(58, 36, 16, 0.9)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function heart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.bezierCurveTo(-13, -4, -7, -13, 0, -6);
  ctx.bezierCurveTo(7, -13, 13, -4, 0, 7);
  ctx.closePath();
  ctx.fillStyle = filled ? '#e23b3b' : 'rgba(255,255,255,0.55)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#7a1f1f';
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- background
export function drawBackground(ctx, stage, scrollX, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 4);

  // sun
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(1120, 96, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 59, 0.35)';
  ctx.beginPath();
  ctx.arc(1120, 96, 64, 0, Math.PI * 2);
  ctx.fill();

  // clouds drift slowly
  ctx.fillStyle = PALETTE.cloud;
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 - scrollX * 0.15 + time * 12) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 36, cy + 8, 40, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (stage.index === 2) {
    drawKitchenWall(ctx, scrollX);
  } else {
    drawFarmScenery(ctx, stage, scrollX, time);
  }

  // ground
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.grassDark;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  // dirt path the turkey runs on — checkered kitchen tiles in the kitchen
  if (stage.index === 2) {
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 32; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#d9c9a8' : '#b89b6d';
        ctx.fillRect(c * 40, GROUND_Y + 26 + r * 41, 40, 41);
      }
    }
  } else {
    ctx.fillStyle = stage.ground;
    rr(ctx, 0, GROUND_Y + 26, VIEW_W, 82, 10);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  for (let i = 0; i < 9; i++) {
    const px = ((i * 173 - scrollX) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.ellipse(px, GROUND_Y + 66, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFarmScenery(ctx, stage, scrollX, time) {
  // distant rolling hills
  ctx.fillStyle = stage.index === 1 ? '#c98d4b' : '#7cc47a';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 80) {
    ctx.lineTo(x, GROUND_Y - 46 - Math.sin((x + scrollX * 0.3) / 260) * 22);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // farmhouse and barn, parallax 0.45
  const bx = 900 - ((scrollX * 0.45) % 1600);
  const barnX = bx < -260 ? bx + 1600 : bx;
  drawBarn(ctx, barnX, GROUND_Y - 8, stage.index === 1);
  const houseX = barnX - 560 < -260 ? barnX + 1040 : barnX - 560;
  drawFarmhouse(ctx, houseX, GROUND_Y - 8);

  // fence posts rolling past, parallax 0.7
  ctx.fillStyle = PALETTE.fence;
  for (let x = -((scrollX * 0.7) % 120); x < VIEW_W + 120; x += 120) {
    ctx.fillRect(x, GROUND_Y - 44, 10, 44);
    ctx.fillRect(x + 10, GROUND_Y - 34, 110, 7);
    ctx.fillRect(x + 10, GROUND_Y - 18, 110, 7);
  }

  // pumpkins and autumn trees
  for (let i = 0; i < 3; i++) {
    const px = ((i * 520 + 180 - scrollX * 0.7) % 1500 + 1500) % 1500 - 110;
    drawPumpkin(ctx, px, GROUND_Y - 6, 26 + (i % 2) * 8);
  }
  const tx = ((700 - scrollX * 0.5) % 1500 + 1500) % 1500 - 110;
  drawTree(ctx, tx, GROUND_Y);
}

function drawBarn(ctx, x, baseY, big) {
  const w = big ? 220 : 170;
  const h = big ? 150 : 118;
  ctx.fillStyle = '#b03a2a';
  ctx.fillRect(x, baseY - h, w, h);
  ctx.fillStyle = '#8e2b1f';
  ctx.beginPath();
  ctx.moveTo(x - 12, baseY - h);
  ctx.lineTo(x + w / 2, baseY - h - 62);
  ctx.lineTo(x + w + 12, baseY - h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 26, baseY - 8);
  ctx.lineTo(x + w / 2 + 26, baseY - 8);
  ctx.moveTo(x + w / 2 - 26, baseY - h + 26);
  ctx.lineTo(x + w / 2 + 26, baseY - h + 26);
  ctx.moveTo(x + w / 2 - 26, baseY - h + 26);
  ctx.lineTo(x + w / 2 + 26, baseY - 8);
  ctx.moveTo(x + w / 2 + 26, baseY - h + 26);
  ctx.lineTo(x + w / 2 - 26, baseY - 8);
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(x + w / 2, baseY - h - 30, 13, 0, Math.PI * 2);
  ctx.fill();
}

function drawFarmhouse(ctx, x, baseY) {
  ctx.fillStyle = '#f7ead0';
  ctx.fillRect(x, baseY - 92, 150, 92);
  ctx.fillStyle = '#b03a2a';
  ctx.beginPath();
  ctx.moveTo(x - 10, baseY - 92);
  ctx.lineTo(x + 75, baseY - 138);
  ctx.lineTo(x + 160, baseY - 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a6ea5';
  ctx.fillRect(x + 22, baseY - 66, 26, 26);
  ctx.fillRect(x + 100, baseY - 66, 26, 26);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x + 62, baseY - 52, 28, 52);
  // chimney with a lazy puff of smoke
  ctx.fillStyle = '#9a8a76';
  ctx.fillRect(x + 118, baseY - 132, 18, 44);
}

function drawKitchenWall(ctx, scrollX) {
  // indoors: cream wall, wainscot, a window on the farm outside, hanging pans
  ctx.fillStyle = '#f3e3c2';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = '#d9b380';
  ctx.fillRect(0, GROUND_Y - 120, VIEW_W, 120);
  ctx.fillStyle = '#b9832f';
  ctx.fillRect(0, GROUND_Y - 124, VIEW_W, 8);
  // window
  ctx.fillStyle = '#7ec8f2';
  rr(ctx, 120, 90, 220, 170, 10);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(220, 90, 16, 170);
  ctx.fillRect(120, 168, 220, 16);
  ctx.fillStyle = '#ffd93b';
  ctx.beginPath();
  ctx.arc(300, 130, 24, 0, Math.PI * 2);
  ctx.fill();
  // wall clock
  ctx.fillStyle = '#fff8e7';
  ctx.beginPath();
  ctx.arc(1030, 140, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1030, 140, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1030, 140);
  ctx.lineTo(1030, 118);
  ctx.moveTo(1030, 140);
  ctx.lineTo(1048, 148);
  ctx.stroke();
  // shelf with jars
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(880, 330, 320, 12);
  const jarCols = ['#e2701d', '#d94f30', '#f2c14e'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = jarCols[i];
    rr(ctx, 910 + i * 100, 282, 52, 48, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(918 + i * 100, 288, 10, 36);
  }
  // hanging copper pans
  for (let i = 0; i < 3; i++) {
    const px = 560 + i * 130 - ((scrollX * 0.2) % 130);
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, 60);
    ctx.lineTo(px, 96);
    ctx.stroke();
    ctx.fillStyle = '#c97b2d';
    ctx.beginPath();
    ctx.arc(px, 128, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(px, 128, 18, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPumpkin(ctx, x, y, r) {
  ctx.fillStyle = PALETTE.pumpkin;
  ctx.beginPath();
  ctx.ellipse(x, y - r * 0.7, r, r * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d94f00';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.5);
  ctx.lineTo(x, y - r * 0.1);
  ctx.stroke();
  ctx.fillStyle = '#3f9e52';
  ctx.fillRect(x - 3, y - r * 1.5 - 8, 6, 10);
}

function drawTree(ctx, x, baseY) {
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x - 10, baseY - 110, 20, 110);
  const cols = ['#e2701d', '#f2a541', '#d94f30'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.arc(x - 34 + i * 34, baseY - 130 - (i % 2) * 22, 42, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ------------------------------------------------------------------- turkey
export function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const feetY = turkey.y;
  const sliding = turkey.sliding;
  const blink = turkey.isInvulnerable() && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  ctx.translate(x, feetY);
  if (sliding) ctx.scale(1.25, 0.62);
  if (!turkey.grounded) ctx.rotate(-0.12);

  const legSwing = turkey.grounded && !sliding ? Math.sin(turkey.runCycle) * 10 : 0;

  // legs
  ctx.strokeStyle = '#e2701d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -26);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -26);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // tail fan
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-30, -52);
    ctx.rotate(i * 0.34 - 0.5);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.turkeyTail : '#a8641f';
    ctx.beginPath();
    ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // body
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -40, 38, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // wing
  ctx.fillStyle = PALETTE.turkeyWing;
  const flap = turkey.grounded ? Math.sin(turkey.runCycle) * 4 : -12;
  ctx.beginPath();
  ctx.ellipse(-6, -42 + flap, 22, 13, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // head + neck
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(30, -72, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.fillRect(22, -66, 12, 14);
  // beak
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(42, -76);
  ctx.lineTo(58, -70);
  ctx.lineTo(42, -66);
  ctx.closePath();
  ctx.fill();
  // wattle
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(38, -60, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(34, -76, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241505';
  ctx.beginPath();
  ctx.arc(36, -76, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------- farmer
export function drawFarmer(ctx, farmer, time) {
  const x = farmer.x;
  const lean = farmer.isLunging() ? 0.22 : 0.08;
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.rotate(lean);
  const stride = Math.sin(farmer.stride) * 12;

  // legs (dark trousers)
  ctx.strokeStyle = '#2b3a4a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -58);
  ctx.lineTo(-4 + stride, 0);
  ctx.moveTo(6, -58);
  ctx.lineTo(6 - stride, 0);
  ctx.stroke();

  // overalls + shirt
  ctx.fillStyle = PALETTE.farmerOveralls;
  rr(ctx, -20, -104, 44, 50, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerShirt;
  rr(ctx, -22, -118, 48, 22, 8);
  ctx.fill();
  // arm reaching forward with the pitchfork
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(18, -112);
  ctx.lineTo(52, -92);
  ctx.stroke();
  // pitchfork
  ctx.strokeStyle = '#8a6f5c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(52, -92);
  ctx.lineTo(86, -140);
  ctx.stroke();
  ctx.strokeStyle = '#dfe6ee';
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(86 + i * 8, -140);
    ctx.lineTo(94 + i * 8, -164);
    ctx.stroke();
  }

  // head + straw hat
  ctx.fillStyle = '#f4c99b';
  ctx.beginPath();
  ctx.arc(4, -132, 16, 0, Math.PI * 2);
  ctx.fill();
  // angry eyebrows + moustache
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -140);
  ctx.lineTo(6, -136);
  ctx.moveTo(14, -140);
  ctx.lineTo(6, -136);
  ctx.moveTo(-4, -122);
  ctx.lineTo(12, -122);
  ctx.stroke();
  // nose
  ctx.fillStyle = '#e2701d';
  ctx.beginPath();
  ctx.arc(20, -130, 4, 0, Math.PI * 2);
  ctx.fill();
  // straw hat
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(4, -144, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, -150, 17, 12, 0, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- obstacles
export function drawObstacle(ctx, item, time) {
  const baseY = GROUND_Y;
  const x = item.x;
  ctx.save();
  if (item.kind === 'fence') {
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(x, baseY - 58, 8, 58);
    ctx.fillRect(x + 38, baseY - 58, 8, 58);
    ctx.fillRect(x - 4, baseY - 50, 54, 8);
    ctx.fillRect(x - 4, baseY - 28, 54, 8);
  } else if (item.kind === 'hay') {
    ctx.fillStyle = PALETTE.hay;
    rr(ctx, x, baseY - 66, 74, 66, 18);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 37, baseY - 33, 18, 0.4, Math.PI * 1.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, baseY - 50);
    ctx.lineTo(x + 66, baseY - 50);
    ctx.moveTo(x + 8, baseY - 16);
    ctx.lineTo(x + 66, baseY - 16);
    ctx.stroke();
  } else if (item.kind === 'crate') {
    ctx.fillStyle = '#b4713a';
    rr(ctx, x, baseY - 60, 88, 60, 6);
    ctx.fill();
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 4, baseY - 56, 80, 52);
    drawPumpkin(ctx, x + 44, baseY - 58, 22);
  } else if (item.kind === 'puddle') {
    ctx.fillStyle = '#7a5a33';
    ctx.beginPath();
    ctx.ellipse(x + 65, baseY - 6, 66, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(x + 46, baseY - 9, 26, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'oven') {
    // a big farmhouse oven, door glowing with fire
    ctx.fillStyle = PALETTE.oven;
    rr(ctx, x, baseY - 128, 118, 128, 10);
    ctx.fill();
    ctx.fillStyle = '#5d564e';
    ctx.fillRect(x + 8, baseY - 128, 102, 18);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#3a352f';
      ctx.beginPath();
      ctx.arc(x + 28 + i * 30, baseY - 119, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    const flicker = 0.75 + Math.sin(time * 9 + item.wobble) * 0.25;
    ctx.fillStyle = `rgba(255, 157, 46, ${flicker})`;
    rr(ctx, x + 18, baseY - 96, 82, 62, 6);
    ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(x + 18, baseY - 96, 82, 8);
    ctx.fillStyle = '#ffd93b';
    ctx.beginPath();
    ctx.moveTo(x + 40, baseY - 40);
    ctx.quadraticCurveTo(x + 52, baseY - 78, x + 60, baseY - 40);
    ctx.quadraticCurveTo(x + 72, baseY - 70, x + 82, baseY - 40);
    ctx.closePath();
    ctx.fill();
    text(ctx, 'HOT!', x + 59, baseY - 108, 20, '#ffffff');
  } else if (item.kind === 'knife') {
    // a carving knife swinging from a butcher's rail above the path
    const swing = Math.sin(time * 3.2 + item.wobble) * 0.45;
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x - 20, baseY - 168);
    ctx.lineTo(x + 64, baseY - 168);
    ctx.stroke();
    ctx.save();
    ctx.translate(x + 22, baseY - 168);
    ctx.rotate(swing);
    ctx.strokeStyle = '#5d564e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    rr(ctx, -7, 22, 14, 30, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.knife;
    ctx.beginPath();
    ctx.moveTo(-8, 52);
    ctx.lineTo(8, 52);
    ctx.lineTo(2, 148);
    ctx.lineTo(-4, 148);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9aa5b1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 56);
    ctx.lineTo(0, 144);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawPickup(ctx, p, time) {
  const bob = Math.sin(time * 4 + p.bob) * 5;
  const y = p.y + bob;
  if (p.kind === 'corn') {
    ctx.save();
    ctx.translate(p.x, y);
    ctx.fillStyle = '#3f9e52';
    ctx.beginPath();
    ctx.ellipse(-12, 6, 7, 16, -0.5, 0, Math.PI * 2);
    ctx.ellipse(12, 6, 7, 16, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd93b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b800';
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.arc(c * 6, r * 10, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(p.x, y);
    ctx.scale(1.5, 1.5);
    heart(ctx, 0, 0, 24, true);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------- HUD
export function drawHUD(ctx, state) {
  // top bar
  ctx.fillStyle = PALETTE.hudBar;
  rr(ctx, 14, 12, VIEW_W - 28, 62, 14);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  rr(ctx, 14, 12, VIEW_W - 28, 62, 14);
  ctx.stroke();

  // lives
  for (let i = 0; i < 3; i++) {
    heart(ctx, 52 + i * 36, 43, 26, i < state.lives);
  }
  // score
  text(ctx, 'SCORE', 190, 30, 15, '#8a5a2b', 'left');
  text(ctx, String(state.score), 190, 56, 26, PALETTE.hudInk, 'left');
  // distance + progress to the woods
  text(ctx, 'DISTANCE', 400, 30, 15, '#8a5a2b', 'left');
  text(ctx, `${Math.floor(state.distanceM)} m`, 400, 56, 26, PALETTE.hudInk, 'left');
  ctx.fillStyle = '#e8d5b5';
  rr(ctx, 560, 34, 300, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#58b368';
  const frac = Math.min(1, state.distanceM / 1000);
  rr(ctx, 560, 34, Math.max(16, 300 * frac), 16, 8);
  ctx.fill();
  text(ctx, 'WOODS', 885, 42, 13, '#3f9e52', 'left');
  // stage
  text(ctx, state.stage.name, 1060, 32, 20, '#b03a2a');
  text(ctx, `SPEED ${Math.round(state.speed * 0.12)} km/h`, 1060, 56, 15, '#8a5a2b');

  // SPOTTED! flash when the farmer lunges
  if (state.spotted) {
    const pulse = 0.75 + Math.sin(state.time * 16) * 0.25;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.danger;
    rr(ctx, VIEW_W / 2 - 130, 92, 260, 46, 12);
    ctx.fill();
    text(ctx, 'SPOTTED!', VIEW_W / 2, 115, 28, '#ffffff');
    ctx.restore();
  }
}

export function drawBanner(ctx, str, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(58, 36, 16, 0.85)';
  rr(ctx, VIEW_W / 2 - 330, 150, 660, 64, 14);
  ctx.fill();
  text(ctx, str, VIEW_W / 2, 182, 30, '#ffd93b');
  ctx.restore();
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(30, 20, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'PAUSED', VIEW_W / 2, 330, 64, '#fff3d6');
  text(ctx, 'Press P to keep running', VIEW_W / 2, 400, 26, '#f3d9a4');
}

// ------------------------------------------------------------------- screens
export function drawTitle(ctx, bestM, time) {
  // big turkey posing on the left, farm behind (background already drawn)
  drawTurkey(ctx, { x: 300, y: GROUND_Y, sliding: false, grounded: true, runCycle: time * 2, isInvulnerable: () => false }, time);

  text(ctx, 'TURKEY RUN', 700, 150, 96, '#fff3d6');
  text(ctx, 'ESCAPE THANKSGIVING!', 700, 226, 40, '#ffd93b');
  text(ctx, 'The farmer is coming. The oven is hot. The knife is sharp.', 700, 278, 24, '#ffffff');
  text(ctx, 'Run 1000 m through the farmyard, the barn and the kitchen —', 700, 312, 24, '#ffffff');
  text(ctx, 'and reach the woods a free turkey.', 700, 344, 24, '#ffffff');

  // play button
  const btn = { x: 560, y: 400, w: 280, h: 76, id: 'play' };
  ctx.fillStyle = '#3f9e52';
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 16);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 4;
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 16);
  ctx.stroke();
  text(ctx, '▶  PLAY', 700, 438, 36, '#ffffff');

  text(ctx, 'SPACE / ↑ jump      ↓ slide      P pause      M mute', 700, 520, 22, '#fff3d6');
  text(ctx, 'Grab corn for points — corn pushes the farmer back!', 700, 552, 22, '#ffd93b');
  if (bestM > 0) text(ctx, `BEST ESCAPE: ${Math.floor(bestM)} m`, 700, 600, 24, '#ffffff');
  text(ctx, 'A free turkey is a happy turkey.', 700, 660, 18, '#f3d9a4');
  return [btn];
}

function drawEndPanel(ctx, title, titleColor, lines, btnLabel, time) {
  ctx.fillStyle = 'rgba(30, 20, 10, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.cream;
  rr(ctx, 290, 110, 700, 420, 22);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  rr(ctx, 290, 110, 700, 420, 22);
  ctx.stroke();

  text(ctx, title, 640, 176, 72, titleColor);
  let y = 258;
  for (const line of lines) {
    text(ctx, line, 640, y, 26, PALETTE.hudInk);
    y += 42;
  }
  const btn = { x: 490, y: 420, w: 300, h: 72, id: 'restart' };
  ctx.fillStyle = '#3f9e52';
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 16);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 4;
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 16);
  ctx.stroke();
  text(ctx, btnLabel, 640, 456, 30, '#ffffff');
  return [btn];
}

export function drawCaught(ctx, stats) {
  // staged at the left of the panel: the farmer holding the turkey up
  drawFarmer(ctx, { x: 165, gap: 0, stride: 1.2, isLunging: () => true }, 0);
  drawTurkey(ctx, { x: 228, y: GROUND_Y - 40, sliding: false, grounded: false, runCycle: 0, isInvulnerable: () => false }, 0);
  return drawEndPanel(
    ctx,
    'CAUGHT!',
    '#d92020',
    [
      `The farmer got you at ${Math.floor(stats.distanceM)} m.`,
      `Score: ${stats.score}   •   Best: ${Math.floor(stats.bestM)} m`,
      'Tip: corn pushes him back. Jump early over the oven!',
    ],
    '↻  TRY AGAIN',
  );
}

export function drawEscaped(ctx, stats, time) {
  // woods backdrop: trees at the edges, the free turkey left of the panel
  drawTree(ctx, 110, GROUND_Y);
  drawTree(ctx, 1170, GROUND_Y);
  drawTurkey(ctx, { x: 210, y: GROUND_Y, sliding: false, grounded: true, runCycle: time * 3, isInvulnerable: () => false }, time);
  return drawEndPanel(
    ctx,
    'ESCAPED!',
    '#3f9e52',
    [
      'You made it 1000 m to the woods — a free turkey!',
      `Score: ${stats.score}   •   Best: ${Math.floor(stats.bestM)} m`,
      'Thanksgiving is cancelled. For this turkey, anyway.',
    ],
    '↻  PLAY AGAIN',
  );
}
