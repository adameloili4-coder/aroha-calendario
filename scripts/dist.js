/* Genera dist/ con solo lo que necesita el sitio publicado.
   Uso: npm run build:dist (lo llama npm run build). */

const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const out = path.join(root, "dist");

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

function copy(source, target) {
  fs.cpSync(path.join(root, source), path.join(out, target), { recursive: true });
}

copy("index.html", "index.html");
copy("css", "css");
copy("js", "js");
copy("assets", "assets");

// Módulos ES locales. Solo el día 24 solicita el motor 3D.
const three = "node_modules/three";
for (const name of ["LICENSE", "build/three.module.min.js", "build/three.core.min.js"]) {
  copy(three + "/" + name, "vendor/three/" + name);
}

fs.mkdirSync(path.join(out, "fotos"), { recursive: true });
const manifest = path.join(root, "fotos", "manifest.json");
if (fs.existsSync(manifest)) {
  fs.copyFileSync(manifest, path.join(out, "fotos", "manifest.json"));
}

let photos = 0;
for (const file of fs.readdirSync(path.join(root, "fotos"))) {
  if (!/^\d{2}\.(jpe?g|png|webp|avif)$/i.test(file)) continue;
  fs.copyFileSync(path.join(root, "fotos", file), path.join(out, "fotos", file));
  photos += 1;
}

fs.mkdirSync(path.join(out, "cartas"), { recursive: true });
let letters = 0;
const lettersDir = path.join(root, "cartas");
if (fs.existsSync(lettersDir)) {
  for (const file of fs.readdirSync(lettersDir)) {
    if (!/^\d{2}\.pdf$/i.test(file)) continue;
    fs.copyFileSync(path.join(lettersDir, file), path.join(out, "cartas", file));
    letters += 1;
  }
}

fs.writeFileSync(
  path.join(out, "robots.txt"),
  "User-agent: *\nDisallow: /\n",
  "utf8"
);

const csp =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; font-src 'self'; connect-src 'self' " +
  "https://discord.com https://*.discord.com https://discordapp.com " +
  "https://www.cloudflare.com; media-src 'self'; object-src 'none'; " +
  "base-uri 'self'; form-action 'none'; frame-ancestors 'self'";

fs.writeFileSync(
  path.join(out, "_headers"),
  [
    "/*",
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: no-referrer",
    "  X-Frame-Options: SAMEORIGIN",
    "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
    `  Content-Security-Policy: ${csp}`,
    "",
    "/assets/fonts/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    "",
    "/css/*",
    "  Cache-Control: public, max-age=3600",
    "",
    "/cartas/*",
    "  Content-Type: application/pdf",
    "  Content-Disposition: inline",
    "  Cache-Control: public, max-age=3600",
    "",
    "/assets/regalos/04/audio.m4a",
    "  Content-Type: audio/mp4",
    "  Cache-Control: public, max-age=3600",
    ""
  ].join("\n"),
  "utf8"
);

const files = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(full);
  }
}
walk(out);

const bytes = files.reduce((total, file) => total + fs.statSync(file).size, 0);
console.log(
  `dist/ listo: ${files.length} archivos, ${(bytes / 1024).toFixed(1)} KiB, ${photos} foto${
    photos === 1 ? "" : "s"
  } y ${letters} carta${letters === 1 ? "" : "s"} en PDF.`
);
