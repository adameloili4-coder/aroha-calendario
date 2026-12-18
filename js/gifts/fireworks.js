import { ease, glow, layer, oval, reduced, spark, surface } from "./art.js";

const colors = ["#ffbf61", "#ff799d", "#72bbff"];
const launches = ["Lanzar el primero", "Lanzar el segundo", "Lanzar el tercero"];
const places = [[118, 85], [324, 83], [225, 91]];

function shell(index, x, y, time) {
  const sparks = [];
  for (let i = 0; i < 125; i++) {
    const angle = Math.PI * 2 * i / 125;
    const radius = 24 + Math.random() * 53;
    let dx = radius * Math.cos(angle);
    let dy = radius * Math.sin(angle);
    if (index === 2) {
      const scale = 4.5 + Math.random() * .38;
      dx = scale * 16 * Math.sin(angle) ** 3;
      dy = -scale * (13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle));
    }
    sparks.push({ dx, dy, life: .7 + Math.random() * .45 });
  }
  return { x, y, time, sparks, color: colors[index] };
}

function flare(ctx, shell, age) {
  const { x, y, color, sparks } = shell;
  if (age < .6) {
    const progress = 1 - (1 - age / .6) ** 2;
    const altitude = 232 - (232 - y) * progress;
    const column = 225 + (x - 225) * progress;
    shapeTrail(ctx, column, altitude, 225, 232, color);
    spark(ctx, column, altitude, 6, "#fff2bd");
    return;
  }
  const t = age - .6;
  const light = Math.max(.01, 1 - t / 1.7);
  ctx.globalAlpha = light;
  oval(ctx, x, y, 100, 100, glow(ctx, x, y, 100, color + "4a", color + "00"));
  // Reflejo quebrado sobre el agua, debajo de la línea de costa.
  for (let i = 0; i < 25; i++) {
    ctx.globalAlpha = .25 * light;
    oval(ctx, x + 7 * Math.sin(45 * i + t * 7), 247 + i * 2, 20 + 17 * Math.cos(17 * i + 6 * t), 1, color);
  }
  const spread = 1 - Math.exp(-3.7 * t);
  const trail = 1 - Math.exp(-3.7 * Math.max(0, t - .15));
  ctx.lineWidth = 1.2;
  for (const [i, point] of sparks.entries()) {
    const u = t / point.life;
    if (u > 1.7) continue;
    const px = x + point.dx * spread;
    const py = y + point.dy * spread + t * t * 19;
    ctx.globalAlpha = (1 - ease((u - .55) / 1.12)) * (.8 + .2 * Math.sin(i + t * 25));
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + point.dx * trail, y + point.dy * trail + Math.max(0, t - .15) ** 2 * 19);
    ctx.lineTo(px, py);
    ctx.stroke();
    oval(ctx, px, py, 1.3, 1.3, i % 4 ? color : "#fff9d5");
  }
  ctx.globalAlpha = 1;
}

function shapeTrail(ctx, x, y, startX, startY, color) {
  for (let tail = 0; tail < 18; tail++) {
    const distance = .014 * tail;
    oval(ctx, x + (startX - x) * distance, y + (startY - y) * distance, 1.3 - distance * 4, 1.4, color);
  }
}

function nameInLights() {
  const stencil = layer(380, 86);
  stencil.font = "bold 78px Georgia, serif";
  stencil.textAlign = "center";
  stencil.fillText("AROHA", 190, 70);
  const { data, width, height } = stencil.getImageData(0, 0, 760, 172);
  const points = [];
  for (let y = 0; y < height; y += 5) {
    for (let x = 0; x < width; x += 5) {
      if (data[(y * width + x) * 4 + 3] > 90) points.push([35 + x / 2, 51 + y / 2]);
    }
  }
  return points;
}

function finale(ctx, points, time) {
  const turn = ease(time / 1.25);
  for (const [i, [x, y]] of points.entries()) {
    const t = ease(turn * 2 - (x - 70) / 310);
    if (t === 0) continue;
    const height = y + (232 - y) * (1 - t);
    ctx.globalAlpha = t * (.82 + .18 * Math.sin(time * 10 + i * 7));
    oval(ctx, x, height, 2.7, 2.7, "#ffae3530");
    oval(ctx, x, height, 1.1, 1.1, i % 3 ? "#ffcd7c" : "#fffcdb");
    if (i % 42 === 0) spark(ctx, x, height, 5, "#fff9d2");
  }
  ctx.globalAlpha = 1;
}

export function launchFireworks(section, _gift, { signal, sound }) {
  const canvas = section.querySelector("canvas");
  const ctx = surface(canvas);
  const message = section.querySelector('[role="status"]');
  const button = section.querySelector("button");
  const points = nameInLights();
  const shots = [];
  let frame = 0;
  let finished = false;

  function reset() {
    cancelAnimationFrame(frame);
    shots.length = 0;
    finished = false;
    frame = 0;
    button.disabled = false;
    button.textContent = launches[0];
    message.textContent = "";
    canvas.setAttribute("aria-label", "Bahía iluminada de noche");
    ctx.clearRect(0, 0, 450, 300);
  }

  function paint(now) {
    frame = 0;
    ctx.clearRect(0, 0, 450, 300);
    ctx.globalCompositeOperation = "lighter";
    for (const shot of shots) {
      const age = reduced.matches ? 1.2 : Math.max(0, (now - shot.time) / 1000);
      if (age < 2.65) flare(ctx, shot, age);
    }
    const last = shots.at(-1);
    const age = reduced.matches ? 5 : (now - last.time) / 1000;
    if (shots.length === 3 && age >= 1.9) {
      if (reduced.matches) ctx.clearRect(0, 0, 450, 300);
      finale(ctx, points, age - 1.9);
      if (age >= 3.2 && !finished) {
        finished = true;
        message.textContent = "El nombre de Aroha se ilumina sobre el mar.";
        canvas.setAttribute("aria-label", message.textContent);
        button.disabled = false;
        button.textContent = "Volver a lanzarlos";
        sound.chime();
        section.scrollIntoView({ block: "nearest" });
      }
    }
    if (!reduced.matches && age < (shots.length === 3 ? 5 : 2.65)) frame = requestAnimationFrame(paint);
  }

  function launch(x, y) {
    if (shots.length === 3) return;
    const index = shots.length;
    shots.push(shell(index, x, y, performance.now()));
    button.disabled = shots.length === 3;
    button.textContent = launches[shots.length] || "Mira arriba…";
    sound.tone([392, 494, 659][index], 0, .6, .08, "sine");
    if (!frame) frame = requestAnimationFrame(paint);
  }

  canvas.addEventListener("click", event => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 450;
    const y = (event.clientY - rect.top) / rect.height * 300;
    launch(Math.max(78, Math.min(372, x)), Math.max(72, Math.min(122, y)));
  }, { signal });
  button.addEventListener("click", () => {
    if (finished) reset();
    else if (shots.length < 3) launch(...places[shots.length]);
  }, { signal });
  signal.addEventListener("abort", () => cancelAnimationFrame(frame));
  reset();
}
