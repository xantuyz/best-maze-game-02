// Breadth-first routes for mouse clicks, bee brains and the shot autopilot.
import { MAZE_COLS, MAZE_ROWS, TILE, tileKey } from "./maze-forge.js";

export function findRoute(grid, start, goal, blocked) {
  if (start.x === goal.x && start.y === goal.y) return [];
  const cameFrom = new Map();
  const seen = new Set([tileKey(start.x, start.y)]);
  const queue = [start];
  while (queue.length) {
    const cur = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy, key = tileKey(nx, ny);
      if (nx < 0 || ny < 0 || nx >= MAZE_COLS || ny >= MAZE_ROWS) continue;
      if (grid[ny][nx] === TILE.WALL || seen.has(key)) continue;
      if (blocked && blocked.has(key) && !(nx === goal.x && ny === goal.y)) continue;
      seen.add(key);
      cameFrom.set(key, cur);
      if (nx === goal.x && ny === goal.y) return rebuildRoute(cameFrom, goal);
      queue.push({ x: nx, y: ny });
    }
  }
  return null;
}

function rebuildRoute(cameFrom, goal) {
  const route = [];
  let cur = goal;
  while (cameFrom.has(tileKey(cur.x, cur.y))) {
    route.unshift({ x: cur.x, y: cur.y });
    cur = cameFrom.get(tileKey(cur.x, cur.y));
  }
  return route;
}

export function routeDistance(grid, start, goal, blocked) {
  const route = findRoute(grid, start, goal, blocked);
  return route ? route.length : Infinity;
}
