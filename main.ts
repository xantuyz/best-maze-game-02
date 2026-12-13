// Sunpetal Sky Maze hand-in: copy the static game and its screenshots to
// the output directory, then write the dossier the judge reads.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyEntryFolder(name: string): void {
  const source = join(repoRoot, name);
  if (!existsSync(source)) throw new Error("missing entry folder: " + name);
  cpSync(source, join(outputDir, name), { recursive: true });
}

function handInSunpetalMaze(): void {
  if (!existsSync(join(repoRoot, "game", "index.html")))
    throw new Error("game/index.html is missing");
  mkdirSync(outputDir, { recursive: true });
  copyEntryFolder("game");
  copyEntryFolder("screenshots");
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log("Sunpetal Sky Maze handed in: game, screenshots, dossier.json");
}

handInSunpetalMaze();
