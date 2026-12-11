/* Ventana 11 · Un abrazo a distancia. */
(() => {
  const $ = (id) => document.getElementById(id);
  const dialog = $("hugGift");
  if (!dialog) return;

  const launch = $("hugLaunch");
  const heart = $("hugHeart");
  const hint = $("hugHint");
  const progress = $("hugProgress");
  const status = $("hugStatus");
  const reveal = $("hugReveal");
  const message = $("hugMessage");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const total = progress.children.length;

  let gift = null;
  let beats = 0;
  let pulse = null;

  function reset() {
    beats = 0;
    pulse?.cancel();
    heart.disabled = false;
    hint.hidden = false;
    reveal.hidden = true;
    status.textContent = "";
    dialog.classList.remove("hug-gift--revealed");
    for (const dot of progress.children) dot.classList.remove("is-lit");
  }

  function close(restoreFocus = true) {
    if (!dialog.open) return;
    pulse?.cancel();
    dialog.close();
    if (restoreFocus && $("letterDialog").open) launch.focus({ preventScroll: true });
  }

  launch.addEventListener("click", () => {
    if (!gift || dialog.open || !$("letterDialog").open) return;
    reset();
    message.textContent = gift.message;
    dialog.showModal();
    dialog.scrollTop = 0;
    $("hugTitle").focus({ preventScroll: true });
  });

  heart.addEventListener("click", () => {
    progress.children[beats].classList.add("is-lit");
    beats += 1;
    if (!reducedMotion.matches) {
      pulse?.cancel();
      pulse = heart.animate([
        { transform: "scale(1)" },
        { transform: "scale(1.13)", offset: .24 },
        { transform: "scale(1.02)", offset: .48 },
        { transform: "scale(1.07)", offset: .64 },
        { transform: "scale(1)" }
      ], { duration: 480, easing: "ease-out" });
    }

    if (beats < total) {
      status.textContent = `${beats} de ${total} latidos.`;
      return;
    }
    heart.disabled = true;
    hint.hidden = true;
    reveal.hidden = false;
    dialog.classList.add("hug-gift--revealed");
    message.focus();
  });

  $("hugReplay").addEventListener("click", () => {
    reset();
    heart.focus();
  });
  $("hugClose").addEventListener("click", () => close());
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });

  window.AROHA_HUG_GIFT = {
    configure(value) {
      if (dialog.open) close(false);
      gift = value?.message ? value : null;
      $("letterHug").hidden = !gift;
    },
    close,
    isOpen: () => dialog.open
  };
})();
