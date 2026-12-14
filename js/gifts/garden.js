import { ease, glow, layer, oval, reduced, shade, shape, spark, surface } from "./art.js";

const ivory = ["#fffdf9", "#fff4e0", "#fcd88f", "#aebd51"];
const pink = ["#fff4ec", "#ffb4c3", "#ea527a", "#f7c060"];
const flowers = [
  { height: 96, lean: -18, size: 39, colors: ivory },
  { height: 150, lean: -17, size: 45, colors: pink },
  { height: 103, lean: 2, size: 48, colors: ivory },
  { height: 153, lean: 12, size: 44, colors: ivory },
  { height: 94, lean: 16, size: 41, colors: pink }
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
  shape(ctx, "M0 0 C5 -29 24 -43 42 -47 C24 -33 25 -12 0 0", shade(ctx, -47, 0, "#bfd588", "#468264", "#174d43"));
  shape(ctx, "M0 0 Q13 -27 35 -42", null, "#e3ed9688", 1.2);
  ctx.restore();
}

function lily(ctx, colors, open) {
  // Los tres pétalos exteriores se despliegan antes que los interiores.
  for (const inner of [false, true]) {
    const spread = ease((open - (inner ? .12 : 0)) / .88);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      const angle = (2 * i + (inner ? 1 : 0)) * Math.PI / 3;
      ctx.rotate(Math.atan2(Math.sin(angle), Math.cos(angle)) * spread);
      ctx.scale((inner ? 1.15 : .88) * (.42 + .58 * spread), inner ? .93 : 1);
      shape(ctx, "M0 1 C-6 -7 -17 -21 -7 -32 Q-1 -37 1 -43 Q3 -37 8 -32 C18 -20 6 -7 0 1",
        shade(ctx, -42, 0, ...colors), "#85455c55", .8);
      shape(ctx, "M0 0 Q-6 -24 1 -42 Q8 -24 0 0", "#a830501e");
      shape(ctx, "M0 -3 Q-2 -25 1 -41 M-5 -12 Q-11 -22 -7 -30", null, "#fffef3b5", 1);
      shape(ctx, "M-8 -31 Q-2 -39 1 -43 Q-1 -34 5 -31 Q-2 -35 -8 -31", "#fffefaaf");
      for (const [x, y] of [[-4, -17], [3, -12], [5, -21], [-2, -23], [-6, -25], [2, -18]]) {
        oval(ctx, x, y, .8, 1.2, "#9d254597", x / 12);
      }
      ctx.restore();
    }
  }
  ctx.save();
  ctx.scale(open, open);
  for (const [x, y] of [[-16, -6], [-12, -15], [-5, -19], [6, -17], [14, -10], [12, -1]]) {
    shape(ctx, `M0 3 Q${x / 3} ${y - 1} ${x} ${y}`, null, "#fff4a3", 1.6);
    oval(ctx, x, y, 3.4, 1.65, "#9d4021", x / 20);
  }
  shape(ctx, "M0 2 Q-3 -2 0 -12", null, "#afaf43", 2);
  oval(ctx, 0, -12, 2.4, 2, "#e8c446");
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
  ctx.rotate(tilt + x / 53);
  const scale = flower.size / 43 * Math.sqrt(open);
  ctx.scale(scale, scale);
  lily(ctx, flower.colors, open);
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
  ctx.canvas.setAttribute("aria-label", "Una jardinera al atardecer");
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
      ctx.canvas.setAttribute("aria-label", "Cinco lirios blancos y rosas en la jardinera de Aroha");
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
