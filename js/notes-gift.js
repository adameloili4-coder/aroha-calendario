/* Cartas y notas en un sobre. Sin persistencia ni avisos extra. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const dialog = $("notesGiftDialog");
  const trigger = $("notesOpen");
  if (!dialog || !trigger) return;

  const cover = $("notesGiftCover");
  const reader = $("notesGiftReader");
  const tabs = $("notesGiftTabs");
  const panel = $("notesGiftPanel");
  const scroll = $("notesGiftScroll");
  const body = $("notesGiftBody");
  const closeButton = $("notesGiftClose");
  const unseal = $("notesGiftUnseal");
  const prev = $("notesGiftPrev");
  const next = $("notesGiftNext");
  const status = $("notesGiftStatus");
  const canvas = $("notesGiftDust");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const timers = new Set();
  let notes = null;
  let items = [];
  let active = 0;
  let phase = "closed";
  let returnFocus = true;
  let particles = [];
  let frame = 0;
  let lastFrame = 0;
  let noteAnimation = null;

  const pad = (value) => String(value).padStart(2, "0");
  const later = (callback, delay) => {
    const timer = window.setTimeout(() => { timers.delete(timer); callback(); }, delay);
    timers.add(timer);
  };
  const clearTimers = () => { timers.forEach(window.clearTimeout); timers.clear(); };

  function stopDust() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    particles = [];
    canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  }

  function burst() {
    stopDust();
    if (reduced.matches || document.hidden) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = Array.from({ length: 64 }, (_, i) => ({
      x: width / 2, y: height * 0.48,
      vx: (Math.random() - 0.5) * 260, vy: -80 - Math.random() * 180,
      age: 0, life: 1.2 + Math.random() * 0.9, size: 1 + Math.random() * 2.2,
      star: i % 6 === 0
    }));
    lastFrame = performance.now();
    const draw = (time) => {
      if (!dialog.open || document.hidden || reduced.matches) { stopDust(); return; }
      const dt = Math.min((time - lastFrame) / 1000, 0.04);
      lastFrame = time;
      context.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt;
        context.globalAlpha = Math.max(0, 1 - p.age / p.life) * 0.8;
        context.fillStyle = "#e5c992";
        context.beginPath();
        if (p.star) {
          context.moveTo(p.x, p.y - p.size * 2);
          context.lineTo(p.x + p.size * 0.6, p.y);
          context.lineTo(p.x, p.y + p.size * 2);
          context.lineTo(p.x - p.size * 0.6, p.y);
          context.closePath();
        } else context.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        context.fill();
      });
      particles = particles.filter((p) => p.age < p.life);
      if (particles.length) frame = requestAnimationFrame(draw);
      else { context.clearRect(0, 0, width, height); frame = 0; }
    };
    frame = requestAnimationFrame(draw);
  }

  function select(index, animate = true) {
    if (index < 0 || index >= items.length) return;
    const direction = index >= active ? 1 : -1;
    active = index;
    const item = items[index];
    [...tabs.children].forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", items.length === 1 ? "notesGiftNoteTitle" : `notes-tab-${index}`);
    $("notesGiftNumber").textContent = items.length === 1 ? "Una carta solo para ti" : `Nota ${pad(index + 1)} de ${pad(items.length)}`;
    $("notesGiftNoteTitle").textContent = item.title;
    body.replaceChildren();
    item.body.split(/\n\s*\n/).forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      body.append(p);
    });
    const ending = $("notesGiftEnding");
    ending.textContent = notes.closing || "";
    ending.hidden = index !== items.length - 1 || !notes.closing;
    $("notesGiftPosition").textContent = items.length === 1 ? "Con cariño" : `${pad(index + 1)} / ${pad(items.length)}`;
    prev.disabled = index === 0;
    next.disabled = index === items.length - 1;
    scroll.scrollTop = 0;
    noteAnimation?.cancel();
    if (animate && !reduced.matches) {
      noteAnimation = scroll.animate([
        { opacity: 0, transform: `translate3d(${direction * 20}px, 6px, 0) rotateY(${direction * 3}deg)` },
        { opacity: 1, transform: "none" }
      ], { duration: 340, easing: "cubic-bezier(.22,.68,.24,1)" });
    }
    if (phase === "reading") status.textContent = `Nota ${index + 1} de ${items.length}: ${item.title}`;
  }

  function showReader() {
    if (!dialog.open) return;
    clearTimers();
    phase = "reading";
    cover.inert = true;
    cover.hidden = true;
    reader.hidden = false;
    reader.inert = false;
    dialog.classList.add("is-reading");
    status.textContent = items.length === 1
      ? "Tu sobre está abierto. Ya puedes leer tu carta y guardarla en PDF."
      : `Tu sobre está abierto. Puedes leer tus ${items.length} notas en el orden q quieras.`;
    if (!document.hidden) panel.focus({ preventScroll: true });
  }

  function reveal(skip = false) {
    if (phase === "reading" || !dialog.open) return;
    if (skip || reduced.matches) { showReader(); return; }
    if (phase === "opening") return;
    phase = "opening";
    dialog.classList.add("is-unsealing");
    unseal.setAttribute("aria-disabled", "true");
    later(burst, 240);
    later(showReader, 1050);
  }

  function open() {
    if (!items.length || dialog.open) return;
    clearTimers();
    stopDust();
    phase = "sealed";
    returnFocus = true;
    dialog.classList.remove("is-unsealing", "is-reading", "is-paused");
    unseal.removeAttribute("aria-disabled");
    cover.hidden = false;
    cover.inert = false;
    reader.hidden = true;
    reader.inert = true;
    status.textContent = "";
    select(0, false);
    dialog.showModal();
    if (reduced.matches) showReader();
    else unseal.focus({ preventScroll: true });
  }

  function close(restore = true) {
    if (!dialog.open) return;
    returnFocus = restore;
    clearTimers();
    stopDust();
    noteAnimation?.cancel();
    dialog.close();
  }

  window.AROHA_NOTES_GIFT = {
    configure(value, day = 5, title = "Cinco cosas q me encantan de ti") {
      if (dialog.open) close(false);
      notes = value || null;
      items = notes && Array.isArray(notes.items)
        ? notes.items.filter((item) => item && typeof item.title === "string" && typeof item.body === "string")
        : [];
      trigger.hidden = !items.length;
      tabs.replaceChildren();
      const presentation = notes && notes.presentation || {};
      const single = items.length === 1;
      const launchTitle = presentation.launchTitle || "Abrir mis cinco notas";
      dialog.dataset.theme = ["letter", "december"].includes(presentation.theme) ? presentation.theme : "classic";
      trigger.dataset.theme = dialog.dataset.theme;
      $("notesLaunchTitle").textContent = launchTitle;
      $("notesLaunchHint").textContent = presentation.launchHint || "Un sobre. Mucho q decirte.";
      $("notesGiftEyebrow").textContent = `Ventana ${pad(day)} · Solo para ti`;
      $("notesGiftTitle").textContent = title;
      closeButton.setAttribute("aria-label", single ? "Cerrar mi carta" : "Cerrar mis notas");
      unseal.setAttribute("aria-label", single ? "Abrir el sobre de mi carta" : "Abrir el sobre de mis notas");
      $("notesGiftIntro").textContent = presentation.intro || "Hay cosas q merecen";
      $("notesGiftAccent").textContent = presentation.accent || "su propio sobre.";
      $("notesGiftAddress").textContent = presentation.address || "Mi princesa";
      $("notesGiftEnvelopeHint").textContent = presentation.envelopeHint || "Cinco notas. Todo mi cariño.";
      $("notesGiftPaperLead").textContent = presentation.paperLead || "Hay mucho de ti";
      $("notesGiftPaperAccent").textContent = presentation.paperAccent || "q me encanta.";
      $("notesGiftPaperCount").textContent = single ? `Carta ${pad(day)}` : `01 — ${pad(items.length)}`;
      tabs.hidden = single;
      panel.setAttribute("role", single ? "region" : "tabpanel");
      tabs.setAttribute("aria-label", `Elige una de tus ${items.length} notas`);
      tabs.style.setProperty("--note-count", Math.max(1, items.length));
      tabs.style.setProperty("--note-middle", (items.length - 1) / 2);
      $("notesGiftNav").hidden = single;
      $("notesGiftDone").textContent = single ? "Volver al calendario" : "Guardar mis notas y volver";
      const download = $("notesGiftDownload");
      const file = notes && typeof notes.download === "string" && /^cartas\/\d{2}\.pdf$/.test(notes.download) ? notes.download : "";
      download.hidden = !file;
      download.removeAttribute("href");
      if (file) {
        download.href = file;
        download.setAttribute("download", file.split("/").pop());
        download.textContent = single ? "Guardar mi carta en PDF" : "Guardar todas mis notas en PDF";
        download.setAttribute("aria-label", `${download.textContent} (se abre o descarga aparte)`);
      }
      items.forEach((item, index) => {
        const tab = document.createElement("button");
        tab.type = "button";
        tab.id = `notes-tab-${index}`;
        tab.className = "notes-tab";
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-controls", "notesGiftPanel");
        tab.setAttribute("aria-label", `Nota ${index + 1}: ${item.title}`);
        tab.style.setProperty("--note-i", index);
        const number = document.createElement("span");
        number.className = "notes-tab__number";
        number.textContent = pad(index + 1);
        const title = document.createElement("span");
        title.className = "notes-tab__title";
        title.textContent = item.title;
        tab.append(number, title);
        tab.addEventListener("click", () => select(index));
        tabs.append(tab);
      });
    },
    close,
    isOpen: () => dialog.open
  };

  trigger.addEventListener("click", open);
  unseal.addEventListener("click", () => reveal());
  $("notesGiftSkip").addEventListener("click", () => reveal(true));
  closeButton.addEventListener("click", () => close());
  $("notesGiftDone").addEventListener("click", () => close());
  prev.addEventListener("click", () => { select(active - 1); panel.focus({ preventScroll: true }); });
  next.addEventListener("click", () => { select(active + 1); panel.focus({ preventScroll: true }); });
  tabs.addEventListener("keydown", (event) => {
    let index = active;
    if (event.key === "ArrowRight") index = (active + 1) % items.length;
    else if (event.key === "ArrowLeft") index = (active - 1 + items.length) % items.length;
    else if (event.key === "Home") index = 0;
    else if (event.key === "End") index = items.length - 1;
    else return;
    event.preventDefault();
    select(index);
    tabs.children[index].focus({ preventScroll: true });
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault(); event.stopPropagation(); close(); return;
    }
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
    const controls = [...dialog.querySelectorAll('button:not(:disabled), a[href], [tabindex="0"]')]
      .filter((el) => !el.closest("[hidden], [inert]") && el.getClientRects().length);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if ((!event.shiftKey && document.activeElement === last) || !dialog.contains(document.activeElement)) {
      event.preventDefault(); first?.focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last?.focus();
    }
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault(); event.stopPropagation();
    later(() => close(), 0);
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target === $("notesGiftStage")) close();
  });
  dialog.addEventListener("close", () => {
    clearTimers(); stopDust(); noteAnimation?.cancel(); phase = "closed";
    reader.inert = true;
    if (returnFocus && $("letterDialog").open && !trigger.hidden) trigger.focus({ preventScroll: true });
  });
  document.addEventListener("visibilitychange", () => {
    dialog.classList.toggle("is-paused", document.hidden);
    if (document.hidden) { stopDust(); noteAnimation?.pause(); }
    else if (noteAnimation?.playState === "paused") noteAnimation.play();
  });
  reduced.addEventListener("change", () => {
    if (!reduced.matches) return;
    stopDust(); noteAnimation?.cancel();
    if (dialog.open && phase !== "reading") showReader();
  });
})();
