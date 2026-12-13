// Sunny rendering: the whole hedge maze, golden exit and HUD in one glance.
import { MAZE_COLS, MAZE_ROWS, TILE } from "./maze-forge.js";
import { chartedPercent, formatClock, rankForRun } from "./garden-world.js";
import { drawBrassKey, drawGardenBee, drawHeart, drawPipFox, drawSunpetal } from "./fox-and-friends.js";
import { drawMinimapChart, panel } from "./minimap-chart.js";

export const MAZE_X = 26;
export const MAZE_Y = 102;
export const TILE_PX = 32;

export function tileCenter(x, y) {
  return [MAZE_X + (x + 0.5) * TILE_PX, MAZE_Y + (y + 0.5) * TILE_PX];
}

export function pixelToTile(px, py) {
  return {
    x: Math.floor((px - MAZE_X) / TILE_PX),
    y: Math.floor((py - MAZE_Y) / TILE_PX),
  };
}

export function drawSunpetalScene(ctx, world, screen, clock, muted) {
  drawSkyAndHills(ctx, world, clock);
  drawTopHud(ctx, world, muted);
  drawHedgeMaze(ctx, world, clock);
  drawQuestPanel(ctx, world);
  drawMinimapChart(ctx, world, 922, 146, 324, 228);
  if (world.toast && world.time - world.toastAt < 3.2 && screen === "play") drawToast(ctx, world.toast);
  if (world.stingFlash > 0) {
    ctx.fillStyle = "rgba(225,29,72," + (world.stingFlash * 0.22) + ")";
    ctx.fillRect(0, 0, 1280, 720);
  }
  if (screen === "title") drawTitleCard(ctx, world);
  if (screen === "clear") drawClearCard(ctx, world);
  if (screen === "victory") drawVictoryCard(ctx, world);
  if (screen === "pause") drawPauseCard(ctx);
}

function drawSkyAndHills(ctx, world, clock) {
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, world.theme.sky);
  sky.addColorStop(0.55, "#d9f99d");
  sky.addColorStop(1, "#86efac");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = "#fde047";
  ctx.beginPath(); ctx.arc(1218, 52, 34, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.92)";
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 + clock * 7) % 1400) - 60;
    const cy = 34 + (i % 3) * 22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 17, 0, 0, 7);
    ctx.ellipse(cx + 34, cy + 4, 38, 13, 0, 0, 7);
    ctx.fill();
  }
}

function hudChip(ctx, x, label, value, color) {
  panel(ctx, x, 14, 148, 66, "#fffbeb");
  ctx.fillStyle = "#78716c";
  ctx.font = "900 14px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, x + 74, 38);
  ctx.fillStyle = color;
  ctx.font = "900 30px Verdana, sans-serif";
  ctx.fillText(value, x + 74, 70);
  ctx.textAlign = "left";
}

function drawTopHud(ctx, world, muted) {
  panel(ctx, 14, 14, 300, 66, "#14532d");
  ctx.fillStyle = "#fef9c3";
  ctx.font = "900 23px Verdana, sans-serif";
  ctx.fillText("SUNPETAL SKY MAZE", 28, 46);
  ctx.fillStyle = "#bbf7d0";
  ctx.font = "700 15px Verdana, sans-serif";
  ctx.fillText("Level " + world.level + "/12 · " + world.theme.name, 30, 69);
  hudChip(ctx, 326, "TIME", formatClock(world.time), "#b45309");
  hudChip(ctx, 484, "STEPS", String(world.steps), "#14532d");
  hudChip(ctx, 642, "SCORE", String(world.score), "#be185d");
  panel(ctx, 800, 14, 452, 66, "#fffbeb");
  ctx.fillStyle = "#78716c";
  ctx.font = "900 14px Verdana, sans-serif";
  ctx.fillText("SUNPETALS", 818, 38);
  ctx.fillText("KEYS", 968, 38);
  ctx.fillText("HEARTS", 1052, 38);
  ctx.fillText(muted ? "M: SOUND OFF" : "M: SOUND ON", 1146, 38);
  drawSunpetal(ctx, 838, 60, 15, 0, world.time);
  ctx.fillStyle = "#14532d";
  ctx.font = "900 26px Verdana, sans-serif";
  ctx.fillText(world.petalsGot + "/" + world.petals.length, 862, 69);
  drawBrassKey(ctx, 982, 58, 17, 0);
  ctx.fillText("×" + world.keysHeld, 1006, 69);
  for (let i = 0; i < 3; i++) drawHeart(ctx, 1072 + i * 30, 58, 17, i < world.hearts);
  ctx.font = "700 14px Verdana, sans-serif";
  ctx.fillStyle = "#57534e";
  ctx.font = "700 13px Verdana, sans-serif";
  ctx.fillText("P pause · R restart", 1130, 66);
}

function hashTile(x, y, salt) {
  let h = (x * 374761393 + y * 668265263 + salt * 974634211) >>> 0;
  h = (h ^ (h >> 13)) * 1274126177 >>> 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

function drawHedgeMaze(ctx, world, clock) {
  panel(ctx, MAZE_X - 12, MAZE_Y - 12, MAZE_COLS * TILE_PX + 24, MAZE_ROWS * TILE_PX + 24, "#fefce8");
  for (let y = 0; y < MAZE_ROWS; y++) {
    for (let x = 0; x < MAZE_COLS; x++) {
      const px = MAZE_X + x * TILE_PX, py = MAZE_Y + y * TILE_PX;
      const tile = world.grid[y][x];
      if (tile === TILE.WALL) drawHedgeTile(ctx, world, x, y, px, py);
      else {
        ctx.fillStyle = (x + y) % 2 ? world.theme.path : world.theme.pathAlt;
        ctx.fillRect(px, py, TILE_PX, TILE_PX);
        if (tile === TILE.RIVER) drawRiverTile(ctx, px, py, clock, x, y);
        else if (hashTile(x, y, 3) > 0.86) {
          ctx.fillStyle = "rgba(34,197,94,.35)";
          ctx.beginPath(); ctx.ellipse(px + 9 + hashTile(x, y, 4) * 14, py + 22, 5, 3, 0, 0, 7); ctx.fill();
        }
      }
    }
  }
  drawVisitedTrail(ctx, world);
  for (const portal of world.portals) drawRainbowPortal(ctx, portal, clock);
  for (const petal of world.petals) {
    if (petal.got) continue;
    const [cx, cy] = tileCenter(petal.x, petal.y);
    drawSunpetal(ctx, cx, cy, 13, petal.hue, clock * 1.4 + petal.x);
  }
  for (const key of world.keys) {
    if (key.got) continue;
    const [cx, cy] = tileCenter(key.x, key.y);
    glow(ctx, cx, cy, 24, "rgba(245,158,11,.5)");
    drawBrassKey(ctx, cx, cy, 17, Math.sin(clock * 3 + key.x) * 3);
  }
  for (const gate of world.gates) drawGoldenGate(ctx, gate, clock);
  drawExitArch(ctx, world, clock);
  drawStartSign(ctx, world);
  world.bees.forEach((bee, i) => {
    const [cx, cy] = tileCenter(bee.x, bee.y);
    drawGardenBee(ctx, cx, cy - 3, 24, clock * 34 + i * 2);
  });
  const [fx, fy] = tileCenter(world.player.x, world.player.y);
  const bob = world.player.moving ? Math.abs(Math.sin(clock * 16)) * -4 : Math.sin(clock * 3) * 1.5;
  if (world.invulnerable <= 0 || Math.floor(clock * 10) % 2 === 0)
    drawPipFox(ctx, fx, fy - 4, 34, world.player.face, bob);
  // Compass arrow to the exit, always readable.
  drawExitCompass(ctx, world, fx, fy - 48);
}

function drawHedgeTile(ctx, world, x, y, px, py) {
  ctx.fillStyle = world.theme.hedgeDark;
  ctx.fillRect(px, py + 5, TILE_PX, TILE_PX - 5);
  ctx.fillStyle = world.theme.hedge;
  ctx.beginPath();
  ctx.roundRect(px + 1, py + 1, TILE_PX - 2, TILE_PX - 7, 9);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.18)";
  ctx.beginPath();
  ctx.ellipse(px + 11, py + 9, 9, 5, -0.4, 0, 7);
  ctx.fill();
  const roll = hashTile(x, y, 7);
  if (roll > 0.72) {
    ctx.fillStyle = world.theme.flower;
    const fx = px + 8 + hashTile(x, y, 8) * 16, fy = py + 8 + hashTile(x, y, 9) * 13;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 3.2, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#fef08a";
    ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, 7); ctx.fill();
  }
}

function drawRiverTile(ctx, px, py, clock, x, y) {
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(px, py, TILE_PX, TILE_PX);
  ctx.strokeStyle = "rgba(255,255,255,.85)";
  ctx.lineWidth = 2.5;
  for (let row = 0; row < 2; row++) {
    ctx.beginPath();
    const wy = py + 10 + row * 13 + Math.sin(clock * 4 + x + y) * 1.5;
    ctx.moveTo(px + 4, wy);
    ctx.quadraticCurveTo(px + 11, wy - 5, px + 17, wy);
    ctx.quadraticCurveTo(px + 23, wy + 5, px + 29, wy);
    ctx.stroke();
  }
}

function drawVisitedTrail(ctx, world) {
  ctx.fillStyle = "rgba(234,88,12,.75)";
  const seen = new Set();
  for (const tile of world.trail) {
    const key = tile.x + "," + tile.y;
    if (seen.has(key)) continue;
    seen.add(key);
    const [cx, cy] = tileCenter(tile.x, tile.y);
    ctx.beginPath(); ctx.arc(cx, cy + 10, 3.4, 0, 7); ctx.fill();
  }
}

function glow(ctx, cx, cy, radius, color) {
  const gradient = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, 7); ctx.fill();
}

function drawGoldenGate(ctx, gate, clock) {
  const [cx, cy] = tileCenter(gate.x, gate.y);
  if (gate.open) {
    ctx.fillStyle = "rgba(34,197,94,.25)";
    ctx.fillRect(cx - 15, cy - 15, 30, 30);
    ctx.fillStyle = "#15803d";
    ctx.font = "900 11px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("OPEN", cx, cy + 4);
    ctx.textAlign = "left";
    return;
  }
  glow(ctx, cx, cy, 30, "rgba(245,158,11,.55)");
  ctx.fillStyle = "#92400e";
  ctx.fillRect(cx - 16, cy - 17, 5, 34);
  ctx.fillRect(cx + 11, cy - 17, 5, 34);
  ctx.fillStyle = "#f59e0b";
  for (let i = -1; i <= 1; i++) ctx.fillRect(cx + i * 9 - 2.5, cy - 15, 5, 30);
  ctx.fillRect(cx - 16, cy - 17, 32, 6);
  ctx.fillStyle = "#dc2626";
  ctx.beginPath(); ctx.roundRect(cx - 8, cy - 4, 16, 15, 4); ctx.fill();
  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy - 4, 6, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = "#fff7ed";
  ctx.beginPath(); ctx.arc(cx, cy + 3, 3, 0, 7); ctx.fill();
  if (Math.sin(clock * 4) > 0.4) {
    ctx.fillStyle = "#fff7cc";
    ctx.beginPath(); ctx.arc(cx + 13, cy - 14, 3, 0, 7); ctx.fill();
  }
}

function drawRainbowPortal(ctx, portal, clock) {
  const [cx, cy] = tileCenter(portal.x, portal.y);
  const colors = ["#ef4444", "#f59e0b", "#22c55e", "#38bdf8", "#a855f7"];
  colors.forEach((color, i) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(cx, cy, 13 - i * 2.2, clock * 2 + i, clock * 2 + i + 4.4);
    ctx.stroke();
  });
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, 7); ctx.fill();
}

function drawExitArch(ctx, world, clock) {
  const [cx, cy] = tileCenter(world.exit.x, world.exit.y);
  glow(ctx, cx, cy, 58, "rgba(250,204,21,.75)");
  // Light pillar so the goal reads from anywhere in the garden.
  const pillar = ctx.createLinearGradient(0, cy - 120, 0, cy);
  pillar.addColorStop(0, "rgba(250,204,21,0)");
  pillar.addColorStop(1, "rgba(250,204,21,.45)");
  ctx.fillStyle = pillar;
  ctx.fillRect(cx - 13, cy - 120, 26, 120);
  ctx.fillStyle = "#b45309";
  ctx.fillRect(cx - 19, cy - 22, 8, 40);
  ctx.fillRect(cx + 11, cy - 22, 8, 40);
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath(); ctx.roundRect(cx - 23, cy - 34, 46, 15, 7); ctx.fill();
  ctx.fillStyle = "#fef9c3";
  ctx.beginPath(); ctx.roundRect(cx - 11, cy - 19, 22, 37, 10); ctx.fill();
  ctx.fillStyle = "#fde047";
  ctx.beginPath(); ctx.arc(cx, cy + 2, 8 + Math.sin(clock * 5) * 1.5, 0, 7); ctx.fill();
  // Bunting flags and a bold EXIT sign.
  const flagColors = ["#ef4444", "#38bdf8", "#22c55e", "#ec4899"];
  flagColors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - 20 + i * 11, cy - 34);
    ctx.lineTo(cx - 9 + i * 11, cy - 34);
    ctx.lineTo(cx - 14.5 + i * 11, cy - 23);
    ctx.closePath(); ctx.fill();
  });
  panel(ctx, cx - 31, cy - 66, 62, 27, "#dc2626");
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 19px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("EXIT", cx, cy - 46);
  ctx.textAlign = "left";
}

function drawStartSign(ctx, world) {
  const [cx, cy] = tileCenter(world.start.x, world.start.y);
  ctx.fillStyle = "#92400e";
  ctx.fillRect(cx - 2, cy - 4, 4, 18);
  panel(ctx, cx - 25, cy - 30, 50, 22, "#fffbeb");
  ctx.fillStyle = "#14532d";
  ctx.font = "900 13px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("START", cx, cy - 15);
  ctx.textAlign = "left";
}

function drawExitCompass(ctx, world, fx, fy) {
  const [ex, ey] = tileCenter(world.exit.x, world.exit.y);
  const angle = Math.atan2(ey - (fy + 48), ex - fx);
  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(angle);
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.moveTo(13, 0); ctx.lineTo(-6, -7); ctx.lineTo(-2, 0); ctx.lineTo(-6, 7);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawQuestPanel(ctx, world) {
  panel(ctx, 912, 448, 344, 252, "#fffbeb");
  ctx.fillStyle = "#14532d";
  ctx.font = "900 20px Verdana, sans-serif";
  ctx.fillText("QUEST: THE GOLDEN GATE", 928, 480);
  ctx.font = "700 17px Verdana, sans-serif";
  ctx.fillStyle = "#44403c";
  const lines = [
    "✓ Explore — your map fills in (" + chartedPercent(world) + "%)",
    (world.petalsGot ? "✓" : "○") + " Gather sunpetals  " + world.petalsGot + "/" + world.petals.length + "  (+100 each)",
    (world.keysHeld || world.gates.some((g) => g.open) ? "✓" : "○") + " Brass key opens a golden gate",
    "○ Dodge bees — a sting costs +5s",
    "○ Rivers slow you · portals shortcut",
  ];
  lines.forEach((line, i) => ctx.fillText(line, 928, 512 + i * 27));
  ctx.fillStyle = "#b45309";
  ctx.font = "900 16px Verdana, sans-serif";
  ctx.fillText("HOW TO PLAY", 928, 656);
  ctx.fillStyle = "#44403c";
  ctx.font = "700 14.5px Verdana, sans-serif";
  ctx.fillText("WASD / arrows move · click a tile to run", 928, 680);
}

function drawToast(ctx, text) {
  ctx.font = "900 21px Verdana, sans-serif";
  const width = ctx.measureText(text).width + 44;
  panel(ctx, 452 - width / 2, 646, width, 44, "#14532d");
  ctx.fillStyle = "#fef9c3";
  ctx.textAlign = "center";
  ctx.fillText(text, 452, 675);
  ctx.textAlign = "left";
}

function centerCard(ctx, width, height) {
  panel(ctx, 640 - width / 2, 360 - height / 2, width, height, "rgba(255,251,235,.96)");
  return [640 - width / 2, 360 - height / 2];
}

function drawTitleCard(ctx, world) {
  const [x, y] = centerCard(ctx, 620, 380);
  ctx.textAlign = "center";
  drawSunpetal(ctx, 640, y + 62, 34, 0, 0.4);
  ctx.fillStyle = "#14532d";
  ctx.font = "900 46px Verdana, sans-serif";
  ctx.fillText("SUNPETAL SKY MAZE", 640, y + 132);
  ctx.fillStyle = "#b45309";
  ctx.font = "900 21px Verdana, sans-serif";
  ctx.fillText("Pip the fox · 12 garden courts · one golden gate", 640, y + 164);
  ctx.fillStyle = "#44403c";
  ctx.font = "700 19px Verdana, sans-serif";
  ctx.fillText("Explore the hedge maze — your map fills as you go.", 640, y + 204);
  ctx.fillText("Gather sunpetals, unlock golden gates, dodge the bees,", 640, y + 232);
  ctx.fillText("and reach the EXIT before your par time runs out.", 640, y + 260);
  panel(ctx, 640 - 170, y + 286, 340, 56, "#16a34a");
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 25px Verdana, sans-serif";
  ctx.fillText("▶  START — SPACE / CLICK", 640, y + 323);
  ctx.textAlign = "left";
  void world; void x;
}

function drawClearCard(ctx, world) {
  const [x, y] = centerCard(ctx, 560, 400);
  ctx.textAlign = "center";
  ctx.fillStyle = "#14532d";
  ctx.font = "900 48px Verdana, sans-serif";
  ctx.fillText("LEVEL CLEAR!", 640, y + 66);
  ctx.fillStyle = "#f59e0b";
  ctx.font = "900 92px Verdana, sans-serif";
  ctx.fillText(rankForRun(world), 640, y + 158);
  ctx.fillStyle = "#78716c";
  ctx.font = "900 16px Verdana, sans-serif";
  ctx.fillText("RANK", 640, y + 182);
  ctx.fillStyle = "#292524";
  ctx.font = "900 25px Verdana, sans-serif";
  ctx.fillText("TIME  " + formatClock(world.time) + "    STEPS  " + world.steps, 640, y + 228);
  ctx.fillText("SUNPETALS  " + world.petalsGot + "/" + world.petals.length +
    "    MAP  " + chartedPercent(world) + "%", 640, y + 264);
  ctx.fillStyle = "#be185d";
  ctx.fillText("SCORE  " + world.score + "   (time bonus +" + (world.clearBonus || 0) + ")", 640, y + 300);
  panel(ctx, 640 - 180, y + 322, 360, 54, "#16a34a");
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 24px Verdana, sans-serif";
  ctx.fillText(world.level >= 12 ? "▶  FINISH — SPACE" : "▶  NEXT LEVEL — SPACE", 640, y + 357);
  ctx.textAlign = "left";
  void x;
}

function drawVictoryCard(ctx, world) {
  const [x, y] = centerCard(ctx, 620, 400);
  ctx.textAlign = "center";
  drawSunpetal(ctx, 640, y + 58, 36, 1, 0.2);
  ctx.fillStyle = "#14532d";
  ctx.font = "900 46px Verdana, sans-serif";
  ctx.fillText("SUN CROWN CHAMPION!", 640, y + 138);
  ctx.fillStyle = "#44403c";
  ctx.font = "700 21px Verdana, sans-serif";
  ctx.fillText("Pip crossed all 12 garden courts.", 640, y + 178);
  ctx.fillStyle = "#292524";
  ctx.font = "900 27px Verdana, sans-serif";
  ctx.fillText("TOTAL TIME  " + formatClock(world.totalTime + world.time), 640, y + 232);
  ctx.fillText("TOTAL STEPS  " + (world.totalSteps + world.steps), 640, y + 270);
  ctx.fillStyle = "#be185d";
  ctx.fillText("FINAL SCORE  " + world.score, 640, y + 308);
  panel(ctx, 640 - 170, y + 330, 340, 52, "#16a34a");
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 24px Verdana, sans-serif";
  ctx.fillText("▶  PLAY AGAIN — SPACE", 640, y + 364);
  ctx.textAlign = "left";
  void x;
}

function drawPauseCard(ctx) {
  centerCard(ctx, 420, 220);
  ctx.textAlign = "center";
  ctx.fillStyle = "#14532d";
  ctx.font = "900 44px Verdana, sans-serif";
  ctx.fillText("PAUSED", 640, 340);
  ctx.fillStyle = "#44403c";
  ctx.font = "700 19px Verdana, sans-serif";
  ctx.fillText("Press P or Space to keep exploring", 640, 384);
  ctx.textAlign = "left";
}
