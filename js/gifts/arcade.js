import { ease, glow, layer, oval, reduced, shade, shape, spark, surface } from "./art.js";
import { sewPlush } from "./plush.js";

const positions = [105, 225, 345];

function cabinet() {
  const ctx = layer(450, 347);
  ctx.fillStyle = shade(ctx, 45, 322, "#0b253a", "#225465", "#55897c");
  ctx.fillRect(0, 0, 450, 347);
  for (let x = 10; x < 445; x += 30) {
    ctx.fillStyle = "#ffffff06";
    ctx.fillRect(x, 0, 14, 300);
    spark(ctx, x, 89 + (x * 17) % 113, 3 + x % 4, "#ffe7bfa0");
  }
  const balls = [
    ["#ffd8cc", "#bd5b62", "#812d41"],
    ["#e4f3de", "#80afa1", "#295866"],
    ["#fff5cc", "#e8b755", "#b97537"],
    ["#ffe7c8", "#f8cfad", "#985b63"]
  ];
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 18; i++) {
      const x = i * 27 + row * 12 - 14;
      const y = 265 + 21 * row + 8 * Math.sin(i * 13 + row);
      const colors = balls[(i * 3 + row + Math.floor(i / 5)) % balls.length];
      oval(ctx, x, y, 17, 17, glow(ctx, x - 4, y - 7, 26, ...colors));
    }
  }
  ctx.fillStyle = shade(ctx, 0, 47, "#bd4955", "#883348", "#602638");
  ctx.fillRect(0, 0, 450, 49);
  ctx.fillStyle = shade(ctx, 307, 347, "#d67268", "#863345", "#67243d");
  ctx.fillRect(0, 307, 450, 40);
  for (const x of [0, 429]) {
    ctx.fillStyle = "#76273e";
    ctx.fillRect(x, 0, 21, 347);
    ctx.fillStyle = "#f1bd75";
    ctx.fillRect(x + 6, 0, 2, 347);
    ctx.fillRect(x + 17, 0, 1, 347);
  }
  for (let i = 0; i <= 16; i++) {
    const x = 21 + 24 * i;
    ctx.fillStyle = i % 2 ? "#f1cfa2" : "#be4354";
    ctx.fillRect(x, 45, 24, 10);
    oval(ctx, x + 12, 54, 12, 8, ctx.fillStyle);
  }
  for (let i = 0; i < 15; i++) {
    const x = 36 + 27 * i;
    for (const y of [22, 326]) {
      if (y === 22 && Math.abs(x - 225) < 95) continue;
      oval(ctx, x, y, 14, 14, glow(ctx, x, y, 14, "#ffbe47a6", "#ff983100"));
      oval(ctx, x, y, 5, 5, "#ffe098");
      oval(ctx, x, y - 1, 3.5, 3.5, "#fffbdb");
    }
  }
  shape(ctx, "M18 44 H432 M18 307 H432 M18 313 H432", null, "#ffcf85", 2);
  spark(ctx, 148, 23, 8, "#ffd681");
  spark(ctx, 302, 23, 8, "#ffd681");
  ctx.fillStyle = "#ffe6b7";
  ctx.textAlign = "center";
  ctx.font = "bold 25px Georgia, serif";
  ctx.fillText("A R O H A", 225, 31);
  return ctx.canvas;
}

function claw(ctx, x, y, grip) {
  ctx.save();
  ctx.translate(x, y);
  shape(ctx, "M0 -180 V-6", null, "#141a2e", 7);
  shape(ctx, "M-1 -180 V-6", null, "#a5b5b2", 1.8);
  const steel = shade(ctx, 3, 58, "#fff1be", "#e6ae6a", "#fff6d7", "#ce7a4c");
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.rotate(grip * .42);
    const arm = "M8 4 L35 26 Q43 34 37 45 L30 57";
    shape(ctx, arm, null, "#43273c", 10);
    shape(ctx, arm, null, steel, 7);
    oval(ctx, 35, 28, 5, 5, "#bd7654");
    ctx.restore();
  }
  oval(ctx, 0, 3, 18, 14, shade(ctx, -12, 16, "#ffe594", "#cf8143", "#824335"));
  oval(ctx, 0, 3, 7, 7, "#8f3942");
  oval(ctx, -1, 2, 4, 4, "#ffe3ad");
  ctx.restore();
}

export function playArcade(section, gift, { sound, signal, store, preview }) {
  const canvas = section.querySelector("canvas");
  const ctx = surface(canvas);
  const cabinetArt = cabinet();
  const toys = gift.prizes.map((_, index) => sewPlush(index));
  const controls = section.querySelector("#clawControls");
  const prizeControls = section.querySelector("#prizeControls");
  const message = section.querySelector('[role="status"]');
  const left = section.querySelector("#clawLeft");
  const right = section.querySelector("#clawRight");
  const grab = section.querySelector("#clawGrab");
  const next = section.querySelector("#clawNext");
  const catName = section.querySelector("#catName");
  const nameKey = "aroha.arcade.cat.v1";
  const saved = preview ? "" : store.get(nameKey);
  catName.value = typeof saved === "string" ? saved.slice(0, catName.maxLength) : "";
  const caught = new Set();
  let phase = "aim";
  let targetX = 165;
  let x = targetX;
  let frame = 0;

  function drawToy(index, centerX, centerY, size = 1) {
    ctx.drawImage(toys[index], centerX - 60 * size, centerY - 73 * size, 120 * size, 148 * size);
  }

  function paint(drop = 0, grip = 0, picking = -1, lift = 0) {
    ctx.drawImage(cabinetArt, 0, 0, 450, 347);
    ctx.save();
    ctx.beginPath();
    ctx.rect(21, 62, 408, 245);
    ctx.clip();
    if (phase === "aim") {
      ctx.setLineDash([3, 7]);
      shape(ctx, `M${x} 136 V259`, null, "#ffe6b480", 1.8);
      ctx.setLineDash([]);
    }
    for (const [index, position] of positions.entries()) {
      if (caught.has(index)) continue;
      const held = picking === index;
      const dx = held ? (x - position) * grip : 0;
      drawToy(index, position + dx, 237 - (held ? lift : 0));
    }
    claw(ctx, x, 78 + drop, grip);
    shape(ctx, "M21 65 H121 L21 184Z M21 202 L134 65 H148 L21 224Z M429 191 L340 307 H373 L429 233Z", "#fff8ef0f");
    ctx.restore();
  }

  function displayPrize(index) {
    ctx.drawImage(cabinetArt, 0, 0, 450, 347);
    ctx.fillStyle = glow(ctx, 225, 190, 234, "#4f8582", "#10283e");
    ctx.fillRect(21, 62, 408, 245);
    for (let i = 0; i < 24; i++) {
      spark(ctx, 38 + (i * 149) % 379, 79 + (i * i * 29) % 212, 3 + (i % 5), "#ffdf9c");
    }
    if (phase === "all") {
      toys.forEach((_, i) => drawToy(i, positions[i], 187, 1.27));
    } else {
      drawToy(index, 225, 185, 1.65);
    }
    const name = catName.value.trim();
    if (name && (index === 2 || phase === "all")) {
      ctx.fillStyle = "#69233c";
      ctx.fillRect(132, 315, 186, 31);
      ctx.fillStyle = "#fff1c5";
      ctx.font = "bold 21px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(name, 225, 338, 176);
    }
  }

  function animate(duration, update, done) {
    cancelAnimationFrame(frame);
    const start = performance.now();
    function advance(now) {
      const progress = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
      update(progress);
      if (progress < 1) frame = requestAnimationFrame(advance);
      else done?.();
    }
    advance(start);
  }

  function aligned() {
    return positions.findIndex((position, i) => !caught.has(i) && Math.abs(targetX - position) <= 31);
  }

  function updateControls() {
    left.disabled = targetX <= 75;
    right.disabled = targetX >= 375;
    const prize = gift.prizes[aligned()];
    grab.setAttribute("aria-label", prize ? "Bajar la pinza sobre " + prize.name : "Bajar la pinza, hueco vacío");
  }

  function move(to) {
    if (phase !== "aim") return;
    const start = x;
    targetX = Math.min(375, Math.max(75, to));
    message.textContent = "";
    updateControls();
    sound.tick();
    animate(185, t => {
      x = start + (targetX - start) * ease(t);
      paint();
    });
  }

  function showPrize(index) {
    caught.add(index);
    phase = "prize";
    controls.hidden = true;
    prizeControls.hidden = false;
    catName.hidden = index !== 2;
    next.textContent = caught.size === toys.length ? "Ver los tres" : "A por otro";
    message.textContent = gift.prizes[index].message;
    canvas.setAttribute("aria-label", gift.prizes[index].name + " de peluche");
    displayPrize(index);
    sound.chime();
    next.focus({ preventScroll: true });
    section.scrollIntoView({ block: "nearest" });
  }

  function lower() {
    if (phase !== "aim") return;
    phase = "grabbing";
    const index = aligned();
    x = targetX;
    message.textContent = "";
    controls.setAttribute("aria-busy", "true");
    sound.tone(293.66, 0, .38);
    animate(1550, t => {
      const grip = ease((t - .39) / .19);
      const rise = ease((t - .62) / .38);
      const drop = 104 * (ease(t / .43) - rise);
      paint(drop, grip, index, 104 * rise);
    }, () => {
      controls.removeAttribute("aria-busy");
      if (index >= 0) {
        showPrize(index);
      } else {
        phase = "aim";
        message.textContent = "Uy, por poco. Coloca la pinza encima de uno.";
        paint();
      }
    });
  }

  function reset() {
    phase = "aim";
    targetX = 165;
    x = targetX;
    message.textContent = "";
    controls.hidden = false;
    controls.removeAttribute("aria-busy");
    prizeControls.hidden = true;
    catName.hidden = true;
    const available = gift.prizes.filter((_, index) => !caught.has(index));
    canvas.setAttribute("aria-label", "En la máquina quedan " + available.map(p => p.name).join(", "));
    updateControls();
    paint();
  }

  catName.addEventListener("input", () => {
    displayPrize(2);
    if (!preview) store.set(nameKey, catName.value.trim());
  }, { signal });
  next.addEventListener("click", () => {
    if (phase === "prize" && caught.size === toys.length) {
      phase = "all";
      catName.hidden = true;
      next.textContent = "Volver a jugar";
      message.textContent = gift.finale;
      canvas.setAttribute("aria-label", "Los tres peluches juntos");
      displayPrize();
    } else {
      if (phase === "all") caught.clear();
      reset();
      grab.focus({ preventScroll: true });
    }
  }, { signal });
  left.addEventListener("click", () => move(targetX - 30), { signal });
  right.addEventListener("click", () => move(targetX + 30), { signal });
  grab.addEventListener("click", lower, { signal });
  canvas.addEventListener("click", event => {
    const rect = canvas.getBoundingClientRect();
    move((event.clientX - rect.left) / rect.width * 450);
  }, { signal });
  controls.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    event.stopPropagation();
    move(targetX + (event.key === "ArrowLeft" ? -30 : 30));
  }, { signal });
  signal.addEventListener("abort", () => cancelAnimationFrame(frame));
  reset();
}
