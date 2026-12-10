/* Ventana 10 · Postales para un día juntos. */
(() => {
  const $ = (id) => document.getElementById(id);
  const dialog = $("postcardsGift");
  if (!dialog) return;

  const launch = $("postcardsLaunch");
  const list = $("postcardsList");
  const last = $("postcardsLast");
  const readLast = $("postcardsReadLast");
  const note = $("postcardsNote");
  const photo = $("postcardsPhoto");
  const image = $("postcardsImage");
  const hint = $("postcardsHint");
  const status = $("postcardsStatus");
  const storageKey = "aroha.postcards.v1";
  let gift = null;
  let preview = false;
  let seen = new Set();
  let read = false;

  function restore() {
    if (preview) return;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!Array.isArray(saved?.seen)) return;
      seen = new Set(saved.seen.filter((index) =>
        Number.isInteger(index) && index >= 0 && index < gift.plans.length));
      read = saved.read === true && seen.size === gift.plans.length;
    } catch {
      // The postcards still open when storage is unavailable.
    }
  }

  function save() {
    if (preview) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ seen: [...seen], read }));
    } catch {
      // Keep this session's progress in memory.
    }
  }

  function renderLast() {
    last.hidden = seen.size !== gift.plans.length;
    hint.hidden = !last.hidden;
    readLast.hidden = read;
    note.hidden = !read;
    note.textContent = gift.message;
  }

  function renderPlans() {
    list.replaceChildren(...gift.plans.map((plan, index) => {
      const card = document.createElement("details");
      card.className = "postcard";
      card.classList.toggle("postcard--seen", seen.has(index));

      const summary = document.createElement("summary");
      const title = document.createElement("span");
      title.textContent = plan.title;
      const flip = document.createElement("span");
      flip.className = "postcard__flip";
      flip.textContent = "↻";
      flip.setAttribute("aria-hidden", "true");
      summary.append(title, flip);

      const message = document.createElement("p");
      message.className = "postcard__message";
      message.textContent = plan.message;
      card.append(summary, message);

      card.addEventListener("toggle", () => {
        if (!dialog.open || !card.open || seen.has(index)) return;
        seen.add(index);
        card.classList.add("postcard--seen");
        save();
        renderLast();
        status.textContent = last.hidden
          ? `${seen.size} de ${gift.plans.length} postales abiertas.`
          : "Ya puedes leer el mensaje final.";
      });
      return card;
    }));
  }

  function close(restoreFocus = true) {
    if (!dialog.open) return;
    dialog.close();
    if (restoreFocus && $("letterDialog").open) launch.focus({ preventScroll: true });
  }

  launch.addEventListener("click", () => {
    if (!gift || dialog.open || !$("letterDialog").open) return;
    restore();
    status.textContent = "";
    photo.hidden = !gift.photo;
    if (gift.photo && image.getAttribute("src") !== gift.photo) image.src = gift.photo;
    renderPlans();
    renderLast();
    dialog.showModal();
    dialog.scrollTop = 0;
    $("postcardsTitle").focus({ preventScroll: true });
  });

  $("postcardsClose").addEventListener("click", () => close());
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  image.addEventListener("error", () => { photo.hidden = true; });
  readLast.addEventListener("click", () => {
    if (seen.size !== gift.plans.length) return;
    read = true;
    save();
    renderLast();
    note.focus();
  });

  window.AROHA_POSTCARDS_GIFT = {
    configure(value, previewMode) {
      if (dialog.open) close(false);
      gift = value?.plans?.length ? value : null;
      preview = previewMode;
      $("letterPostcards").hidden = !gift;
    },
    close,
    isOpen: () => dialog.open
  };
})();
