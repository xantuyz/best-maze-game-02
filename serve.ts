// Local playtest server for the static game folder. No build step.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const gameRoot = join(dirname(fileURLToPath(import.meta.url)), "game");
const port = Number(process.env.PORT || 8917);
const mimeTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", "http://localhost");
    const wanted = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    const safePath = normalize(wanted).replace(/^(\.\.[/\\])+/, "");
    const body = await readFile(join(gameRoot, safePath));
    response.writeHead(200, { "content-type": mimeTypes[extname(safePath)] || "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404, { "content-type": "text/plain" });
    response.end("not found");
  }
});

server.listen(port, () => {
  console.log("Sunpetal Sky Maze at http://localhost:" + port + "/");
});
