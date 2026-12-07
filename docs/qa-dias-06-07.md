# Días 6 y 7 — cartas y sobres terminados

Prueba sobre `dist/`, 7 de diciembre de 2026. Chrome en emulación; no sustituye una pasada
en iPhone/Android físico ni con un lector de pantalla real.

## Contenido

- Día 6: «Si estuvieras aquí», carta completa en un sobre de tonos cálidos.
- Día 7: «Un ratito para nosotros», tres notas sobre aquel diciembre, el presente y el
  deseo de compartir más tiempo. Ella ha estado con sus primos y primas; él la echa de menos. La comparación
  con el diciembre pasado expresa lo q echa de menos, sin culpar ni exigir una respuesta.
- Textos completos, sin campos pendientes, con «q», «preciosaa», «mi vidaa» y «te amooo».
- Días 1–5 y 8–24 sin cambios de contenido (comparación automatizada contra el commit previo).

## Pruebas superadas

- Sobre animado, lectura, cambio de notas, cierre con Escape y retorno de foco.
- El día 6 no muestra pestañas ni anterior/siguiente: es una única carta. Región etiquetada
  por su título; el día 7 usa pestañas con un único panel activo.
- Temas y textos de cabecera correctos al cambiar de día; no se arrastra el PDF del 7 al 5.
- Descargas `cartas/06.pdf` y `cartas/07.pdf`, servidas como `application/pdf`; los bytes
  de producción local coinciden con los originales.
- PDF generados a partir de los mismos textos q aparecen en la web. Una página cada uno,
  con texto seleccionable, fecha, título y firma. No se publica una segunda página vacía.
- 320×640, 360×640, 390×844, 768×1024 y 1440×900: sin scroll horizontal. Texto con scroll
  propio; cierre, navegación y acciones siempre dentro de la pantalla.
- Movimiento reducido: lectura inmediata, sin esperar al sobre.
- Regresión completa del día 5: apertura 3D, cinco notas, navegación por teclado, cambios
  rápidos, cierre durante la animación y prueba con CPU ×4.
- Cero errores de consola y cero solicitudes a Discord durante las pruebas en preview.

Capturas locales: `docs/demo/dia-06-*` y `docs/demo/dia-07-*`.
