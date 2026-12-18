import { glow, oval, reduced, shade, surface } from "./art.js";

function whippedCream(ctx) {
  oval(ctx, 0, 3, 75, 73, glow(ctx, 0, 0, 76, "#321309dc", "#361508ab", "#35190600"));
  // Espiral de nata, con cada vuelta más estrecha y más alta.
  for (let i = 0; i < 390; i++) {
    const t = i / 390;
    const angle = t * 19;
    const radius = 56 * (1 - t);
    const x = radius * Math.cos(angle);
    const y = radius * Math.sin(angle) - 8 * t;
    const thickness = (15 + 2.2 * Math.cos(angle * 9)) * Math.min(1, (1 - t) * 11);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    oval(ctx, 0, 0, thickness, 6,
      glow(ctx, -3, -1, thickness + 4, "#fffef1", "#fff6da", "#e7c79e", "#b88b65"));
    ctx.restore();
  }
}

function marshmallows(ctx) {
  const pieces = [[-56, 19, .38], [34, -58, .45], [61, -34, -.29], [-31, 50, -.64], [43, 42, .29], [-32, -35, -.35]];
  for (const [index, [x, y, angle]] of pieces.entries()) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.shadowColor = "#351204a6";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 7;
    const pink = index % 3 === 0;
    ctx.fillStyle = shade(ctx, -16, 16, "#fff9ed", pink ? "#f8c4c0" : "#ffeed8", pink ? "#d99084" : "#ca9970");
    ctx.beginPath();
    ctx.roundRect(-13, -15, 26, 30, 7);
    ctx.fill();
    ctx.shadowColor = "transparent";
    oval(ctx, 0, -10, 12, 5.3, pink ? "#ffe4dc" : "#fffbed");
    ctx.restore();
  }
}

function cinnamon(ctx) {
  // La canela cae por los agujeros de una plantilla con forma de corazón.
  for (let i = 0; i < 1650; i++) {
    const angle = i * 2.39996;
    const radius = .5 + .53 * Math.sin(i * 3.37) ** 2;
    const x = 43 * Math.sin(angle) ** 3;
    const y = -2.65 * (13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle));
    const fleck = i % 3 === 0 ? "#dc8f44d6" : "#8c3916da";
    oval(ctx, x * radius + Math.cos(i), y * radius + Math.sin(4 * i), .9, .65, fleck, angle);
  }
}

export function serveChocolate(section, gift, { signal, sound }) {
  const canvas = section.querySelector("canvas");
  const ctx = surface(canvas);
  const message = section.querySelector('[role="status"]');
  const extras = section.querySelector(".toppings");
  const toppings = [...extras.querySelectorAll("button")];
  const receipt = section.querySelector(".cafe-receipt");
  const bill = section.querySelector("#cafeBill");
  const order = section.querySelector("#cafeOrder");
  const ingredients = [whippedCream, marshmallows, cinnamon];

  function selected() {
    return toppings.filter(button => button.getAttribute("aria-pressed") === "true").map(button => button.textContent);
  }

  function pour() {
    ctx.clearRect(0, 0, 450, 300);
    ctx.save();
    ctx.translate(221, 141);
    ingredients.forEach((draw, i) => {
      if (toppings[i].getAttribute("aria-pressed") === "true") draw(ctx);
    });
    ctx.restore();
    canvas.setAttribute("aria-label", ["Chocolate con churros", ...selected()].join(", "));
  }

  function showBill(show) {
    receipt.hidden = !show;
    extras.hidden = show;
    bill.textContent = show ? "Cambiar el pedido" : "Pedir la cuenta";
    message.textContent = show ? gift.message : "";
    const additions = selected();
    const detail = additions.length ? "\n+ " + additions.join(" · ") : "";
    order.textContent = "2 chocolates calientes" + detail + "\n1 ración de churros";
  }

  toppings.forEach(button => {
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
      pour();
      if (!reduced.matches) canvas.animate([{ opacity: .56 }, { opacity: 1 }], { duration: 240 });
      sound.tick();
    }, { signal });
  });
  bill.addEventListener("click", () => {
    showBill(receipt.hidden);
    sound.paper();
    section.scrollIntoView({ block: "nearest" });
  }, { signal });
  showBill(false);
  pour();
}
