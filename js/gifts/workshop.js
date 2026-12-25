import { plantGarden } from "./garden.js";
import { makeBracelet } from "./bracelet.js";
import { playArcade } from "./arcade.js";
import { clearWindow } from "./window.js";
import { serveChocolate } from "./chocolate.js";
import { playPiano } from "./piano.js";
import { takeTrain } from "./train.js";
import { launchFireworks } from "./fireworks.js";
import { makeStar, engraveKey } from "./craft.js";
import { openHome } from "./home.js";

const gifts = {
  garden: plantGarden,
  bracelet: makeBracelet,
  arcade: playArcade,
  windowPane: clearWindow,
  chocolate: serveChocolate,
  piano: playPiano,
  train: takeTrain,
  fireworks: launchFireworks,
  glass: makeStar,
  brass: engraveKey,
  home: openHome
};
let current = null;

function close() {
  current?.abort();
  current = null;
}

function configure(gift, options) {
  close();
  for (const [kind, start] of Object.entries(gifts)) {
    const section = document.getElementById(kind);
    section.hidden = gift?.kind !== kind;
    if (section.hidden) continue;
    current = new AbortController();
    start(section, gift, { ...options, signal: current.signal });
  }
}

window.AROHA_WORKSHOP = { configure, close };
