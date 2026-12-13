// The living garden: Pip, petals, keys, golden gates, portals and bees.
import { MAZE_COLS, MAZE_ROWS, TILE, farthestTile, forgeMaze, openTiles, tileKey } from "./maze-forge.js";
import { findRoute, routeDistance } from "./pathfinder.js";
import { levelRecipe, themeForLevel } from "./garden-themes.js";
import { shuffleWithSeed } from "./seeded-random.js";

export function createGardenWorld(level, carried) {
  const { grid, random } = forgeMaze(level);
  const recipe = levelRecipe(level);
  const start = { x: 1, y: 1 };
  const exit = chooseGoldenExit(grid, start);
  const gates = placeGoldenGates(grid, start, exit, recipe.gates);
  const gateKeys = new Set(gates.map((g) => tileKey(g.x, g.y)));
  const keys = placeBrassKeys(grid, start, gateKeys, recipe.gates, random);
  const taken = new Set([tileKey(start.x, start.y), tileKey(exit.x, exit.y),
    ...gateKeys, ...keys.map((k) => tileKey(k.x, k.y))]);
  const petals = scatterSunpetals(grid, taken, recipe.petals, random);
  petals.forEach((p) => taken.add(tileKey(p.x, p.y)));
  const portals = recipe.portals ? placeRainbowPortals(grid, start, gateKeys, taken, random) : [];
  const bees = spawnGardenBees(grid, start, recipe, random);
  const world = {
    level, theme: themeForLevel(level), recipe, grid, start, exit,
    gates, keys, petals, portals, bees,
    player: { x: start.x, y: start.y, tx: start.x, ty: start.y, face: 1, moving: false },
    route: [], keysHeld: 0, petalsGot: 0, hearts: 3,
    time: 0, steps: 0, score: carried ? carried.score : 0,
    totalTime: carried ? carried.totalTime : 0,
    totalSteps: carried ? carried.totalSteps : 0,
    explored: new Set(), trail: [{ x: start.x, y: start.y }],
    toast: "Find the golden EXIT gate!", toastAt: 0,
    events: [], cleared: false, invulnerable: 0, portalCooldown: 0,
    stingFlash: 0, openTotal: openTiles(grid).length,
  };
  revealAroundPip(world);
  return world;
}

function chooseGoldenExit(grid, start) {
  // Far by route AND far across the garden, so START and EXIT never sit
  // side by side with only a winding path between them.
  let best = farthestTile(grid, start, null);
  let bestScore = -1;
  for (const tile of openTiles(grid)) {
    const route = routeDistance(grid, start, tile, null);
    if (route === Infinity) continue;
    const across = Math.abs(tile.x - start.x) + Math.abs(tile.y - start.y);
    const score = route + across * 3;
    if (score > bestScore) { bestScore = score; best = tile; }
  }
  return best;
}

function placeGoldenGates(grid, start, exit, count) {
  // Gates sit on true chokepoints: block one and the exit is unreachable,
  // so a brass key genuinely changes the route instead of decorating it.
  const route = findRoute(grid, start, exit, null) || [];
  const chokepoints = route.filter((tile, idx) => {
    if (idx < 6 || idx > route.length - 4) return false;
    const blocked = new Set([tileKey(tile.x, tile.y)]);
    return findRoute(grid, start, exit, blocked) === null;
  });
  const pool = chokepoints.length >= count ? chokepoints : route;
  const gates = [];
  const fractions = [0.4, 0.66, 0.85];
  for (let i = 0; i < count; i++) {
    let idx = Math.floor(pool.length * fractions[i]);
    while (idx < pool.length - 1 &&
        gates.some((g) => Math.abs(g.x - pool[idx].x) + Math.abs(g.y - pool[idx].y) < 3)) idx++;
    const tile = pool[Math.min(idx, pool.length - 1)];
    if (tile && !gates.some((g) => g.x === tile.x && g.y === tile.y))
      gates.push({ x: tile.x, y: tile.y, open: false });
  }
  return gates;
}

function placeBrassKeys(grid, start, gateKeys, count, random) {
  const reachable = openTiles(grid).filter((t) =>
    !gateKeys.has(tileKey(t.x, t.y)) && routeDistance(grid, start, t, gateKeys) !== Infinity);
  const far = reachable.filter((t) => Math.abs(t.x - start.x) + Math.abs(t.y - start.y) > 7);
  return shuffleWithSeed(far.length ? far : reachable, random).slice(0, count)
    .map((t) => ({ x: t.x, y: t.y, got: false }));
}

function scatterSunpetals(grid, taken, count, random) {
  const free = openTiles(grid).filter((t) => !taken.has(tileKey(t.x, t.y)));
  return shuffleWithSeed(free, random).slice(0, count)
    .map((t, i) => ({ x: t.x, y: t.y, got: false, hue: i % 5 }));
}

function placeRainbowPortals(grid, start, gateKeys, taken, random) {
  // Both ends stay on the start side of the golden gates: a shortcut within
  // the garden, never a trapdoor past a lock or into a keyless pocket.
  const free = openTiles(grid).filter((t) => !taken.has(tileKey(t.x, t.y)) &&
    Math.abs(t.x - start.x) + Math.abs(t.y - start.y) > 8 &&
    routeDistance(grid, start, t, gateKeys) !== Infinity);
  const picks = shuffleWithSeed(free, random);
  if (picks.length < 2) return [];
  return [{ x: picks[0].x, y: picks[0].y, pair: 1 }, { x: picks[1].x, y: picks[1].y, pair: 0 }];
}

function spawnGardenBees(grid, start, recipe, random) {
  const far = openTiles(grid).filter((t) => Math.abs(t.x - start.x) + Math.abs(t.y - start.y) > 11);
  return shuffleWithSeed(far, random).slice(0, recipe.bees).map((t, i) => ({
    x: t.x, y: t.y, tx: t.x, ty: t.y, home: { x: t.x, y: t.y },
    speed: recipe.beeSpeed * (0.9 + (i % 3) * 0.12), repath: i * 0.17, route: [],
  }));
}

export function closedGateKeys(world) {
  return new Set(world.gates.filter((g) => !g.open).map((g) => tileKey(g.x, g.y)));
}

export function chartedPercent(world) {
  let seen = 0;
  for (const key of world.explored) {
    const [x, y] = key.split(",").map(Number);
    if (world.grid[y][x] !== TILE.WALL) seen++;
  }
  return Math.round((seen / world.openTotal) * 100);
}

function revealAroundPip(world) {
  const px = Math.round(world.player.x), py = Math.round(world.player.y);
  for (let y = py - 3; y <= py + 3; y++)
    for (let x = px - 3; x <= px + 3; x++)
      if (x >= 0 && y >= 0 && x < MAZE_COLS && y < MAZE_ROWS &&
          Math.hypot(x - px, y - py) <= 3.4) world.explored.add(tileKey(x, y));
}

export function queueStep(world, dx, dy) {
  if (world.cleared || world.player.moving) return false;
  return beginStep(world, world.player.tx + dx, world.player.ty + dy);
}

export function queueClickRoute(world, goal) {
  const route = findRoute(world.grid, { x: world.player.tx, y: world.player.ty }, goal, closedGateKeys(world));
  if (route && route.length) { world.route = route; return true; }
  const gateRoute = findRoute(world.grid, { x: world.player.tx, y: world.player.ty }, goal, null);
  if (gateRoute && world.keysHeld > 0) { world.route = gateRoute; return true; }
  world.toast = "No open path there — find a brass key!";
  world.toastAt = world.time;
  return false;
}

function beginStep(world, nx, ny) {
  if (nx < 0 || ny < 0 || nx >= MAZE_COLS || ny >= MAZE_ROWS) return false;
  if (world.grid[ny][nx] === TILE.WALL) { world.events.push("bump"); return false; }
  const gate = world.gates.find((g) => !g.open && g.x === nx && g.y === ny);
  if (gate) {
    if (world.keysHeld <= 0) {
      world.toast = "Locked golden gate — a brass key opens it!";
      world.toastAt = world.time;
      world.events.push("locked");
      return false;
    }
    world.keysHeld--;
    gate.open = true;
    world.score += 150;
    world.toast = "Golden gate opened! +150";
    world.toastAt = world.time;
    world.events.push("gate");
  }
  world.player.tx = nx;
  world.player.ty = ny;
  world.player.moving = true;
  if (nx !== world.player.x) world.player.face = nx > world.player.x ? 1 : -1;
  return true;
}

export function stepGardenWorld(world, dt) {
  if (world.cleared) return;
  world.time += dt;
  world.invulnerable = Math.max(0, world.invulnerable - dt);
  world.portalCooldown = Math.max(0, world.portalCooldown - dt);
  world.stingFlash = Math.max(0, world.stingFlash - dt);
  movePip(world, dt);
  for (const bee of world.bees) moveBee(world, bee, dt);
  checkBeeSting(world);
}

function movePip(world, dt) {
  const p = world.player;
  if (!p.moving && world.route.length) {
    const next = world.route[0];
    if (beginStep(world, next.x, next.y)) world.route.shift();
    else world.route = [];
  }
  if (!p.moving) return;
  const onRiver = world.grid[Math.round(p.y)][Math.round(p.x)] === TILE.RIVER;
  const speed = onRiver ? 3.4 : 6.8;
  const dx = p.tx - p.x, dy = p.ty - p.y;
  const dist = Math.hypot(dx, dy);
  const travel = speed * dt;
  if (travel >= dist) {
    p.x = p.tx; p.y = p.ty; p.moving = false;
    world.steps++;
    world.trail.push({ x: p.tx, y: p.ty });
    if (world.trail.length > 220) world.trail.shift();
    revealAroundPip(world);
    collectOnTile(world);
  } else {
    p.x += (dx / dist) * travel;
    p.y += (dy / dist) * travel;
  }
}

function collectOnTile(world) {
  const { tx, ty } = world.player;
  for (const petal of world.petals) {
    if (!petal.got && petal.x === tx && petal.y === ty) {
      petal.got = true;
      world.petalsGot++;
      world.score += 100;
      world.toast = "Sunpetal! +100  (" + world.petalsGot + "/" + world.petals.length + ")";
      world.toastAt = world.time;
      world.events.push("petal");
    }
  }
  for (const key of world.keys) {
    if (!key.got && key.x === tx && key.y === ty) {
      key.got = true;
      world.keysHeld++;
      world.score += 200;
      world.toast = "Brass key! Walk into a golden gate.";
      world.toastAt = world.time;
      world.events.push("key");
    }
  }
  if (world.portalCooldown <= 0) {
    const portal = world.portals.find((q) => q.x === tx && q.y === ty);
    if (portal) {
      const other = world.portals[portal.pair];
      world.player.x = world.player.tx = other.x;
      world.player.y = world.player.ty = other.y;
      world.route = [];
      world.portalCooldown = 1.2;
      world.toast = "Rainbow portal! A shortcut blooms.";
      world.toastAt = world.time;
      world.events.push("portal");
      revealAroundPip(world);
    }
  }
  if (tx === world.exit.x && ty === world.exit.y) {
    world.cleared = true;
    const bonus = Math.max(0, Math.round((world.recipe.parSeconds - world.time) * 10));
    world.score += 500 + bonus;
    world.clearBonus = bonus;
    world.events.push("clear");
  }
}

function moveBee(world, bee, dt) {
  bee.repath -= dt;
  if (!bee.route.length || bee.repath <= 0) {
    bee.repath = 0.45;
    const from = { x: Math.round(bee.x), y: Math.round(bee.y) };
    const pip = { x: world.player.tx, y: world.player.ty };
    const near = Math.abs(from.x - pip.x) + Math.abs(from.y - pip.y) <= 8;
    const goal = near ? pip : bee.home;
    const route = findRoute(world.grid, from, goal, closedGateKeys(world));
    bee.route = route ? route.slice(0, near ? 6 : 3) : [];
  }
  if (!bee.route.length) return;
  const target = bee.route[0];
  const dx = target.x - bee.x, dy = target.y - bee.y;
  const dist = Math.hypot(dx, dy);
  const travel = bee.speed * dt;
  if (travel >= dist) { bee.x = target.x; bee.y = target.y; bee.route.shift(); }
  else { bee.x += (dx / dist) * travel; bee.y += (dy / dist) * travel; }
}

function checkBeeSting(world) {
  if (world.invulnerable > 0 || world.cleared) return;
  const p = world.player;
  for (const bee of world.bees) {
    if (Math.hypot(bee.x - p.x, bee.y - p.y) < 0.48) {
      world.hearts--;
      world.time += 5;
      world.stingFlash = 0.7;
      world.invulnerable = 2.5;
      world.route = [];
      p.x = p.tx = world.start.x;
      p.y = p.ty = world.start.y;
      p.moving = false;
      world.toast = world.hearts > 0
        ? "Bee sting! +5s and back to the start. Hearts left: " + world.hearts
        : "Stung out! The garden resets your hearts.";
      world.toastAt = world.time;
      world.events.push("sting");
      if (world.hearts <= 0) { world.hearts = 3; world.score = Math.max(0, world.score - 300); }
      revealAroundPip(world);
      return;
    }
  }
}

export function rankForRun(world) {
  const ratio = world.time / world.recipe.parSeconds;
  if (ratio <= 0.75 && world.petalsGot >= world.petals.length * 0.6) return "S";
  if (ratio <= 1) return "A";
  if (ratio <= 1.5) return "B";
  return "C";
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return String(m).padStart(2, "0") + ":" + s.toFixed(1).padStart(4, "0");
}
