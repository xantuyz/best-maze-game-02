// Keyboard and mouse: arrows/WASD step tile to tile, a click routes Pip.
export function attachControls(canvas, handlers) {
  const keyMoves = {
    ArrowUp: [0, -1], KeyW: [0, -1],
    ArrowDown: [0, 1], KeyS: [0, 1],
    ArrowLeft: [-1, 0], KeyA: [-1, 0],
    ArrowRight: [1, 0], KeyD: [1, 0],
  };
  const held = new Set();
  window.addEventListener("keydown", (event) => {
    if (keyMoves[event.code] || event.code === "Space") event.preventDefault();
    if (event.repeat) return;
    held.add(event.code);
    if (keyMoves[event.code]) handlers.onMove(keyMoves[event.code][0], keyMoves[event.code][1]);
    else handlers.onKey(event.code);
  });
  window.addEventListener("keyup", (event) => held.delete(event.code));
  canvas.addEventListener("pointerdown", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    handlers.onClick(x, y);
    canvas.focus();
  });
  return {
    heldDirection() {
      for (const code of held) if (keyMoves[code]) return keyMoves[code];
      return null;
    },
  };
}
