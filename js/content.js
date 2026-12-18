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
    icon: "mail",
    title: "Si estuvieras aquí",
    body: `Mi princesa, hoy te escribiría menos y te abrazaría más.

Como todavía no puedo dártela en la mano, te he dejado una carta. Es tuya, preciosaa. Para leerla y guardarla.`,
    notes: {
      label: "Una carta para mi vidaa",
      hint: "Toca el sobre. Dentro estoy pensando en ti.",
      download: "cartas/06.pdf",
      presentation: {
        theme: "letter",
        launchTitle: "Abrir tu carta",
        launchHint: "Si estuvieras aquí, mi vidaa…",
        intro: "Hoy te escribiría menos.",
        accent: "Te abrazaría más.",
        address: "Mi vidaa",
        envelopeHint: "Una carta. Todas mis ganas de verte.",
        paperLead: "Ojalá tenerte",
        paperAccent: "cerquita."
      },
      items: [
        {
          title: "Si estuvieras aquí",
          body: `Mi vidaa,

Si estuvieras aquí, lo primero q haría sería dejar el móvil. Porque ya no tendría q buscarte dentro de él. Te tendría delante, preciosaa, y joder, q ganas tengo de eso.

Te daría un abrazo largo, te miraría la carita y seguramente te diría lo guapa q eres unas cuantas veces. Luego me daría la risa, porque habría pensado mil cosas para decirte y se me olvidarían casi todas.

No necesitaríamos hacer un plan enorme. Me bastaría con sentarme contigo, escuchar cómo te ha ido el día y poder darte un beso cuando me apeteciera, en vez de escribirte q te lo daría.

Me gustaría tener esos ratitos normales contigo, mi amor. Enseñarte una tontería sin tener q mandarte una foto. Escucharte reír al lado. Mirarte y pensar q por fin estás aquí.

En vez de mandarte un «te amooo», te lo diría cerquita. Bajito, mirándote, y con un beso después.

Hasta q pueda hacerlo, te dejo esta carta. Para q un día cualquiera la abras y te acuerdes de lo muchoo q te quiero y de las ganas q tengo de estar contigo.

Ojalá pudiera terminar de escribir esto, levantar la cabeza y verte a mi lado, mi princesa.`
        }
      ],
      closing: "Te amooo, mi vidaa. El abrazo de esta carta te lo doy cuando te vea."
    }
  },
  {
    icon: "moon-star",
    title: "Un ratito para nosotros",
    body: `Hoy has estado con tus primos y primas y al final no hemos podido pasar tiempo juntos, mi amor.

Me he quedado con ganas de ti. Así q te he dejado tres sobres con algo q quería decirte, mi preciosaa.`,
    notes: {
      label: "Nuestro diciembre, mi vidaa",
      hint: "Aquel diciembre. Hoy. Lo q me gustaría contigo.",
      download: "cartas/07.pdf",
      presentation: {
        theme: "december",
        launchTitle: "Abrir nuestros tres sobres",
        launchHint: "Hay ratitos contigo q echo muchoo de menos.",
        intro: "Me hace falta",
        accent: "un ratito contigo.",
        address: "Mi princesa",
        envelopeHint: "Tres sobres. Las mismas ganas de ti.",
        paperLead: "Como aquel",
        paperAccent: "diciembre."
      },
      items: [
        {
          title: "Aquel diciembre",
          body: `Mi preciosaa, me acuerdo de cómo pasábamos tiempo juntos en diciembre del año pasado. De esos ratitos hablando, haciéndonos compañía y buscando cualquier excusa para seguir un poquito más.

No necesitábamos hacer nada enorme. Estábamos a gusto juntos y yo echo muchoo de menos eso.

Echo de menos contarte cualquier tontería, escucharte y notar q tenemos un rato q es nuestro, mi amor. De esos q se pasan rápido porque no estás pendiente de la hora.`
        },
        {
          title: "Cómo estamos ahora",
          body: `Hoy has estado con tus primos y primas y no hemos podido pasar tiempo juntos. Y yo me he quedado con ganas de hablarte más, de escucharte y de estar un ratito a tu lado, aunque sea desde aquí.

A veces pienso q nuestros yos del diciembre pasado no estarían contentos de vernos así, pasando tan poquito tiempo juntos. A mí me da pena, preciosaa, porque sé lo bonito q era compartir esos ratitos contigo.

No quiero q esto te suene a un reproche. Me alegro de q hayas podido estar con tu familia. Solo quería decirte q te echo de menos, mi vidaa.`
        },
        {
          title: "Lo q me gustaría",
          body: `Me gustaría q de aquí en adelante pasáramos más tiempo juntos, como lo solíamos hacer el diciembre pasado. Buscar ratitos q nos vengan bien a los dos, mi amor.

No hace falta hablar todo el día ni dejar de hacer nuestras cosas. Me haría feliz q pudiéramos contarnos cómo nos ha ido, reírnos con cualquier tontería y volver a estar a gusto juntos.

Yo también quiero poner de mi parte, mi princesa. Me encanta compartir tiempo contigo y tengo ganas de q cuidemos esos ratitos nuestros.`
        }
      ],
      closing: "Te quiero muchoo, preciosaa. Ojalá un ratito contigo ahora. Te amooo, mi vidaa."
    }
  },
  {
    icon: "sparkles",
    title: "Tu propio ordenador, mi princesa",
    body: `Preciosaa, hoy quería hacerte algo q pudieras usar, no solo leer.

Así q te he programado tu propio ordenador. Puedes jugar con cosas nuestras, dibujar con el dedo, escribir tus notas y encontrar unos cuantos secretos.

No tienes q instalar nada, mi vidaa. Dale al botón. Este rinconcito es tuyo. Te amooo.`,
    computer: {
      name: "PreciosaaOS",
      greeting: "Hola, preciosaa.",
      message: "Te he hecho un rinconcito donde jugar, crear y guardar cosas bonitas. Ojalá pudiera estar sentado a tu lado viéndote probarlo, mi princesa.",
      photo: "fotos/01.jpg",
      quiz: [
        { question: "¿Qué celebrábamos en la primera ventana?", options: ["Once meses", "La primera nevada", "El final del calendario"], answer: 0, note: "Nuestros once meses, mi amor. El principio de este calendario." },
        { question: "De las cinco cosas q te escribí, ¿qué es lo q más amo de ti?", options: ["Tu forma de vestir", "Tu corazón", "Tu fondo de pantalla"], answer: 1, note: "Tu corazón, preciosaa. Te lo dije y te lo vuelvo a decir." },
        { question: "¿Qué ratitos echo de menos del diciembre pasado?", options: ["Los de hacer la compra", "Los de ordenar archivos", "Los nuestros, hablando y haciéndonos compañía"], answer: 2, note: "Los nuestros, mi vidaa. Tengo ganas de seguir cuidándolos contigo." },
        { question: "Si estuvieras aquí, ¿qué haría primero con el móvil?", options: ["Dejarlo para abrazarte", "Actualizar las aplicaciones", "Cambiarle la funda"], answer: 0, note: "Dejarlo. Porque ya no tendría q buscarte dentro de él, mi princesa." },
        { question: "¿Qué te he preparado hoy?", options: ["Una contraseña imposible", "Un ordenador solo para ti", "Deberes de informática"], answer: 1, note: "Esto es tuyo, preciosaa. Sin deberes y sin tener q demostrarme nada. Te amooo." }
      ]
    }
  },
  {
    icon: "music",
    title: "Si me recibes, preciosaa",
    body: `Preciosaa, te hice una radio con tres canciones que me recuerdan a ti.

Mueve el dial para encontrarlas. Cada emisora tiene un mensaje. Guarda los tres para ver la sorpresa.

Te quiero muchoo.`,
    radio: {
      photo: "fotos/01.jpg",
      stations: [
        {
          frequency: 917,
          track: { title: "Freestyle", artist: "Beny Jr", file: "assets/regalos/09/freestyle.mp3", cover: "assets/regalos/09/freestyle.png", start: 0 },
          tone: 60,
          title: "El principio",
          message: "Empecé este calendario contando once meses. Si pudiera guardar algo de ese tiempo en un sonido, guardaría las ganas de hablar contigo un ratito más."
        },
        {
          frequency: 984,
          track: { title: "Committed", artist: "Rauw Alejandro y Pharrell Williams", file: "assets/regalos/09/committed.mp3", cover: "assets/regalos/09/committed.png", start: 38.2 },
          tone: 64,
          title: "Al otro lado",
          message: "Echo de menos hacernos compañía en diciembre. Me gusta acordarme de lo fácil q es quedarme contigo, incluso cuando lo único q podemos compartir es una pantalla."
        },
        {
          frequency: 1046,
          track: { title: "neo roneo", artist: "rusowsky y LATIN MAFIA", file: "assets/regalos/09/neo-roneo.mp3", cover: "assets/regalos/09/neo-roneo.png", start: 110.3 },
          tone: 67,
          title: "Si estuvieras aquí",
          message: "Lo primero q haría sería dejar el móvil. Después te abrazaría un rato largo, de esos en los q ya no hace falta buscar nada q decir."
        }
      ],
      finale: "Qué bien se está contigo."
    }
  },
  {
    icon: "heart",
    title: "Si algún día volvemos",
    body: `Preciosaa, me gustaría volver a hacer planes contigo. Te dejé tres postales con cosas que me haría ilusión hacer juntos.

Dales la vuelta. Al final hay algo que quería decirte.`,
    postcards: {
      photo: "fotos/01.jpg",
      plans: [
        {
          title: "Ir a comer algo juntos",
          message: "Me encantaría que pudiéramos ir a comer algo juntos. Esta vez sí, que en mayo no pudimos ir ni al McDonald’s AJAJAJAJA."
        },
        {
          title: "Música y un TikTok",
          message: "También me encantaría escuchar música contigo y grabar algún TikTok que te guste. Por cierto, la foto que ves aquí es mi favorita de las nuestras."
        },
        {
          title: "Más fotos juntitos",
          message: "Ojalá podamos hacernos muchas más fotos juntitos, porque te amo."
        }
      ],
      message: "Ojalá algún día volvamos, Aroha. Si a los dos nos apetece, me gustaría que lo intentáramos con calma y que hiciéramos alguno de estos planes. Te quiero muchoo."
    }
  },
  {
    icon: "heart-handshake",
    title: "Un abrazo a distancia",
    body: "Preciosaa, hoy me dieron ganas de abrazarte. Te dejé un abrazo aquí para cuando te haga falta.",
    hug: {
      message: "Si estuvieras aquí, te abrazaría un buen rato y te preguntaría cómo estás. Te echo de menos, preciosaa. Ojalá algún día te pueda dar este abrazo en persona."
    }
  },
  {
    icon: "mail",
    title: "Un mensaje a trocitos",
    body: "Preciosaa, te dejé un mensaje. Lo corté en cuatro para q lo montes tú.",
    photo: false,
    messagePuzzle: {
      pieces: ["Ojalá pudiera", "volver a quedarme", "hablando contigo", "hasta las tantas."],
      order: [2, 0, 3, 1],
      note: "Echo de menos esos ratitos de diciembre contigo. Siempre me quedaba con ganas de hablar un poquito más. Te quiero muchoo, preciosaa."
    }
  },
  {
    icon: "star",
    title: "Una peli juntitos",
    body: "Preciosaa, si algún día nos vemos, me encantaría ver una peli juntitos. Tú eliges y yo pongo las palomitas.",
    movieNight: {
      choices: [
        { label: "De risa", reply: "Me gusta. Echo de menos reírme contigo por cualquier tontería." },
        { label: "De miedo", reply: "Si me asusto, me voy a pegar a ti AJAJAJAJA." },
        { label: "Elige tú", reply: "Va, elijo yo. Si es malísima, cambiamos. Yo lo q quiero es verla contigo." }
      ]
    }
  },
  {
    icon: "flower-2",
    title: "A ver qué sale",
    body: "Hoy me ha dado por hacer de jardinero AJAJAJAJA. Pasa el dedo por las cinco semillas o tócalas una a una.",
    photo: false,
    workshop: {
      kind: "garden",
      message: "Son para ti, guapaa. Me encantaría darte un ramo de lirios en persona y ver la cara q pones."
    }
  },
  {
    icon: "sparkles",
    title: "Una pulsera a tu gusto",
    body: "Le he puesto tu nombre y el corazón azul de nuestra playlist. Toca cada bolita para cambiarle el color.",
    photo: false,
    workshop: {
      kind: "bracelet",
      name: "AROHA",
      initials: "A + A"
    }
  },
  {
    icon: "award",
    title: "Te llevo a la feria",
    body: "Ya he puesto yo las monedas. Usa las flechas para mover la pinza y prueba suerte.",
    photo: false,
    workshop: {
      kind: "arcade",
      prizes: [
        { name: "Conejito", message: "Fíjate en la orejita. Le he bordado tu inicial." },
        { name: "Osito", message: "¿Has visto al oso con mis gafas? Soy yo en chiquitito." },
        { name: "Gatito", message: "Este me lo iba a quedar yo… Bueno va, te lo regalo. ¿Cómo le llamamos?" }
      ],
      finale: "Iba a ganarte un peluche y al final has vaciado tú la máquina. Te amo, Aroha."
    }
  },
  {
    icon: "cloud-snow",
    title: "Nuestra fecha",
    body: "Pasa el dedo por el cristal. ¿Te acuerdas de la portada de nuestra playlist?",
    photo: false,
    workshop: {
      kind: "windowPane",
      message: "El 1 de enero nos dijimos que nos queríamos. Todavía me acuerdo de lo feliz que me hizo saber que tú sentías lo mismo."
    }
  },
  {
    icon: "coffee",
    title: "Una mesa para dos",
    body: `En mayo nos quedó pendiente ir a comer juntos. Si pudiera invitarte hoy, te llevaría a tomar chocolate con churros.

Prepara tu taza a tu gusto y pide la cuenta.`,
    photo: false,
    workshop: {
      kind: "chocolate",
      message: "Creo que pediría otro chocolate solo por quedarme un rato más hablando contigo."
    }
  },
  {
    icon: "music",
    title: "A cuatro manos",
    body: `Cuando descubro una canción que me gusta, me dan ganas de enseñártela. Esta vez he querido hacer una para ti.

Toca las teclas que se iluminan y yo te acompaño.`,
    photo: false,
    workshop: {
      kind: "piano",
      message: "Me hacía ilusión que la primera vez que sonara entera fueras tú quien la tocara."
    }
  },
  {
    icon: "compass",
    title: "Te guardé la ventanilla",
    body: "Me encantaría hacer un viaje en tren contigo, de esos en los que sales de día y llegas cuando ya se han encendido las luces.",
    photo: false,
    workshop: {
      kind: "train",
      message: "Te pasaría un auricular y pondría «Committed». Tú ya sabes en qué parte te miraría."
    }
  },
  {
    icon: "sparkles",
    title: "Una noche frente al mar",
    body: `Imagina que estamos sentados en la playa, de la mano, viendo los fuegos artificiales.

Toca el cielo tres veces y espera unos segundos.`,
    photo: false,
    workshop: {
      kind: "fireworks",
      message: "Me habría encantado estar a tu lado justo cuando ha aparecido tu nombre. Te quiero, Aroha."
    }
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
