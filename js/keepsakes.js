(() => {
  const photo = document.getElementById("photoNote");
  const flip = document.getElementById("photoNoteFlip");
  const front = document.getElementById("photoNoteFront");
  const back = document.getElementById("photoNoteBack");
  const image = document.getElementById("photoNoteImage");
  const caption = document.getElementById("photoNoteCaption");
  const message = document.getElementById("photoNoteMessage");
  const movie = document.getElementById("movieNight");
  const options = document.getElementById("movieNightOptions");
  const reply = document.getElementById("movieNightReply");

  function showBack(open) {
    front.hidden = open;
    back.hidden = !open;
    flip.textContent = open ? "Volver a la foto" : "Dale la vuelta";
    flip.setAttribute("aria-expanded", String(open));
  }

  flip.addEventListener("click", () => {
    const open = back.hidden;
    showBack(open);
    if (open) message.focus();
  });

  window.AROHA_KEEPSAKES = {
    configure(photoNote, movieNight) {
      photo.hidden = !photoNote;
      if (photoNote) {
        image.src = photoNote.file;
        image.alt = photoNote.alt;
        caption.textContent = photoNote.caption;
        message.textContent = photoNote.message;
        showBack(false);
      }

      movie.hidden = !movieNight;
      options.replaceChildren();
      reply.textContent = "";
      movieNight?.choices.forEach((choice) => {
        const label = document.createElement("label");
        label.className = "keepsake-button";
        const input = document.createElement("input");
        input.className = "sr-only";
        input.type = "radio";
        input.name = "movie-night-choice";
        input.addEventListener("change", () => { reply.textContent = choice.reply; });
        label.append(input, choice.label);
        options.append(label);
      });
    }
  };
})();
