// Sunpetal Sky Maze: game loop, screens and level flow.
import { createGardenWorld, queueClickRoute, queueStep, stepGardenWorld } from "./garden-world.js";
import { drawSunpetalScene, pixelToTile } from "./sunpetal-render.js";
import { attachControls } from "./controls.js";
import { createChimeBox } from "./chime-box.js";
import { buildShotScene } from "./shot-scenes.js";

const canvas = document.getElementById("sunpetal-canvas");
const ctx = canvas.getContext("2d");
const chimes = createChimeBox();
const params = new URLSearchParams(window.location.search);
const shot = params.get("shot") ? buildShotScene(params.get("shot")) : null;

let world = shot ? shot.world : createGardenWorld(1, null);
let screen = shot ? shot.screen : "title";
let clock = shot ? 12.5 : 0;
let lastStamp = performance.now();
let accumulator = 0;

function startRun() {
  world = createGardenWorld(1, null);
  screen = "play";
}

function nextLevel() {
  if (world.level >= 12) { screen = "victory"; return; }
  const carried = {
    score: world.score,
    totalTime: world.totalTime + world.time,
    totalSteps: world.totalSteps + world.steps,
  };
  world = createGardenWorld(world.level + 1, carried);
  screen = "play";
}

function advanceScreen() {
  chimes.unlock();
  if (screen === "title" || screen === "victory") startRun();
  else if (screen === "clear") nextLevel();
  else if (screen === "pause") screen = "play";
}

const controls = attachControls(canvas, {
  onMove(dx, dy) {
    chimes.unlock();
    if (screen === "play") queueStep(world, dx, dy);
  },
  onKey(code) {
    if (code === "Space" || code === "Enter") advanceScreen();
    else if (code === "KeyP" || code === "Escape") {
      if (screen === "play") screen = "pause";
      else if (screen === "pause") screen = "play";
    } else if (code === "KeyM") chimes.toggleMute();
    else if (code === "KeyR" && (screen === "play" || screen === "pause")) {
      const carried = { score: world.score, totalTime: world.totalTime, totalSteps: world.totalSteps };
      world = createGardenWorld(world.level, carried);
      screen = "play";
    }
  },
  onClick(px, py) {
    chimes.unlock();
    if (screen !== "play") { advanceScreen(); return; }
    const tile = pixelToTile(px, py);
    if (tile.x >= 0 && tile.y >= 0 && tile.x < 27 && tile.y < 19)
      queueClickRoute(world, tile);
  },
});

function fixedUpdate(dt) {
  if (screen !== "play") return;
  if (!world.player.moving && !world.route.length) {
    const held = controls.heldDirection();
    if (held) queueStep(world, held[0], held[1]);
  }
  stepGardenWorld(world, dt);
  for (const eventName of world.events.splice(0)) chimes.play(eventName);
  if (world.cleared) screen = world.level >= 12 ? "clear" : "clear";
}

function frame(now) {
  const elapsed = Math.min(0.25, (now - lastStamp) / 1000);
  lastStamp = now;
  if (!shot) {
    clock += elapsed;
    accumulator += elapsed;
    while (accumulator >= 1 / 60) {
      fixedUpdate(1 / 60);
      accumulator -= 1 / 60;
    }
  }
  drawSunpetalScene(ctx, world, screen, clock, chimes.isMuted());
  window.requestAnimationFrame(frame);
}

canvas.focus();
window.requestAnimationFrame(frame);
