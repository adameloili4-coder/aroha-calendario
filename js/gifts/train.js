import { ease, glow, layer, oval, reduced, shade, shape, surface } from "./art.js";

function mountainRange(depth) {
  const ctx = layer(1060, 240);
  const colors = ["#8485a0", "#4f6882", "#2e5064"];
  const peaks = [];
  for (let x = 0; x <= 1060; x += 2) {
    const p = x + 135 * depth;
    const y = 98 + depth * 34 + 15 * Math.sin(p / 65) + 13 * Math.sin(p / 21) +
      4 * Math.cos(p / 6) + Math.sin(p * 2) * 2;
    peaks.push([x, y]);
  }
  ctx.beginPath();
  ctx.moveTo(0, 240);
  for (const [x, y] of peaks) ctx.lineTo(x, y);
  ctx.lineTo(1060, 240);
  ctx.fillStyle = shade(ctx, 60, 216, colors[depth], "#bfb8b6");
  ctx.fill();
  if (depth < 2) {
    ctx.beginPath();
    for (const [x, y] of peaks) ctx.lineTo(x, y);
    for (const [x, y] of peaks.reverse()) {
      const snow = Math.max(0, 113 + depth * 31 - y);
      ctx.lineTo(x, y + snow * (.45 + .2 * Math.sin(x / 3) + .12 * Math.sin(x)));
    }
    ctx.fillStyle = depth ? "#b8c7cd" : "#fae5d3";
    ctx.fill();
  }
  return ctx.canvas;
}

function pine(ctx, x, y, height, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(height / 100, height / 100);
  ctx.fillStyle = color;
  ctx.fillRect(-2, -33, 4, 33);
  for (let i = 0; i < 5; i++) {
    const width = 9 + i * 3;
    const top = -100 + i * 13;
    shape(ctx, `M0 ${top} l${width} 34 q${-width} -6 ${-width * 2} 0Z`, color);
    shape(ctx, `M0 ${top} l${width * .58} 20 -7 -5 -9 7Z`, "#e3f4fc99");
  }
  ctx.restore();
}

function village() {
  const ctx = layer(450, 140);
  for (let i = 0; i < 58; i++) {
    pine(ctx, i * 8, 94, 18 + 30 * Math.sin(i * 17) ** 2, "#26485a");
  }
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.translate(i * 58, 81 + 7 * Math.sin(i * 28));
    ctx.fillStyle = i % 2 ? "#825951" : "#a57760";
    ctx.fillRect(0, 0, 37, 26);
    ctx.fillRect(5, -17, 5, 12);
    shape(ctx, "M-5 1 L19 -14 L42 1Z", "#573f45", "#e6e8ee", 3);
    for (const x of [5, 16, 27]) {
      ctx.fillStyle = "#ffd181";
      ctx.fillRect(x, 9, 5, 8);
      oval(ctx, x, 12, 12, 12, glow(ctx, x, 12, 12, "#ffae5180", "#ffc66000"));
    }
    ctx.restore();
  }
  shape(ctx, "M0 103 Q110 96 219 106 T450 103 V140 H0Z", "#bdcddf");
  for (const x of [38, 46, 159, 201, 303, 374, 391]) pine(ctx, x, 117, 38 + x % 39, "#203e47");
  return ctx.canvas;
}

function platform(ctx) {
  for (const x of [60, 390]) {
    ctx.fillStyle = "#332e39";
    ctx.fillRect(x - 4, 9, 8, 238);
  }
  shape(ctx, "M-140 -65 Q225 165 590 -65", null, "#152b3a", 2);
  for (let x = 5; x < 450; x += 22) {
    const y = 54 - 115 * ((x - 225) / 365) ** 2;
    oval(ctx, x, y, 18, 18, glow(ctx, x, y, 18, "#ffc16886", "#ffb45d00"));
    oval(ctx, x, y, 2.7, 4, "#fff5bc");
  }
  ctx.fillStyle = "#3e3841";
  ctx.fillRect(160, 148, 5, 95);
  ctx.fillRect(283, 148, 5, 95);
  ctx.fillStyle = "#174346";
  ctx.fillRect(141, 104, 168, 52);
  ctx.strokeStyle = "#f9dfad";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(145, 108, 160, 44);
  ctx.fillStyle = "#fff7df";
  ctx.font = "italic 28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Aroha", 225, 140);
  shape(ctx, "M139 105 Q203 99 310 105", null, "#f3f8f7", 5);
  oval(ctx, 225, 245, 105, 6, "#2a394a63");
  ctx.fillStyle = "#262938";
  for (const x of [154, 287]) ctx.fillRect(x, 184, 7, 62);
  for (const y of [184, 197, 216]) {
    ctx.fillStyle = shade(ctx, y, y + 11, "#bf7955", "#74372e");
    ctx.fillRect(139, y, 172, 11);
  }
  shape(ctx, "M137 182 H313 M137 215 H313", null, "#eef0ee", 4);
  for (const x of [21, 372]) pine(ctx, x, 260, 156, "#122e32");
  pine(ctx, 422, 252, 122, "#14383d");
}

export function takeTrain(section, gift, { sound, signal }) {
  const canvas = section.querySelector("canvas");
  const ctx = surface(canvas);
  const track = section.querySelector("#trainTrack");
  const go = section.querySelector("#trainGo");
  const message = section.querySelector('[role="status"]');
  const mountains = [0, 1, 2].map(mountainRange);
  const houses = village();
  const day = shade(ctx, 0, 177, "#648eb8", "#efc0a2", "#ffca8e");
  const night = shade(ctx, 0, 182, "#061532", "#27406d", "#a3758a");
  let frame = 0;
  let position = 0;

  function render(progress) {
    position = progress;
    const distance = ease(position);
    const dusk = ease((position - .13) / .7);
    ctx.fillStyle = day;
    ctx.fillRect(0, 0, 450, 270);
    ctx.globalAlpha = dusk;
    ctx.fillStyle = night;
    ctx.fillRect(0, 0, 450, 270);
    for (let i = 0; i < 86; i++) {
      oval(ctx, i * 73 % 450, i * i * 7 % 132, i % 4 ? .64 : 1, .78, "#fff4c6");
    }
    ctx.globalAlpha = 1;
    const sunY = 55 + 102 * dusk;
    oval(ctx, 313, sunY, 77, 77, glow(ctx, 313, sunY, 77, "#ffcf76ae", "#ffb96700"));
    oval(ctx, 313, sunY, 20, 20, "#fff5cb");
    oval(ctx, 111, 146 - dusk * 72, 11, 11, "#fff3d2");
    mountains.forEach((range, index) => {
      ctx.drawImage(range, -distance * [94, 246, 598][index], 0, 1060, 240);
    });
    ctx.fillStyle = shade(ctx, 44, 110, "#071a3e00", "rgba(7,26,62," + dusk * .42 + ")");
    ctx.fillRect(0, 44, 450, 196);
    const offset = distance * 1100 % 450;
    ctx.drawImage(houses, -offset, 118, 450, 140);
    ctx.drawImage(houses, 450 - offset, 118, 450, 140);
    ctx.fillStyle = shade(ctx, 221, 270, "#acbfd7", "#dde5e9");
    ctx.fillRect(0, 230, 450, 40);
    for (let i = 0; i < 37; i++) {
      const x = i * 59 - distance * 2180 - 16;
      if (x > -50 && x < 500) pine(ctx, x, 247, 80 + i * 37 % 106, "#18363e");
    }
    const stationX = (1 - distance) * 2400;
    if (stationX < 500) {
      ctx.save();
      ctx.translate(stationX, 0);
      platform(ctx);
      ctx.restore();
    }
    track.value = Math.round(position * 1000);
    track.setAttribute("aria-valuetext", Math.round(position * 100) + " % del viaje");
    if (position === 1 && !message.textContent) {
      sound.chime();
      message.textContent = gift.message;
      canvas.setAttribute("aria-label", "El tren llega al andén iluminado de Aroha");
      section.scrollIntoView({ block: "nearest" });
    } else if (position < 1 && (message.textContent || !position)) {
      canvas.setAttribute("aria-label", "Montañas y pueblos nevados desde la ventanilla del tren");
      message.textContent = "";
    }
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (position === 1) go.textContent = "Volver a viajar";
    else go.textContent = position ? "Continuar el viaje" : "Salir de viaje";
  }

  go.addEventListener("click", () => {
    if (frame) {
      stop();
      return;
    }
    if (position === 1) render(0);
    sound.tone(440, 0, .5);
    sound.tone(659, .18, .6);
    if (reduced.matches) {
      render(1);
      stop();
      return;
    }
    go.textContent = "Pausar el viaje";
    const start = performance.now() - position * 12000;
    function travel(time) {
      render(Math.max(0, Math.min(1, (time - start) / 12000)));
      if (position === 1) stop();
      else frame = requestAnimationFrame(travel);
    }
    frame = requestAnimationFrame(travel);
  }, { signal });
  track.addEventListener("input", () => {
    render(track.valueAsNumber / 1000);
    stop();
  }, { signal });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  }, { signal });
  signal.addEventListener("abort", stop);
  render(0);
  stop();
}
