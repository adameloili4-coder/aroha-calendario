/* ============================================================
   LAS 24 CARTAS
   Cada ventana tiene un icono, un título y un texto.
   - Los párrafos se separan con una línea en blanco.
   - Si quieres añadir una foto, guárdala como fotos/05.jpg
     (o .png/.webp) y se colocará automáticamente. También puedes
     usar el campo "photo" para indicar otra ruta.
   - Para quitar la foto de un día: photo: false.
   - Para adjuntar una carta en PDF, añade el campo "pdf" con
     file: "cartas/03.pdf" (ver el día 3).
   - Para añadir tu voz, usa el campo "audio" (ver el día 4).
   - Para añadir notas desplegables, usa "notes" (ver el día 5).
   ============================================================ */

window.AROHA_LETTERS = [
  {
    icon: "star",
    title: "Once meses",
    photoAlt: "Los dos juntos",
    caption: "Nosotros",
    body: `Hoy quiero celebrar nuestros supuestos 11 meses desde que nos dijimos que nos amábamos y que nos queríamos mucho.

Me da mucha pena no estar juntos para celebrarlo como debemos, pero es lo que hay, mi amor. Aunque los llamemos supuestos, para mí son de verdad. Quiero que sepas que te quiero mucho.`
  },
  {
    icon: "coffee",
    title: "El calor de lo pequeño",
    body: `No todo lo que calienta se ve: una taza entre las manos, una canción que llega en el momento exacto, un mensaje que no esperabas.

Hoy te deseo uno de esos pequeños incendios que hacen que el invierno parezca menos frío. Que te encuentre cerca.`,
    coupon: {
      label: "Un regalo para ti",
      button: "Abrir mi cupón",
      hint: "Tres días · con música",
      note: "Ábrelo cuando quieras. Sin prisa.",
      kicker: "Vale por",
      title: "Lo que tú quieras",
      days: "3",
      daysLabel: "días",
      lead: "Para pedirme lo que quieras durante tres días. Tú decides cuándo empiezan.",
      fine: "Sin preguntas. Sin prisa.",
      serial: "Nº 0002",
      date: "Diciembre 2026",
      to: "Aroha",
      signature: "Con cariño"
    }
  },
  {
    icon: "mail",
    title: "La carta",
    body: `Hay cartas que piden tiempo. Esta no se lee de pie ni con prisa: se abre cuando el día ya ha bajado la voz.

La he dejado aquí, entera, para ti.`,
    pdf: {
      file: "cartas/03.pdf",
      label: "Un sobre para ti",
      button: "Abrir la carta",
      hint: "PDF · para leer despacio",
      note: "Sin prisa. Ciérrala cuando quieras.",
      title: "Carta para Aroha"
    }
  },
  {
    icon: "music",
    title: "Por si hoy necesitas escucharme",
    body: `Hola, preciosaa.

Hoy no quería escribirte mucho. Quería q me escucharas. Así q te he dejado un ratito de mi voz para cuando te apetezca tenerme un poco más cerca.

Te amooo, mi vidaa.`,
    audio: {
      file: "assets/regalos/04/audio.m4a",
      label: "Mi voz para ti",
      title: "Un ratito conmigo",
      hint: "Dale al play, mi vidaa.",
      note: "Para escucharlo las veces q quieras."
    }
  },
  {
    icon: "heart",
    title: "Cinco cosas q me encantan de ti",
    body: `Mi amor, no he tenido tiempo de actualizar la página, pero prefiero tarde q nunca.

Aquí van cinco cosas q me encantan de ti, mi preciosaa.`,
    notes: {
      label: "Cinco notas para mi princesa",
      hint: "Abre la q quieras. Son todas tuyas.",
      items: [
        {
          title: "Tu manera de ser",
          body: `Me encanta cómo eres tú y esa manera tuya de alegrarme cuando no tengo ganas de nada.

Sé q a veces cometes errores, pero eso no te hace mala persona, mi amor. Equivocarse es humano y todos tenemos cosas q aprender. No tienes q ser perfecta para q yo te quiera, preciosaa.`
        },
        {
          title: "Cómo me miras",
          body: `Amo la manera en la q me miras y cómo me haces feliz. Me alegra poder confiar en ti y estar a gusto contigo.

Y si alguna vez me entra una duda, aprecio mucho q podamos hablarlo y q me la aclares con sinceridad. Esas cosas también las valoro muchísimo, mi amor.`
        },
        {
          title: "Lo preciosaa q eres",
          body: `También amo tu físico, aunque no sea lo q más amo de ti, btw. Amo tu carita, tu cuerpo… lo adoro todo. Me encanta, me flipa y me vuelve loco.

Ojalá pudiera tenerte cerquita, mi amor. Es de las cosas q más deseo, y tengo muchísimas ganas de q llegue ese momento.`
        },
        {
          title: "Tu forma de amar",
          body: `También amo tu forma de amar. Es muy bonita y la adoro, mi amor.

Me hace muchísima ilusión sentir ese cariño tuyo y poder seguir compartiéndolo contigo, mi preciosa. Te quiero muchoo.`
        },
        {
          title: "Tu corazón",
          body: `Y lo q más amo de ti es tu corazón, preciosaa. Me has demostrado q el amor sí es bonito con la persona indicada, y eso lo aprecio muchísimo, guapa.

Tengo muchas ganas de poder estar contigo. De tenerte cerca de verdad, no solo al otro lado de una pantalla. Eso es lo q deseo y lo q más quiero, mi princesa.`
        }
      ],
      closing: "Son cinco cosas, pero me quedan muchísimas por decirte. Te amooo, mi vidaa."
    }
  },
  {
    icon: "moon-star",
    title: "Promesa de diciembre",
    body: `Diciembre tiene algo de promesa: la luz se hace más escasa, pero la buscamos con más ganas.

Hoy quiero recordarte que no hace falta ser fuerte todo el tiempo. A veces basta con encender una vela y esperar a que pase la tormenta.`
  },
  {
    icon: "sparkles",
    title: "Los detalles",
    body: `Hay personas que recuerdan cómo tomas el café, qué canción te hace subir el volumen y en qué silencios necesitas compañía. Siempre admiré esa forma tuya de fijarte en los detalles.

Hoy te devuelvo el gesto: este pequeño calendario es todo detalle.`
  },
  {
    icon: "cloud-snow",
    title: "Si nieva",
    body: `La nieve tarda en cuajar porque cada copo es distinto. Con las personas pasa un poco lo mismo: nos vamos encontrando, cayendo, formando algo que no existía antes.

Si esta Navidad nieva, piensa en mí un segundo. Si no, inventemos la nieve.`
  },
  {
    icon: "music",
    title: "Una canción",
    body: `Hay canciones que no suenan igual después de cierta persona. No diré cuál, porque estoy seguro de que la reconocerías antes de que termine el primer acorde.

Hoy ponla si te apetece. Y si te sonríes, ya habrá valido la pena este día.`
  },
  {
    icon: "heart",
    title: "La forma de la memoria",
    body: `La nostalgia no siempre es tristeza. A veces es la forma que tiene la memoria de decir «esto importó».

Hoy quiero quedarme con esa parte: con lo que fuimos sin reprocharnos nada, con lo que aprendimos, con lo que aún me hace sonreír cuando lo recuerdo.`
  },
  {
    icon: "heart-handshake",
    title: "Abrazos a tiempo",
    body: `Un abrazo a tiempo puede arreglar más que mil explicaciones. Si hoy alguien te abraza, déjate abrazar de verdad.

Y si no, guarda este mensaje como un abrazo de esos que llegan por correo y se abren despacio.`
  },
  {
    icon: "mail",
    title: "Lo que se dice bajito",
    body: `Hay cosas que se dicen mejor en voz baja, o en una carta, o a través de una ventana de adviento.

Esta es mi manera de decirte que te pienso más de lo que a veces sé expresar. No espero respuesta; solo quería que lo supieras.`
  },
  {
    icon: "sunrise",
    title: "Café y amanecer",
    body: `Ojalá tengas un amanecer lento esta semana: café caliente, luz entrando por la ventana y ningún sitio al que correr.

El mundo puede esperar cinco minutos más. Y tú también puedes esperarte.`
  },
  {
    icon: "laugh",
    title: "Tu risa",
    body: `Si pudiera guardar un sonido en este calendario, creo que elegiría tu risa. Es de esas que no piden permiso y se meten en la habitación sin llamar.

Espero que este diciembre te la devuelva muchas veces, incluso cuando no haya nadie mirando.`
  },
  {
    icon: "compass",
    title: "Caminos que se cruzan",
    body: `Los caminos se tuercen, vuelven a empezar y a veces se cruzan otra vez. No sé qué forma tendrá el nuestro, pero me gusta saber que existes y que el mundo tiene un lugar donde estás tú.

Eso, para mí, ya lo cambia todo.`
  },
  {
    icon: "flower-2",
    title: "Días amables",
    body: `No te quiero valiente, perfecta ni con todo resuelto. Te quiero bien: descansada, ilusionada, con ganas de cosas pequeñas.

Si hoy no es uno de esos días, que mañana sea un poco más amable contigo.`
  },
  {
    icon: "sparkle",
    title: "Luz que no compite",
    body: `Anoche pensé que las estrellas no compiten por brillar: cada una alumbra lo que puede.

Tú también tienes una luz que no necesita compararse con nada. No la apagues para que otros se sientan cómodos.`
  },
  {
    icon: "soup",
    title: "Tiempo para ti",
    body: `El invierno no es solo frío: también es hogar, mantas, sopa caliente y tardes sin prisa.

Ojalá esta Navidad te sobre tiempo para lo que de verdad importa. Y ojalá entre esas cosas haya un ratito para ti.`
  },
  {
    icon: "candy-cane",
    title: "Luces de Navidad",
    body: `Hay recuerdos que son como luces de Navidad: no hacen ruido, pero iluminan toda la habitación.

Gracias por los que compartimos. Me quedo con ellos, con sus colores, y con la suerte de haberlos vivido a tu lado.`
  },
  {
    icon: "infinity",
    title: "Lo que queda",
    body: `No me arrepiento de haberte querido. Incluso cuando las cosas se complicaron, hubo algo verdadero que merece respeto.

Hoy no quiero hablar de lo que faltó, sino de lo que sigue estando: el cariño y las ganas de que seas feliz.`
  },
  {
    icon: "bell",
    title: "Tres deseos",
    body: `Pido tres deseos para ti: uno que puedas cumplir tú, otro que te sorprenda y otro que no te atrevas a pedir en voz alta.

Si alguno se cumple esta Navidad, hazme un favor: disfrútalo sin culpa.`
  },
  {
    icon: "send",
    title: "La distancia",
    body: `La distancia no siempre se mide en kilómetros. A veces es una conversación pendiente, un abrazo que llega tarde.

No sé si nuestro tiempo es ahora o más adelante; pero hoy quería acortar un poco la distancia con esta carta.`
  },
  {
    icon: "award",
    title: "Orgullo",
    body: `Mañana es Nochebuena y por eso hoy no voy a hacer un discurso. Solo decirte que estoy orgulloso de la persona que eres, de cómo sigues adelante y de la manera en que cuidas a los tuyos.

Si el mundo supiera, te aplaudiría.`
  },
  {
    icon: "trees",
    title: "Feliz Navidad, Aroha",
    body: `24 ventanas y una sola verdad: me alegra muchísimo que estés en el mundo.

No sé qué nos traerá el próximo año, y no quiero que este calendario te pida nada. Solo quería regalarte 24 razones para sentirte querida.

Abre la última ventana y quédate un rato aquí, al calor de todo lo bueno que fuimos y de todo lo bonito que aún puede ser.

Feliz Navidad, Aroha. Con cariño, yo.`
  }
];
