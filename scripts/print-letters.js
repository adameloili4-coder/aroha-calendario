/* Genera cartas PDF con los mismos textos que la web. Solo preparación local:
   node scripts/print-letters.js 6 7
   Necesita Chrome; no se ejecuta en el build de Netlify. */
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const vm = require("node:vm");
const { pathToFileURL } = require("node:url");
const { execFileSync } = require("node:child_process");

const root = path.join(__dirname, "..");
const chrome = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const days = process.argv.slice(2).map(Number);
if (!days.length || days.some((day) => !Number.isInteger(day) || day < 1 || day > 24)) {
  throw new Error("Indica los días: node scripts/print-letters.js 6 7");
}
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "js", "content.js"), "utf8"), context);
const letters = context.window.AROHA_LETTERS;
const escape = (text) => String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const font = (name) => pathToFileURL(path.join(root, "assets", "fonts", name)).href;
const tempRoot = path.join(os.tmpdir(), "opencode");
fs.mkdirSync(tempRoot, { recursive: true });
const temp = fs.mkdtempSync(path.join(tempRoot, "aroha-letters-"));

for (const day of days) {
  const letter = letters[day - 1];
  const notes = letter && letter.notes;
  if (!notes || !notes.download || !/^cartas\/\d{2}\.pdf$/.test(notes.download)) throw new Error(`El día ${day} no tiene una carta imprimible`);
  const single = notes.items.length === 1;
  const sections = notes.items.map((item) => `${single ? "" : `<h2>${escape(item.title)}</h2>`}${item.body.split(/\n\s*\n/).map((text) => `<p>${escape(text)}</p>`).join("")}`).join("");
  const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>${escape(letter.title)} · Para Aroha</title>
<style>
@font-face{font-family:Carta;src:url('${font("cormorant-garamond-normal.woff2")}')}
@font-face{font-family:Firma;src:url('${font("parisienne.woff2")}')}
@font-face{font-family:UI;src:url('${font("outfit.woff2")}')}
@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0}
body{background:#f8f2e7;color:#294233;print-color-adjust:exact;-webkit-print-color-adjust:exact}
main{position:relative;width:210mm;min-height:297mm;padding:${single ? "20mm 25mm 21mm" : "18mm 22mm 20mm"}}
main::before{content:'';position:absolute;inset:10mm;border:0.25mm solid #bca577;pointer-events:none}
header{text-align:center;margin-bottom:${single ? "7mm" : "5mm"}}
.date{margin:0;font:9px UI,sans-serif;letter-spacing:2.5px;text-transform:uppercase;color:#7a6239}
.star{display:block;margin:4mm 0 2mm;font:24px Carta,serif;color:#a78a51}
h1{margin:0;font:400 ${single ? "46" : "41"}px/1.05 Carta,Georgia,serif}
.subtitle{margin:3mm 0 0;font:17px Carta,serif;color:#7a6239}
.body{font:${single ? "19px/1.45" : "17.2px/1.36"} Carta,Georgia,serif}
.body p{margin:0 0 ${single ? "3mm" : "2.5mm"}}
h2{margin:4mm 0 1.8mm;font:500 24px/1.1 Carta,Georgia,serif;color:#725b33;break-after:avoid}
.closing{margin:${single ? "6mm" : "4mm"} 0 0;padding-top:3mm;border-top:0.2mm solid #bda87c80;font:${single ? "20" : "18"}px/1.4 Carta,Georgia,serif;text-align:center}
.signature{margin:3mm 0 0;text-align:center;font:${single ? "31" : "28"}px Firma,cursive;color:#7a6035}
.footer{margin:5mm 0 0;text-align:center;font:8px UI,sans-serif;letter-spacing:2px;color:#7a6239}
</style><main><header><p class="date">${day} de diciembre de 2026 · Para Aroha</p><span class="star">${single ? "✧" : "☾"}</span><h1>${escape(letter.title)}</h1><p class="subtitle">${escape(single ? "Hoy te escribiría menos. Te abrazaría más." : "Aquel diciembre. Hoy. Lo q me gustaría contigo.")}</p></header><div class="body">${sections}</div><p class="closing">${escape(notes.closing || "")}</p><p class="signature">Con todo mi amor</p><p class="footer">${single ? "UNA CARTA · TODAS MIS GANAS DE VERTE" : "UN RATITO PARA NOSOTROS · MI VIDAA"}</p></main></html>`;
  const source = path.join(temp, `${String(day).padStart(2, "0")}.html`);
  fs.writeFileSync(source, html, "utf8");
  const target = path.join(root, notes.download);
  execFileSync(chrome, [
    "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
    "--no-pdf-header-footer", "--allow-file-access-from-files", "--virtual-time-budget=3000",
    `--user-data-dir=${path.join(temp, `profile-${day}`)}`, `--print-to-pdf=${target}`, pathToFileURL(source).href
  ], { stdio: "ignore", timeout: 60000 });
  if (!fs.existsSync(target) || fs.statSync(target).size < 1000) throw new Error(`No se ha generado ${notes.download}`);
  const pages = (fs.readFileSync(target, "latin1").match(/\/Type\s*\/Page\b/g) || []).length;
  if (pages !== 1) throw new Error(`${notes.download} tiene ${pages} páginas; revisa la maquetación antes de publicarla`);
  console.log(`${notes.download}: una página, generada a partir del contenido del día ${day}.`);
}
