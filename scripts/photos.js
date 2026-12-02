/* Genera fotos/manifest.json a partir de las imágenes de fotos/.
   Uso: npm run photos
   Acepta 01.jpg, 02.jpeg, 03.png, 04.webp, 05.avif… */

const fs = require("node:fs");
const path = require("node:path");

const directory = path.join(__dirname, "..", "fotos");
const extensions = ["jpg", "jpeg", "png", "webp", "avif"];
const manifest = {};

let files = [];
try {
  files = fs.readdirSync(directory);
} catch (error) {
  console.log("No existe la carpeta fotos/.");
}

for (const file of files) {
  const match = /^(\d{2})\.(jpe?g|png|webp|avif)$/i.exec(file);
  if (!match) continue;
  const day = match[1];
  if (Number(day) < 1 || Number(day) > 24) continue;

  if (!manifest[day]) {
    // Preferencia de formato si hay varios archivos para el mismo día.
    const priority = extensions.indexOf(match[2].toLowerCase());
    manifest[day] = { file, priority };
  } else if (extensions.indexOf(match[2].toLowerCase()) < manifest[day].priority) {
    manifest[day] = { file, priority: extensions.indexOf(match[2].toLowerCase()) };
  }
}

const output = {};
for (const day of Object.keys(manifest).sort()) {
  output[day] = `fotos/${manifest[day].file}`;
}

fs.writeFileSync(
  path.join(directory, "manifest.json"),
  `${JSON.stringify(output, null, 2)}\n`,
  "utf8"
);

const count = Object.keys(output).length;
console.log(
  count
    ? `Manifiesto de fotos: ${count} imagen${count === 1 ? "" : "es"}.`
    : "Manifiesto de fotos vacío (no hay imágenes 01–24 en fotos/)."
);
