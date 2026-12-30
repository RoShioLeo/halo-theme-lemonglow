// Small Canvas primitives shared by the riverside scene and the bridge.
export function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
export function dot(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
export function path(ctx, d, fill, stroke, width = 1) {
  const p = new Path2D(d);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(p);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke(p);
  }
}
export function randomStream(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
export function gradient(ctx, top, bottom, stops) {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  for (const [offset, color] of stops) g.addColorStop(offset, color);
  return g;
}
export function glow(ctx, x, y, size, hue) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, size);
  g.addColorStop(0, hue);
  g.addColorStop(1, hue.slice(0, 7) + "00");
  rect(ctx, x - size, y - size, size * 2, size * 2, g);
}
