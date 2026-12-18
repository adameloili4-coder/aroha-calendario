const naturals = ["Sol", "La", "Si", "Do", "Re", "Mi", "Fa", "Sol agudo"];
const pitches = [67, 69, 71, 72, 74, 76, 77, 79];

// Freestyle · Beny Jr. Reducción de la entrada para una octava.
// Segundos del MP3, nota MIDI de la mano derecha y acompañamiento.
const melody = [
  { at: 7.02, note: 75, chord: [55, 68] },
  { at: 7.57, note: 72 },
  { at: 7.71, note: 74 },
  { at: 7.84, note: 75, chord: [68] },
  { at: 8.05, note: 74, chord: [41, 53, 60] },
  { at: 8.26, note: 75, chord: [68] },
  { at: 8.43, note: 77 },
  { at: 8.72, note: 75, chord: [60, 65] },
  { at: 9.22, note: 70, chord: [53, 63] },
  { at: 9.73, note: 72, chord: [56, 65] },
  { at: 10.10, note: 70, chord: [43, 50, 62] },
  { at: 10.36, note: 75 },
  { at: 10.48, note: 72 },
  { at: 10.65, note: 74, chord: [55, 67] },
  { at: 11.19, note: 75, chord: [43, 58, 67] },
  { at: 11.69, note: 72, chord: [62] },
  { at: 12.03, note: 74, chord: [48, 55, 58] },
  { at: 12.27, note: 75 },
  { at: 12.40, note: 72 },
  { at: 12.62, note: 74, chord: [58, 67] },
  { at: 13.17, note: 79, chord: [48, 60, 74] },
  { at: 13.62, note: 70, chord: [55, 63] },
  { at: 14.28, note: 75, chord: [39, 51, 58] },
  { at: 14.54, note: 79, chord: [55, 63, 74] }
];
const phraseEnd = 15.55;

// Los armónicos altos se apagan antes que la fundamental.
function strike(ctx, midi, volume) {
  const frequency = 440 * 2 ** ((midi - 69) / 12);
  const start = ctx.currentTime;
  [1, .43, .18, .08].forEach((weight, i) => {
    const wave = ctx.createOscillator();
    const gain = ctx.createGain();
    const end = start + 1.85 / (1 + i * .6);
    wave.frequency.value = frequency * (i + 1) * (1 + .0007 * i * i);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume * weight, start + .009);
    gain.gain.exponentialRampToValueAtTime(.0001, end);
    wave.connect(gain).connect(ctx.destination);
    wave.start(start);
    wave.stop(end);
  });
}

export function playPiano(section, gift, { signal }) {
  const keyboard = section.querySelector(".duet__keys");
  const lamps = section.querySelector(".duet__lights");
  const cue = section.querySelector("#pianoCue");
  const message = section.querySelector(".workshop__message");
  const play = section.querySelector("#pianoPlay");
  const songButton = section.querySelector("#pianoSong");
  const reset = section.querySelector("#pianoReset");
  const song = new Audio();
  song.preload = "none";
  song.src = gift.track.file;
  const title = gift.track.title + " · " + gift.track.artist;
  const keys = new Map();
  let audio;
  let position = 0;
  let soloStart = null;
  let frame;
  let highlighted = -1;

  keyboard.replaceChildren();
  lamps.replaceChildren();
  melody.forEach(() => lamps.append(document.createElement("i")));

  function guide(index) {
    highlighted = index;
    const target = melody[index]?.note;
    for (const [pitch, key] of keys) {
      const lit = pitch === target;
      key.classList.toggle("is-lit", lit);
      key.setAttribute("aria-label", key.dataset.name + (lit ? ", toca aquí" : ""));
    }
    Array.from(lamps.children).forEach((light, i) => light.classList.toggle("is-on", i < index));
  }

  function startAudio() {
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended" || audio.state === "interrupted") {
        audio.resume().catch(() => {
          if (!signal.aborted) message.textContent = "Activa el sonido para escuchar el piano.";
        });
      }
    } catch {
      message.textContent = "Puedes seguir las luces para descubrir la canción.";
    }
  }

  function playNote(note, chord = []) {
    const key = keys.get(note);
    key.getAnimations().forEach(animation => animation.cancel());
    key.animate([{ filter: "brightness(.74)" }, { filter: "brightness(1)" }], 230);
    if (!audio) return;
    strike(audio, note, .135);
    chord.forEach((pitch, i) => strike(audio, pitch, i === 0 ? .085 : .048));
  }

  function press(pitch) {
    if (soloStart !== null) return;
    startAudio();
    const step = melody[position];
    const correct = pitch === step?.note;
    playNote(pitch, correct ? step.chord : []);
    if (!correct) return;
    guide(++position);
    cue.textContent = keys.get(melody[position]?.note)?.dataset.name || "";
    if (position === melody.length) {
      play.hidden = false;
      songButton.hidden = false;
      playSong();
      section.scrollIntoView({ block: "nearest" });
    }
  }

  function addKey(pitch, label) {
    const key = document.createElement("button");
    key.type = "button";
    key.dataset.name = label;
    key.addEventListener("click", () => press(pitch), { signal });
    keys.set(pitch, key);
    keyboard.append(key);
    return key;
  }

  naturals.forEach((name, index) => {
    const pitch = pitches[index];
    const key = addKey(pitch, name);
    key.textContent = name.split(" ")[0];
    if (pitches[index + 1] - pitch === 2) {
      const black = addKey(pitch + 1, name + " sostenido");
      black.className = "duet__black";
      black.style.left = (index + 1) * 12.5 + "%";
    }
  });

  function stopPlayback() {
    cancelAnimationFrame(frame);
    song.pause();
    if (soloStart !== null) {
      soloStart = null;
      for (const key of keys.values()) key.disabled = false;
    }
    songButton.textContent = "Canción";
    play.textContent = "Solo piano";
    guide(position);
  }

  // La grabación manda sobre las luces, incluso si la descarga se detiene.
  // En modo piano usamos los mismos tiempos, sin los segundos previos.
  function followPhrase() {
    const solo = soloStart !== null;
    const time = solo ? audio.currentTime - soloStart + melody[0].at : song.currentTime;
    if (time >= phraseEnd) {
      if (solo) stopPlayback();
      else guide(position);
      return;
    }
    const index = melody.findLastIndex(step => step.at <= time);
    if (index >= 0 && index !== highlighted) {
      guide(index);
      const { note, chord } = melody[index];
      if (solo) playNote(note, chord);
    }
    frame = requestAnimationFrame(followPhrase);
  }

  function playSong() {
    stopPlayback();
    message.textContent = title;
    songButton.textContent = "Pausar";
    song.play().catch(error => {
      if (signal.aborted || error.name === "AbortError") return;
      stopPlayback();
      message.textContent = error.name === "NotAllowedError"
        ? title + " · Pulsa Canción para escucharla."
        : "No se pudo cargar " + title + ".";
    });
  }

  song.addEventListener("playing", () => {
    cancelAnimationFrame(frame);
    followPhrase();
  }, { signal });
  song.addEventListener("ended", stopPlayback, { signal });
  songButton.addEventListener("click", () => {
    if (song.paused) playSong();
    else stopPlayback();
  }, { signal });

  play.addEventListener("click", () => {
    const wasPlaying = soloStart !== null;
    stopPlayback();
    if (wasPlaying) return;
    startAudio();
    if (!audio) return;
    message.textContent = title;
    play.textContent = "Parar";
    for (const key of keys.values()) key.disabled = true;
    soloStart = audio.currentTime;
    followPhrase();
  }, { signal });

  function restart() {
    position = 0;
    stopPlayback();
    song.currentTime = 0;
    play.hidden = true;
    songButton.hidden = true;
    cue.textContent = "";
    message.textContent = "";
  }

  reset.addEventListener("click", restart, { signal });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopPlayback();
      audio?.suspend().catch(() => {});
    }
  }, { signal });
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(frame);
    song.pause();
    song.removeAttribute("src");
    song.load();
    audio?.close().catch(() => {});
  });
  restart();
}
