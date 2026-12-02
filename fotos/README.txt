FOTOS DE LAS CARTAS
===================

Opcional. Si quieres que una carta muestre una foto, guarda la imagen aquí con
el número del día:

  01.jpg   02.jpg   03.jpg   ...   24.jpg

Formatos admitidos: .jpg, .jpeg, .png, .webp y .avif.
La foto aparece dentro de la carta, enmarcada como una copia de papel.

Después de añadir o cambiar fotos, ejecuta:

  npm run photos

Eso actualiza fotos/manifest.json, que es lo que lee la web. Si despliegas en
Netlify, el comando `npm run build` ya lo hace solo.

Consejos:
- Usa fotos horizontales o casi cuadradas; se recortan con object-fit: cover.
- Un ancho de 1200–1600 px es más que suficiente. Comprime antes de subirlas.
- Para poner un pie de foto o cambiar la ruta, edita la carta en js/content.js:
    photo: "fotos/05-verano.jpg",
    caption: "Aquel verano en la playa",
    photoAlt: "Descripción de la imagen para quien no puede verla"
- Para quitar la foto de un día: photo: false en su carta.
