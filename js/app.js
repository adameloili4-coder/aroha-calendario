/* ============================================================
   AROHA · 24 DÍAS DE LUZ
   Motor del calendario. Sin dependencias.
   ============================================================ */

(() => {
  "use strict";

  const CONFIG = window.AROHA_CONFIG || {};
  const LETTERS = Array.isArray(window.AROHA_LETTERS) ? window.AROHA_LETTERS : [];
  const ICONS = window.AROHA_ICONS || {};

  const YEAR = Number(CONFIG.year) || new Date().getFullYear();
  const TIME_ZONE = CONFIG.timeZone || "Europe/Madrid";
  const UNLOCK_HOUR = Number.isInteger(CONFIG.unlockHour) ? CONFIG.unlockHour : 0;
  const UNLOCK_MINUTE = Number.isInteger(CONFIG.unlockMinute) ? CONFIG.unlockMinute : 0;
  const NAME = CONFIG.name || "Aroha";
  const TOTAL = 24;
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ----------------------------------------------------------
     Utilidades
     ---------------------------------------------------------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const pad2 = (n) => String(n).padStart(2, "0");
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const icon = (name, stroke = 1.5) => {
    const body = ICONS[name] || ICONS.star || "";
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
  };

  const LOCK_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="5" y="11" width="14" height="9" rx="1.6"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg>`;
  const STAR_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 4l1.9 6.1L20 12l-6.1 1.9L12 20l-1.9-6.1L4 12l6.1-1.9z"></path></svg>`;

  /* ----------------------------------------------------------
     Almacenamiento seguro
     ---------------------------------------------------------- */
  const KEYS = {
    opened: "aroha.opened.v1",
    notified: "aroha.notified.v1",
    queue: "aroha.queue.v1",
    sound: "aroha.sound.v1",
    clock: "aroha.clock.v1"
  };

  const store = {
    get(key, fallback = null) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw === null) return fallback;
        return JSON.parse(raw);
      } catch (error) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (error) {
        return false;
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
      } catch (error) {
        /* modo privado o almacenamiento lleno */
      }
    }
  };

  const state = {
    opened: [],
    notified: { year: YEAR, visit: "", open: [], complete: false },
    preview: false,
    ready: false,
    today: null,
    lastDateKey: ""
  };

  function loadState() {
    const opened = store.get(KEYS.opened, null);
    if (opened && opened.year === YEAR && Array.isArray(opened.days)) {
      state.opened = opened.days
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= TOTAL);
      state.opened = Array.from(new Set(state.opened)).sort((a, b) => a - b);
    }

    const notified = store.get(KEYS.notified, null);
    if (notified && notified.year === YEAR) {
      state.notified = {
        year: YEAR,
        visit: typeof notified.visit === "string" ? notified.visit : "",
        open: Array.isArray(notified.open) ? notified.open.map(Number) : [],
        complete: Boolean(notified.complete)
      };
    }
  }

  function saveOpened() {
    if (state.preview) return;
    store.set(KEYS.opened, { year: YEAR, days: state.opened });
  }

  function saveNotified() {
    if (state.preview) return;
    store.set(KEYS.notified, state.notified);
  }

  /* ----------------------------------------------------------
     Hora fiable y zona horaria
     ---------------------------------------------------------- */
  const clock = {
    offset: 0,
    synced: false,
    source: "local"
  };

  const now = () => Date.now() + clock.offset;

  function rememberOffset(offset, source) {
    clock.offset = offset;
    clock.synced = true;
    clock.source = source;
    store.set(KEYS.clock, { offset, at: Date.now() });
  }

  async function fetchWithTimeout(url, ms = 4000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      return await fetch(url, {
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
        headers: { Accept: "application/json" }
      });
    } finally {
      clearTimeout(timer);
    }
  }

  async function syncClock() {
    const cached = store.get(KEYS.clock, null);
    if (cached && Number.isFinite(cached.offset) && Date.now() - cached.at < 20 * 60 * 1000) {
      clock.offset = cached.offset;
      clock.synced = true;
      clock.source = "cache";
      return clock.source;
    }

    // Cloudflare publica su hora en /cdn-cgi/trace con CORS abierto.
    // Solo leemos ts=; el resto de la respuesta se descarta.
    try {
      const response = await fetchWithTimeout("https://www.cloudflare.com/cdn-cgi/trace", 3500);
      if (response.ok) {
        const text = await response.text();
        const match = /^ts=([\d.]+)$/m.exec(text);
        if (match) {
          const server = Math.round(Number(match[1]) * 1000);
          const plausible = server > 1577836800000 && server < 4102444800000;
          if (plausible) {
            rememberOffset(server - Date.now(), "cloudflare");
            return clock.source;
          }
        }
      }
    } catch (error) {
      /* usamos la hora del dispositivo */
    }

    clock.synced = false;
    clock.source = "local";
    return clock.source;
  }

  const madridFormat = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  });

  function zonedParts(ms) {
    const parts = {};
    for (const part of madridFormat.formatToParts(new Date(ms))) {
      if (part.type !== "literal") parts[part.type] = part.value;
    }
    return {
      year: Number(parts.year),
      month: Number(parts.month),
      day: Number(parts.day),
      hour: Number(parts.hour),
      minute: Number(parts.minute),
      second: Number(parts.second)
    };
  }

  /**
   * Convierte una fecha civil de la zona configurada al instante UTC.
   * Iteramos porque el desfase depende de la fecha (cambio de hora).
   */
  function zonedTimeToUtc(year, month, day, hour, minute) {
    const desired = Date.UTC(year, month - 1, day, hour, minute, 0);
    let guess = desired;
    for (let i = 0; i < 4; i += 1) {
      const p = zonedParts(guess);
      const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
      const diff = asUtc - desired;
      if (Math.abs(diff) < 1000) break;
      guess -= diff;
    }
    return guess;
  }

  const unlockAt = (day) =>
    zonedTimeToUtc(YEAR, 12, day, UNLOCK_HOUR, UNLOCK_MINUTE);

  const startAt = unlockAt(1);
  const endAt = zonedTimeToUtc(YEAR, 12, 25, 0, 0);

  const dateKeyOf = (p) => `${p.year}-${pad2(p.month)}-${pad2(p.day)}`;

  function calendarDay(ms = now()) {
    const p = zonedParts(ms);
    if (p.year !== YEAR || p.month !== 12 || p.day < 1 || p.day > 24) return null;
    return p.day;
  }

  function isUnlocked(day, ms = now()) {
    return day >= 1 && day <= TOTAL && ms >= unlockAt(day);
  }

  function isToday(day, ms = now()) {
    return calendarDay(ms) === day;
  }

  function isOpened(day) {
    return state.opened.includes(day);
  }

  /* ----------------------------------------------------------
     Formatos en español
     ---------------------------------------------------------- */
  const clockFormat = new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
    hourCycle: "h23"
  });

  const monthName = new Intl.DateTimeFormat("es-ES", {
    month: "long",
    timeZone: TIME_ZONE
  }).format(new Date(unlockAt(15)));
  const dateLabel = (day) => `${day} de ${monthName}`;

  function formatCountdown(msLeft) {
    const totalSeconds = Math.max(0, Math.floor(msLeft / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (days > 0) return `${days} d ${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
    return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
  }

  /* ----------------------------------------------------------
     Referencias del DOM
     ---------------------------------------------------------- */
  const els = {};

  function cacheElements() {
    els.doors = $("#doors");
    els.progress = $("#progress");
    els.progressFill = $("#progressFill");
    els.progressDots = $("#progressDots");
    els.progressCount = $("#progressCount");
    els.progressLive = $("#progressLive");
    els.statusEyebrow = $("#statusEyebrow");
    els.statusMessage = $("#statusMessage");
    els.statusTimer = $("#statusTimer");
    els.statusCta = $("#statusCta");
    els.statusCtaText = $("#statusCtaText");
    els.soundToggle = $("#soundToggle");
    els.toast = $("#toast");
    els.toastTitle = $("#toastTitle");
    els.toastText = $("#toastText");
    els.toastClose = $("#toastClose");
    els.stars = $("#stars");
    els.bokeh = $("#bokeh");
    els.dialog = $("#letterDialog");
    els.letterStage = $("#letterStage");
    els.letter = $("#letterCard");
    els.letterDay = $("#letterDay");
    els.letterIcon = $("#letterIcon");
    els.letterTitle = $("#letterTitle");
    els.letterBody = $("#letterBody");
    els.letterNotes = $("#letterNotes");
    els.letterNotesTitle = $("#letterNotesTitle");
    els.letterNotesHint = $("#letterNotesHint");
    els.letterNotesList = $("#letterNotesList");
    els.letterNotesClosing = $("#letterNotesClosing");
    els.letterPhoto = $("#letterPhoto");
    els.letterImg = $("#letterImg");
    els.letterCaption = $("#letterCaption");
    els.letterClose = $("#letterClose");
    els.letterSignature = $("#letterSignature");
    els.letterSignSmall = $("#letterSignSmall");
    els.letterConfetti = $("#letterConfetti");
    els.letterNav = $("#letterNav");
    els.letterCount = $("#letterCount");
    els.prevLetter = $("#prevLetter");
    els.nextLetter = $("#nextLetter");
    els.letterGift = $("#letterGift");
    els.letterGiftKicker = $("#letterGiftKicker");
    els.letterGiftTitle = $("#letterGiftTitle");
    els.letterGiftHint = $("#letterGiftHint");
    els.letterGiftNote = $("#letterGiftNote");
    els.couponOpen = $("#couponOpen");
    els.couponDialog = $("#couponDialog");
    els.couponScene = $("#couponScene");
    els.couponStage = $(".coupon-stage");
    els.couponClose = $("#couponClose");
    els.couponAudio = $("#couponAudio");
    els.couponDone = $("#couponDone");
    els.couponCard = $("#couponCard");
    els.couponTitle = $("#couponTitle");
    els.couponKicker = $("#couponKicker");
    els.couponDays = $("#couponDays");
    els.couponDaysLabel = $("#couponDaysLabel");
    els.couponLead = $("#couponLead");
    els.couponTo = $("#couponTo");
    els.couponSignature = $("#couponSignature");
    els.couponFine = $("#couponFine");
    els.couponFoot = $("#couponFoot");
    els.couponSerial = $("#couponSerial");
    els.couponStubSerial = $("#couponStubSerial");
    els.couponStubDate = $("#couponStubDate");
    els.couponEnvelopeName = $("#couponEnvelopeName");
    els.couponStatus = $("#couponStatus");
    els.couponDust = $("#couponDust");
    els.couponConfetti = $("#couponConfetti");
    els.couponActions = $("#couponActions");
    els.couponReveal = $("#couponReveal");
    els.letterPdf = $("#letterPdf");
    els.letterPdfKicker = $("#letterPdfKicker");
    els.letterPdfTitle = $("#letterPdfTitle");
    els.letterPdfHint = $("#letterPdfHint");
    els.letterPdfNote = $("#letterPdfNote");
    els.pdfOpen = $("#pdfOpen");
    els.pdfDialog = $("#pdfDialog");
    els.pdfScene = $("#pdfScene");
    els.pdfEyebrow = $("#pdfEyebrow");
    els.pdfDialogTitle = $("#pdfDialogTitle");
    els.pdfClose = $("#pdfClose");
    els.pdfFrame = $("#pdfFrame");
    els.pdfLoading = $("#pdfLoading");
    els.pdfMissing = $("#pdfMissing");
    els.pdfDownload = $("#pdfDownload");
    els.pdfDone = $("#pdfDone");
    els.letterAudio = $("#letterAudio");
    els.letterAudioKicker = $("#letterAudioKicker");
    els.letterAudioTitle = $("#letterAudioTitle");
    els.letterAudioHint = $("#letterAudioHint");
    els.letterAudioPlayer = $("#letterAudioPlayer");
    els.letterAudioNote = $("#letterAudioNote");
    els.letterAudioLink = $("#letterAudioLink");
    els.letterAudioStatus = $("#letterAudioStatus");
    els.letterAudioTranscript = $("#letterAudioTranscript");
    els.letterAudioText = $("#letterAudioText");
    els.creatorBar = $("#creatorBar");
    els.creatorStatusText = $("#creatorStatusText");
    els.creatorDot = $(".creator__dot");
    els.testWebhook = $("#testWebhook");
    els.copyLink = $("#copyLink");
    els.resetProgress = $("#resetProgress");
    els.snowBack = $("#snowBack");
    els.snowFront = $("#snowFront");
    els.fxLayer = $("#fxLayer");
  }

  /* ----------------------------------------------------------
     Cielo: estrellas y bokeh
     ---------------------------------------------------------- */
  function seededRandom(seed) {
    let value = seed % 2147483647;
    if (value <= 0) value += 2147483646;
    return () => {
      value = (value * 16807) % 2147483647;
      return (value - 1) / 2147483646;
    };
  }

  function buildSky() {
    if (!els.stars || !els.bokeh) return;
    const random = seededRandom(20261224);

    const starFragment = document.createDocumentFragment();
    const starCount = window.innerWidth < 720 ? 54 : 96;
    for (let i = 0; i < starCount; i += 1) {
      const star = document.createElement("span");
      const size = random() < 0.8 ? 1.8 : 3.2;
      const tone = random();
      star.className = `star${tone > 0.72 ? " star--warm" : tone < 0.22 ? " star--cool" : ""}`;
      star.style.left = `${(random() * 100).toFixed(2)}%`;
      star.style.top = `${(random() * 66).toFixed(2)}%`;
      star.style.setProperty("--s", `${size.toFixed(1)}px`);
      star.style.setProperty("--t", `${(4 + random() * 6).toFixed(2)}s`);
      star.style.setProperty("--d", `${(-random() * 9).toFixed(2)}s`);
      star.style.setProperty("--o", `${(0.35 + random() * 0.6).toFixed(2)}`);
      starFragment.appendChild(star);
    }
    els.stars.replaceChildren(starFragment);

    const bokehFragment = document.createDocumentFragment();
    const bokehCount = window.innerWidth < 720 ? 8 : 14;
    for (let i = 0; i < bokehCount; i += 1) {
      const dot = document.createElement("span");
      dot.className = "bokeh";
      dot.style.setProperty("--bx", `${(random() * 100).toFixed(2)}%`);
      dot.style.setProperty("--by", `${(62 + random() * 38).toFixed(2)}%`);
      dot.style.setProperty("--bs", `${(10 + random() * 34).toFixed(0)}px`);
      dot.style.setProperty("--bd", `${(22 + random() * 20).toFixed(0)}s`);
      dot.style.setProperty("--bdelay", `${(-random() * 30).toFixed(1)}s`);
      dot.style.setProperty("--bdx", `${((random() - 0.5) * 60).toFixed(0)}px`);
      dot.style.setProperty("--bo", `${(0.25 + random() * 0.4).toFixed(2)}`);
      bokehFragment.appendChild(dot);
    }
    els.bokeh.replaceChildren(bokehFragment);
  }

  /* ----------------------------------------------------------
     Puertas
     ---------------------------------------------------------- */
  function doorTemplate(day, letter) {
    return `
      <span class="door__niche" aria-hidden="true">
        <span class="door__spill"></span>
        <span class="door__icon">${icon(letter.icon, 1.2)}</span>
        <span class="door__opened-num">${pad2(day)}</span>
      </span>
      <span class="door__panel">
        <span class="door__face">
          <span class="door__num">${pad2(day)}</span>
          <span class="door__rule"></span>
          <span class="door__motif">${STAR_SVG}</span>
          <span class="door__lock">${LOCK_SVG}</span>
          <span class="door__knob"></span>
        </span>
        <span class="door__frost" aria-hidden="true"></span>
        <span class="door__today" aria-hidden="true">Hoy</span>
      </span>`;
  }

  function buildDoors() {
    if (!els.doors) return;
    const fragment = document.createDocumentFragment();

    for (let day = 1; day <= TOTAL; day += 1) {
      const letter = LETTERS[day - 1] || { icon: "star", title: `Ventana ${day}`, body: "" };
      const button = document.createElement("button");
      button.type = "button";
      button.className = "door";
      button.dataset.day = String(day);
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("tabindex", "-1");
      button.style.setProperty("--i", String(day - 1));
      button.innerHTML = doorTemplate(day, letter);
      button.addEventListener("click", () => activateDoor(day, button));
      fragment.appendChild(button);
    }

    els.doors.replaceChildren(fragment);
  }

  function describeDoor(day, opened, unlocked, today) {
    const parts = [`Ventana ${day}`, `Día ${dateLabel(day)}`];
    if (!unlocked) {
      parts.push("Bloqueada", `Se abre el ${dateLabel(day)} a las 00:00`);
    } else if (opened) {
      parts.push("Abierta", "Vuelve a leer la carta");
    } else if (today) {
      parts.push("Disponible hoy", "Ábrela para leer la carta");
    } else {
      parts.push("Pendiente de abrir", "Ábrela para leer la carta");
    }
    return parts.join(". ");
  }

  function refreshDoors() {
    if (!els.doors) return;
    const buttons = $$(".door", els.doors);
    for (const button of buttons) {
      const day = Number(button.dataset.day);
      const unlocked = state.preview || isUnlocked(day);
      const opened = isOpened(day) || (state.preview && previewOpened.has(day));
      const today = isToday(day);

      button.classList.toggle("door--locked", !unlocked);
      button.classList.toggle("door--available", unlocked && !opened);
      button.classList.toggle("door--today", today && unlocked);
      button.classList.toggle("is-open", opened);
      button.setAttribute("aria-disabled", unlocked ? "false" : "true");
      button.setAttribute("aria-label", describeDoor(day, opened, unlocked, today));
      if (today && unlocked) {
        button.setAttribute("aria-current", "date");
      } else {
        button.removeAttribute("aria-current");
      }
    }
    updateRovingTabindex();
    refreshProgress();
  }

  function updateRovingTabindex() {
    if (!els.doors) return;
    const buttons = $$(".door", els.doors);
    if (!buttons.length) return;

    const focused = document.activeElement;
    let target = null;

    if (
      focused &&
      focused.classList &&
      focused.classList.contains("door") &&
      els.doors.contains(focused)
    ) {
      target = focused;
    }

    if (!target) {
      target = buttons.find((button) => {
        const day = Number(button.dataset.day);
        return isToday(day) && !button.classList.contains("is-open");
      });
    }
    if (!target) {
      target = buttons.find(
        (button) =>
          !button.classList.contains("door--locked") &&
          !button.classList.contains("is-open")
      );
    }
    if (!target) {
      target = buttons.find((button) => !button.classList.contains("door--locked"));
    }
    if (!target) target = buttons[0];

    for (const button of buttons) {
      button.tabIndex = button === target ? 0 : -1;
    }
  }

  function refreshProgress() {
    const count = state.opened.length;
    const percent = (count / TOTAL) * 100;

    if (els.progressFill) els.progressFill.style.setProperty("--p", `${percent}%`);
    if (els.progress) {
      els.progress.setAttribute("aria-valuenow", String(count));
      els.progress.setAttribute(
        "aria-valuetext",
        `${count} de ${TOTAL} ventanas abiertas`
      );
      els.progress.classList.toggle("has-open", count > 0);
    }
    if (els.progressCount) els.progressCount.textContent = String(count);

    if (els.progressDots && !els.progressDots.children.length) {
      const fragment = document.createDocumentFragment();
      for (let day = 1; day <= TOTAL; day += 1) {
        const dot = document.createElement("span");
        dot.className = "progress__dot";
        dot.dataset.day = String(day);
        fragment.appendChild(dot);
      }
      els.progressDots.appendChild(fragment);
    }

    if (els.progressDots) {
      for (const dot of $$(".progress__dot", els.progressDots)) {
        const day = Number(dot.dataset.day);
        dot.classList.toggle(
          "is-lit",
          state.opened.includes(day) || (state.preview && previewOpened.has(day))
        );
        dot.classList.toggle("is-today", isToday(day) && isUnlocked(day));
      }
    }
  }

  /* ----------------------------------------------------------
     Estado del pie
     ---------------------------------------------------------- */
  let statusTarget = null;
  let statusTargetLabel = "";
  let statusTimerText = "";

  function unopenedUnlockedDays() {
    return Array.from({ length: TOTAL }, (_, i) => i + 1).filter(
      (day) => isUnlocked(day) && !isOpened(day) && !(state.preview && previewOpened.has(day))
    );
  }

  function nextUnlockTarget(ms) {
    const p = zonedParts(ms);
    if (p.year === YEAR && p.month === 12) {
      if (p.day >= 1 && p.day < TOTAL) return unlockAt(p.day + 1);
      if (p.day === TOTAL) return endAt;
    }
    if (ms < startAt) return startAt;
    return null;
  }

  function renderStatus() {
    if (!els.statusMessage) return;
    const ms = now();
    const allOpened =
      state.opened.length === TOTAL ||
      (state.preview && previewOpened.size === TOTAL);
    const pending = unopenedUnlockedDays();
    const today = calendarDay(ms);
    const isDec = (() => {
      const p = zonedParts(ms);
      return p.year === YEAR && p.month === 12;
    })();

    els.statusCta.hidden = true;
    els.statusTimer.hidden = true;
    statusTarget = null;

    let eyebrow = "LA CUENTA ATRÁS";
    let message = "";
    let cta = "";
    let ctaDay = null;
    let target = null;
    let targetLabel = "";

    if (allOpened) {
      eyebrow = "FELIZ NAVIDAD";
      message = "Las 24 ventanas están abiertas. Gracias por recorrerlas conmigo.";
    } else if (ms < startAt) {
      eyebrow = "LA CUENTA ATRÁS";
      const when = YEAR === zonedParts(ms).year ? "el 1 de diciembre" : `el 1 de diciembre de ${YEAR}`;
      message = `La primera ventana se enciende ${when} a medianoche.`;
      target = startAt;
      targetLabel = "Faltan";
    } else if (ms >= endAt) {
      eyebrow = "DICIEMBRE COMPLETO";
      message = pending.length
        ? "El calendario está completo. Aún puedes abrir las ventanas que faltan."
        : "El calendario está completo. Todas las cartas te esperan.";
      if (pending.length) {
        cta = "Abrir una ventana pendiente";
        ctaDay = pending[0];
      }
    } else if (isDec && today) {
      const pendingEarlier = pending.filter((day) => day < today);
      if (!isOpened(today) && !(state.preview && previewOpened.has(today))) {
        eyebrow = `HOY · ${pad2(today)} DE DICIEMBRE`;
        message = `La ventana ${today} te espera. Ábrela cuando quieras.`;
        cta = "Abrir la ventana de hoy";
        ctaDay = today;
      } else if (pendingEarlier.length) {
        eyebrow = "AL DÍA";
        const count = pendingEarlier.length;
        message = `Todo abierto por hoy. Te ${count === 1 ? "queda" : "quedan"} ${count} ventana${count === 1 ? "" : "s"} de estos días.`;
        cta = "Abrir una ventana pendiente";
        ctaDay = pendingEarlier[0];
      } else {
        eyebrow = "AL DÍA";
        message =
          today === TOTAL
            ? "Has llegado a la última ventana. Quédate un rato más."
            : "Todo abierto por hoy. La próxima ventana se enciende a medianoche.";
      }
      target = nextUnlockTarget(ms);
      targetLabel = today === TOTAL ? "El calendario se completa en" : "Siguiente ventana en";
    } else {
      eyebrow = "EL CALENDARIO";
      message = "Diciembre está aquí. Elige una ventana y deja que te encuentre.";
      if (pending.length) {
        cta = "Abrir una ventana pendiente";
        ctaDay = pending[0];
      }
    }

    els.statusEyebrow.textContent = eyebrow;
    els.statusMessage.textContent = message;

    if (cta && ctaDay) {
      els.statusCta.hidden = false;
      els.statusCtaText.textContent = cta;
      els.statusCta.dataset.day = String(ctaDay);
    }

    if (target) {
      statusTarget = target;
      statusTargetLabel = targetLabel;
      statusTimerText = "";
      els.statusTimer.hidden = false;
      tickTimer(ms);
    }
  }

  function tickTimer(ms = now()) {
    if (!statusTarget || !els.statusTimer) return;
    const left = statusTarget - ms;
    if (left <= 0) {
      els.statusTimer.textContent = "Ahora mismo";
      return;
    }
    const text = `${statusTargetLabel} ${formatCountdown(left)}`;
    if (text !== statusTimerText) {
      statusTimerText = text;
      els.statusTimer.textContent = text;
    }
  }

  function announce(text) {
    if (!els.progressLive) return;
    els.progressLive.textContent = "";
    window.setTimeout(() => {
      els.progressLive.textContent = text;
    }, 40);
  }

  /* ----------------------------------------------------------
     Aviso flotante
     ---------------------------------------------------------- */
  let toastTimeout = 0;

  function showToast(title, text, duration = 5200) {
    if (!els.toast) return;
    els.toastTitle.textContent = title;
    els.toastText.textContent = text;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(hideToast, duration);
  }

  function hideToast() {
    if (!els.toast) return;
    els.toast.classList.remove("is-visible");
    window.clearTimeout(toastTimeout);
  }

  /* ----------------------------------------------------------
     Discord
     ---------------------------------------------------------- */
  const COLORS = {
    gold: 0xc8a469,
    pine: 0x3f5c4c,
    wine: 0x7c2f33,
    frost: 0x9fc3cf
  };

  const sentThisSession = new Set();
  let sendChain = Promise.resolve();
  let flushing = false;

  let webhookPaused = false;
  const webhookUrl = () => String(CONFIG.discordWebhook || "").trim();
  const webhookConfigured = () =>
    /^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/i.test(
      webhookUrl()
    );
  const notificationEnabled = (kind) =>
    !CONFIG.notifications || CONFIG.notifications[kind] !== false;
  const webhookReady = () =>
    !state.preview && webhookConfigured() && !webhookPaused;

  function webhookStatus() {
    if (!webhookUrl()) return "empty";
    return webhookConfigured() ? "ready" : "invalid";
  }

  function baseEmbed() {
    return {
      author: { name: `${NAME} · 24 días de luz` },
      color: COLORS.gold,
      footer: { text: `Calendario de adviento · Diciembre ${YEAR}` }
    };
  }

  function buildVisitPayload(day, openedCount, ms) {
    return {
      embeds: [
        {
          ...baseEmbed(),
          title: `${NAME} ha entrado en el calendario`,
          description: `Hoy es **${dateLabel(day)}** y son las **${clockFormat.format(new Date(ms))}** (${TIME_ZONE}).`,
          fields: [
            {
              name: "Ventanas abiertas",
              value: `${openedCount} de ${TOTAL}`,
              inline: true
            }
          ],
          timestamp: new Date(ms).toISOString()
        }
      ]
    };
  }

  function buildOpenPayload(day, ms) {
    const count = state.opened.length;
    return {
      content: `Se ha abierto la ventana ${pad2(day)}.`,
      embeds: [
        {
          ...baseEmbed(),
          title: "Una ventana se ha abierto",
          description: "La luz entra despacio.",
          fields: [
            {
              name: "Ventana",
              value: `${pad2(day)} · ${dateLabel(day)}`,
              inline: true
            },
            { name: "Progreso", value: `${count} de ${TOTAL}`, inline: true },
            { name: "Hora", value: clockFormat.format(new Date(ms)), inline: true }
          ],
          timestamp: new Date(ms).toISOString()
        }
      ]
    };
  }

  function buildCompletePayload(ms) {
    return {
      embeds: [
        {
          ...baseEmbed(),
          color: COLORS.wine,
          title: "Calendario completado",
          description: `**${NAME}** ha abierto las 24 ventanas. Feliz Navidad.`,
          timestamp: new Date(ms).toISOString()
        }
      ]
    };
  }

  async function postWebhook(payload) {
    const url = webhookUrl();
    if (!url) throw new Error("sin-webhook");
    if (!webhookConfigured()) throw new Error("webhook-invalido");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: CONFIG.discordUsername || `Calendario de ${NAME}`,
          allowed_mentions: { parse: [] },
          ...payload
        }),
        credentials: "omit",
        referrerPolicy: "no-referrer",
        keepalive: true,
        signal: controller.signal
      });

      if (response.status === 429) {
        let retryAfter = 2;
        try {
          const data = await response.json();
          if (Number.isFinite(data.retry_after)) retryAfter = data.retry_after;
        } catch (error) {
          /* sin cuerpo */
        }
        const rateError = new Error("rate-limit");
        rateError.retryAfter = clamp(retryAfter, 0.5, 8);
        throw rateError;
      }

      if ([400, 401, 403, 404].includes(response.status)) {
        webhookPaused = true;
        const permanent = new Error(`discord-${response.status}`);
        permanent.permanent = true;
        throw permanent;
      }

      if (!response.ok) throw new Error(`discord-${response.status}`);
      return true;
    } finally {
      clearTimeout(timer);
    }
  }

  function loadQueue() {
    const queue = store.get(KEYS.queue, []);
    if (!Array.isArray(queue)) return [];
    return queue.filter(
      (item) => item && typeof item.id === "string" && item.payload && item.year === YEAR
    );
  }

  function saveQueue(queue) {
    store.set(KEYS.queue, queue.slice(-24));
  }

  function enqueuePending(id, payload) {
    const queue = loadQueue();
    if (queue.some((item) => item.id === id)) return;
    queue.push({ id, year: YEAR, payload, at: Date.now(), attempts: 0 });
    saveQueue(queue);
  }

  function deliver(id, payload) {
    if (!webhookReady() || sentThisSession.has(id)) return Promise.resolve();
    return postWebhook(payload)
      .then(() => {
        sentThisSession.add(id);
        const queue = loadQueue().filter((item) => item.id !== id);
        saveQueue(queue);
      })
      .catch((error) => {
        enqueuePending(id, payload);
        if (
          window.console &&
          error &&
          !error.permanent &&
          error.message !== "rate-limit"
        ) {
          console.info("[Aroha] Aviso guardado para reintentar:", error.message);
        }
      });
  }

  function queueNotification(id, payload) {
    sendChain = sendChain.then(() => deliver(id, payload)).catch(() => {});
    return sendChain;
  }

  async function flushQueue() {
    if (flushing || !webhookReady()) return;
    flushing = true;
    try {
      let queue = loadQueue();
      let guard = 0;
      while (queue.length && guard < 8) {
        guard += 1;
        const item = queue[0];
        try {
          await postWebhook(item.payload);
          sentThisSession.add(item.id);
          queue = queue.slice(1);
          saveQueue(queue);
        } catch (error) {
          if (error && error.permanent) {
            saveQueue(queue);
            break;
          }
          item.attempts = Number(item.attempts || 0) + 1;
          if (item.attempts >= 4) {
            queue = queue.slice(1);
            saveQueue(queue);
            continue;
          }
          saveQueue(queue);
          if (error && error.retryAfter) {
            await wait(error.retryAfter * 1000);
            continue;
          }
          break;
        }
      }
    } finally {
      flushing = false;
    }
  }

  function maybeNotifyVisit(ms = now()) {
    if (!notificationEnabled("visit") || !webhookReady()) return;
    if (ms < startAt || ms >= endAt) return;
    const day = calendarDay(ms);
    if (!day) return;
    const key = dateKeyOf(zonedParts(ms));
    if (state.notified.visit === key) return;

    state.notified.visit = key;
    saveNotified();
    queueNotification(`visit-${key}`, buildVisitPayload(day, state.opened.length, ms));
  }

  function maybeNotifyOpen(day, ms = now()) {
    if (!notificationEnabled("open") || !webhookReady()) return;
    if (state.notified.open.includes(day)) return;

    state.notified.open.push(day);
    state.notified.open = Array.from(new Set(state.notified.open));
    saveNotified();
    queueNotification(`open-${YEAR}-${day}`, buildOpenPayload(day, ms));

    if (
      notificationEnabled("complete") &&
      state.opened.length === TOTAL &&
      !state.notified.complete
    ) {
      state.notified.complete = true;
      saveNotified();
      sendChain = sendChain
        .then(() => wait(900))
        .then(() => deliver(`complete-${YEAR}`, buildCompletePayload(ms)))
        .catch(() => {});
    }
  }

  function maybeNotifyComplete() {
    if (!notificationEnabled("complete") || !webhookReady() || state.notified.complete) {
      return;
    }
    if (state.opened.length !== TOTAL) return;
    state.notified.complete = true;
    saveNotified();
    queueNotification(`complete-${YEAR}`, buildCompletePayload(now()));
  }

  async function sendTest() {
    if (!webhookUrl()) {
      showToast(
        "Falta el webhook",
        "Abre js/config.js y pega la URL del webhook de Discord en discordWebhook."
      );
      return;
    }
    if (!webhookConfigured()) {
      showToast(
        "La URL no parece válida",
        "Debe empezar por https://discord.com/api/webhooks/ y terminar en el token del canal."
      );
      return;
    }
    webhookPaused = false;
    showToast("Enviando prueba…", "Un momento, comprobando el webhook.");
    try {
      await postWebhook({
        embeds: [
          {
            ...baseEmbed(),
            color: COLORS.pine,
            title: "Prueba del webhook",
            description:
              "Todo listo. Cuando Aroha entre y abra una ventana, el aviso llegará a este canal.",
            timestamp: new Date(now()).toISOString()
          }
        ]
      });
      showToast("Prueba enviada", "Revisa el canal de Discord. Si no aparece, comprueba el webhook.");
    } catch (error) {
      showToast(
        "No se pudo enviar",
        error && error.message === "rate-limit"
          ? "Discord ha pedido esperar un momento. Inténtalo en unos segundos."
          : "Revisa la URL del webhook y que el canal siga existiendo."
      );
    }
  }

  /* ----------------------------------------------------------
     Sonido
     ---------------------------------------------------------- */
  const Sound = {
    ctx: null,
    master: null,
    ambient: null,
    noise: null,
    enabled: false,
    ready: false,

    init() {
      if (this.ctx) return true;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      try {
        this.ctx = new Ctx();
      } catch (error) {
        return false;
      }

      const ctx = this.ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(ctx.destination);

      // Aire suave de fondo
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = this.makeNoise(3);
      noiseSource.loop = true;
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = "lowpass";
      noiseFilter.frequency.value = 620;
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.05;
      noiseSource.connect(noiseFilter).connect(noiseGain).connect(this.master);
      noiseSource.start();
      this.noise = noiseGain;

      // Pad cálido: Do menor abierto
      const padGain = ctx.createGain();
      padGain.gain.value = 0.05;
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = "lowpass";
      padFilter.frequency.value = 880;
      padFilter.Q.value = 0.6;
      padFilter.connect(padGain).connect(this.master);
      this.ambient = padGain;

      const notes = [130.81, 196.0, 261.63, 329.63];
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        osc.type = index % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        osc.detune.value = index === 1 ? 3 : index === 3 ? -4 : 0;
        const gain = ctx.createGain();
        gain.gain.value = index === 0 ? 0.5 : 0.22;
        osc.connect(gain).connect(padFilter);
        osc.start();
      });

      // Movimiento lento del filtro
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.045;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain).connect(padFilter.frequency);
      lfo.start();

      this.ready = true;
      return true;
    },

    makeNoise(seconds) {
      const ctx = this.ctx;
      const length = Math.floor(ctx.sampleRate * seconds);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
      }
      return buffer;
    },

    async setEnabled(enabled) {
      if (enabled && !this.init()) return false;
      this.enabled = enabled;
      store.set(KEYS.sound, enabled);

      if (!this.ctx) return true;
      if (enabled) {
        try {
          await this.ctx.resume();
        } catch (error) {
          /* el navegador pedirá un gesto */
        }
      }
      const target = enabled ? 0.7 : 0;
      const time = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(time);
      this.master.gain.setTargetAtTime(target, time, enabled ? 1.4 : 0.25);

      if (!enabled) {
        window.setTimeout(() => {
          if (!this.enabled && this.ctx && this.ctx.state === "running") {
            this.ctx.suspend().catch(() => {});
          }
        }, 700);
      }
      return true;
    },

    tone(freq, start, duration, level = 0.09, type = "triangle") {
      if (!this.ctx || !this.enabled) return;
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      const t = ctx.currentTime + start;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(level, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain).connect(this.master);
      osc.start(t);
      osc.stop(t + duration + 0.05);
    },

    chime(day = 1) {
      if (!this.enabled || !this.ctx) return;
      const base = [523.25, 659.25, 783.99];
      base.forEach((freq, i) => this.tone(freq, i * 0.085, 1.7, 0.075));
      if (day === TOTAL) {
        [1046.5, 1318.51, 1567.98, 2093.0].forEach((freq, i) =>
          this.tone(freq, 0.34 + i * 0.1, 2.2, 0.06, "sine")
        );
      }
    },

    tick() {
      this.tone(880, 0, 0.12, 0.035, "sine");
    },

    paper() {
      if (!this.ctx || !this.enabled) return;
      const ctx = this.ctx;
      const source = ctx.createBufferSource();
      source.buffer = this.makeNoise(0.4);
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 2200;
      filter.Q.value = 0.8;
      const gain = ctx.createGain();
      const t = ctx.currentTime;
      gain.gain.setValueAtTime(0.055, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      source.connect(filter).connect(gain).connect(this.master);
      source.start(t);
      source.stop(t + 0.36);
    }
  };

  /* ----------------------------------------------------------
     Música del cupón
     Una pieza corta de caja de música, sintetizada en el momento.
     ---------------------------------------------------------- */
  const GiftMusic = {
    ctx: null,
    bus: null,
    delay: null,
    wet: null,
    send: null,
    oscillators: [],
    noiseBuffer: null,
    session: 0,
    autoStop: 0,
    active: false,
    muted: false,

    ensureContext() {
      if (this.ctx) return true;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      try {
        this.ctx = new Ctx();
      } catch (error) {
        return false;
      }
      return true;
    },

    async start(revealAt = 2.6) {
      if (!this.ensureContext()) return false;
      const session = (this.session += 1);
      try {
        await this.ctx.resume();
      } catch (error) {
        /* el gesto del botón debería permitirlo */
      }
      if (session !== this.session) return false;

      window.clearTimeout(this.autoStop);
      this.autoStop = 0;
      this._release(0.12);

      const ctx = this.ctx;
      const now = ctx.currentTime + 0.06;
      this.muted = false;
      this.active = true;

      const bus = ctx.createGain();
      bus.gain.setValueAtTime(0.0001, now);
      bus.gain.exponentialRampToValueAtTime(0.6, now + 0.5);
      bus.connect(ctx.destination);
      this.bus = bus;

      const delay = ctx.createDelay(1.2);
      delay.delayTime.value = 0.31;
      const damp = ctx.createBiquadFilter();
      damp.type = "lowpass";
      damp.frequency.value = 2100;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.26;
      const wet = ctx.createGain();
      wet.gain.value = 0.3;
      delay.connect(damp).connect(feedback).connect(delay);
      delay.connect(wet).connect(bus);
      this.delay = delay;
      this.wet = wet;
      this.send = delay;

      this._schedule(now, Math.max(0, revealAt));
      this.autoStop = window.setTimeout(
        () => this.stop(1.4),
        Math.max(1400, (revealAt + 17.3) * 1000)
      );
      return true;
    },

    _release(fade = 0.15) {
      const ctx = this.ctx;
      const bus = this.bus;
      const delay = this.delay;
      const wet = this.wet;
      const nodes = this.oscillators || [];
      this.bus = null;
      this.delay = null;
      this.wet = null;
      this.send = null;
      this.oscillators = [];

      if (ctx && bus) {
        const t = ctx.currentTime;
        try {
          bus.gain.cancelScheduledValues(t);
          bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), t);
          bus.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, fade));
        } catch (error) {
          /* nodo ya desconectado */
        }
      }

      window.setTimeout(() => {
        nodes.forEach((node) => {
          try {
            node.stop();
          } catch (error) {
            /* ya estaba parado */
          }
        });
        if (bus) {
          try {
            bus.disconnect();
          } catch (error) {
            /* ya estaba desconectado */
          }
        }
        if (delay) {
          try {
            delay.disconnect();
          } catch (error) {
            /* ya estaba desconectado */
          }
        }
        if (wet) {
          try {
            wet.disconnect();
          } catch (error) {
            /* ya estaba desconectado */
          }
        }
      }, Math.max(90, fade * 1000 + 100));
    },

    stop(fade = 0.5) {
      this.session += 1;
      window.clearTimeout(this.autoStop);
      this.autoStop = 0;
      this.active = false;
      this.muted = false;
      this._release(fade);
    },

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (!this.bus || !this.ctx) return;
      const t = this.ctx.currentTime;
      try {
        this.bus.gain.cancelScheduledValues(t);
        this.bus.gain.setTargetAtTime(this.muted ? 0.0001 : 0.6, t, 0.1);
      } catch (error) {
        /* contexto cerrado */
      }
    },

    _connect(node, pan = 0) {
      const ctx = this.ctx;
      let tail = node;
      if (typeof ctx.createStereoPanner === "function") {
        const panner = ctx.createStereoPanner();
        panner.pan.value = clamp(pan, -1, 1);
        tail.connect(panner);
        tail = panner;
      }
      tail.connect(this.bus);
      if (this.send) {
        const send = ctx.createGain();
        send.gain.value = 0.32;
        tail.connect(send).connect(this.send);
      }
    },

    _track(node) {
      this.oscillators.push(node);
    },

    _note(freq, at, duration, level, type = "sine", pan = 0, shimmer = true) {
      if (!this.ctx || !this.bus) return;
      const ctx = this.ctx;
      const t = Math.max(ctx.currentTime + 0.01, at);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      osc.connect(gain);
      this._connect(gain, pan);
      osc.start(t);
      osc.stop(t + duration + 0.06);
      this._track(osc);

      if (!shimmer) return;
      const sparkle = ctx.createGain();
      sparkle.gain.setValueAtTime(0.0001, t);
      sparkle.gain.exponentialRampToValueAtTime(Math.max(0.0001, level * 0.17), t + 0.008);
      sparkle.gain.exponentialRampToValueAtTime(0.0001, t + duration * 0.55);
      const harmonic = ctx.createOscillator();
      harmonic.type = "sine";
      harmonic.frequency.setValueAtTime(freq * 2.004, t);
      harmonic.detune.setValueAtTime(3, t);
      harmonic.connect(sparkle);
      this._connect(sparkle, pan * 0.7);
      harmonic.start(t);
      harmonic.stop(t + duration * 0.55 + 0.05);
      this._track(harmonic);
    },

    _pad(freq, at, duration, level) {
      if (!this.ctx || !this.bus) return;
      const ctx = this.ctx;
      const t = Math.max(ctx.currentTime + 0.01, at);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(920, t);
      filter.Q.value = 0.5;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), t + 0.45);
      gain.gain.setValueAtTime(Math.max(0.0002, level), t + Math.max(0.5, duration - 0.55));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      filter.connect(gain);
      this._connect(gain, 0);

      [0, 4].forEach((detune) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        osc.detune.setValueAtTime(detune, t);
        osc.connect(filter);
        osc.start(t);
        osc.stop(t + duration + 0.05);
        this._track(osc);
      });
    },

    _noise(at, duration, level, frequency) {
      if (!this.ctx || !this.bus) return;
      const ctx = this.ctx;
      const t = Math.max(ctx.currentTime + 0.01, at);
      if (!this.noiseBuffer) {
        const length = Math.floor(ctx.sampleRate);
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
        this.noiseBuffer = buffer;
      }
      const source = ctx.createBufferSource();
      source.buffer = this.noiseBuffer;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = frequency;
      filter.Q.value = 0.7;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      source.connect(filter).connect(gain);
      this._connect(gain, 0);
      source.start(t);
      source.stop(t + duration + 0.05);
      this._track(source);
    },

    _schedule(t0, revealAt) {
      const intro = revealAt > 0.5;
      const r = t0 + revealAt;

      if (intro) {
        this._pad(130.81, t0, revealAt + 0.8, 0.032);
        this._pad(196.0, t0, revealAt + 0.6, 0.02);
        this._note(65.41, t0 + 0.25, 0.65, 0.045, "sine", 0, false);
        this._note(65.41, t0 + 1.35, 0.55, 0.03, "sine", 0, false);
        const sparkleAt = Math.max(0.35, revealAt - 1.25);
        [1046.5, 1318.51, 1567.98, 2093.0].forEach((freq, index) => {
          this._note(
            freq,
            t0 + sparkleAt + index * 0.22,
            0.95,
            0.022,
            "sine",
            index % 2 ? 0.3 : -0.3
          );
        });
        this._noise(t0 + Math.max(0.2, revealAt - 0.18), 0.34, 0.024, 2400);
      }

      [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
        this._note(freq, r + index * 0.035, 2.4, 0.05, "sine", (index - 1.5) * 0.16);
      });
      this._pad(130.81, r, 5.0, 0.03);
      this._noise(r, 0.5, 0.032, 1800);

      const beat = 0.42;
      const melody = [
        [0, 659.25], [1, 783.99], [2, 1046.5], [3, 987.77], [4, 783.99], [5, 659.25],
        [6, 880.0], [7, 1046.5], [8, 1318.51], [9, 1174.66], [10, 1046.5], [11, 880.0],
        [12, 698.46], [13, 880.0], [14, 1046.5], [15, 1318.51], [16, 1174.66], [17, 1046.5],
        [18, 987.77], [19, 1174.66], [20, 1567.98], [21, 1396.91], [22, 1174.66], [23, 987.77],
        [24, 1046.5], [25, 1318.51], [26, 1567.98], [27, 1318.51], [28, 1174.66], [29, 1046.5]
      ];
      melody.forEach(([step, freq], index) => {
        this._note(
          freq,
          r + 0.44 + step * beat,
          1.55,
          index % 3 === 0 ? 0.038 : 0.028,
          "sine",
          index % 2 ? 0.26 : -0.26
        );
      });

      const chords = [
        [130.81, 196.0, 261.63],
        [110.0, 164.81, 220.0],
        [87.31, 130.81, 174.61],
        [98.0, 146.83, 196.0],
        [130.81, 196.0, 261.63]
      ];
      chords.forEach((chord, index) => {
        const at = r + 0.3 + index * 2.52;
        chord.forEach((freq, voice) => {
          this._pad(freq, at, 2.8, voice === 0 ? 0.023 : 0.013);
        });
      });

      this._note(2093.0, r + 12.2, 2.8, 0.02, "sine", 0.4);
      this._note(1567.98, r + 12.45, 3.2, 0.026, "sine", -0.2);
      this._pad(65.41, r + 12.62, 4.2, 0.024);
    }
  };

  function refreshSoundButton() {
    if (!els.soundToggle) return;
    els.soundToggle.setAttribute("aria-pressed", Sound.enabled ? "true" : "false");
    els.soundToggle.setAttribute(
      "aria-label",
      Sound.enabled ? "Desactivar el sonido" : "Activar el sonido"
    );
  }

  async function toggleSound() {
    const next = !Sound.enabled;
    const ok = await Sound.setEnabled(next);
    if (!ok) {
      showToast("Sin sonido", "Este navegador no permite reproducir audio.");
      return;
    }
    Sound.enabled = next;
    refreshSoundButton();
    if (next) {
      Sound.tick();
      showToast(
        "Sonido encendido",
        "Una banda sonora muy suave acompañará las ventanas. Puedes apagarlo cuando quieras.",
        4200
      );
    }
  }

  /* ----------------------------------------------------------
     Nieve
     ---------------------------------------------------------- */
  const Snow = {
    layers: [],
    raf: 0,
    running: false,
    last: 0,
    width: 0,
    height: 0,

    init() {
      if (REDUCED.matches || !els.snowBack || !els.snowFront) return;
      const mobile = window.innerWidth < 720;
      this.layers = [
        {
          canvas: els.snowBack,
          ctx: els.snowBack.getContext("2d"),
          count: mobile ? 55 : 110,
          speed: 0.34,
          size: [0.6, 1.8],
          alpha: [0.25, 0.6],
          particles: []
        },
        {
          canvas: els.snowFront,
          ctx: els.snowFront.getContext("2d"),
          count: mobile ? 30 : 58,
          speed: 0.82,
          size: [1.2, 3],
          alpha: [0.45, 0.95],
          particles: []
        }
      ];

      this.resize();
      this.seed();
      this.start();

      let resizeFrame = 0;
      window.addEventListener(
        "resize",
        () => {
          cancelAnimationFrame(resizeFrame);
          resizeFrame = requestAnimationFrame(() => {
            this.resize();
            this.seed();
          });
        },
        { passive: true }
      );

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) this.stop();
        else this.start();
      });
    },

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      for (const layer of this.layers) {
        layer.canvas.width = Math.floor(this.width * dpr);
        layer.canvas.height = Math.floor(this.height * dpr);
        layer.canvas.style.width = `${this.width}px`;
        layer.canvas.style.height = `${this.height}px`;
        layer.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    },

    seed() {
      const rand = Math.random;
      for (const layer of this.layers) {
        const [minSize, maxSize] = layer.size;
        const [minAlpha, maxAlpha] = layer.alpha;
        layer.particles = Array.from({ length: layer.count }, () => ({
          x: rand() * this.width,
          y: rand() * this.height,
          r: minSize + rand() * (maxSize - minSize),
          vy: 9 + rand() * 22,
          drift: (rand() - 0.5) * 12,
          phase: rand() * Math.PI * 2,
          wobble: 0.25 + rand() * 0.6,
          alpha: minAlpha + rand() * (maxAlpha - minAlpha)
        }));
      }
    },

    start() {
      if (this.running || !this.layers.length || REDUCED.matches) return;
      if (document.hidden) return;
      this.running = true;
      this.last = performance.now();
      this.raf = requestAnimationFrame((ts) => this.frame(ts));
    },

    stop() {
      this.running = false;
      cancelAnimationFrame(this.raf);
    },

    frame(ts) {
      if (!this.running) return;
      const delta = Math.min((ts - this.last) / 1000, 0.05);
      this.last = ts;
      const time = ts / 1000;

      for (const layer of this.layers) {
        const { ctx } = layer;
        ctx.clearRect(0, 0, this.width, this.height);
        const wind = Math.sin(time * 0.22) * 9 + Math.sin(time * 0.07) * 5;

        for (const p of layer.particles) {
          p.y += p.vy * layer.speed * delta;
          p.x += (p.drift + wind * p.wobble) * delta;
          const sway = Math.sin(time * 0.8 + p.phase) * p.wobble * 0.6;
          p.x += sway * delta * 12;

          if (p.y > this.height + 8) {
            p.y = -8;
            p.x = Math.random() * this.width;
          }
          if (p.x < -12) p.x = this.width + 10;
          if (p.x > this.width + 12) p.x = -10;

          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = "rgb(236, 246, 250)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          if (p.r > 2.1) {
            ctx.globalAlpha = p.alpha * 0.35;
            ctx.beginPath();
            ctx.arc(p.x + p.r * 0.6, p.y - p.r * 0.5, p.r * 0.55, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      this.raf = requestAnimationFrame((next) => this.frame(next));
    }
  };

  REDUCED.addEventListener("change", () => {
    if (REDUCED.matches) Snow.stop();
    else if (Snow.layers.length) Snow.start();
    else Snow.init();
  });

  /* ----------------------------------------------------------
     Carta
     ---------------------------------------------------------- */
  let photoManifestPromise = null;
  let photoToken = 0;
  let letterConfettiTimeout = 0;
  let couponConfettiTimeout = 0;
  let closingLetter = false;

  const letterState = {
    day: 0,
    trigger: null,
    readable: []
  };

  function readableDays() {
    if (state.preview) return Array.from({ length: TOTAL }, (_, i) => i + 1);
    return state.opened.slice().sort((a, b) => a - b);
  }

  function loadPhotoManifest() {
    if (photoManifestPromise) return photoManifestPromise;
    photoManifestPromise = fetch("fotos/manifest.json", { cache: "no-cache" })
      .then((response) => (response.ok ? response.json() : {}))
      .catch(() => ({}));
    return photoManifestPromise;
  }

  async function applyPhoto(day, letter) {
    const figure = els.letterPhoto;
    const image = els.letterImg;
    const caption = els.letterCaption;
    if (!figure || !image) return;

    const token = (photoToken += 1);
    figure.hidden = true;
    image.removeAttribute("src");
    if (caption) caption.textContent = "";

    if (letter && letter.photo === false) return;

    let source = null;
    if (letter && typeof letter.photo === "string" && letter.photo.trim()) {
      source = letter.photo.trim();
    } else {
      const manifest = await loadPhotoManifest();
      if (token !== photoToken) return;
      source = (manifest && manifest[pad2(day)]) || null;
    }
    if (!source || token !== photoToken) return;

    image.alt =
      (letter && letter.photoAlt) ||
      (letter && letter.caption) ||
      `Fotografía de la carta del ${dateLabel(day)}`;
    if (letter && letter.caption) {
      caption.textContent = letter.caption;
      caption.hidden = false;
    } else {
      caption.hidden = true;
    }

    image.onload = () => {
      if (token === photoToken) figure.hidden = false;
    };
    image.onerror = () => {
      if (token === photoToken) figure.hidden = true;
    };
    image.src = source;
  }

  const LetterAudio = {
    pause() {
      if (els.letterAudioPlayer) els.letterAudioPlayer.pause();
    },

    fill(day, audio) {
      const player = els.letterAudioPlayer;
      if (!els.letterAudio || !player) return;

      this.pause();
      if (player.hasAttribute("src")) {
        player.removeAttribute("src");
        player.load();
      }
      const available = Boolean(audio && typeof audio.file === "string" && audio.file.trim());
      els.letterAudio.hidden = !available;
      els.letterAudioStatus.hidden = true;
      els.letterAudioStatus.textContent = "";
      els.letterAudioLink.removeAttribute("href");
      els.letterAudioTranscript.open = false;
      els.letterAudioTranscript.hidden = true;
      els.letterAudioText.textContent = "";
      if (!available) return;

      els.letterAudioKicker.textContent = audio.label || "Mi voz para ti";
      els.letterAudioTitle.textContent = audio.title || "Un ratito conmigo";
      els.letterAudioHint.textContent = audio.hint || "Dale al play, mi vidaa.";
      els.letterAudioNote.textContent = audio.note || "Para escucharlo las veces q quieras.";
      player.setAttribute("aria-label", `Audio del ${dateLabel(day)}: ${els.letterAudioTitle.textContent}`);
      els.letterAudioLink.href = audio.file;
      if (typeof audio.transcript === "string" && audio.transcript.trim()) {
        els.letterAudioText.textContent = audio.transcript;
        els.letterAudioTranscript.hidden = false;
      }

      player.src = audio.file;
      player.load();
    },

    onError() {
      if (!els.letterAudio || els.letterAudio.hidden) return;
      if (!els.letterAudioPlayer || !els.letterAudioPlayer.error) return;
      els.letterAudioStatus.textContent =
        "No se ha podido reproducir aquí. Prueba con el enlace de abajo para abrir el audio aparte.";
      els.letterAudioStatus.hidden = false;
    }
  };

  function fillNotes(day, notes, title) {
    if (!els.letterNotes) return;
    const items = notes && Array.isArray(notes.items)
      ? notes.items.filter((item) => item && typeof item.title === "string" && typeof item.body === "string")
      : [];

    els.letterNotes.hidden = !items.length;
    els.letterNotesList.replaceChildren();
    els.letterNotesClosing.textContent = "";
    els.letterNotesList.hidden = false;
    if (window.AROHA_NOTES_GIFT) window.AROHA_NOTES_GIFT.configure(notes, day, title);
    if (!items.length) return;

    els.letterNotesTitle.textContent = notes.label || "Notas para ti";
    els.letterNotesHint.textContent = notes.hint || "Abre la q quieras. Son todas tuyas.";
    const fragment = document.createDocumentFragment();

    items.forEach((item, index) => {
      const entry = document.createElement("li");
      const note = document.createElement("details");
      note.className = "letter-notes__note";
      const summary = document.createElement("summary");
      const number = document.createElement("span");
      number.className = "letter-notes__number";
      number.setAttribute("aria-hidden", "true");
      number.textContent = pad2(index + 1);
      const title = document.createElement("span");
      title.className = "letter-notes__title";
      title.textContent = item.title;
      const mark = document.createElement("span");
      mark.className = "letter-notes__mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = "+";
      summary.append(number, title, mark);

      const body = document.createElement("div");
      body.className = "letter-notes__body";
      item.body.split(/\n\s*\n/).forEach((text) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = text;
        body.append(paragraph);
      });
      note.append(summary, body);
      entry.append(note);
      fragment.append(entry);
    });

    els.letterNotesList.append(fragment);
    els.letterNotesClosing.textContent = notes.closing || "";
    els.letterNotesClosing.hidden = !notes.closing;
    if (window.AROHA_NOTES_GIFT) {
      els.letterNotesList.hidden = true;
      els.letterNotesClosing.hidden = true;
    }
  }

  function fillLetter(day) {
    const letter = LETTERS[day - 1] || {
      icon: "star",
      title: `Ventana ${day}`,
      body: "Esta ventana aún está escribiéndose."
    };

    els.letterDay.textContent = `Ventana ${pad2(day)} · ${dateLabel(day)}`;
    els.letterIcon.innerHTML = icon(letter.icon, 1.3);
    els.letterTitle.textContent = letter.title || `Ventana ${day}`;
    if (els.letterClose) {
      els.letterClose.setAttribute("aria-label", `Cerrar la carta del ${dateLabel(day)}`);
    }

    const paragraphs = String(letter.body || "")
      .split(/\n\s*\n/)
      .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
      .join("");
    els.letterBody.innerHTML =
      paragraphs || "<p>Hoy solo quería desearte un día amable.</p>";

    fillNotes(day, letter.notes, letter.title);
    if (window.AROHA_POCKET_OS) window.AROHA_POCKET_OS.configure(day, letter.computer);
    if (window.AROHA_RADIO_GIFT) window.AROHA_RADIO_GIFT.configure(letter.radio, state.preview);
    if (window.AROHA_POSTCARDS_GIFT) window.AROHA_POSTCARDS_GIFT.configure(letter.postcards, state.preview);
    if (window.AROHA_HUG_GIFT) window.AROHA_HUG_GIFT.configure(letter.hug);
    if (window.AROHA_KEEPSAKES) window.AROHA_KEEPSAKES.configure(letter.messagePuzzle, letter.movieNight);
    window.AROHA_WORKSHOP?.configure(letter.workshop, { store, sound: Sound, preview: state.preview });

    const opening = els.letterBody.querySelector("p");
    els.letterBody.classList.toggle(
      "letter__body--numeric",
      Boolean(opening && /^\d/.test(opening.textContent.trim()))
    );

    els.letterSignature.textContent = CONFIG.signature || "Con cariño";
    els.letterSignSmall.textContent = `Para ${NAME} · Diciembre ${YEAR}`;

    const coupon = letter.coupon && typeof letter.coupon === "object" ? letter.coupon : null;
    if (els.letterGift) {
      els.letterGift.hidden = !coupon;
      if (coupon) {
        els.letterGiftKicker.textContent = coupon.label || "Un regalo para ti";
        els.letterGiftTitle.textContent = coupon.button || "Abrir mi cupón";
        els.letterGiftHint.textContent = coupon.hint || "Tres días · con música";
        els.letterGiftNote.textContent = coupon.note || "Ábrelo cuando quieras. Sin prisa.";
      }
    }

    const pdf = letter.pdf && typeof letter.pdf === "object" ? letter.pdf : null;
    if (els.letterPdf) {
      els.letterPdf.hidden = !pdf;
      if (pdf) {
        els.letterPdfKicker.textContent = pdf.label || "La carta";
        els.letterPdfTitle.textContent = pdf.button || "Leer la carta";
        els.letterPdfHint.textContent = pdf.hint || "PDF · para leer despacio";
        els.letterPdfNote.textContent =
          pdf.note || "Sin prisa. Ciérrala cuando quieras.";
      }
    }

    LetterAudio.fill(day, letter.audio);
    els.letter.classList.toggle("is-finale", day === TOTAL);

    applyPhoto(day, letter);
  }

  function updateLetterNav(day) {
    const readable = letterState.readable;
    const index = readable.indexOf(day);
    const hasNav = readable.length > 1;

    els.letterNav.hidden = !hasNav;
    if (!hasNav) return;

    els.letterCount.textContent = `${pad2(day)} / ${TOTAL}`;
    els.prevLetter.disabled = index <= 0;
    els.nextLetter.disabled = index < 0 || index >= readable.length - 1;
  }

  function scrollLetterTop() {
    if (!els.letter) return;
    els.letter.scrollTo({ top: 0, behavior: "auto" });
  }

  function spawnConfetti(host, count = 58, options = {}) {
    if (!host || REDUCED.matches || count <= 0) return;

    const colors =
      options.colors ||
      ["#c9a45f", "#e6d3a3", "#7c2f33", "#3f5c4c", "#f1e7d2", "#b9d4cf"];
    host.replaceChildren();
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const bit = document.createElement("span");
      const star = options.stars && i % 5 === 0;
      bit.className = star ? "confetti-bit confetti-bit--star" : "confetti-bit";
      bit.style.setProperty("--cx", `${(Math.random() * 100).toFixed(2)}%`);
      bit.style.setProperty("--cs", `${(4 + Math.random() * (star ? 7 : 5)).toFixed(1)}px`);
      bit.style.setProperty("--ch", `${(6 + Math.random() * 7).toFixed(1)}px`);
      bit.style.setProperty("--cc", colors[i % colors.length]);
      bit.style.setProperty("--cd", `${(3.1 + Math.random() * 2.1).toFixed(2)}s`);
      bit.style.setProperty("--cdelay", `${(Math.random() * (options.delay ?? 0.6)).toFixed(2)}s`);
      bit.style.setProperty("--cdx", `${((Math.random() - 0.5) * 180).toFixed(0)}px`);
      bit.style.setProperty("--crot", `${Math.round(360 + Math.random() * 900)}deg`);
      fragment.appendChild(bit);
    }

    host.appendChild(fragment);
    if (host === els.letterConfetti) {
      window.clearTimeout(letterConfettiTimeout);
      letterConfettiTimeout = window.setTimeout(() => host.replaceChildren(), 6200);
    } else if (host === els.couponConfetti) {
      window.clearTimeout(couponConfettiTimeout);
      couponConfettiTimeout = window.setTimeout(() => host.replaceChildren(), 6200);
    }
  }

  function confettiBurst() {
    spawnConfetti(els.letterConfetti);
  }

  /* ----------------------------------------------------------
     El cupón
     ---------------------------------------------------------- */
  const Coupon = {
    trigger: null,
    timers: [],
    closing: false,
    revealed: false,

    clearTimers() {
      this.timers.forEach((id) => window.clearTimeout(id));
      this.timers = [];
    },

    fill(day, coupon) {
      const serial = coupon.serial || `Nº ${pad2(day)}`;
      const date = coupon.date || `Diciembre ${YEAR}`;
      const yearMatch = String(date).match(/\d{4}/);
      const shortDate = `${String(date).slice(0, 3).toUpperCase()} ${yearMatch ? yearMatch[0] : YEAR}`;
      const name = coupon.to || NAME;

      if (els.couponKicker) els.couponKicker.textContent = coupon.kicker || "Vale por";
      if (els.couponTitle) els.couponTitle.textContent = coupon.title || "Lo que tú quieras";
      if (els.couponDays) els.couponDays.textContent = coupon.days || "3";
      if (els.couponDaysLabel) {
        els.couponDaysLabel.textContent = coupon.daysLabel || "días";
      }
      if (els.couponLead) {
        els.couponLead.textContent =
          coupon.lead ||
          "Para pedirme lo que quieras durante tres días. Tú decides cuándo empiezan.";
      }
      if (els.couponTo) els.couponTo.textContent = name;
      if (els.couponSignature) {
        els.couponSignature.textContent =
          coupon.signature || CONFIG.signature || "Con cariño";
      }
      if (els.couponFine) {
        els.couponFine.textContent = coupon.fine || "Sin preguntas. Sin prisa.";
      }
      if (els.couponFoot) els.couponFoot.textContent = `${serial} · ${date}`;
      if (els.couponSerial) els.couponSerial.textContent = serial;
      if (els.couponStubSerial) els.couponStubSerial.textContent = serial;
      if (els.couponStubDate) els.couponStubDate.textContent = shortDate;
      if (els.couponEnvelopeName) els.couponEnvelopeName.textContent = name;
      if (els.couponDays) {
        els.couponDays.parentElement.setAttribute(
          "aria-label",
          `Durante ${coupon.days || "tres"} ${coupon.daysLabel || "días"}`
        );
      }
    },

    buildDust() {
      if (!els.couponDust || els.couponDust.childElementCount) return;
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < 20; i += 1) {
        const dot = document.createElement("span");
        dot.className = "coupon-dust";
        dot.style.setProperty("--dx", `${(Math.random() * 100).toFixed(1)}%`);
        dot.style.setProperty("--ds", `${(1.4 + Math.random() * 2.8).toFixed(1)}px`);
        dot.style.setProperty("--dd", `${(6 + Math.random() * 6).toFixed(1)}s`);
        dot.style.setProperty("--ddelay", `${(-Math.random() * 9).toFixed(1)}s`);
        dot.style.setProperty("--ddrift", `${((Math.random() - 0.5) * 90).toFixed(0)}px`);
        fragment.appendChild(dot);
      }
      els.couponDust.appendChild(fragment);
    },

    setAudioState(muted) {
      if (!els.couponAudio) return;
      els.couponAudio.classList.toggle("is-muted", muted);
      els.couponAudio.setAttribute("aria-pressed", muted ? "false" : "true");
      els.couponAudio.setAttribute(
        "aria-label",
        muted ? "Activar la música" : "Silenciar la música"
      );
    },

    open(day, letter, trigger) {
      if (!els.couponDialog || !letter || !letter.coupon) return;
      if (els.couponDialog.open) return;

      this.clearTimers();
      this.trigger = trigger || document.activeElement;
      this.closing = false;
      this.revealed = false;
      this.fill(day, letter.coupon);

      els.couponDialog.classList.remove("is-revealed", "is-closing");
      els.couponCard.setAttribute("aria-hidden", "true");
      els.couponActions.hidden = true;
      els.couponConfetti.replaceChildren();
      els.couponStatus.textContent = "Abriendo tu regalo…";
      if (els.couponAudio) {
        els.couponAudio.hidden = false;
        this.setAudioState(false);
      }
      this.buildDust();

      els.couponDialog.showModal();
      els.couponClose.focus({ preventScroll: true });
      spawnConfetti(els.couponConfetti, REDUCED.matches ? 0 : 26, {
        stars: true,
        delay: 0.4,
        colors: ["#d6b36a", "#f3e5c2", "#8b3a3f", "#40604f", "#d9e6df"]
      });

      const suspense = REDUCED.matches ? 0 : 2600;
      GiftMusic.start(suspense / 1000).then((ok) => {
        if (!els.couponDialog.open) return;
        if (els.couponAudio) els.couponAudio.hidden = !ok;
      });
      this.timers.push(window.setTimeout(() => this.reveal(), suspense));
    },

    reveal() {
      if (!els.couponDialog || !els.couponDialog.open || this.revealed) return;
      this.revealed = true;
      els.couponDialog.classList.add("is-revealed");
      els.couponCard.setAttribute("aria-hidden", "false");
      els.couponActions.hidden = false;

      spawnConfetti(els.couponConfetti, REDUCED.matches ? 0 : 84, {
        stars: true,
        delay: 0.65,
        colors: ["#d6b36a", "#f3e5c2", "#8b3a3f", "#40604f", "#d9e6df", "#f7efdb"]
      });

      const title = els.couponTitle ? els.couponTitle.textContent.trim() : "tu cupón";
      const days = els.couponDays ? els.couponDays.textContent.trim() : "3";
      const unit = els.couponDaysLabel ? els.couponDaysLabel.textContent.trim() : "días";
      els.couponStatus.textContent = `Tu cupón: ${title} durante ${days} ${unit}. Tú decides cuándo empiezan.`;

      this.timers.push(
        window.setTimeout(
          () => {
            if (els.couponDialog.open) {
              els.couponTitle.focus({ preventScroll: true });
            }
          },
          REDUCED.matches ? 60 : 1250
        )
      );
    },

    toggleAudio() {
      if (!els.couponAudio || els.couponAudio.hidden) return;
      if (!GiftMusic.active) {
        GiftMusic.start(0.1).then((ok) => {
          if (!els.couponDialog.open) return;
          if (!ok) {
            els.couponAudio.hidden = true;
            return;
          }
          this.setAudioState(false);
        });
        this.setAudioState(false);
        return;
      }
      const muted = !GiftMusic.muted;
      GiftMusic.setMuted(muted);
      this.setAudioState(muted);
    },

    close() {
      if (!els.couponDialog || !els.couponDialog.open || this.closing) return;
      this.closing = true;
      this.clearTimers();
      GiftMusic.stop(0.35);
      els.couponDialog.classList.add("is-closing");
      this.timers.push(
        window.setTimeout(() => {
          if (els.couponDialog.open) els.couponDialog.close();
        }, 250)
      );
    },

    onClosed() {
      this.clearTimers();
      GiftMusic.stop(0.1);
      if (els.couponDialog) {
        els.couponDialog.classList.remove("is-revealed", "is-closing");
      }
      if (els.couponCard) els.couponCard.setAttribute("aria-hidden", "true");
      if (els.couponActions) els.couponActions.hidden = true;
      if (els.couponConfetti) els.couponConfetti.replaceChildren();
      if (els.couponStatus) els.couponStatus.textContent = "";
      if (els.couponAudio) {
        els.couponAudio.hidden = false;
        this.setAudioState(false);
      }
      this.closing = false;
      this.revealed = false;

      const trigger = this.trigger;
      this.trigger = null;
      if (trigger && document.contains(trigger) && els.dialog && els.dialog.open) {
        trigger.focus({ preventScroll: true });
      }
    }
  };

  /* ----------------------------------------------------------
     La carta en PDF
     ---------------------------------------------------------- */
  const PdfLetter = {
    trigger: null,
    file: "",

    open(day, pdf, trigger) {
      if (!els.pdfDialog || !pdf || !pdf.file) return;
      if (els.pdfDialog.open) return;

      this.trigger = trigger || document.activeElement;
      this.file = pdf.file;

      if (els.pdfEyebrow) {
        els.pdfEyebrow.textContent = `Ventana ${pad2(day)} · ${dateLabel(day)}`;
      }
      if (els.pdfDialogTitle) {
        els.pdfDialogTitle.textContent = pdf.title || "Carta para Aroha";
      }
      if (els.pdfDownload) {
        els.pdfDownload.href = pdf.file;
        els.pdfDownload.hidden = false;
      }
      if (els.pdfFrame) {
        els.pdfFrame.title = `Carta del ${dateLabel(day)} en PDF`;
        els.pdfFrame.hidden = false;
        els.pdfFrame.src = "about:blank";
      }
      if (els.pdfMissing) els.pdfMissing.hidden = true;
      if (els.pdfLoading) els.pdfLoading.hidden = false;

      els.pdfDialog.showModal();
      if (els.pdfClose) els.pdfClose.focus({ preventScroll: true });

      this.check();
    },

    async check() {
      const file = this.file;
      if (!file) return;

      let exists = false;
      try {
        const response = await fetch(file, { method: "HEAD", cache: "no-store" });
        exists = response.ok;
      } catch (error) {
        exists = false;
      }

      if (!els.pdfDialog.open || this.file !== file) return;
      if (els.pdfLoading) els.pdfLoading.hidden = true;

      if (!exists) {
        if (els.pdfFrame) {
          els.pdfFrame.src = "about:blank";
          els.pdfFrame.hidden = true;
        }
        if (els.pdfMissing) els.pdfMissing.hidden = false;
        if (els.pdfDownload) els.pdfDownload.hidden = true;
        return;
      }

      if (els.pdfMissing) els.pdfMissing.hidden = true;
      if (els.pdfDownload) els.pdfDownload.hidden = false;
      if (els.pdfFrame) {
        els.pdfFrame.hidden = false;
        els.pdfFrame.src = file;
      }
    },

    close() {
      if (els.pdfDialog && els.pdfDialog.open) els.pdfDialog.close();
    },

    onClosed() {
      if (els.pdfFrame) {
        els.pdfFrame.src = "about:blank";
        els.pdfFrame.hidden = false;
      }
      if (els.pdfMissing) els.pdfMissing.hidden = true;
      if (els.pdfLoading) els.pdfLoading.hidden = true;
      if (els.pdfDownload) els.pdfDownload.hidden = false;

      this.file = "";
      const trigger = this.trigger;
      this.trigger = null;
      if (trigger && document.contains(trigger) && els.dialog && els.dialog.open) {
        trigger.focus({ preventScroll: true });
      }
    }
  };

  function openLetter(day, trigger, options = {}) {
    if (!els.dialog || !LETTERS.length) return;
    if (els.dialog.open) return;

    letterState.day = day;
    letterState.trigger = trigger || document.activeElement;
    letterState.readable = readableDays();
    if (!letterState.readable.includes(day)) {
      letterState.readable = letterState.readable.concat(day).sort((a, b) => a - b);
    }

    fillLetter(day);
    updateLetterNav(day);
    closingLetter = false;
    els.dialog.classList.remove("is-closing");

    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    document.body.classList.add("is-locked-scroll");

    els.dialog.showModal();
    els.letterTitle.setAttribute("tabindex", "-1");

    window.requestAnimationFrame(() => {
      els.letterTitle.focus({ preventScroll: true });
      scrollLetterTop();
    });

    if (!options.silent) Sound.paper();
    if (day === TOTAL) {
      confettiBurst();
      if (!options.silent) Sound.chime(TOTAL);
    }
  }

  function closeLetter() {
    if (!els.dialog || !els.dialog.open || closingLetter) return;
    closingLetter = true;
    LetterAudio.pause();
    if (window.AROHA_NOTES_GIFT) window.AROHA_NOTES_GIFT.close(false);
    if (window.AROHA_POCKET_OS) window.AROHA_POCKET_OS.close(false);
    if (window.AROHA_RADIO_GIFT) window.AROHA_RADIO_GIFT.close(false);
    if (window.AROHA_POSTCARDS_GIFT) window.AROHA_POSTCARDS_GIFT.close(false);
    if (window.AROHA_HUG_GIFT) window.AROHA_HUG_GIFT.close(false);
    if (els.pdfDialog && els.pdfDialog.open) {
      els.pdfDialog.close();
    }
    if (els.couponDialog && els.couponDialog.open) {
      els.couponDialog.close();
    }
    els.dialog.classList.add("is-closing");

    window.setTimeout(() => {
      if (!els.dialog.open) return;
      els.dialog.close();
    }, 170);
  }

  function onDialogClosed() {
    window.AROHA_WORKSHOP?.close();
    LetterAudio.pause();
    if (window.AROHA_NOTES_GIFT) window.AROHA_NOTES_GIFT.close(false);
    if (window.AROHA_POCKET_OS) window.AROHA_POCKET_OS.close(false);
    if (window.AROHA_RADIO_GIFT) window.AROHA_RADIO_GIFT.close(false);
    if (window.AROHA_POSTCARDS_GIFT) window.AROHA_POSTCARDS_GIFT.close(false);
    if (window.AROHA_HUG_GIFT) window.AROHA_HUG_GIFT.close(false);
    document.body.classList.remove("is-locked-scroll");
    document.body.style.paddingRight = "";
    els.dialog.classList.remove("is-closing");
    els.letterConfetti.replaceChildren();
    closingLetter = false;

    const trigger = letterState.trigger;
    if (trigger && document.contains(trigger)) {
      trigger.focus({ preventScroll: true });
    }
  }

  function navigateLetter(direction) {
    const readable = letterState.readable;
    const index = readable.indexOf(letterState.day);
    const nextDay = readable[index + direction];
    if (!nextDay) return;
    letterState.day = nextDay;
    fillLetter(nextDay);
    updateLetterNav(nextDay);
    scrollLetterTop();
    Sound.paper();
    if (nextDay === TOTAL) confettiBurst();
  }

  /* ----------------------------------------------------------
     Abrir una puerta
     ---------------------------------------------------------- */
  const openingDoors = new Set();
  const previewOpened = new Set();

  function shakeDoor(button) {
    button.classList.remove("is-shaking");
    void button.offsetWidth;
    button.classList.add("is-shaking");
    window.setTimeout(() => button.classList.remove("is-shaking"), 540);
  }

  function activateDoor(day, button) {
    if (!button || openingDoors.has(day)) return;
    if (els.dialog && els.dialog.open) return;

    const unlocked = state.preview || isUnlocked(day);
    if (!unlocked) {
      shakeDoor(button);
      Sound.tone(174.61, 0, 0.22, 0.035, "sine");
      showToast(
        "Todavía no, con calma",
        `Esta ventana se abre el ${dateLabel(day)} a las ${pad2(UNLOCK_HOUR)}:${pad2(UNLOCK_MINUTE)}.`
      );
      announce(`Ventana ${day} bloqueada. Se abre el ${dateLabel(day)}.`);
      return;
    }

    const alreadyOpened =
      isOpened(day) || (state.preview && previewOpened.has(day));

    if (alreadyOpened) {
      openLetter(day, button);
      return;
    }

    openingDoors.add(day);
    const ms = now();

    if (state.preview) previewOpened.add(day);
    else {
      state.opened.push(day);
      state.opened = Array.from(new Set(state.opened)).sort((a, b) => a - b);
      saveOpened();
    }

    button.classList.add("is-opening", "is-open");
    Sound.chime(day);
    refreshDoors();
    renderStatus();
    announce(
      `Ventana ${day} abierta. ${(LETTERS[day - 1] && LETTERS[day - 1].title) || ""}`.trim()
    );

    maybeNotifyOpen(day, ms);
    if (day === TOTAL) maybeNotifyComplete();

    window.setTimeout(() => {
      button.classList.remove("is-opening");
      openingDoors.delete(day);
    }, 1200);

    window.setTimeout(() => {
      if (!els.dialog || els.dialog.open) return;
      openLetter(day, button, { silent: true });
    }, 300);
  }

  /* ----------------------------------------------------------
     Reloj: tick, cambio de día, desbloqueos
     ---------------------------------------------------------- */
  function focusDoorAt(index) {
    const buttons = $$(".door", els.doors);
    if (!buttons.length) return;
    const safeIndex = clamp(index, 0, buttons.length - 1);
    const target = buttons[safeIndex];
    for (const button of buttons) button.tabIndex = -1;
    target.tabIndex = 0;
    target.focus({ preventScroll: false });
  }

  function onDoorKeydown(event) {
    const door = event.target.closest && event.target.closest(".door");
    if (!door || !els.doors.contains(door)) return;

    const buttons = $$(".door", els.doors);
    const index = buttons.indexOf(door);
    if (index < 0) return;

    const styles = window.getComputedStyle(els.doors);
    const columns = Math.max(1, styles.gridTemplateColumns.split(" ").filter(Boolean).length);
    let next = null;

    switch (event.key) {
      case "ArrowRight":
        next = index + 1;
        break;
      case "ArrowLeft":
        next = index - 1;
        break;
      case "ArrowDown":
        next = index + columns;
        break;
      case "ArrowUp":
        next = index - columns;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = buttons.length - 1;
        break;
      default:
        return;
    }

    if (next === null) return;
    event.preventDefault();
    focusDoorAt(next);
  }

  function handleDayChange(ms) {
    const key = dateKeyOf(zonedParts(ms));
    if (!state.lastDateKey) {
      state.lastDateKey = key;
      return;
    }
    if (key === state.lastDateKey) return;

    state.lastDateKey = key;
    refreshDoors();
    renderStatus();

    const day = calendarDay(ms);
    if (!day || state.preview) return;

    if (isUnlocked(day) && !isOpened(day)) {
      showToast(
        "Se ha encendido una ventana",
        `La ventana ${day} ya te espera. Ábrela cuando quieras.`,
        6000
      );
      announce(`Nueva ventana disponible: ${dateLabel(day)}.`);
      Sound.chime(day);
    }
  }

  function tick() {
    const ms = now();
    tickTimer(ms);
    handleDayChange(ms);

    if (statusTarget && ms >= statusTarget) {
      statusTarget = null;
      refreshDoors();
      renderStatus();
    }
  }

  /* ----------------------------------------------------------
     Modo creador
     ---------------------------------------------------------- */
  function previewLink() {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("preview", String(CONFIG.previewKey || ""));
    return url.toString();
  }

  async function copyPreviewLink() {
    const link = previewLink();
    try {
      await navigator.clipboard.writeText(link);
      showToast("Enlace copiado", "Ábrelo tú para revisar el calendario completo.");
    } catch (error) {
      window.prompt("Copia este enlace de creador:", link);
    }
  }

  function resetProgress() {
    if (!window.confirm("¿Vaciar el progreso guardado en este navegador? Las cartas seguirán aquí.")) {
      return;
    }
    store.remove(KEYS.opened);
    store.remove(KEYS.notified);
    state.opened = [];
    state.notified = { year: YEAR, visit: "", open: [], complete: false };
    previewOpened.clear();
    refreshDoors();
    renderStatus();
    showToast("Progreso reiniciado", "Las ventanas vuelven a estar como el primer día.");
  }

  function setupCreatorBar() {
    if (!state.preview || !els.creatorBar) return;
    els.creatorBar.hidden = false;

    const status = webhookStatus();
    els.creatorStatusText.textContent =
      status === "ready"
        ? "Webhook listo"
        : status === "invalid"
          ? "Webhook inválido"
          : "Sin webhook";
    els.creatorDot.classList.toggle("is-off", status !== "ready");

    els.testWebhook.addEventListener("click", sendTest);
    els.copyLink.addEventListener("click", copyPreviewLink);
    els.resetProgress.addEventListener("click", resetProgress);
  }

  /* ----------------------------------------------------------
     Aplicar configuración
     ---------------------------------------------------------- */
  function applyConfig() {
    const nameEl = $("#kickerName");
    if (nameEl) nameEl.textContent = NAME;
    const numberEl = $("#titleNumber");
    if (numberEl) numberEl.textContent = String(CONFIG.titleNumber || "24");
    const textEl = $("#titleText");
    if (textEl) textEl.textContent = String(CONFIG.titleText || "días");
    const accentEl = $("#titleAccent");
    if (accentEl) accentEl.textContent = String(CONFIG.titleAccent || "de luz");
    const ledeEl = $("#lede");
    if (ledeEl && CONFIG.subtitle) ledeEl.textContent = CONFIG.subtitle;
    const dateEl = $("#dateLine");
    if (dateEl) {
      dateEl.textContent =
        CONFIG.dateLabel && String(CONFIG.dateLabel).includes(String(YEAR))
          ? CONFIG.dateLabel
          : `${monthName.toUpperCase()} 01 — 24 · ${YEAR}`;
    }
    document.title = `Para ${NAME} · ${CONFIG.titleNumber || "24"} ${CONFIG.titleText || "días"} ${CONFIG.titleAccent || "de luz"}`;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        `Un calendario de adviento hecho a mano para ${NAME}. Una ventana cada día hasta Nochebuena.`
      );
    }
  }

  function setupEvents() {
    if (els.soundToggle) els.soundToggle.addEventListener("click", toggleSound);
    if (els.toastClose) els.toastClose.addEventListener("click", hideToast);
    if (els.doors) els.doors.addEventListener("keydown", onDoorKeydown);

    if (els.statusCta) {
      els.statusCta.addEventListener("click", () => {
        const day = Number(els.statusCta.dataset.day);
        if (!day) return;
        const button = $(`.door[data-day="${day}"]`, els.doors);
        activateDoor(day, button);
      });
    }

    if (els.dialog) {
      els.dialog.addEventListener("close", onDialogClosed);
      els.dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        // Si el visor PDF está encima, Escape cierra solo el visor.
        if (els.pdfDialog && els.pdfDialog.open) return;
        if (window.AROHA_NOTES_GIFT && window.AROHA_NOTES_GIFT.isOpen()) return;
        if (window.AROHA_POCKET_OS && window.AROHA_POCKET_OS.isOpen()) return;
        if (window.AROHA_RADIO_GIFT && window.AROHA_RADIO_GIFT.isOpen()) return;
        if (window.AROHA_POSTCARDS_GIFT && window.AROHA_POSTCARDS_GIFT.isOpen()) return;
        if (window.AROHA_HUG_GIFT && window.AROHA_HUG_GIFT.isOpen()) return;
        closeLetter();
      });
      els.dialog.addEventListener("click", (event) => {
        if (event.target === els.dialog) closeLetter();
      });
      els.dialog.addEventListener("keydown", (event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;

        // El <dialog> nativo deja el foco en el título (tabindex="-1").
        // Atrapamos Tab aquí para que el primer tabulador caiga en el
        // botón de cerrar en vez de perderse por la barra del navegador.
        if (event.key === "Tab") {
          const focusables = $$(
            'button:not([disabled]), [href], audio[controls], summary, input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
            els.dialog
          ).filter(
            (el) =>
              !el.hidden &&
              el.getAttribute("aria-hidden") !== "true" &&
              el.getClientRects().length > 0
          );

          if (!focusables.length) {
            event.preventDefault();
            return;
          }

          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          const active = document.activeElement;

          if (!els.dialog.contains(active) || !focusables.includes(active)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
            return;
          }

          if (!event.shiftKey && active === last) {
            event.preventDefault();
            first.focus();
          } else if (event.shiftKey && active === first) {
            event.preventDefault();
            last.focus();
          }
          return;
        }

        // Las flechas dentro del reproductor controlan el audio, no cambian de carta.
        if (event.target.closest("audio, input, select, textarea, summary")) return;
        if (els.letterNav.hidden) return;
        if (event.key === "ArrowRight") {
          event.preventDefault();
          navigateLetter(1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          navigateLetter(-1);
        }
      });
    }

    if (els.letterClose) els.letterClose.addEventListener("click", closeLetter);
    if (els.prevLetter) els.prevLetter.addEventListener("click", () => navigateLetter(-1));
    if (els.nextLetter) els.nextLetter.addEventListener("click", () => navigateLetter(1));

    if (els.letterAudioPlayer) {
      els.letterAudioPlayer.addEventListener("error", () => LetterAudio.onError());
    }

    if (els.couponOpen) {
      els.couponOpen.addEventListener("click", () => {
        const letter = LETTERS[letterState.day - 1];
        if (letter && letter.coupon) {
          Coupon.open(letterState.day, letter, els.couponOpen);
        }
      });
    }

    if (els.couponDialog) {
      els.couponDialog.addEventListener("close", () => Coupon.onClosed());
      els.couponDialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        Coupon.close();
      });
      els.couponDialog.addEventListener("click", (event) => {
        if (event.target === els.couponScene) Coupon.close();
      });
      els.couponDialog.addEventListener("keydown", (event) => {
        if (event.key !== "Tab" || event.altKey || event.metaKey || event.ctrlKey) return;
        const focusables = $$(
          'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          els.couponDialog
        ).filter(
          (el) =>
            !el.hidden &&
            el.getAttribute("aria-hidden") !== "true" &&
            el.getClientRects().length > 0
        );
        if (!focusables.length) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (!els.couponDialog.contains(active) || !focusables.includes(active)) {
          if (!els.couponDialog.contains(active)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          }
          return;
        }
        if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        }
      });
    }
    if (els.couponClose) {
      els.couponClose.addEventListener("click", () => Coupon.close());
    }
    if (els.couponDone) {
      els.couponDone.addEventListener("click", () => Coupon.close());
    }
    if (els.couponAudio) {
      els.couponAudio.addEventListener("click", () => Coupon.toggleAudio());
    }

    if (els.pdfOpen) {
      els.pdfOpen.addEventListener("click", () => {
        const letter = LETTERS[letterState.day - 1];
        if (letter && letter.pdf) {
          PdfLetter.open(letterState.day, letter.pdf, els.pdfOpen);
        }
      });
    }

    if (els.pdfDialog) {
      els.pdfDialog.addEventListener("close", () => PdfLetter.onClosed());
      els.pdfDialog.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || event.altKey || event.metaKey || event.ctrlKey) {
          return;
        }
        // Cerramos el visor nosotros para que Escape no alcance a la carta.
        event.preventDefault();
        event.stopPropagation();
        PdfLetter.close();
      });
      els.pdfDialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        event.stopPropagation();
        // Cerramos en el siguiente tick para que el diálogo de la carta
        // vea que el visor sigue abierto y no se cierre también.
        window.setTimeout(() => PdfLetter.close(), 0);
      });
      els.pdfDialog.addEventListener("click", (event) => {
        if (event.target === els.pdfScene) PdfLetter.close();
      });
      els.pdfDialog.addEventListener("keydown", (event) => {
        if (event.key !== "Tab" || event.altKey || event.metaKey || event.ctrlKey) return;
        const focusables = $$(
          'button:not([disabled]), [href], iframe, [tabindex]:not([tabindex="-1"])',
          els.pdfDialog
        ).filter(
          (el) =>
            !el.hidden &&
            el.getAttribute("aria-hidden") !== "true" &&
            el.getClientRects().length > 0
        );
        if (!focusables.length) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (!els.pdfDialog.contains(active)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
          return;
        }
        if (!focusables.includes(active)) return;
        if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        }
      });
    }
    if (els.pdfClose) {
      els.pdfClose.addEventListener("click", () => PdfLetter.close());
    }
    if (els.pdfDone) {
      els.pdfDone.addEventListener("click", () => PdfLetter.close());
    }

    window.addEventListener("storage", (event) => {
      if (!event.key) return;
      if (event.key === KEYS.opened || event.key === KEYS.notified) {
        loadState();
        refreshDoors();
        renderStatus();
      }
    });

    window.addEventListener("online", () => flushQueue());

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        LetterAudio.pause();
        return;
      }
      tick();
      if (document.visibilityState === "visible") {
        const cached = store.get(KEYS.clock, null);
        if (!cached || Date.now() - cached.at > 12 * 60 * 1000) {
          syncClock().then(() => {
            refreshDoors();
            renderStatus();
          });
        }
      }
    });

    const resumeAudio = () => {
      if (!Sound.enabled) return;
      if (!Sound.ctx) {
        Sound.setEnabled(true).then(refreshSoundButton).catch(() => {});
      } else if (Sound.ctx.state === "suspended") {
        Sound.ctx.resume().catch(() => {});
      }
      window.removeEventListener("pointerdown", resumeAudio);
      window.removeEventListener("keydown", resumeAudio);
    };
    window.addEventListener("pointerdown", resumeAudio);
    window.addEventListener("keydown", resumeAudio);
  }

  /* ----------------------------------------------------------
     Arranque
     ---------------------------------------------------------- */
  async function init() {
    const params = new URLSearchParams(window.location.search);
    const previewKey = params.get("preview");
    state.preview = Boolean(previewKey && String(CONFIG.previewKey || "") === previewKey);

    const update = $("#calendarUpdate");
    const updateKey = update ? `aroha.update.${update.dataset.day}` : "";
    const showUpdate = update && !state.preview && !store.get(updateKey, false);
    if (showUpdate) {
      update.showModal();
      update.addEventListener("cancel", (event) => event.preventDefault());
      await new Promise((resolve) => {
        update.addEventListener("submit", (event) => {
          event.preventDefault();
          store.set(updateKey, true);
          update.close();
          resolve();
        }, { once: true });
      });
    }
    update?.remove();

    cacheElements();
    applyConfig();
    loadState();
    buildSky();
    buildDoors();
    refreshDoors();
    renderStatus();

    Snow.init();

    const storedSound = store.get(KEYS.sound, false);
    Sound.enabled = storedSound === true;
    refreshSoundButton();

    setupEvents();
    setupCreatorBar();

    if (showUpdate) {
      const title = $("#pageTitle");
      title?.setAttribute("tabindex", "-1");
      title?.focus({ preventScroll: true });
    }

    state.lastDateKey = dateKeyOf(zonedParts(now()));

    // La interfaz ya es usable con la hora local; afinar después.
    syncClock()
      .then(() => {
        refreshDoors();
        renderStatus();
        if (!state.preview) {
          maybeNotifyVisit();
          maybeNotifyComplete();
          flushQueue();
        }
      })
      .catch(() => {});

    window.setInterval(tick, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
