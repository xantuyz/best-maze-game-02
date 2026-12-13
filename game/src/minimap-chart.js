// The chart that fills as Pip explores: blank sky becomes a garden map.
import { MAZE_COLS, MAZE_ROWS, TILE, tileKey } from "./maze-forge.js";
import { chartedPercent } from "./garden-world.js";

export function drawMinimapChart(ctx, world, x, y, width, height) {
  panel(ctx, x - 10, y - 42, width + 20, height + 62, "#fffbeb");
  ctx.fillStyle = "#14532d";
  ctx.font = "900 19px Verdana, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("MAP FILLS AS YOU GO", x, y - 16);
  ctx.fillStyle = "#b45309";
  ctx.textAlign = "right";
  ctx.fillText(chartedPercent(world) + "%", x + width, y - 16);
  ctx.textAlign = "left";
  const tw = width / MAZE_COLS, th = height / MAZE_ROWS;
  for (let gy = 0; gy < MAZE_ROWS; gy++) {
    for (let gx = 0; gx < MAZE_COLS; gx++) {
      const seen = world.explored.has(tileKey(gx, gy));
      if (!seen) ctx.fillStyle = (gx + gy) % 2 ? "#dbeafe" : "#e0f2fe";
      else if (world.grid[gy][gx] === TILE.WALL) ctx.fillStyle = world.theme.hedge;
      else if (world.grid[gy][gx] === TILE.RIVER) ctx.fillStyle = "#38bdf8";
      else ctx.fillStyle = "#fef3c7";
      ctx.fillRect(x + gx * tw, y + gy * th, tw + 0.5, th + 0.5);
    }
  }
  for (const gate of world.gates) {
    if (!world.explored.has(tileKey(gate.x, gate.y))) continue;
    dot(ctx, x + (gate.x + 0.5) * tw, y + (gate.y + 0.5) * th, 5, gate.open ? "#22c55e" : "#dc2626");
  }
  for (const key of world.keys) {
    if (!key.got && world.explored.has(tileKey(key.x, key.y)))
      dot(ctx, x + (key.x + 0.5) * tw, y + (key.y + 0.5) * th, 4.5, "#f59e0b");
  }
  // The exit is always charted in gold: a goal worth finding.
  dot(ctx, x + (world.exit.x + 0.5) * tw, y + (world.exit.y + 0.5) * th, 7, "#f59e0b");
  ctx.fillStyle = "#92400e";
  ctx.font = "900 11px Verdana, sans-serif";
  ctx.fillText("EXIT", x + world.exit.x * tw - 8, y + world.exit.y * th - 4);
  const px = x + (world.player.x + 0.5) * tw, py = y + (world.player.y + 0.5) * th;
  dot(ctx, px, py, 7, "#ffffff");
  dot(ctx, px, py, 5, "#ea580c");
  ctx.strokeStyle = "#14532d";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, width, height);
}

function dot(ctx, cx, cy, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, 7); ctx.fill();
}

export function panel(ctx, x, y, width, height, fill) {
  ctx.save();
  ctx.shadowColor = "rgba(20,60,35,.28)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 16);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(20,83,45,.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 16);
  ctx.stroke();
}
