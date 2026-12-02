#!/usr/bin/env node
/* Servidor estático mínimo para previsualizar el calendario en local. */

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, process.env.SERVE_DIR || ".");
const PORT = Number(process.env.PORT) || 4173;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8"
};

function send(response, status, body, headers = {}) {
  response.writeHead(status, {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    ...headers
  });
  response.end(body);
}

const server = http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch (error) {
    send(response, 400, "Petición inválida");
    return;
  }

  let filePath = path.normalize(path.join(ROOT, pathname === "/" ? "index.html" : pathname));

  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    send(response, 403, "Prohibido");
    return;
  }

  fs.stat(filePath, (error, stats) => {
    if (!error && stats.isDirectory()) {
      filePath = path.join(filePath, "index.html");
    }

    fs.readFile(filePath, (readError, content) => {
      if (readError) {
        send(response, 404, "No encontrado", {
          "Content-Type": "text/plain; charset=utf-8"
        });
        return;
      }

      const extension = path.extname(filePath).toLowerCase();
      const type = TYPES[extension] || "application/octet-stream";
      const cache =
        extension === ".woff2" || extension === ".svg" || extension === ".jpg" || extension === ".webp"
          ? "public, max-age=86400"
          : "no-cache";

      send(response, 200, content, {
        "Content-Type": type,
        "Cache-Control": cache
      });
    });
  });
});

server.listen(PORT, () => {
  console.log(`\n  Aroha · calendario de adviento`);
  console.log(`  http://localhost:${PORT}\n`);
  console.log(`  Modo creador: http://localhost:${PORT}/?preview=TU_CLAVE\n`);
});
