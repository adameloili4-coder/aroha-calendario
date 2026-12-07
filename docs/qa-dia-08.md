# Día 8 · PreciosaaOS

Prueba sobre `dist/`, 7 de diciembre de 2026. Chrome en emulación a 320×640, 360×640,
390×844, 768×1024 y 1440×900. Pendiente pasada en dispositivos físicos y lector de pantalla.

## Resultado funcional

- Arranque con salto de animación, escritorio táctil de seis aplicaciones y ventanas.
  No requiere instalación, cuentas, permisos de dispositivo ni dependencias de ejecución.
- App de voz excluida. Abrir el ordenador no solicita el audio del día 4.
- Parejitas: doce tarjetas, fallos recuperables, seis parejas, victoria, mezcla y récord local.
- Puzle: mezcla mediante movimientos legales; foto sin deformación; vistazo y ayuda para
  deshacer pasos hasta completarlo. Reinicio y control con botones o flechas.
- Lo nuestro: cinco preguntas sobre contenido ya existente. Se comprueba también responder
  todas incorrectamente: mismo cierre cariñoso, sin prueba de amor ni bloqueo.
- Paint: trazo táctil real simulado con eventos Touch, por ratón y por teclado; colores,
  grosor, deshacer, borrar y recuperar el
  lienzo borrado; PNG real generado desde canvas y persistencia de los trazos.
- Notas: autosave, texto Unicode/multilínea, exportación TXT y recuperación tras recargar.
- Archivos: enlaces a los tres PDF reales, foto original y exportación de notas TXT.
- Terminal: respuestas, ayuda, comandos para abrir apps y texto no interpretado como HTML.
  Comprobado con una entrada maliciosa: no se crea HTML ni se ejecuta JavaScript.
- Ajustes: fondos, modo tranquilo y persistencia tras recargar.
- Almacenamiento bloqueado: aviso explícito en Notas, sin excepción ni bloqueo de salida.
- CPU ×4: cerrar durante el arranque cancela la entrada pendiente al escritorio.

## Integración y accesibilidad

- Solo cambia el contenido del día 8. Comparación automatizada de los otros 23 días.
- Texto y dibujo locales, sin envío. La clave nueva no modifica opened/notified/queue/sound.
- Cero solicitudes a Discord y cero errores de consola en la prueba final.
- Misma CSP q Netlify aplicada durante toda la prueba; incluidos formularios interceptados,
  enlaces y descargas PNG/TXT de Blob. Sin cambios en las cabeceras de producción.
- Sin scroll horizontal en escritorio, seis aplicaciones y juegos a los cinco tamaños.
- Cierre global, Inicio y vuelta al escritorio siempre disponibles. Tab atrapado en el
  diálogo; Escape cierra la app y después el ordenador, sin cerrar la carta de debajo.
- Foco de vuelta al botón del regalo. Movimiento reducido abre directamente el escritorio.
- El reloj y las animaciones se pausan al ocultar la página. El lienzo termina y guarda
  el trazo activo al cambiar de pestaña.
- Regresión completa del día 5 y de las cartas/sobres 6–7, además de foto/cupón/PDF de 1–3.

Capturas locales: `docs/demo/dia-08-*`. No se publican en `dist/`.
