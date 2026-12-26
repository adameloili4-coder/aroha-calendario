# Para Aroha · 24 días de luz

Calendario de adviento privado para Aroha. Una ventana se enciende cada día de diciembre de
2026 a las 00:00 (Europe/Madrid), hasta Nochebuena. Cada ventana guarda una carta y, al
abrirse, puede enviar un aviso discreto a un canal privado de Discord.

Sitio 100 % estático: HTML semántico, JavaScript vanilla y Tailwind CSS v4 compilado en local.
Sin framework, sin backend y sin cookies.

## Arranque rápido

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev
```

Abre http://localhost:4173. `npm run dev` genera el manifiesto de fotos, compila el CSS y
levanta el servidor.

| Comando | Qué hace |
|---|---|
| `npm run build:css` | Compila `src/app.css` en `css/app.css` (minificado). |
| `npm run watch:css` | Recompila al guardar. |
| `npm run photos` | Genera `fotos/manifest.json` a partir de las imágenes. |
| `npm run build:dist` | Genera `dist/` con solo los archivos publicables. |
| `npm run build` | Fotos + CSS + `dist/`. Es el comando de despliegue. |
| `npm start` | Sirve el sitio ya compilado en el puerto 4173. |
| `npm run dev` | Compila todo y sirve. |

## Estructura

```
index.html            Estructura, 24 puertas, carta modal, barra de creador y aviso
src/app.css           Fuente de Tailwind + estilos propios
css/app.css           CSS compilado (no editar a mano)
js/config.js          Nombre, año, zona horaria, webhook, flags y textos de portada
js/content.js         Las 24 cartas (título, texto, icono, foto o PDF opcional)
js/app.js             Reloj, desbloqueos, modal, sonido, nieve, cola de Discord
js/icons.js           Iconos SVG
assets/fonts/         Cormorant Garamond, Outfit y Parisienne (locales)
assets/favicon.svg
fotos/                Fotos opcionales 01–24 y manifiesto generado
cartas/               Cartas en PDF 01–24 (por ejemplo, 03.pdf)
scripts/photos.js     Generador del manifiesto
serve.js              Servidor local sin dependencias
netlify.toml          Build, cabeceras y CSP para Netlify
docs/                 Dirección de arte, movimiento, accesibilidad, QA y Discord
dist/                 Salida generada para publicar (no editar)
```

## Configuración

Todo lo editable está en `js/config.js`:

- `name`, `year`, `timeZone`, `unlockHour`, `unlockMinute` y `signature`.
- `discordWebhook`, `discordUsername` y `notifications.{visit,open,complete}`.
- `previewKey`: clave del modo creador.
- Textos de portada: `kicker`, `titleNumber`, `titleText`, `titleAccent`, `subtitle` y
  `dateLabel`.

Las cartas viven en `js/content.js`. Cada entrada admite `title`, `body`, `icon`, `photo`,
`caption`, `photoAlt`, `pdf`, `audio`, `notes` y `computer`.

### Fotos opcionales

Guarda `01.jpg`…`24.jpg` (también `.jpeg`, `.png`, `.webp` o `.avif`) en `fotos/` y ejecuta:

```bash
npm run photos
```

El manifiesto se regenera y la carta muestra la imagen enmarcada. Si no hay foto, la carta
funciona igual. Usa imágenes de 1200–1600 px de ancho, comprimidas, y escribe siempre
`photoAlt` con una descripción útil; si no lo pones, se usa un texto genérico con el día.

### Cartas en PDF

El día 3 usa una carta en PDF. Guarda el archivo como `cartas/03.pdf`; el nombre debe llevar
el número del día con dos cifras (`03.pdf`, `07.pdf`, `24.pdf`). Después ejecuta:

```bash
npm run build
```

`dist/` copiará los PDF a `dist/cartas/`. El visor comprueba primero que el archivo existe con
un `HEAD`; si falta, muestra «La carta aún no está aquí.» en vez de un marco roto. El enlace
«Abrir en una pestaña» sirve de respaldo si el navegador no muestra PDFs en un iframe.

El campo `pdf` de `js/content.js` permite cambiar el texto del botón y del visor:

```js
pdf: {
  file: "cartas/03.pdf",
  label: "Un sobre para ti",
  button: "Abrir la carta",
  hint: "PDF · para leer despacio",
  note: "Sin prisa. Ciérrala cuando quieras.",
  title: "Carta para Aroha"
}
```

Los PDF se incluyen en el repositorio para q Netlify pueda publicarlos al actualizar el
calendario. Si el repositorio es público, también se pueden consultar allí: contienen las
cartas personales, igual q el sitio publicado.

### Cartas y sobres de los días 5–7

El campo `notes` contiene los textos completos de cada experiencia. El día 5 tiene cinco
notas; el 6, una carta; y el 7, tres sobres. `presentation` personaliza la portada, el color
y el nombre del botón sin duplicar la lógica de apertura.

Los días 6 y 7 también se pueden guardar como PDF. Si cambias sus textos, regenera los PDF
en este ordenador con Chrome antes del build:

```bash
node scripts/print-letters.js 6 7
npm run build
```

El generador toma los mismos textos de `js/content.js`, incrusta las fuentes locales y
comprueba q cada carta tenga una sola página. No necesita servicios externos. La generación
es local: Netlify publica los PDF preparados, no ejecuta Chrome durante el despliegue.

### Día 8 · PreciosaaOS

El campo `computer` del día 8 activa un ordenador de bolsillo, sin instalación ni cuentas.
La implementación está en `js/pocket-os.js` y `src/pocket-os.css`.

- **Juegos nuestros:** Parejitas (seis parejas), Nuestra foto (puzle resoluble con ayuda) y
  Lo nuestro (cinco preguntas basadas en las cartas, sin examen ni puntuación afectiva).
- **Paint:** dedo, ratón o teclado; colores, tamaño del trazo, deshacer, borrar y guardar PNG.
- **Lo nuestro:** foto, PDF reales y notas de texto descargables. No hay app de voz.
- **Mis notas:** escritura y descarga `.txt`.
- **Terminal:** comandos de juguete; nunca ejecuta código ni accede al dispositivo.
- **A mi gusto:** tres fondos y movimiento tranquilo.

Las notas, el dibujo, las preferencias y el mejor resultado de Parejitas se guardan solo
en este navegador, en la nueva clave `aroha.preciosaaOS.v1`. No hay sincronización entre
móviles ni se envían a Discord. Las claves de progreso del calendario no cambian. Si se
borran los datos del navegador, se pierden esos datos: los botones PNG/TXT permiten guardar
copias. El resto del sitio sigue siendo estático; no se instala un sistema operativo real.

El día 8 conserva el desbloqueo por fecha normal. Dentro del ordenador, Escape vuelve
primero al escritorio y después al calendario. Las ventanas se adaptan al móvil y los PDF
se abren aparte. No se utiliza service worker ni se promete funcionamiento sin conexión.

### Día 9 · La frecuencia de Aroha

Cada entrada de `radio.stations` define una frecuencia, un tema y un mensaje.
Mueve el dial para descubrir las emisoras. `track.file` permite enlazar un
archivo de audio autorizado de `assets/`, `track.start` fija el inicio en segundos y
`track.cover` es la portada que aparece al sintonizar. La pantalla de la emisora controla
la reproducción directamente. El audio se detiene
al cambiar de emisora o cerrar la radio.

Guarda los tres mensajes en cualquier orden para revelar la foto y la dedicatoria.
El progreso se guarda localmente en `aroha.radio.v1`.

### Días 22 a 24 · El número 24

El 22 se eligen los seis cristales de la estrella y el 23 se dibuja en el llavero.
El 24 se pueden girar el salón y encender sus luces. Al colocar la estrella, mirar los
cuadros y encender la tele, se puede abrir el paquete de la mesa.
El fotomatón y el fondo de pantalla se generan en el navegador.

En el mismo dispositivo se conservan las elecciones y el progreso en el almacenamiento
local. En la vista de creador solo duran hasta recargar la página. El día 24 también
funciona por separado. Sin WebGL se muestra una imagen de la maqueta con los mismos
controles de exploración y una vista frontal del televisor.

El campo `workshop` del día 24 en `js/content.js` admite una lista de rutas locales
en `photos` para los marcos y el álbum, y una ruta MP4 en `video` para la pantalla de la tele.
El vídeo llena la pantalla de la tele sin deformarse y se detiene al volver al salón.
`videoFraming` ajusta los giros del móvil durante la reproducción. Cada entrada contiene
el segundo, los grados en sentido horario y, opcionalmente, la posición vertical del centro
de la imagen entre 0 y 1. Al cambiar de vídeo, quita o adapta esos puntos. Cualquier archivo que se
añada a `assets/` se publica con el sitio y puede abrirse mediante su URL.

## Modo creador

```
http://localhost:4173/?preview=TU_CLAVE
```

Desbloquea las 24 ventanas, **no guarda progreso** y **no envía avisos automáticos**. La barra
inferior permite probar el webhook y comprobar su estado.

La clave de preview ya está configurada. No la compartas ni publiques la URL del modo creador.

## Discord

1. Crea un webhook en un canal **privado** del servidor.
2. Pega la URL en `discordWebhook` dentro de `js/config.js`.
3. Entra con `?preview=<tu-clave>`, pulsa **Probar webhook** y comprueba el canal.
4. Ajusta `notifications` si no quieres visitas, aperturas o el aviso final.

Los avisos llevan solo el nombre, el día, la hora en Madrid y el progreso (`N de 24`). Nunca
incluyen el título ni el cuerpo de la carta, la clave de preview, la URL del sitio ni datos
personales. Si Discord falla, el aviso se guarda en una cola local y el calendario sigue
funcionando; un `400/401/403/404` pausa los envíos automáticos de esa sesión.

La URL del webhook es visible en el JavaScript desplegado: usa un canal privado, no publiques
capturas con ella y rótala después del 24 de diciembre. Detalles en
[`docs/discord-integration.md`](docs/discord-integration.md).

## Despliegue

El sitio se puede publicar en cualquier hosting estático. Para Netlify ya está `netlify.toml`:

- Build: `npm run build`
- Publish: `dist`
- Node: 20
- Cabeceras de seguridad y CSP con `connect-src` para Discord y Cloudflare.

`dist/` incluye `index.html`, `css/`, `js/`, `assets/`, `fotos/`, `cartas/`, `robots.txt` y
`_headers`. En `vendor/three/` se copian los dos módulos de Three.js y su licencia.
Estos módulos se cargan al entrar en el salón del día 24.

Si no conectas un repositorio, ejecuta `npm run build` y arrastra la carpeta `dist/` a
[Netlify Drop](https://app.netlify.com/drop). También puedes subir un zip con el contenido de
`dist/`.

Netlify no incluye contraseña de sitio en el plan gratuito: la privacidad depende de no
publicar la URL, del `noindex` y de no compartir capturas. Si necesitas acceso con contraseña,
usa Netlify Password Protection (plan de pago) o un Worker con autenticación.

Para probar la salida de producción en local:

```bash
npm run build
SERVE_DIR=dist PORT=4174 node serve.js
```

En PowerShell: `$env:SERVE_DIR="dist"; $env:PORT="4174"; node serve.js`.

No subas `node_modules/`, `.env` ni capturas con el webhook. El archivo `.gitignore` ya cubre
lo habitual.

### Antes de publicar

- [ ] `discordWebhook` tiene la URL definitiva.
- [x] `previewKey` ya no es la clave de ejemplo.
- [ ] `npm run build` termina sin errores.
- [ ] Prueba manual del webhook recibida en Discord.
- [ ] El día 1 se desbloquea a las 00:00 de Madrid.
- [ ] `cartas/03.pdf` existe y el visor del día 3 lo muestra (y avisa si falta).
- [ ] Probado a 360×640, 390×844, 768×1024, 1024×768 y 1440×900.
- [ ] Probado con teclado, `Escape`, flechas y `prefers-reduced-motion`.
- [ ] Sin errores en consola.
- [ ] El canal de Discord es privado y no hay capturas con la URL.

## Comportamiento

- Cada ventana se desbloquea a las 00:00 de `Europe/Madrid`; las anteriores siguen abiertas.
- Tras el 24 de diciembre, el calendario queda como archivo completo.
- El progreso y las ventanas abiertas se guardan en `localStorage`:
  `aroha.opened.v1`, `aroha.notified.v1`, `aroha.queue.v1`, `aroha.sound.v1` y
  `aroha.clock.v1`.
- La hora se contrasta con Cloudflare (`/cdn-cgi/trace`); si falla, se usa el offset cacheado
  y, en último caso, el reloj del dispositivo.
- La rejilla es 6×4 en escritorio y 4×6 en móvil. Sin scroll horizontal de 320 a 1440.
- Movimiento reducido: sin nieve, confeti ni animaciones de entrada.

## Accesibilidad

WCAG 2.2 AA: HTML semántico, un solo `h1`, foco visible de dos tonos, navegación por flechas
con roving tabindex, focus trap en la carta, `aria-disabled` en puertas bloqueadas, región
viva para cambios, objetivos táctiles ≥ 24×24 y contraste AA/AAA en todo el texto.

Informe medido en [`docs/a11y-audit.md`](docs/a11y-audit.md); plan en
[`docs/a11y-plan.md`](docs/a11y-plan.md). Queda pendiente una pasada con lector de pantalla
real (NVDA/VoiceOver).

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/design-brief.md`](docs/design-brief.md) | Dirección de arte, díptico, lacre y materialidad. |
| [`docs/motion-spec.md`](docs/motion-spec.md) | Coreografía, tokens y degradación del movimiento. |
| [`docs/a11y-plan.md`](docs/a11y-plan.md) | Matriz WCAG y requisitos de teclado, foco y contraste. |
| [`docs/a11y-audit.md`](docs/a11y-audit.md) | Resultados medidos y checklist final. |
| [`docs/discord-integration.md`](docs/discord-integration.md) | Contrato real del webhook, cola y privacidad. |
| [`docs/qa-report.md`](docs/qa-report.md) | Casos P0/P1, fechas límite y puerta de salida. |
| [`docs/copy-notes.md`](docs/copy-notes.md) | Notas de tono y propuestas de texto (no aplicadas). |

## Licencia

Privado y sin licencia de uso. No redistribuir.
