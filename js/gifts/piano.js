// Freestyle · Beny Jr. Cada tecla abre el siguiente compás del mismo MP3.
// La primera incluye la entrada de la melodía, antes de que entre el bajo.
const phrases = [
  { at: 6.92, key: "Mi bemol" },
  { at: 9.89, key: "Si bemol" },
  { at: 11.84, key: "Re" },
  { at: 13.79, key: "Si bemol" },
  { at: 15.74, key: "Fa" },
  { at: 17.69, key: "Sol" },
  { at: 19.64, key: "Do" },
  { at: 21.59, key: "Mi bemol" },
  { at: 23.54, key: "Fa" },
  { at: 25.49, key: "Sol" },
  { at: 27.44, key: "Do" },
  { at: 29.39, key: "Mi bemol" }
];
const naturals = ["Sol", "La", "Si", "Do", "Re", "Mi", "Fa", "Sol agudo"];

export function playPiano(section, { track }, { signal }) {
  const keyboard = section.querySelector(".duet__keys");
  const lamps = section.querySelector(".duet__lights");
  const cue = section.querySelector("#pianoCue");
  const message = section.querySelector(".workshop__message");
  const toggle = section.querySelector("#pianoSong");
  const fromStart = section.querySelector("#pianoPlay");
  const reset = section.querySelector("#pianoReset");
  const song = new Audio();
  const keys = new Map();
  let url;
  let position = 0;
  let timer;
  let waiting = false;

  function guide() {
    const next = phrases[position]?.key;
    for (const [name, key] of keys) {
      key.classList.toggle("is-lit", name === next);
      key.setAttribute("aria-label", name + (name === next ? ", toca aquí" : ""));
    }
    Array.from(lamps.children).forEach((lamp, i) => lamp.classList.toggle("is-on", i < position));
    cue.textContent = next || "";
    fromStart.hidden = Boolean(next);
    message.textContent = next ? "" : track.title + " · " + track.artist;
  }

  function controls() {
    toggle.hidden = !position || waiting;
    toggle.textContent = song.ended ? "Reproducir" : song.paused ? "Seguir" : "Pausar";
  }

  // Al acertar a tiempo solo cambia el límite. No reiniciamos el audio,
  // no saltamos a otra posición y no mezclamos notas sobre la grabación.
  function checkLimit() {
    clearTimeout(timer);
    if (song.paused || !phrases[position]) return;
    const left = phrases[position].at - song.currentTime;
    if (left > .01) {
      timer = setTimeout(checkLimit, left * 1000);
    } else {
      waiting = true;
      song.pause();
    }
  }

  function resume() {
    waiting = false;
    if (song.paused) {
      song.play().catch(error => {
        if (signal.aborted || error.name === "AbortError" || song.error) return;
        controls();
        message.textContent = "Pulsa Seguir para activar el sonido.";
      });
    }
    controls();
    checkLimit();
  }

  function press(name, key) {
    key.getAnimations().forEach(animation => animation.cancel());
    key.animate([{ filter: "brightness(.72)" }, { filter: "brightness(1)" }], 190);
    if (phrases[position]?.key !== name) return;
    position++;
    guide();
    resume();
    if (position === phrases.length) section.scrollIntoView({ block: "nearest" });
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
  phrases.forEach(() => lamps.append(document.createElement("i")));
  naturals.forEach((name, i) => {
    addKey(name).textContent = name.split(" ")[0];
    if (i + 1 < naturals.length && name !== "Si" && name !== "Mi") {
      const black = addKey(naturals[i + 1].split(" ")[0] + " bemol");
      black.className = "duet__black";
      black.style.left = (i + 1) * 12.5 + "%";
    }
  });

  function restart() {
    clearTimeout(timer);
    song.pause();
    song.currentTime = phrases[0].at;
    position = 0;
    waiting = false;
    guide();
    controls();
  }

  function failed() {
    clearTimeout(timer);
    keyboard.inert = true;
    toggle.hidden = fromStart.hidden = true;
    reset.disabled = false;
    reset.textContent = "Reintentar";
    message.textContent = "No se ha podido cargar la canción.";
  }

  async function loadSong() {
    keyboard.inert = true;
    toggle.hidden = fromStart.hidden = true;
    reset.disabled = true;
    reset.textContent = "Cargando…";
    cue.textContent = message.textContent = "";
    try {
      // Algunos servidores no permiten buscar por segundos. Usar el archivo
      // local completo también permite pausar y seguir sin pedirlo otra vez.
      const response = await fetch(track.file, { signal });
      if (!response.ok) throw new Error("Audio " + response.status);
      const data = await response.blob();
      if (signal.aborted) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(data.slice(0, data.size, "audio/mpeg"));
      song.src = url;
      restart();
      keyboard.inert = false;
      reset.textContent = "Reiniciar";
      reset.disabled = false;
    } catch {
      if (!signal.aborted) failed();
    }
  }

  toggle.addEventListener("click", () => {
    if (song.paused) resume();
    else song.pause();
  }, { signal });
  fromStart.addEventListener("click", () => {
    song.currentTime = 0;
    resume();
  }, { signal });
  reset.addEventListener("click", () => {
    if (keyboard.inert) loadSong();
    else restart();
  }, { signal });
  song.addEventListener("playing", () => {
    controls();
    checkLimit();
  }, { signal });
  song.addEventListener("pause", () => {
    clearTimeout(timer);
    controls();
  }, { signal });
  song.addEventListener("ended", controls, { signal });
  song.addEventListener("error", failed, { signal });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) song.pause();
  }, { signal });
  signal.addEventListener("abort", () => {
    clearTimeout(timer);
    song.pause();
    song.removeAttribute("src");
    song.load();
    if (url) URL.revokeObjectURL(url);
  });
  loadSong();
}
