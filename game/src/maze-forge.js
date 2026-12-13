// Maze forging: recursive backtracker on a tile grid, then gentle braiding
// so a wrong turn costs time and steps, never a hopeless dead run.
import { createSeededRandom, shuffleWithSeed } from "./seeded-random.js";

export const MAZE_COLS = 27;
export const MAZE_ROWS = 19;
export const TILE = { WALL: 0, PATH: 1, GATE: 2, RIVER: 3 };

export function tileKey(x, y) {
  return x + "," + y;
}

export function forgeMaze(level) {
  const random = createSeededRandom(20261213 + level * 7919);
  const grid = [];
  for (let y = 0; y < MAZE_ROWS; y++) grid.push(new Array(MAZE_COLS).fill(TILE.WALL));
  const stack = [[1, 1]];
  grid[1][1] = TILE.PATH;
  const dirs = [[2, 0], [-2, 0], [0, 2], [0, -2]];
  while (stack.length) {
    const [cx, cy] = stack[stack.length - 1];
    const options = shuffleWithSeed(dirs, random).filter(([dx, dy]) => {
      const nx = cx + dx, ny = cy + dy;
      return nx > 0 && ny > 0 && nx < MAZE_COLS - 1 && ny < MAZE_ROWS - 1 && grid[ny][nx] === TILE.WALL;
    });
    if (!options.length) { stack.pop(); continue; }
    const [dx, dy] = options[0];
    grid[cy + dy / 2][cx + dx / 2] = TILE.PATH;
    grid[cy + dy][cx + dx] = TILE.PATH;
    stack.push([cx + dx, cy + dy]);
  }
  braidLoops(grid, random, 6 + Math.floor(level / 2));
  paintRiverCrossings(grid, random);
  return { grid, random };
}

function braidLoops(grid, random, count) {
  let opened = 0, guard = 0;
  while (opened < count && guard++ < 600) {
    const x = 1 + Math.floor(random() * (MAZE_COLS - 2));
    const y = 1 + Math.floor(random() * (MAZE_ROWS - 2));
    if (grid[y][x] !== TILE.WALL) continue;
    const horizontal = grid[y][x - 1] === TILE.PATH && grid[y][x + 1] === TILE.PATH;
    const vertical = grid[y - 1][x] === TILE.PATH && grid[y + 1][x] === TILE.PATH;
    if (horizontal !== vertical) { grid[y][x] = TILE.PATH; opened++; }
  }
}

function paintRiverCrossings(grid, random) {
  // A few blue river tiles slow Pip down: pretty, readable, and costly.
  let painted = 0, guard = 0;
  while (painted < 16 && guard++ < 500) {
    const x = 2 + Math.floor(random() * (MAZE_COLS - 4));
    const y = 2 + Math.floor(random() * (MAZE_ROWS - 4));
    if (grid[y][x] === TILE.PATH && !(x < 4 && y < 4)) {
      grid[y][x] = TILE.RIVER;
      painted++;
    }
  }
}

export function openTiles(grid) {
  const tiles = [];
  for (let y = 0; y < MAZE_ROWS; y++)
    for (let x = 0; x < MAZE_COLS; x++)
      if (grid[y][x] !== TILE.WALL) tiles.push({ x, y });
  return tiles;
}

export function farthestTile(grid, from, blocked) {
  const seen = new Map([[tileKey(from.x, from.y), 0]]);
  const queue = [from];
  let best = from;
  while (queue.length) {
    const cur = queue.shift();
    const dist = seen.get(tileKey(cur.x, cur.y));
    if (dist > seen.get(tileKey(best.x, best.y))) best = cur;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy, key = tileKey(nx, ny);
      if (nx < 0 || ny < 0 || nx >= MAZE_COLS || ny >= MAZE_ROWS) continue;
      if (grid[ny][nx] === TILE.WALL || (blocked && blocked.has(key)) || seen.has(key)) continue;
      seen.set(key, dist + 1);
      queue.push({ x: nx, y: ny });
    }
  }
  return best;
}
