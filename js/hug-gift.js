/* Ventana 11 · Un abrazo a distancia. */
(() => {
  const $ = (id) => document.getElementById(id);
  const dialog = $("hugGift");
  if (!dialog) return;

  const launch = $("hugLaunch");
  const envelope = $("hugEnvelope");
  const message = $("hugMessage");
  let gift = null;

  function close(restoreFocus = true) {
    if (!dialog.open) return;
    dialog.close();
    if (restoreFocus && $("letterDialog").open) launch.focus({ preventScroll: true });
  }

  launch.addEventListener("click", () => {
    if (!gift || dialog.open || !$("letterDialog").open) return;
    envelope.hidden = false;
    message.hidden = true;
    message.textContent = gift.message;
    dialog.showModal();
    dialog.scrollTop = 0;
    $("hugTitle").focus({ preventScroll: true });
  });

  $("hugOpen").addEventListener("click", () => {
    envelope.hidden = true;
    message.hidden = false;
    message.focus();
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
