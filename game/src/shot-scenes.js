// Screenshot scenes: an autopilot plays the real game from a fixed seed,
// so every cover frame is a genuine render of the shipped code.
import { createGardenWorld, queueClickRoute, stepGardenWorld } from "./garden-world.js";
import { routeDistance } from "./pathfinder.js";
import { closedGateKeys } from "./garden-world.js";

export function buildShotScene(name) {
  if (name === "cover") return { world: driveGarden(8, 110, false), screen: "play" };
  if (name === "tools") return { world: driveGarden(7, 118, false), screen: "play" };
  if (name === "chase") return { world: driveGarden(9, 95, false), screen: "play" };
  if (name === "win") return { world: driveGarden(3, 9999, true), screen: "clear" };
  if (name === "title") return { world: driveGarden(1, 30, false), screen: "title" };
  return null;
}

function driveGarden(level, stepBudget, finishLevel) {
  const world = createGardenWorld(level, null);
  world.invulnerable = 9999;
  let guard = 0;
  while (guard++ < 60 * 180) {
    if (world.cleared) break;
    if (!finishLevel && world.steps >= stepBudget) break;
    if (!world.player.moving && !world.route.length) {
      const goal = chooseGoal(world, finishLevel);
      if (!goal || !queueClickRoute(world, goal)) break;
    }
    stepGardenWorld(world, 1 / 60);
  }
  world.invulnerable = 0;
  world.events = [];
  if (!world.cleared) {
    world.toast = level >= 9
      ? "The bees are closing in — keep moving!"
      : "Golden gate ahead — brass key in paw!";
    world.toastAt = world.time;
  }
  return world;
}

function chooseGoal(world, finishLevel) {
  const from = { x: world.player.tx, y: world.player.ty };
  const blocked = closedGateKeys(world);
  const nearest = (tiles) => tiles
    .map((t) => ({ t, d: routeDistance(world.grid, from, t, blocked) }))
    .filter((entry) => entry.d !== Infinity)
    .sort((a, b) => a.d - b.d)[0]?.t;
  const openKeys = world.keys.filter((k) => !k.got);
  const openPetals = world.petals.filter((p) => !p.got);
  if (finishLevel) {
    if (world.keysHeld === 0 && world.gates.some((g) => !g.open) && openKeys.length)
      return nearest(openKeys) || world.exit;
    if (world.petalsGot < 4 && openPetals.length) return nearest(openPetals) || world.exit;
    return world.exit;
  }
  // Tour the garden: petals first, then spend the key on a golden gate.
  if (world.keysHeld > 0 && world.steps > 68 && world.gates.some((g) => !g.open))
    return world.exit;
  if (world.keysHeld === 0 && openKeys.length && world.steps > 35) {
    const key = nearest(openKeys);
    if (key) return key;
  }
  if (openPetals.length) {
    const petal = nearest(openPetals);
    if (petal) return petal;
    const key = nearest(openKeys);
    if (key) return key;
    return world.exit;
  }
  return nearest(openKeys) || world.exit;
}
