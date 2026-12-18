// Entradas de la melodía en el recorte del MP3 original de Freestyle.
// Los tiempos son relativos al recorte, no a la canción de la radio.
const notes = [
  { at: .62, key: "Mi bemol" },
  { at: 1.20, key: "Do" },
  { at: 1.43, key: "Mi bemol" },
  { at: 1.72, key: "Re" },
  { at: 2.05, key: "Fa" },
  { at: 2.41, key: "Mi bemol" },
  { at: 2.89, key: "Si bemol" },
  { at: 3.37, key: "Do" },
  { at: 3.76, key: "Si bemol" },
  { at: 4.11, key: "Do" },
  { at: 4.30, key: "Re" },
  { at: 4.82, key: "Mi bemol" },
  { at: 5.32, key: "Do" },
  { at: 5.67, key: "Re" },
  { at: 6.04, key: "Do" },
  { at: 6.28, key: "Re" },
  { at: 6.80, key: "Sol agudo" },
  { at: 7.27, key: "Si bemol" },
  { at: 7.96, key: "Mi bemol" },
  { at: 8.19, key: "Sol agudo" }
];
const introEnd = 8.63;
const naturals = ["Sol", "La", "Si", "Do", "Re", "Mi", "Fa", "Sol agudo"];

export function playPiano(section, { intro, title }, { signal }) {
  const keyboard = section.querySelector(".duet__keys");
  const lamps = section.querySelector(".duet__lights");
  const cue = section.querySelector("#pianoCue");
  const message = section.querySelector(".workshop__message");
  const replay = section.querySelector("#pianoPlay");
  const reset = section.querySelector("#pianoReset");
  const keys = new Map();
  let context;
  let buffer;
  let active;
  let frame;
  let position = 0;

  function guide(index) {
    const next = notes[index]?.key;
    for (const [name, key] of keys) {
      key.classList.toggle("is-lit", name === next);
      key.setAttribute("aria-label", name + (name === next && position < notes.length ? ", toca aquí" : ""));
    }
    Array.from(lamps.children).forEach((lamp, i) => lamp.classList.toggle("is-on", i < index));
    cue.textContent = position < notes.length ? next : "";
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = null;
    if (active) {
      active.onended = null;
      active.stop();
      active.disconnect();
      active = null;
    }
    replay.textContent = "Escuchar la intro";
  }

  // Un solo sonido a la vez. El propio reloj de audio fija el final de cada
  // toque, incluso si el navegador retrasa los temporizadores de la página.
  function sound(start, length) {
    stop();
    if (context.state !== "running") context.resume().catch(() => {
      if (!signal.aborted) message.textContent = "Activa el sonido para escuchar el piano.";
    });
    const now = context.currentTime;
    const source = context.createBufferSource();
    const volume = context.createGain();
    source.buffer = buffer;
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(1, now + .008);
    volume.gain.setValueAtTime(1, now + length - Math.min(.13, length * .35));
    volume.gain.linearRampToValueAtTime(0, now + length);
    source.connect(volume).connect(context.destination);
    source.onended = () => {
      if (active !== source) return;
      stop();
      guide(position);
    };
    active = source;
    source.start(now, start, length);
    return now;
  }

  function press(name, key) {
    key.getAnimations().forEach(animation => animation.cancel());
    key.animate([{ filter: "brightness(.72)" }, { filter: "brightness(1)" }], 190);
    const note = notes[position];
    if (note?.key !== name) return;
    const end = notes[position + 1]?.at ?? introEnd;
    sound(note.at, Math.min(.4, end - note.at));
    guide(++position);
    if (position === notes.length) {
      message.textContent = title;
      replay.hidden = false;
      section.scrollIntoView({ block: "nearest" });
    }
  }

  function addKey(name) {
    const key = document.createElement("button");
    key.type = "button";
    key.setAttribute("aria-label", name);
    key.addEventListener("click", () => press(name, key), { signal });
    keys.set(name, key);
    keyboard.append(key);
    return key;
  }

  keyboard.replaceChildren();
  lamps.replaceChildren();
  notes.forEach(() => lamps.append(document.createElement("i")));
  naturals.forEach((name, i) => {
    addKey(name).textContent = name.split(" ")[0];
    if (i + 1 < naturals.length && name !== "Si" && name !== "Mi") {
      const black = addKey(naturals[i + 1].split(" ")[0] + " bemol");
      black.className = "duet__black";
      black.style.left = (i + 1) * 12.5 + "%";
    }
  });

  function restart() {
    stop();
    position = 0;
    replay.hidden = true;
    message.textContent = "";
    guide(position);
  }

  async function loadIntro() {
    keyboard.inert = true;
    replay.hidden = true;
    reset.disabled = true;
    reset.textContent = "Cargando…";
    cue.textContent = message.textContent = "";
    try {
      context ??= new (window.AudioContext || window.webkitAudioContext)();
      const response = await fetch(intro, { signal });
      if (!response.ok) throw new Error("Audio " + response.status);
      buffer = await context.decodeAudioData(await response.arrayBuffer());
      if (signal.aborted) return;
      restart();
      keyboard.inert = false;
      reset.textContent = "Reiniciar";
    } catch {
      if (signal.aborted) return;
      reset.textContent = "Reintentar";
      message.textContent = "No se ha podido cargar el piano.";
    }
    reset.disabled = false;
  }

  replay.addEventListener("click", () => {
    if (frame != null) {
      stop();
      guide(position);
      return;
    }
    const start = notes[0].at;
    const now = sound(start, introEnd - start);
    replay.textContent = "Parar";
    let index = -1;
    function follow() {
      const time = start + context.currentTime - now;
      while (notes[index + 1]?.at <= time) guide(++index);
      frame = requestAnimationFrame(follow);
    }
    follow();
  }, { signal });

  reset.addEventListener("click", () => {
    if (keyboard.inert) loadIntro();
    else restart();
  }, { signal });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
      guide(position);
    }
  }, { signal });
  signal.addEventListener("abort", () => {
    stop();
    context?.close().catch(() => {});
  });
  loadIntro();
}
