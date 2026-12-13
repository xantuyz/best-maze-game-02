// Hand-drawn canvas sprites: Pip the fox, garden bees and treasure icons.
export function drawPipFox(ctx, cx, cy, size, face, bob) {
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(face, 1);
  ctx.fillStyle = "rgba(60,40,10,.25)";
  ctx.beginPath(); ctx.ellipse(0, size * 0.42, size * 0.42, size * 0.14, 0, 0, 7); ctx.fill();
  // Tail with a cream tip, sweeping behind.
  ctx.fillStyle = "#e8641c";
  ctx.beginPath(); ctx.ellipse(-size * 0.42, size * 0.12, size * 0.34, size * 0.18, -0.6, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff7ed";
  ctx.beginPath(); ctx.ellipse(-size * 0.62, size * 0.02, size * 0.16, size * 0.11, -0.6, 0, 7); ctx.fill();
  // Body and teal explorer scarf.
  ctx.fillStyle = "#f97316";
  ctx.beginPath(); ctx.ellipse(0, size * 0.16, size * 0.34, size * 0.3, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff7ed";
  ctx.beginPath(); ctx.ellipse(size * 0.08, size * 0.24, size * 0.2, size * 0.2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#0d9488";
  ctx.fillRect(-size * 0.3, -size * 0.08, size * 0.62, size * 0.16);
  ctx.fillRect(-size * 0.34, size * 0.02, size * 0.16, size * 0.3);
  // Ears, head, muzzle, eyes.
  ctx.fillStyle = "#ea580c";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * size * 0.3, -size * 0.34);
    ctx.lineTo(side * size * 0.42, -size * 0.72);
    ctx.lineTo(side * size * 0.05, -size * 0.5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#7c2d12";
    ctx.beginPath();
    ctx.moveTo(side * size * 0.27, -size * 0.42);
    ctx.lineTo(side * size * 0.35, -size * 0.62);
    ctx.lineTo(side * size * 0.13, -size * 0.47);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ea580c";
  }
  ctx.fillStyle = "#fb923c";
  ctx.beginPath(); ctx.arc(0, -size * 0.28, size * 0.38, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff7ed";
  ctx.beginPath(); ctx.ellipse(size * 0.16, -size * 0.12, size * 0.26, size * 0.17, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#431407";
  ctx.beginPath(); ctx.arc(size * 0.36, -size * 0.16, size * 0.07, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(size * 0.1, -size * 0.34, size * 0.06, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(size * 0.12, -size * 0.36, size * 0.02, 0, 7); ctx.fill();
  // Little boots mid-stride.
  ctx.fillStyle = "#7c2d12";
  ctx.beginPath(); ctx.ellipse(-size * 0.16, size * 0.46, size * 0.14, size * 0.08, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(size * 0.2, size * 0.46, size * 0.14, size * 0.08, 0, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawGardenBee(ctx, cx, cy, size, wingPhase) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = "rgba(60,40,10,.2)";
  ctx.beginPath(); ctx.ellipse(0, size * 0.4, size * 0.34, size * 0.1, 0, 0, 7); ctx.fill();
  const flap = Math.sin(wingPhase) * size * 0.12;
  ctx.fillStyle = "rgba(224,242,254,.92)";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * size * 0.26, -size * 0.34 - flap, size * 0.3, size * 0.14, side * -0.55, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = "#facc15";
  ctx.beginPath(); ctx.ellipse(0, 0, size * 0.42, size * 0.34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#292524";
  for (const off of [-0.18, 0.08]) ctx.fillRect(off * size, -size * 0.32, size * 0.15, size * 0.64);
  ctx.beginPath(); ctx.arc(size * 0.24, -size * 0.08, size * 0.07, 0, 7); ctx.fill();
  ctx.strokeStyle = "#292524";
  ctx.lineWidth = Math.max(2, size * 0.06);
  ctx.beginPath(); ctx.moveTo(size * 0.3, -size * 0.3); ctx.quadraticCurveTo(size * 0.48, -size * 0.55, size * 0.58, -size * 0.42); ctx.stroke();
  ctx.restore();
}

export function drawSunpetal(ctx, cx, cy, size, hue, spin) {
  const colors = ["#ff5d8f", "#ffb703", "#a855f7", "#fb7185", "#38bdf8"];
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(spin);
  ctx.fillStyle = colors[hue % colors.length];
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath(); ctx.ellipse(0, -size * 0.34, size * 0.2, size * 0.36, 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#fff7cc";
  ctx.beginPath(); ctx.arc(0, 0, size * 0.24, 0, 7); ctx.fill();
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath(); ctx.arc(0, 0, size * 0.12, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawBrassKey(ctx, cx, cy, size, bob) {
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.rotate(-0.5);
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = size * 0.16;
  ctx.beginPath(); ctx.arc(-size * 0.28, 0, size * 0.3, 0, 7); ctx.stroke();
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = size * 0.12;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(size * 0.62, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(size * 0.42, 0); ctx.lineTo(size * 0.42, size * 0.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(size * 0.62, 0); ctx.lineTo(size * 0.62, size * 0.38); ctx.stroke();
  ctx.restore();
}

export function drawHeart(ctx, cx, cy, size, filled) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = filled ? "#e11d48" : "#cbd5e1";
  ctx.beginPath();
  ctx.moveTo(0, size * 0.42);
  ctx.bezierCurveTo(-size * 0.75, -size * 0.05, -size * 0.38, -size * 0.62, 0, -size * 0.22);
  ctx.bezierCurveTo(size * 0.38, -size * 0.62, size * 0.75, -size * 0.05, 0, size * 0.42);
  ctx.fill();
  ctx.restore();
}
