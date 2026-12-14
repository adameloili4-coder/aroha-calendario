import { plantGarden } from "./garden.js";
import { makeBracelet } from "./bracelet.js";
import { playArcade } from "./arcade.js";

const gifts = { garden: plantGarden, bracelet: makeBracelet, arcade: playArcade };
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
