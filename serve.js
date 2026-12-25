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
  ".m4a": "audio/mp4",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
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
    "Content-Length": Buffer.byteLength(body),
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

  const modulePath = process.env.SERVE_DIR ? pathname :
    pathname.replace(/^\/vendor\/three\/(build\/three\.(?:core|module)\.min\.js)$/, "/node_modules/three/$1");
  let filePath = path.normalize(path.join(ROOT, pathname === "/" ? "index.html" : modulePath));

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

      const headers = {
        "Content-Type": type,
        "Cache-Control": cache,
        "Accept-Ranges": "bytes"
      };
      if (request.headers.range) {
        const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
        let start = range && range[1] ? Number(range[1]) : 0;
        let end = range && range[2] ? Number(range[2]) : content.length - 1;
        if (range && !range[1] && range[2]) {
          start = Math.max(0, content.length - Number(range[2]));
          end = content.length - 1;
        }
        end = Math.min(end, content.length - 1);
        if (!range || (!range[1] && !range[2]) || start > end || start >= content.length) {
          send(response, 416, "", { ...headers, "Content-Range": `bytes */${content.length}` });
          return;
        }
        send(response, 206, content.subarray(start, end + 1), {
          ...headers,
          "Content-Range": `bytes ${start}-${end}/${content.length}`
        });
        return;
      }
      send(response, 200, content, headers);
    });
  });
});

server.listen(PORT, () => {
  console.log(`\n  Aroha · calendario de adviento`);
  console.log(`  http://localhost:${PORT}\n`);
  console.log(`  Modo creador: http://localhost:${PORT}/?preview=TU_CLAVE\n`);
});
