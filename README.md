[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/xantuyz/best-maze-game-02/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/xantuyz/best-maze-game-02/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

# Sunpetal Sky Maze

Pip the fox races through 12 sunny hedge-maze garden courts to reach the
golden EXIT gate. The whole maze is bright and readable, your chart fills in
as you explore, and every run is timed and step-counted.

## How to play

- **Move:** WASD or arrow keys, tile to tile with a springy stride.
- **Mouse:** click any path tile and Pip routes there automatically.
- **Gather sunpetals** (+100 each) and **brass keys** — a key opens a locked
  golden gate that blocks the road to the exit.
- **Dodge the garden bees:** a sting costs +5 seconds, a heart, and sends
  Pip back to the start sign. Three hearts per court.
- **Rivers slow you down; rainbow portals** are shortcuts that change your
  route. A red compass arrow over Pip always points toward the EXIT.
- **Pause** with P, **restart** a court with R, **mute** with M.
- Finish under par with a pocketful of petals for an **S rank**.

Each court grows harder for a reason: more bees, faster wings, more golden
gates, tighter par times, and new garden themes from Dawn Meadow to the
Sun Crown Court.

## Run it

Static files, no build step, no network:

```sh
node serve.ts        # then open http://localhost:8917/
```

Or open `game/index.html` through any static file server.

## Layout

- `game/src/maze-forge.js` — seeded hedge-maze generation with braided loops
- `game/src/garden-world.js` — Pip, petals, keys, gates, portals, bees, scoring
- `game/src/sunpetal-render.js` — the sunny garden, HUD, exit arch, screens
- `game/src/minimap-chart.js` — the map that fills as you explore
- `game/src/fox-and-friends.js` — hand-drawn canvas sprites
- `game/src/shot-scenes.js` — deterministic autopilot screenshot scenes
- `main.ts` — copies `game/` + `screenshots/` out and writes `dossier.json`

All art is drawn in canvas and all sound is synthesized with WebAudio.
Original game, names, art and music; MIT licensed.
