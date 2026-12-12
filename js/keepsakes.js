(() => {
  const puzzle = document.getElementById("messagePuzzle");
  const hint = document.getElementById("messagePuzzleHint");
  const line = document.getElementById("messagePuzzleLine");
  const pieces = document.getElementById("messagePuzzlePieces");
  const status = document.getElementById("messagePuzzleStatus");
  const note = document.getElementById("messagePuzzleNote");
  const movie = document.getElementById("movieNight");
  const options = document.getElementById("movieNightOptions");
  const reply = document.getElementById("movieNightReply");

  function preparePuzzle(gift) {
    puzzle.hidden = !gift;
    pieces.replaceChildren();
    if (!gift) return;

    hint.textContent = "Toca los trozos en orden.";
    line.textContent = "";
    status.textContent = "";
    note.textContent = gift.note;
    note.hidden = true;
    pieces.hidden = false;
    let next = 0;

    gift.order.forEach((index) => {
      const piece = document.createElement("button");
      piece.type = "button";
      piece.className = "message-puzzle__piece";
      piece.textContent = gift.pieces[index];
      piece.addEventListener("click", () => {
        if (index !== next) {
          status.textContent = "Ese trozo va más adelante.";
          return;
        }

        next += 1;
        status.textContent = "";
        line.textContent = gift.pieces.slice(0, next).join(" ");
        const hadFocus = document.activeElement === piece;
        piece.disabled = true;
        const remaining = pieces.querySelector("button:not(:disabled)");
        if (remaining) {
          if (hadFocus) remaining.focus({ preventScroll: true });
          return;
        }

        hint.textContent = "Para ti, preciosaa.";
        pieces.hidden = true;
        note.hidden = false;
        note.focus();
      });
      pieces.append(piece);
    });
  }

  window.AROHA_KEEPSAKES = {
    configure(messagePuzzle, movieNight) {
      preparePuzzle(messagePuzzle);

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
