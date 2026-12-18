import { glow, oval, shade, surface } from "./art.js";

function mist(ctx) {
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, 450, 300);
  ctx.fillStyle = shade(ctx, 0, 300, "#8cabbcdb", "#dbd8cfe3", "#8098a7e3");
  ctx.fillRect(0, 0, 450, 300);
  for (let i = 0; i < 75; i++) {
    const x = Math.random() * 450;
    const y = Math.random() * 300;
    const radius = 15 + Math.random() * 65;
    oval(ctx, x, y, radius, radius, glow(ctx, x, y, radius, "#d8eff53b", "#ffffff00"));
  }
  for (let i = 0; i < 1050; i++) {
    const x = Math.random() * 450;
    const y = Math.random() * 300;
    const r = .25 + Math.random() ** 5 * 2.1;
    if (r > 2) {
      ctx.fillStyle = shade(ctx, y - 35, y, "#42688200", "#42688236");
      ctx.fillRect(x - 1, y - 35, 2, 35);
    }
    oval(ctx, x, y, r, r * 1.3, "#2e4e6757");
    oval(ctx, x, y + .6 * r, .75 * r, .5 * r, "#eeffffb0");
    oval(ctx, x - .28 * r, y - .66 * r, .35 * r, .24 * r, "#ffffffd1");
  }
  ctx.globalCompositeOperation = "destination-out";
}

export function clearWindow(section, gift, { signal, sound }) {
  const canvas = section.querySelector("canvas");
  const ctx = surface(canvas);
  const writing = section.querySelector(".window-writing");
  const message = section.querySelector('[role="status"]');
  const button = section.querySelector("button");
  const cleared = new Set();
  let previous = null;
  let done = false;

  function reset() {
    cleared.clear();
    previous = null;
    done = false;
    writing.hidden = true;
    canvas.classList.remove("is-clear");
    button.textContent = "Pasar la manga";
    message.textContent = "";
    mist(ctx);
  }

  function reveal() {
    done = true;
    canvas.classList.add("is-clear");
    writing.hidden = false;
    button.textContent = "Volver a empañar";
    message.textContent = gift.message;
    sound.paper();
    section.scrollIntoView({ block: "nearest" });
  }

  function wipe(event) {
    if (done || !canvas.hasPointerCapture(event.pointerId)) return;
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * 450 / bounds.width;
    const y = (event.clientY - bounds.top) * 300 / bounds.height;
    const start = previous || { x, y };
    const steps = Math.max(1, Math.ceil(Math.hypot(x - start.x, y - start.y) / 9));
    for (let i = 1; i <= steps; i++) {
      const px = start.x + (x - start.x) * i / steps;
      const py = start.y + (y - start.y) * i / steps;
      oval(ctx, px, py, 39, 39, glow(ctx, px, py, 39, "#000", "#000", "#0000"));
      // Medimos la zona despejada en una cuadrícula, sin leer los píxeles en cada gesto.
      const centerCol = Math.floor(px / 15);
      const centerRow = Math.floor(py / 15);
      for (let col = centerCol - 2; col <= centerCol + 2; col++) {
        for (let row = centerRow - 2; row <= centerRow + 2; row++) {
          if (col < 0 || col >= 30 || row < 0 || row >= 20) continue;
          if (Math.hypot(col * 15 + 7.5 - px, row * 15 + 7.5 - py) <= 34) cleared.add(row * 30 + col);
        }
      }
    }
    previous = { x, y };
    if (cleared.size >= 145) reveal();
  }

  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || done) return;
    previous = null;
    canvas.setPointerCapture(event.pointerId);
    wipe(event);
  }, { signal });
  canvas.addEventListener("pointermove", wipe, { signal });
  button.addEventListener("click", () => done ? reset() : reveal(), { signal });
  reset();
}
