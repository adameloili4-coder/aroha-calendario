/* Ventana 09 · Receptor y sintetizador de la melodía. */
(() => {
  const $ = (id) => document.getElementById(id);
  const dialog = $("radioGift");
  if (!dialog) return;

  const launch = $("radioLaunch");
  const dial = $("radioDial");
  const decode = $("radioDecode");
  const monitor = $("radioMonitor");
  const screen = $("radioScreen");
  const meter = [...$("radioMeter").children];
  const stationAudio = $("radioStationAudio");
  const trackToggle = $("radioTrackToggle");
  const log = $("radioStations");
  const canvas = $("radioWave");
  const pen = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const storageKey = "aroha.radio.v1";
  const tau = 2 * Math.PI;
  const frequencyLabel = (value) => (value / 10).toFixed(1);
  const announce = (text) => { $("radioStatus").textContent = text; };

  let gift = null;
  let tuned = -1;
  let nearest = { index: 0, distance: 0 };
  let musicTimer = 0;
  let received = new Set();
  let preview = false;
  let previewReceived = new Set();
  let animation = 0;
  let audio = null;
  let tuner = null;
  let tunerRequest = 0;

  function loadReceived() {
    if (preview) return new Set(previewReceived);
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Number.isInteger(saved)) {
        return new Set(gift.stations.slice(0, Math.max(0, saved)).map((_, index) => index));
      }
      return new Set(Array.isArray(saved)
        ? saved.filter((index) => Number.isInteger(index) && index >= 0 && index < gift.stations.length)
        : []);
    } catch {
      return new Set();
    }
  }

  function save() {
    if (preview) {
      previewReceived = new Set(received);
      return;
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify([...received]));
    } catch {
      // The receiver remains playable when browser storage is disabled.
    }
  }

  function closestStation(frequency) {
    let closest = { index: 0, distance: Infinity };
    gift.stations.forEach((station, index) => {
      const distance = Math.abs(station.frequency - frequency);
      if (distance < closest.distance) closest = { index, distance };
    });
    return closest;
  }

  function paint(time = 0) {
    if (!pen || !gift) return;
    const { width, height } = canvas;
    const middle = height / 2;
    const clarity = Math.exp(-nearest.distance / 7);
    const phase = time / 320;
    pen.clearRect(0, 0, width, height);
    pen.strokeStyle = "#5284664a";
    pen.lineWidth = 1;
    pen.beginPath();
    for (let x = 0; x <= width; x += width / 16) {
      pen.moveTo(x, 0);
      pen.lineTo(x, height);
    }
    for (let y = middle % 22; y < height; y += 22) {
      pen.moveTo(0, y);
      pen.lineTo(width, y);
    }
    pen.stroke();

    pen.beginPath();
    for (let x = 0; x <= width; x += 2) {
      const position = x / width;
      const envelope = Math.sin(position * Math.PI) ** 0.6;
      const pattern = 4 + nearest.index * 1.5;
      const signal = Math.sin(position * pattern * tau - phase) *
        (0.7 + 0.3 * Math.cos(position * tau * 2 + phase));
      const noise = Math.sin(x * 1.73 + phase * 7) * Math.sin(x * 0.14 - phase * 3);
      const y = middle + (signal * clarity * 41 + noise * (1 - clarity) * 18) * envelope;
      if (x === 0) pen.moveTo(x, y);
      else pen.lineTo(x, y);
    }
    pen.strokeStyle = clarity > 0.85 ? "#d9ffc0" : "#7ebc95";
    pen.lineWidth = 2;
    pen.shadowColor = "#98dc94";
    pen.shadowBlur = 9;
    pen.stroke();
    pen.shadowBlur = 0;
  }

  function animate() {
    cancelAnimationFrame(animation);
    paint();
    if (reduced.matches || document.hidden || !dialog.open) return;
    const frame = (time) => {
      paint(time);
      animation = requestAnimationFrame(frame);
    };
    animation = requestAnimationFrame(frame);
  }

  function updateDial() {
    const value = Number(dial.value);
    nearest = closestStation(value);
    const index = nearest.distance <= 1 ? nearest.index : -1;
    if (tuned !== index) tuneStation(index);
    const quality = tuned >= 0 ? "En frecuencia"
      : nearest.distance <= 4 ? "Casi la tienes"
      : nearest.distance <= 13 ? "Señal cercana" : "Buscando señal";
    const frequency = frequencyLabel(value);
    $("radioFrequency").value = frequency;
    $("radioSignal").textContent = quality;
    screen.classList.toggle("is-locked-on", tuned >= 0);
    const strength = tuned >= 0 ? meter.length : Math.max(0, Math.ceil(4 - nearest.distance / 4));
    meter.forEach((bar, i) => bar.classList.toggle("is-lit", i < strength));
    dial.setAttribute("aria-valuetext", `${frequency} megahercios, ${quality.toLowerCase()}`);
    dial.style.setProperty("--radio-dial-position", `${(value - Number(dial.min)) * 100 / (Number(dial.max) - Number(dial.min))}%`);
    $("radioDown").disabled = dial.value === dial.min;
    $("radioUp").disabled = dial.value === dial.max;
    decode.disabled = tuned < 0 || received.has(tuned);
    decode.textContent = received.has(tuned) ? "Señal guardada" : "Guardar señal";
    $("radioHint").textContent = tuned >= 0
      ? received.has(tuned) ? "Ya tienes el mensaje de esta emisora." : "Esta emisora tiene un mensaje para ti."
      : nearest.distance <= 4 ? "Ajusta el dial poco a poco con + o −." : "Recorre el dial y fíjate en cómo cambia la señal.";
    if (reduced.matches) paint();
    updateMonitor();
  }

  function updateMonitor() {
    if (!tuner) return;
    const station = gift.stations[nearest.index];
    const clarity = Math.exp(-nearest.distance / 4);
    const volume = tuned >= 0 ? 0 : 1;
    const time = audio.currentTime;
    tuner.hiss.gain.setTargetAtTime((1 - clarity) * volume * 0.095, time, 0.06);
    tuner.signal.gain.setTargetAtTime(clarity * volume * 0.048, time, 0.08);
    tuner.tone.frequency.setTargetAtTime(440 * 2 ** ((station.tone - 69) / 12), time, 0.08);
  }

  function renderLog(justReceived = -1) {
    const items = gift.stations.map((station, index) => {
      const item = document.createElement("li");
      item.className = "radio-station";
      const number = document.createElement("span");
      number.className = "radio-station__mark";
      number.textContent = String(index + 1).padStart(2, "0");
      number.setAttribute("aria-hidden", "true");
      const text = document.createElement("div");
      const title = document.createElement("h4");
      const detail = document.createElement("p");
      if (received.has(index)) {
        item.classList.add("is-received");
        if (index === justReceived) item.classList.add("is-new");
        title.textContent = `${station.title} · ${frequencyLabel(station.frequency)} MHz`;
        detail.textContent = station.message;
        if (station.track?.cover) {
          const cover = document.createElement("img");
          cover.className = "radio-station__cover";
          cover.src = station.track.cover;
          cover.alt = "";
          cover.width = cover.height = 40;
          number.replaceChildren(cover);
        }
      } else {
        title.textContent = `Señal ${index + 1}`;
        detail.textContent = "Mensaje por descubrir";
      }
      text.append(title, detail);
      item.append(number, text);
      return item;
    });
    log.replaceChildren(...items);
    const finished = received.size === gift.stations.length;
    $("radioFinale").hidden = !finished;
    $("radioIntro").hidden = finished;
    $("radioFinaleMessage").textContent = gift.finale;
    const image = $("radioFinaleImage");
    if (finished && gift.photo && image.getAttribute("src") !== gift.photo) {
      image.hidden = false;
      image.src = gift.photo;
    }
  }

  function open() {
    if (!gift || dialog.open || !$("letterDialog").open) return;
    received = loadReceived();
    tuned = -1;
    dial.value = dial.min;
    $("radioMonitorError").hidden = true;
    announce("");
    renderReception();
    renderLog();
    updateDial();
    dialog.scrollTop = 0;
    dialog.showModal();
    $("radioTitle").focus({ preventScroll: true });
    animate();
  }

  function close(restoreFocus = true) {
    if (!dialog.open) return;
    stopTuner();
    stopMusic();
    cancelAnimationFrame(animation);
    dialog.close();
    if (restoreFocus && $("letterDialog").open) launch.focus({ preventScroll: true });
  }

  function capture() {
    if (decode.disabled) return;
    const station = gift.stations[tuned];
    received.add(tuned);
    save();
    updateDial();
    renderLog(tuned);
    const finished = received.size === gift.stations.length;
    announce(`Señal recibida. ${station.title}. ${received.size} de ${gift.stations.length}.`);
    if (finished) $("radioFinale").focus();
    else dial.focus({ preventScroll: true });
  }

  function renderReception() {
    const nowPlaying = $("radioOnAir");
    const track = currentTrack();
    nowPlaying.hidden = !track;
    updateTrackToggle();
    const cover = $("radioSongCover");
    cover.hidden = !track?.cover;
    if (track?.cover) cover.src = track.cover;
    else cover.removeAttribute("src");
    if (track) {
      $("radioSongTitle").textContent = track.title;
      $("radioSongArtist").textContent = track.artist;
      announce(`${frequencyLabel(dial.value)} megahercios. ${track.title}, ${track.artist}.`);
      if (!reduced.matches) {
        nowPlaying.getAnimations().forEach((animation) => animation.cancel());
        nowPlaying.animate([
          { opacity: 0.3, transform: "translateY(4px)" },
          { opacity: 1, transform: "translateY(0)" }
        ], { duration: 300, easing: "ease-out" });
      }
    }
  }

  function tuneStation(index) {
    stopMusic();
    tuned = index;
    renderReception();
    if (index >= 0) musicTimer = window.setTimeout(loadMusic, 200);
  }

  function currentTrack() {
    return gift?.stations[tuned]?.track;
  }

  function updateTrackToggle() {
    trackToggle.hidden = !currentTrack()?.file;
    trackToggle.textContent = stationAudio.paused ? "Reproducir" : "Pausar";
  }

  function clearStationAudio() {
    if (!stationAudio.hasAttribute("src")) return;
    stationAudio.pause();
    stationAudio.removeAttribute("src");
    stationAudio.load();
  }

  function stopMusic() {
    window.clearTimeout(musicTimer);
    clearStationAudio();
    updateTrackToggle();
  }

  function playStationAudio() {
    const src = stationAudio.getAttribute("src");
    stationAudio.play().catch((error) => {
      if (error.name === "NotAllowedError" && stationAudio.getAttribute("src") === src) {
        announce("Pulsa Reproducir para oír la emisora.");
      }
    });
  }

  function loadMusic() {
    const track = currentTrack();
    if (!dialog.open || !track?.file) return;
    window.clearTimeout(musicTimer);
    stationAudio.src = track.file;
    stationAudio.currentTime = track.start || 0;
    playStationAudio();
  }

  async function audioContext() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    audio ??= new Audio();
    await audio.resume();
    return audio;
  }

  function setMonitor(active) {
    monitor.textContent = active ? "Silenciar estática" : "Oír la estática";
    monitor.setAttribute("aria-pressed", String(active));
  }

  function stopTuner() {
    tunerRequest += 1;
    if (tuner) {
      tuner.noise.stop();
      tuner.tone.stop();
      tuner = null;
    }
    setMonitor(false);
  }

  async function toggleTuner() {
    if (tuner) {
      stopTuner();
      return;
    }
    const request = ++tunerRequest;
    const error = $("radioMonitorError");
    error.hidden = true;
    try {
      const context = await audioContext();
      if (!dialog.open || request !== tunerRequest) return;

      const noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseData.length; i += 1) {
        noiseData[i] = Math.random() * 2 - 1;
      }
      const noise = context.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1250;
      filter.Q.value = 0.6;
      const tone = context.createOscillator();
      tone.type = "triangle";
      const hiss = context.createGain();
      const signal = context.createGain();
      hiss.gain.value = 0;
      signal.gain.value = 0;
      noise.connect(filter).connect(hiss).connect(context.destination);
      tone.connect(signal).connect(context.destination);
      noise.start();
      tone.start();
      tuner = { noise, tone, hiss, signal };
      setMonitor(true);
      updateMonitor();
    } catch {
      if (request !== tunerRequest) return;
      error.hidden = false;
      error.textContent = "El navegador no ha podido activar el sonido del dial.";
    }
  }

  launch.addEventListener("click", open);
  $("radioClose").addEventListener("click", () => close());
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  dial.addEventListener("input", updateDial);
  $("radioDown").addEventListener("click", () => { dial.stepDown(); updateDial(); });
  $("radioUp").addEventListener("click", () => { dial.stepUp(); updateDial(); });
  decode.addEventListener("click", capture);
  trackToggle.addEventListener("click", () => {
    if (!stationAudio.hasAttribute("src")) {
      loadMusic();
    } else if (stationAudio.paused) {
      playStationAudio();
    } else {
      stationAudio.pause();
    }
  });
  for (const event of ["play", "pause", "ended"]) {
    stationAudio.addEventListener(event, updateTrackToggle);
  }
  stationAudio.addEventListener("error", () => {
    if (!currentTrack() || !stationAudio.hasAttribute("src")) return;
    clearStationAudio();
    announce("No se pudo reproducir la canción.");
  });
  $("radioFinaleImage").addEventListener("error", (event) => { event.currentTarget.hidden = true; });
  monitor.addEventListener("click", toggleTuner);
  reduced.addEventListener("change", animate);
  document.addEventListener("visibilitychange", () => {
    if (!dialog.open) return;
    if (document.hidden) stopTuner();
    animate();
  });

  window.AROHA_RADIO_GIFT = {
    configure(value, isPreview) {
      if (dialog.open) close(false);
      gift = value?.stations?.length ? value : null;
      preview = isPreview;
      $("letterRadio").hidden = !gift;
    },
    close,
    isOpen: () => dialog.open
  };
})();
