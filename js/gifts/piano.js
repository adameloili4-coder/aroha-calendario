const naturals = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si", "Do agudo"];
const steps = [0, 2, 4, 5, 7, 9, 11, 12];
// Cada compás empieza con un bajo y su quinta.
const score = [
  { bass: -12, keys: [2, 4, 7] },
  { bass: -17, keys: [6, 4, 1] },
  { bass: -15, keys: [2, 5, 4] },
  { bass: -19, keys: [3, 2, 1] },
  { bass: -12, keys: [0, 2, 0] }
];
const melody = score.flatMap(bar => bar.keys);

// Teclas de fieltro. Los armónicos altos se apagan antes que la fundamental.
function strike(ctx, step, volume) {
  const frequency = 261.626 * 2 ** (step / 12);
  const start = ctx.currentTime;
  [1, .43, .18, .08].forEach((weight, i) => {
    const wave = ctx.createOscillator();
    const gain = ctx.createGain();
    const end = start + 2.3 / (1 + i * .6);
    wave.frequency.value = frequency * (i + 1) * (1 + .0007 * i * i);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume * weight, start + .012);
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
  const reset = section.querySelector("#pianoReset");
  const keys = [];
  let position = 0;
  let audio;
  let timer = null;
  keyboard.replaceChildren();
  lamps.replaceChildren();
  melody.forEach(() => lamps.append(document.createElement("i")));

  function guide() {
    keys.forEach((key, index) => {
      const lit = index === melody[position];
      key.classList.toggle("is-lit", lit);
      key.setAttribute("aria-label", naturals[index] + (lit ? ", toca aquí" : ""));
    });
    Array.from(lamps.children).forEach((light, i) => light.classList.toggle("is-on", i < position));
  }

  function startAudio() {
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume().catch(() => {
        if (!signal.aborted) message.textContent = "Activa el sonido del dispositivo para escuchar el piano.";
      });
    } catch {
      message.textContent = "Este navegador no puede reproducir el piano. Puedes seguir las luces.";
    }
  }

  function playNote(key, step, beat) {
    key.getAnimations().forEach(animation => animation.cancel());
    key.animate([{ filter: "brightness(.74)" }, { filter: "brightness(1)" }], 230);
    if (!audio) return;
    strike(audio, step, .16);
    if (beat !== null && beat % 3 === 0) {
      const bass = score[beat / 3].bass;
      strike(audio, bass, .1);
      strike(audio, bass + 7, .066);
    }
  }

  function press(key, step, index) {
    if (timer !== null) return;
    startAudio();
    const correct = position < melody.length && index === melody[position];
    playNote(key, step, correct ? position : null);
    if (!correct) return;
    position++;
    guide();
    cue.textContent = naturals[melody[position]] || "";
    if (position === melody.length) {
      message.textContent = gift.message;
      play.hidden = false;
      section.scrollIntoView({ block: "nearest" });
    }
  }

  function addKey(step, index, label) {
    const key = document.createElement("button");
    key.type = "button";
    key.setAttribute("aria-label", label);
    key.addEventListener("click", () => press(key, step, index), { signal });
    keyboard.append(key);
    return key;
  }

  naturals.forEach((name, index) => {
    const key = addKey(steps[index], index, name);
    key.textContent = name.split(" ")[0];
    keys.push(key);
    if (steps[index + 1] - steps[index] === 2) {
      const black = addKey(steps[index] + 1, null, name + " sostenido");
      black.className = "duet__black";
      black.style.left = (index + 1) * 12.5 + "%";
    }
  });

  function stopReplay() {
    clearTimeout(timer);
    timer = null;
    play.textContent = "Escuchar el dúo";
    for (const key of keyboard.children) key.disabled = false;
    guide();
  }

  play.addEventListener("click", () => {
    if (timer !== null) {
      stopReplay();
      return;
    }
    startAudio();
    play.textContent = "Parar";
    for (const key of keyboard.children) key.disabled = true;
    let beat = 0;
    function replay() {
      if (beat === melody.length) {
        stopReplay();
        return;
      }
      const index = melody[beat];
      keys.forEach((key, i) => key.classList.toggle("is-lit", i === index));
      playNote(keys[index], steps[index], beat);
      beat++;
      timer = setTimeout(replay, beat % 3 === 0 ? 650 : 385);
    }
    replay();
  }, { signal });

  function restart() {
    position = 0;
    stopReplay();
    play.hidden = true;
    cue.textContent = "";
    message.textContent = "";
  }

  reset.addEventListener("click", restart, { signal });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopReplay();
      audio?.suspend().catch(() => {});
    }
  }, { signal });
  signal.addEventListener("abort", () => {
    clearTimeout(timer);
    audio?.close().catch(() => {});
  });
  restart();
}
