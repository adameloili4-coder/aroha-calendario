import { glow, oval, shade, shape, spark, surface } from "./art.js";

const beads = [
  { name: "Perla", colors: ["#ffffff", "#fdf4dc", "#b9a995", "#f0dfcf"] },
  { name: "Azul", colors: ["#b2ecff", "#588ace", "#233c92", "#617ac1"] },
  { name: "Rosa", colors: ["#fff1eb", "#fcafa6", "#b94f68", "#e59698"] },
  { name: "Lila", colors: ["#faf1ff", "#c2ace8", "#665190", "#ae95cf"] },
  { name: "Verde", colors: ["#e7fff6", "#8ccbbf", "#2d6569", "#7eb1ac"] },
  { name: "Miel", colors: ["#fffaca", "#ffca6a", "#a95020", "#f5ac52"] }
];

// Las cinco letras van en el arco de abajo. Las demás piezas se pueden cambiar.
const slots = Array.from({ length: 21 }, (_, index) => {
  const offset = index - 10;
  const angle = offset * Math.PI * 2 / 21;
  return {
    angle, x: 225 + 165 * Math.sin(angle), y: 166 + 126 * Math.cos(angle),
    letter: Math.abs(offset) <= 2 ? offset + 2 : null
  };
});
const initial = [1, 0, 3, 1, 0, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 0, 1, 3, 0, 1];

function bead(ctx, palette) {
  oval(ctx, 0, 0, 18, 18, glow(ctx, -5, -7, 27, ...palette.colors));
  oval(ctx, -6, -8, 6, 3.2, "#ffffffb8", -.65);
  oval(ctx, 1, -12, 2, 1, "#ffffffc0");
  shape(ctx, "M-7 13 Q6 19 13 6", null, "#fff8ca80", 1.6);
}

function letterTile(ctx, letter, angle) {
  ctx.rotate(-angle * .8);
  ctx.fillStyle = shade(ctx, -19, 21, "#fffeec", "#fff2d7", "#edcd9b", "#b07c50");
  ctx.beginPath();
  ctx.roundRect(-21, -19, 42, 40, 10);
  ctx.fill();
  ctx.fillStyle = "#fff8e9";
  ctx.beginPath();
  ctx.roundRect(-19, -18, 38, 34, 9);
  ctx.fill();
  ctx.font = "bold 25px Georgia, serif";
  ctx.fillStyle = "#36304c";
  ctx.textAlign = "center";
  ctx.fillText(letter, 0, 8);
}

function pendant(ctx) {
  ctx.save();
  ctx.translate(225, 329);
  const gold = shade(ctx, -16, 31, "#9b5b26", "#ffd479", "#ffefaa", "#98501e", "#ffcb72");
  shape(ctx, "M0 -21 V-6", null, "#a96427", 8);
  shape(ctx, "M0 -21 V-6", null, "#ffe9aa", 4);
  const heart = "M0 30 C-7 24 -34 7 -31 -7 C-29 -23 -11 -25 0 -12 C11 -25 29 -23 31 -7 C34 7 7 24 0 30 Z";
  shape(ctx, heart, glow(ctx, -12, -12, 37, "#8dcaff", "#397df6", "#112e9d", "#4ea2ec"), gold, 4.6);
  shape(ctx, "M-24 -5 Q-21 -17 -11 -13", null, "#edfaffc2", 3);
  shape(ctx, "M6 19 Q20 9 24 0", null, "#8ad7fc80", 2);
  spark(ctx, 18, -10, 5, "#e4fbff");
  ctx.restore();
}

function silk(ctx, height) {
  ctx.fillStyle = shade(ctx, 0, height, "#e0d6de", "#fff0dd", "#ecd6d8");
  ctx.fillRect(0, 0, 450, height);
  ctx.save();
  ctx.scale(1, height / 380);
  shape(ctx, "M0 0 H142 Q85 86 0 95Z M450 268 Q386 298 368 380 H450Z", "#ffffff49");
  shape(ctx, "M450 23 Q385 136 450 188 M0 208 Q86 241 67 380 H0", "#b099b71a");
  for (const [x, y, size] of [[37, 81, 10], [405, 244, 7], [360, 328, 12], [63, 299, 8], [369, 42, 8]]) {
    spark(ctx, x, y, size, "#a76f47");
    spark(ctx, x + 10, y - 10, 4, "#ffffff");
  }
  ctx.restore();
}

function draw(ctx, colors, gift, height = 380) {
  silk(ctx, height);
  ctx.save();
  ctx.translate(0, (height - 380) / 2);
  ctx.textAlign = "center";
  ctx.font = "38px Parisienne, Georgia, serif";
  ctx.fillStyle = "#7e5a56";
  ctx.fillText(gift.initials, 225, 180);

  for (const { x, y } of slots) {
    oval(ctx, x + 3, y + 6, 28, 28, glow(ctx, x + 3, y + 6, 28, "#723e3d85", "#77314a00"));
  }
  for (let index = 0; index < slots.length; index++) {
    const here = slots[index];
    const next = slots[(index + 1) % slots.length];
    const x = (here.x + next.x) / 2;
    const y = (here.y + next.y) / 2;
    oval(ctx, x, y, 8, 7, glow(ctx, x - 3, y - 4, 12, "#fff9e1", "#f4c270", "#915829", "#edb35f"));
  }
  slots.forEach((slot, index) => {
    ctx.save();
    ctx.translate(slot.x, slot.y);
    if (slot.letter === null) bead(ctx, beads[colors[index]]);
    else letterTile(ctx, gift.name[slot.letter], slot.angle);
    ctx.restore();
  });
  oval(ctx, 228, 338, 38, 34, glow(ctx, 228, 338, 36, "#84564494", "#84564400"));
  pendant(ctx);
  ctx.restore();
}

function saveWallpaper(colors, gift, status) {
  const canvas = document.createElement("canvas");
  canvas.width = 1170;
  canvas.height = 2532;
  draw(surface(canvas), colors, gift, canvas.height * 450 / canvas.width);
  const link = document.createElement("a");
  link.download = "Pulsera-de-Aroha.png";
  link.href = canvas.toDataURL("image/png");
  document.body.append(link);
  link.click();
  link.remove();
  status.textContent = "Fondo de móvil en PNG.";
}

export function makeBracelet(section, gift, { signal, sound, store, preview }) {
  const ctx = surface(section.querySelector("canvas"));
  const buttons = section.querySelector(".bracelet-beads");
  const status = section.querySelector('[role="status"]');
  const key = "aroha.bracelet.v1";
  const saved = preview ? null : store.get(key);
  const valid = Array.isArray(saved) && saved.length === slots.length &&
    saved.every(value => Number.isInteger(value) && beads[value]);
  const colors = valid ? saved : initial.slice();
  buttons.replaceChildren();
  status.textContent = "";

  function redraw() {
    draw(ctx, colors, gift);
    Array.from(buttons.children).forEach((button, number) => {
      const index = Number(button.dataset.index);
      button.setAttribute("aria-label", "Bolita " + (number + 1) + ", " + beads[colors[index]].name);
    });
  }

  function changed() {
    redraw();
    if (!preview) store.set(key, colors);
    sound.tick();
  }

  slots.forEach(({ x, y, letter }, index) => {
    if (letter !== null) return;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.index = index;
    button.style.left = x / 450 * 100 + "%";
    button.style.top = y / 380 * 100 + "%";
    button.addEventListener("click", () => {
      colors[index] = (colors[index] + 1) % beads.length;
      changed();
      status.textContent = beads[colors[index]].name;
    }, { signal });
    buttons.append(button);
  });

  section.querySelector("#mixBeads").addEventListener("click", () => {
    const pair = Math.floor(Math.random() * (beads.length - 1)) + 1;
    const accent = pair % (beads.length - 1) + 1;
    for (const button of buttons.children) {
      const index = Number(button.dataset.index);
      const pick = Math.random();
      colors[index] = pick < .3 ? 0 : pick < .65 ? pair : accent;
    }
    changed();
    status.textContent = "Colores mezclados.";
  }, { signal });
  section.querySelector("#saveBracelet").addEventListener("click", () => {
    saveWallpaper(colors, gift, status);
  }, { signal });
  redraw();
  document.fonts.load("38px Parisienne").then(() => {
    if (!signal.aborted) redraw();
  });
}
