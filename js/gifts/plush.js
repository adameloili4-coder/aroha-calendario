import { glow, layer, oval, shade, shape } from "./art.js";

const fabrics = [
  ["#fff7ee", "#f7c6bc", "#c5797e"],
  ["#ffe5aa", "#d59357", "#8c4931"],
  ["#eef3f4", "#a3b7c6", "#546480"]
];

function ears(ctx, animal, fabric) {
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    if (animal === 0) {
      oval(ctx, 21, -42, 11, 29, fabric, .22);
      oval(ctx, 21, -44, 6.7, 20, "#e99c9e", .22);
    } else if (animal === 1) {
      oval(ctx, 30, -28, 15, 15, fabric);
      oval(ctx, 30, -28, 9, 9, "#a85b40");
    } else {
      shape(ctx, "M10 -31 Q24 -46 39 -46 Q44 -27 39 -9 Z", fabric, "#536078", 1.3);
      shape(ctx, "M18 -28 L35 -41 L36 -17Z", "#d59093");
    }
    ctx.restore();
  }
  if (animal === 0) {
    ctx.save();
    ctx.translate(22, -51);
    ctx.rotate(.22);
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#853449";
    ctx.fillText("A", 0, 3);
    ctx.restore();
  }
}

function face(ctx, animal) {
  const brown = "#412739";
  const muzzle = animal === 2 ? "#f8f0dc" : "#fff0da";
  oval(ctx, 0, 7, 14, 10, muzzle);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    if (animal === 2) {
      shape(ctx, "M4 -38 L9 -23 L13 -37 M19 -35 L20 -24 L26 -32", "#687a91");
      shape(ctx, "M22 6 L43 2 M23 10 L41 13", null, "#433e50", 1.2);
    }
    oval(ctx, 25, 5, 7.5, 4.5, "#e57f7f92");
    oval(ctx, 17, -4, 4.4, 5.2, brown);
    oval(ctx, 16, -5.5, 1.5, 1.5, "#fffaf0");
    if (animal === 1) {
      shape(ctx, "M4 -8 Q5 -17 28 -15 Q34 -15 32 -4 Q31 7 20 7 Q5 8 4 -8Z M33 -10 L41 -14 M0 -9 L4 -8",
        "#82a9ba25", "#392438", 3);
      shape(ctx, "M10 -11 L14 -12", null, "#ffffffa6", 1.7);
    }
    ctx.restore();
  }
  shape(ctx, "M-5 3 Q0 0 5 3 Q4 8 0 8 Q-4 8 -5 3", animal === 1 ? brown : "#a35057");
  shape(ctx, "M0 7 Q-2 14 -7 10 M0 7 Q2 14 7 10", null, brown, 1.3);
}

export function sewPlush(animal) {
  const ctx = layer(120, 148);
  ctx.translate(60, 73);
  const colors = fabrics[animal];
  const fabric = shade(ctx, -55, 8, ...colors);
  ears(ctx, animal, fabric);
  oval(ctx, 0, 34, 29, 32, glow(ctx, -9, 31, 39, ...colors));
  oval(ctx, 0, 41, 17, 18, "#fff1d9");
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    oval(ctx, 29, 31, 10, 18, shade(ctx, 16, 48, ...colors), -.54);
    oval(ctx, 21, 54, 14, 14, shade(ctx, 40, 68, ...colors));
    oval(ctx, 21, 55, 8, 7, "#ffe2bf");
    ctx.restore();
  }
  const ribbon = ["#bf5261", "#3c7669", "#ae454f"][animal];
  shape(ctx, "M-27 13 Q0 24 27 13 L25 29 Q0 36 -25 29Z", ribbon);
  if (animal === 2) {
    shape(ctx, "M10 24 L25 23 L32 49 L20 52Z", ribbon);
    shape(ctx, "M19 34 L26 32 M21 42 L28 40", null, "#ffd684", 3);
  }
  oval(ctx, 0, -6, 42, 35, glow(ctx, -13, -24, 56, ...colors));
  ctx.save();
  ctx.setLineDash([2, 2.6]);
  shape(ctx, "M0 -40 Q-3 -28 0 -16 M-32 12 Q0 39 32 12", null, "#6d39454a", 1);
  ctx.restore();
  face(ctx, animal);
  if (animal !== 2) {
    shape(ctx, "M0 31 Q-23 16 -16 40 L0 34 Q23 48 16 24 Z", ribbon);
    oval(ctx, 0, 32, 5, 5, "#fcd183");
  }
  return ctx.canvas;
}
