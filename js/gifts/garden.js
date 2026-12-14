import { ease, glow, layer, oval, reduced, shade, shape, spark, surface } from "./art.js";

const flowers = [
  { height: 92, lean: -15, petals: 12, size: 27, colors: ["#fffbeb", "#fbc58b", "#b04c36"] },
  { height: 149, lean: -18, petals: 6, size: 36, colors: ["#ffb2a0", "#d95560", "#74214a"] },
  { height: 112, lean: 2, petals: 9, size: 40, colors: ["#fff3cf", "#ffa765", "#b14034"] },
  { height: 159, lean: 14, petals: 13, size: 29, colors: ["#fffbee", "#ffdcac", "#bc512c"] },
  { height: 89, lean: 12, petals: 6, size: 34, colors: ["#ffb9b0", "#e36773", "#85274d"] }
];

function sunset() {
  const ctx = layer(450, 320);
  ctx.fillStyle = shade(ctx, 0, 190, "#31315c", "#745983", "#e78b85", "#ffd295");
  ctx.fillRect(0, 0, 450, 320);
  oval(ctx, 226, 57, 74, 74, glow(ctx, 226, 57, 74, "#ffdf9c66", "#ffd39300"));
  shape(ctx, "M237 36 A22 22 0 1 0 246 66 A21 21 0 0 1 237 36", "#fff3cd");
  for (let i = 0; i < 84; i++) {
    const x = (i * 163) % 447;
    const y = (i * i * 17) % 137;
    if (i % 9 === 0) spark(ctx, x, y, 4.5, "#ffedbb");
    else oval(ctx, x, y, .9, .9, "#fff4d78a");
  }
  shape(ctx, "M0 120 Q70 89 143 158 Q224 205 283 148 Q383 79 450 125 V240 H0Z", "#b3717c");
  shape(ctx, "M0 141 Q58 120 179 179 Q280 189 450 130 V235 H0Z", "#765077");
  for (let i = 0; i < 21; i++) {
    const x = i * 23 - 10;
    const y = 157 + 23 * Math.sin(.154 * i) + 11 * Math.cos(3.8 * i);
    ctx.fillStyle = ["#4d4163", "#624560", "#423858"][i % 3];
    ctx.fillRect(x, y, 28, 72);
    shape(ctx, `M${x - 2} ${y} l16 -14 16 14 Z`, "#3d3453");
    for (let row = 0; row < 3; row++) {
      ctx.fillStyle = (row + i) % 3 ? "#ffcc86" : "#ec9a659e";
      ctx.fillRect(x + 5, y + row * 13 + 4, 4, 6);
      if ((i + row) % 2) ctx.fillRect(x + 15, y + row * 13 + 4, 4, 6);
    }
  }

  for (const x of [9, 31, 410, 441]) {
    oval(ctx, x, 191, 12, 55 + x % 28, "#233e46");
    oval(ctx, x + 5, 186, 7, 41 + x % 28, "#2f5252");
  }
  ctx.fillStyle = shade(ctx, 211, 320, "#916864", "#483d51");
  ctx.fillRect(0, 211, 450, 109);
  oval(ctx, 226, 298, 207, 16, "#34243694");
  shape(ctx, "M36 227 H414 L395 296 Q229 310 55 296Z", shade(ctx, 230, 303, "#6d3037", "#bf5740", "#8d3d39"));
  shape(ctx, "M54 289 Q228 304 396 289 M48 255 H402", null, "#efab6b", 1.6);
  shape(ctx, "M27 221 Q225 199 423 221 L419 242 Q225 251 31 242 Z", shade(ctx, 221, 247, "#e5935e", "#b34f40"));
  oval(ctx, 225, 220, 196, 13, "#ffb87a");
  oval(ctx, 225, 220, 188, 10, "#50312f");
  ctx.fillStyle = "#ffe9bb";
  ctx.font = '31px Parisienne, Georgia, serif';
  ctx.textAlign = "center";
  ctx.fillText("Aroha", 225, 286);
  for (const x of [91, 131, 165, 285, 319, 359]) spark(ctx, x, 273, x % 3 + 5, "#ffcf8b");
  return ctx.canvas;
}

function leaf(ctx, x, y, side, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side * size, size);
  shape(ctx, "M0 0 Q4 -34 42 -34 Q37 -3 0 0", shade(ctx, -34, 0, "#abc587", "#47826b", "#235854"));
  shape(ctx, "M0 0 Q9 -15 33 -28", null, "#d9df9e88", 1.4);
  ctx.restore();
}

function bloom(ctx, flower, amount) {
  const height = flower.height * ease(amount / .74);
  const x = flower.lean * ease(amount);
  const tilt = .05 * Math.sin(amount * Math.PI * 3);
  shape(ctx, `M0 0 Q${-x * .4} ${-height * .66} ${x} ${-height}`, null, "#376258", 5);
  shape(ctx, `M-1 0 Q${-x * .4 - 1} ${-height * .66} ${x - 1} ${-height}`, null, "#92b77d", 1.6);
  for (let i = 0; i < 4; i++) {
    const side = i % 2 ? -1 : 1;
    leaf(ctx, x * i * .07, -height * (.09 + i * .135), side, ease(amount * 2 - i * .17) * (1 - i * .12));
  }
  const open = ease((amount - .42) / .51);
  if (!open) return;
  ctx.save();
  ctx.translate(x, -height);
  ctx.rotate(tilt + x / 80);
  const scale = flower.size / 32 * (open + .09 * Math.sin(open * Math.PI));
  ctx.scale(scale, scale);
  for (let i = 0; i < flower.petals; i++) {
    ctx.rotate(Math.PI * 2 / flower.petals);
    const width = 57 / flower.petals;
    ctx.save();
    ctx.scale(width / 6.4, 1 + .055 * Math.sin(i * 8));
    shape(ctx, "M0 2 C-6 -3 -12 -35 -3 -32 Q0 -34 4 -32 C13 -33 5 -3 0 2",
      shade(ctx, -33, 0, ...flower.colors), "#71223938", .6);
    shape(ctx, "M0 -7 Q-2 -11 0 -26 M2 -9 L4 -19", null, "#fff0cb6b", .8);
    ctx.restore();
  }
  oval(ctx, 0, 0, 10, 10, "#6a372f");
  oval(ctx, 0, 0, 7, 7, "#f6af3d");
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    oval(ctx, 0, -9, 1.5, 1.6, "#ffdf84");
    oval(ctx, 1, -4, 1, 1, "#bd4d25");
  }
  ctx.restore();
}

export function plantGarden(section, gift, { signal, sound }) {
  const ctx = surface(section.querySelector("canvas"));
  const row = section.querySelector(".garden-seeds");
  const message = section.querySelector(".workshop__message");
  const started = flowers.map(() => null);
  let backdrop = sunset();
  let frame = 0;
  let lastSeed = null;
  row.replaceChildren();
  message.textContent = "";

  function paint(now) {
    frame = 0;
    ctx.drawImage(backdrop, 0, 0, 450, 320);
    let growing = false;
    let complete = true;
    flowers.forEach((flower, i) => {
      ctx.save();
      ctx.translate(81 + i * 72, 220);
      if (started[i] === null) {
        complete = false;
        oval(ctx, 0, -2, 23, 23, glow(ctx, 0, -2, 23, "#ffc04fd1", "#ffcd5100"));
        oval(ctx, 0, -2, 10, 6.5, "#ffdf93", -.48);
        oval(ctx, -2, -4, 5, 2, "#fff8d6", -.48);
        spark(ctx, 7, -17, 6, "#ffeab6");
      } else {
        const progress = reduced.matches ? 1 : Math.min(1, (now - started[i]) / 950);
        bloom(ctx, flower, progress);
        if (progress < 1) growing = true;
      }
      ctx.restore();
    });
    if (growing) frame = requestAnimationFrame(paint);
    else if (complete) {
      for (const [x, y] of [[30, 90], [80, 68], [193, 49], [354, 94], [420, 107]]) spark(ctx, x, y, 8, "#fff5b6");
      message.textContent = gift.message;
      section.scrollIntoView({ block: "nearest" });
    }
  }

  function plant(index) {
    if (started[index] !== null) return;
    started[index] = performance.now();
    const button = row.children[index];
    button.setAttribute("aria-pressed", "true");
    sound.tone([392, 494, 587, 659, 784][index], 0, .9, .085, "sine");
    if (!frame) frame = requestAnimationFrame(paint);
  }

  flowers.forEach((flower, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "Semilla " + (index + 1));
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => plant(index), { signal });
    row.append(button);
  });

  function sweep(event) {
    const rect = row.getBoundingClientRect();
    const hit = Math.floor((event.clientX - rect.left) / rect.width * flowers.length);
    const index = Math.min(flowers.length - 1, Math.max(0, hit));
    const from = lastSeed ?? index;
    for (let i = Math.min(from, index); i <= Math.max(from, index); i++) plant(i);
    lastSeed = index;
  }

  row.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    row.setPointerCapture(event.pointerId);
    lastSeed = null;
    sweep(event);
  }, { signal });
  row.addEventListener("pointermove", event => {
    if (row.hasPointerCapture(event.pointerId)) sweep(event);
  }, { signal });
  signal.addEventListener("abort", () => cancelAnimationFrame(frame));
  paint(performance.now());
  document.fonts.load("31px Parisienne").then(() => {
    if (signal.aborted) return;
    backdrop = sunset();
    if (!frame) paint(performance.now());
  });
}
