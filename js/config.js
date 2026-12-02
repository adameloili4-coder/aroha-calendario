/* ============================================================
   CONFIGURACIÓN DEL CALENDARIO
   Edita este archivo para personalizarlo. No hace falta tocar
   nada más para que funcione.
   ============================================================ */

window.AROHA_CONFIG = {
  // Su nombre (aparece en la portada, en las cartas y en los avisos).
  name: "Aroha",

  // Año del calendario. Diciembre de 2026.
  year: 2026,

  // Zona horaria que marca las aperturas. España peninsular por defecto.
  timeZone: "Europe/Madrid",

  // Hora a la que se desbloquea cada ventana (00:00 = medianoche).
  unlockHour: 0,
  unlockMinute: 0,

  // Firma que aparece al final de cada carta.
  signature: "Con cariño",

  /* ----------------------------------------------------------
     AVISOS POR DISCORD
     1. En Discord: Ajustes del servidor → Integraciones → Webhooks.
     2. Crea un webhook en el canal donde quieras recibir los avisos.
     3. Copia la URL y pégala aquí entre las comillas.
     Ejemplo: "https://discord.com/api/webhooks/123.../abc..."
     ---------------------------------------------------------- */
  discordWebhook: "https://discord.com/api/webhooks/1577293799988920320/MYt3kBugMgqcGd3nYrKjVZCEONRULPmh-Ht-g7mkm9MHCKF6QpZ1h58QhOFvUkJzmnJu",

  // Nombre con el que el webhook firma los mensajes en Discord.
  discordUsername: "Calendario de Aroha",

  // Qué avisos quieres recibir.
  notifications: {
    visit: true,      // cuando entra al calendario (una vez al día)
    open: true,       // cuando abre una ventana
    complete: true    // cuando abre las 24
  },

  /* Clave para ver el calendario en modo creador (todo desbloqueado,
     sin enviar avisos ni guardar progreso). Por seguridad, cámbiala
     por algo tuyo antes de publicar:
     https://tu-web.com/?preview=tu-clave-secreta
     ---------------------------------------------------------- */
  previewKey: "aroha-TWuJ3Xk-MX7mwq3cS8eB",

  // Textos de la portada (puedes cambiarlos sin miedo).
  kicker: "Para",
  titleNumber: "24",
  titleText: "días",
  titleAccent: "de luz",
  subtitle: "Una ventana cada día hasta Nochebuena. Sin prisa: la luz te espera.",
  dateLabel: "DICIEMBRE 01 — 24 · 2026"
};
