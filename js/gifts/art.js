// Los tres dibujos usan un ancho de 450 unidades, a doble resolución.
export function surface(canvas) {
  const ctx = canvas.getContext("2d");
  const scale = canvas.width / 450;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  return ctx;
}

export function layer(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  return ctx;
}

function colorStops(gradient, colors) {
  colors.forEach((color, index) => gradient.addColorStop(index / (colors.length - 1), color));
  return gradient;
}

export function shade(ctx, top, bottom, ...colors) {
  return colorStops(ctx.createLinearGradient(0, top, 0, bottom), colors);
}

export function glow(ctx, x, y, radius, ...colors) {
  return colorStops(ctx.createRadialGradient(x, y, 0, x, y, radius), colors);
}

export function oval(ctx, x, y, rx, ry, fill, tilt = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
  ctx.fill();
}

export function shape(ctx, path, fill, stroke, width = 1) {
  const outline = new Path2D(path);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(outline);
  }
  if (stroke) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke(outline);
  }
}

export function spark(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  shape(ctx, "M0 -1 Q.07 -.06 .76 0 Q.07 .06 0 1 Q-.07 .06 -.76 0 Q-.07 -.06 0 -1", color);
  ctx.restore();
}

export function ease(t) {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

export const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
