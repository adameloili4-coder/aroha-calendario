/* PreciosaaOS: un regalo estático, táctil y sin dependencias ni instalación.
   Sus datos se quedan en este navegador. No accede a los avisos del calendario. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const dialog = $("pocketOS");
  const launch = $("computerOpen");
  if (!dialog || !launch) return;
  const shell = $("osShell"), boot = $("osBoot"), desktop = $("osDesktop");
  const windowEl = $("osWindow"), body = $("osAppBody"), taskbar = $("osTaskbar");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const STORAGE = "aroha.preciosaaOS.v1"; // Clave nueva: no modifica las del calendario.
  const timers = new Set();
  let config = null, available = false, current = "", game = "", phase = "closed";
  let restoreFocus = true, clockTimer = 0, noteTimer = 0, cleanupView = () => {};
  let storageOK = true;
  let data = { note: "", drawing: [], wallpaper: "pine", calm: false, bestPairs: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) || "null");
    if (saved && typeof saved === "object") {
      data.note = typeof saved.note === "string" ? saved.note.slice(0, 12000) : "";
      data.wallpaper = ["pine", "moon", "dawn"].includes(saved.wallpaper) ? saved.wallpaper : "pine";
      data.calm = saved.calm === true;
      data.bestPairs = Number.isInteger(saved.bestPairs) && saved.bestPairs > 0 ? saved.bestPairs : 0;
      if (Array.isArray(saved.drawing)) data.drawing = saved.drawing.slice(-80).filter(s => s && /^#[a-f0-9]{6}$/i.test(s.color) && Number.isFinite(s.width) && s.width >= 1 && s.width <= 24 && Array.isArray(s.points)).map(s => ({color:s.color,width:s.width,points:s.points.slice(0,500).filter(p => Array.isArray(p) && p.length === 2 && p.every(v => Number.isFinite(v) && v >= 0 && v <= 1))}));
    }
  } catch { storageOK = false; }
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const paths = {
    games:'<path d="M6 8h12l3 11-5-3H8l-5 3Z"/><path d="M7 10v5m-2.5-2.5h5M16 11h.01M18 14h.01"/>',
    files:'<path d="M3 7V5h7l2 2h9v13H3Z"/><path d="M3 10h18"/>',
    paint:'<path d="m14 4 6 6M4 20l5-1L21 7l-4-4L5 15Z"/><path d="m5 15 4 4"/>',
    notes:'<path d="M5 3h14v14l-4 4H5Z"/><path d="M9 8h6M9 12h6M14 21v-5h5"/>',
    terminal:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3m6 0h4"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
    memory:'<path d="M3 5h8v14H3Zm10 0h8v14h-8Z"/><path d="m7 10 1 2-1 2-1-2Z"/><circle cx="17" cy="12" r="2"/>',
    puzzle:'<path d="M3 3h18v18H3Zm6 0v18m6-18v18M3 9h18M3 15h18"/>',
    quiz:'<path d="M9 7a3 3 0 1 1 4 3c-1 .5-1 1-1 3m0 3h.01"/><circle cx="12" cy="12" r="10"/>'
  };
  function icon(name) {
    const inner = paths[name] || window.AROHA_ICONS?.[name] || window.AROHA_ICONS?.star || "";
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
  }
  const apps = [
    {id:"games",name:"Juegos nuestros",hint:"Tres maneras de jugar contigo",icon:"games"},
    {id:"paint",name:"Paint",hint:"Dibuja con los dedos",icon:"paint"},
    {id:"files",name:"Lo nuestro",hint:"Fotos y cartas para guardar",icon:"files"},
    {id:"notes",name:"Mis notas",hint:"Un papel en blanco para ti",icon:"notes"},
    {id:"terminal",name:"Terminal",hint:"Hay comandos con cariño",icon:"terminal"},
    {id:"settings",name:"A mi gusto",hint:"Ponlo bonito a tu manera",icon:"settings"}
  ];
  function say(message) { $("osAnnouncement").textContent = message; }
  function later(fn, ms) { const t=setTimeout(()=>{timers.delete(t);fn();},ms);timers.add(t);return t; }
  function clearTimers() { timers.forEach(clearTimeout);timers.clear(); }
  function save() {
    try { localStorage.setItem(STORAGE,JSON.stringify(data));storageOK=true; }
    catch { storageOK=false;say("Este navegador no permite guardar. Puedes descargar tus notas o tu dibujo."); }
    return storageOK;
  }
  function applyPreferences() {
    shell.dataset.wallpaper=data.wallpaper;
    shell.classList.toggle("pos-calm",reduced.matches || data.calm);
  }
  function clock() {
    clearInterval(clockTimer);clockTimer=0;
    if (!dialog.open || document.hidden) return;
    const update=()=>{$("osClock").textContent=new Intl.DateTimeFormat("es-ES",{hour:"2-digit",minute:"2-digit"}).format(new Date());$("osClock").dateTime=new Date().toISOString();};
    update();clockTimer=setInterval(update,30000);
  }
  function show(el, visible) {el.hidden=!visible;el.inert=!visible;}
  function flushNotes() {
    clearTimeout(noteTimer);
    const input=$("posNote");
    if (input) {data.note=input.value.slice(0,12000);save();}
  }
  function leaveView() {
    flushNotes();cleanupView();cleanupView=()=>{};clearTimers();
    if (memory.picks.length===2 && !memory.matched.includes(memory.cards[memory.picks[0]])) memory.picks=[];
  }
  function download(blob,name) {
    const url=URL.createObjectURL(blob), a=document.createElement("a");
    a.href=url;a.download=name;a.target="_blank";a.rel="noopener";a.hidden=true;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    say("Archivo preparado. En móvil puede abrirse una vista para guardarlo.");
  }
  function textFile(text,name) {download(new Blob([text],{type:"text/plain;charset=utf-8"}),name);}
  function goDesktop(focus=true) {
    const previous=current;leaveView();current="";game="";phase="desktop";
    body.replaceChildren();show(windowEl,false);show(boot,false);show(desktop,true);show(taskbar,true);
    if (focus) ($("osApps").querySelector(`[data-open="${previous}"]`) || $("osGreeting")).focus({preventScroll:true});
  }
  function enterDesktop() { if (!dialog.open) return;clearTimers();goDesktop(false);$("osGreeting").focus({preventScroll:true});say("Tu ordenador está encendido. Tienes seis aplicaciones y tres juegos nuestros."); }
  function open() {
    if (!available || dialog.open) return;
    restoreFocus=true;phase="boot";applyPreferences();current="";game="";
    show(desktop,false);show(windowEl,false);show(taskbar,false);show(boot,true);
    $("osGreeting").textContent=config.greeting || "Hola, preciosaa.";
    $("osWelcomeMessage").textContent=config.message || "Este rinconcito es tuyo, mi princesa.";
    dialog.showModal();clock();
    if (reduced.matches || data.calm) enterDesktop();
    else {$("osSkipBoot").focus({preventScroll:true});later(enterDesktop,1200);}
  }
  function close(focus=true) {
    if (!dialog.open) return;
    restoreFocus=focus;leaveView();clearInterval(clockTimer);clockTimer=0;dialog.close();
  }
  function mount(html, focus=true) {
    body.innerHTML=html;body.scrollTop=0;
    if (focus) $("osAppTitle").focus({preventScroll:true});
  }
  const pageHead=(title,copy)=>`<div class="pos-pagehead"><p class="pos-kicker">Hecho para ti</p><h4>${esc(title)}</h4><p>${esc(copy)}</p></div>`;
  function openApp(id) {
    const app=apps.find(a=>a.id===id);if(!app)return;
    leaveView();current=id;game="";phase="app";
    show(boot,false);show(desktop,false);show(windowEl,true);show(taskbar,true);
    $("osAppTitle").textContent=app.name;
    ({games:renderGames,paint:renderPaint,files:renderFiles,notes:renderNotes,terminal:renderTerminal,settings:renderSettings})[id]();
    say(`${app.name} abierta. Puedes volver al escritorio con Inicio.`);
  }

  // Tres juegos con vuestra foto y detalles q ya forman parte del calendario.
  const memory={cards:[],picks:[],matched:[],moves:0};
  const symbols=[{id:"heart",name:"Te amooo"},{id:"moon-star",name:"Diciembre"},{id:"mail",name:"Tus cartas"},{id:"home",name:"Cerquita"},{id:"star",name:"Mi princesa"},{id:"heart-handshake",name:"Un abrazo"}];
  function shuffle(list) {const result=list.slice();for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;}
  function renderGames() {
    game="";
    mount(pageHead("Un ratito jugando juntos","No es un examen de lo nuestro, mi vidaa. Aquí se viene a pasarlo bien.")+`<div class="pos-game-menu">${[
      ["memory","memory","Parejitas","Encuentra seis parejas de cosas nuestras."],
      ["puzzle","puzzle","Nuestra foto","Acerca las piezas hasta volver a estar juntos."],
      ["quiz","quiz","Lo nuestro","Cinco preguntas de este pequeño diciembre."]
    ].map(([id,i,title,copy])=>`<button class="pos-game-card" data-game="${id}" type="button"><span class="pos-game-card__icon">${icon(i)}</span><span><strong>${title}</strong><small>${copy}</small></span><b aria-hidden="true">↗</b></button>`).join("")}</div><p class="pos-small">Sin cronómetros ni presión. Puedes salir y volver a jugar cuando quieras.</p>`);
  }
  const gameBar=(label)=>`<div class="pos-game-bar"><button class="pos-button pos-button--quiet" data-action="games" type="button">← Juegos</button><span>${esc(label)}</span></div>`;
  function startMemory(reset=false) {
    game="memory";
    if(reset || !memory.cards.length){memory.cards=shuffle(symbols.flatMap(s=>[s.id,s.id]));memory.picks=[];memory.matched=[];memory.moves=0;}
    mount(gameBar("Parejitas")+pageHead("Hay cosas q van juntas.","Como tú y yo, preciosaa. Toca dos tarjetas y busca su pareja.")+`<div class="pos-game-meta"><span id="posPairsCount"></span><span id="posPairsMoves"></span></div><div class="pos-memory" role="group" aria-label="Encuentra las seis parejas">${memory.cards.map((s,i)=>`<button class="pos-memory__card" id="posCard${i}" data-card="${i}" type="button"></button>`).join("")}</div><p class="pos-result" id="posPairsResult" role="status"></p><div class="pos-toolbar"><button class="pos-button" data-action="memory-reset" type="button">Volver a mezclar</button><span class="pos-small" id="posPairsBest"></span></div>`);
    updateMemory();
  }
  function updateMemory() {
    memory.cards.forEach((id,i)=>{
      const el=$(`posCard${i}`);if(!el)return;
      const matched=memory.matched.includes(id), revealed=matched||memory.picks.includes(i), symbol=symbols.find(s=>s.id===id);
      el.classList.toggle("is-revealed",revealed);el.classList.toggle("is-matched",matched);
      el.setAttribute("aria-label",`Tarjeta ${i+1}: ${revealed?symbol.name+(matched?", pareja encontrada":""):"boca abajo"}`);
      el.setAttribute("aria-disabled",String(matched||memory.picks.includes(i)||memory.picks.length===2));
      el.innerHTML=revealed?`${icon(id)}<span>${esc(symbol.name)}</span>`:'<span class="pos-memory__back" aria-hidden="true">A<span>♡</span></span>';
    });
    $("posPairsCount").textContent=`${memory.matched.length} / 6 parejas`;
    $("posPairsMoves").textContent=`${memory.moves} intentos`;
    $("posPairsBest").textContent=data.bestPairs?`Tu mejor partida aquí: ${data.bestPairs} intentos.`:"";
    if(memory.matched.length===6)$("posPairsResult").textContent="Todas juntitas. Ahora solo falta poder darte ese abrazo de verdad, mi vidaa. Te amooo.";
  }
  function pickCard(index) {
    if(game!=="memory"||memory.picks.length===2||memory.picks.includes(index)||memory.matched.includes(memory.cards[index]))return;
    memory.picks.push(index);
    if(memory.picks.length===2){
      memory.moves++;
      const [a,b]=memory.picks;
      if(memory.cards[a]===memory.cards[b]){
        memory.matched.push(memory.cards[a]);memory.picks=[];
        say(`Pareja encontrada. ${memory.matched.length} de 6.`);
        if(memory.matched.length===6){data.bestPairs=data.bestPairs?Math.min(data.bestPairs,memory.moves):memory.moves;save();}
      }else later(()=>{memory.picks=[];if(current==="games"&&game==="memory")updateMemory();},750);
    }
    updateMemory();
  }

  const puzzle={tiles:[],history:[],moves:0,peek:false};
  const neighbors=(blank)=>[blank-3,blank+3,blank%3?blank-1:-1,blank%3<2?blank+1:-1].filter(n=>n>=0&&n<9);
  function photo() {return /^fotos\/\d{2}\.(?:jpe?g|png|webp|avif)$/i.test(config?.photo||"")?config.photo:"fotos/01.jpg";}
  function startPuzzle(reset=false) {
    game="puzzle";
    if(reset||!puzzle.tiles.length){
      puzzle.tiles=[0,1,2,3,4,5,6,7,8];puzzle.history=[];puzzle.moves=0;puzzle.peek=false;
      let previous=-1;
      for(let i=0;i<18;i++){
        const blank=puzzle.tiles.indexOf(8), possible=neighbors(blank).filter(n=>n!==previous), target=possible[Math.floor(Math.random()*possible.length)];
        [puzzle.tiles[blank],puzzle.tiles[target]]=[puzzle.tiles[target],puzzle.tiles[blank]];puzzle.history.push(blank);previous=blank;
      }
      if(puzzle.tiles.every((tile,i)=>tile===i)){[puzzle.tiles[8],puzzle.tiles[5]]=[puzzle.tiles[5],puzzle.tiles[8]];puzzle.history.push(8);}
    }
    mount(gameBar("Nuestra foto")+pageHead("Un poquito más cerca.","Toca una pieza junto al hueco para moverla. También puedes usar las flechas del teclado.")+`<div class="pos-puzzle" id="posPuzzle" role="group" aria-label="Puzle de nuestra foto"></div><figure class="pos-puzzle-photo" id="posPuzzlePhoto" hidden><img src="${photo()}" alt="Los dos juntos" width="1600" height="1200"><figcaption>Nosotros, mi vidaa.</figcaption></figure><p class="pos-result" id="posPuzzleResult" role="status"></p><div class="pos-toolbar"><button class="pos-button" data-action="puzzle-hint" id="posPuzzleHint" type="button">Ayúdame un paso</button><button class="pos-button pos-button--quiet" data-action="puzzle-peek" id="posPuzzlePeek" type="button">Ver la foto</button><button class="pos-button pos-button--quiet" data-action="puzzle-reset" type="button">Mezclar otra vez</button></div><p class="pos-small">Sin límite de intentos. La ayuda recorre el camino de vuelta hasta la foto completa, paso a paso.</p>`);
    updatePuzzle();
  }
  function updatePuzzle(focusTile=null) {
    const solved=puzzle.tiles.every((tile,i)=>tile===i), blank=puzzle.tiles.indexOf(8);
    $("posPuzzle").hidden=puzzle.peek||solved;$("posPuzzlePhoto").hidden=!puzzle.peek&&!solved;
    $("posPuzzlePeek").textContent=puzzle.peek?"Volver al puzle":"Ver la foto";
    $("posPuzzleHint").disabled=solved||puzzle.peek||!puzzle.history.length;
    $("posPuzzle").innerHTML=puzzle.tiles.map((tile,index)=>tile===8?'<span class="pos-puzzle__empty" aria-label="Hueco"></span>':`<button class="pos-puzzle__tile" data-tile="${index}" data-piece="${tile}" type="button" aria-label="Pieza ${tile+1}, fila ${Math.floor(index/3)+1}, columna ${index%3+1}${neighbors(blank).includes(index)?", se puede mover":""}" style="background-image:url('${photo()}');background-position:${tile%3*50}% ${Math.floor(tile/3)*50}%"><span>${tile+1}</span></button>`).join("");
    $("posPuzzleResult").textContent=solved?"Ahí estamos, juntitos otra vez. Ojalá pudiera acercarme a ti así de fácil, preciosaa.":`${puzzle.moves} movimientos. Cada pieza tiene su sitio, mi vidaa.`;
    if(focusTile!==null)$("posPuzzle").querySelector(`[data-piece="${focusTile}"]`)?.focus({preventScroll:true});
  }
  function movePuzzle(index,hint=false) {
    const blank=puzzle.tiles.indexOf(8);if(!neighbors(blank).includes(index)||puzzle.peek)return;
    const tile=puzzle.tiles[index];
    if(hint)puzzle.history.pop();else if(puzzle.history.at(-1)===index)puzzle.history.pop();else puzzle.history.push(blank);
    [puzzle.tiles[blank],puzzle.tiles[index]]=[puzzle.tiles[index],puzzle.tiles[blank]];puzzle.moves++;
    updatePuzzle(tile);
    if(puzzle.tiles.every((t,i)=>t===i))say("Puzle completo. Los dos juntos otra vez.");
  }

  const quiz={index:0,answers:[]};
  function startQuiz(reset=false) {game="quiz";if(reset){quiz.index=0;quiz.answers=[];}renderQuiz();}
  function renderQuiz() {
    const questions=Array.isArray(config.quiz)?config.quiz:[];
    if(quiz.index>=questions.length){
      mount(gameBar("Lo nuestro")+`<div class="pos-quiz-end"><span aria-hidden="true">♡</span><h4>Cinco cositas nuestras.</h4><p>Y muchísimas más q quiero seguir viviendo contigo, mi princesa.</p><p>No hay nota ni premio por acertarlo todo. El regalo ya era tuyo desde el principio. Te amooo.</p><button class="pos-button" data-action="quiz-reset" type="button">Jugar otra vez</button></div>`);return;
    }
    const q=questions[quiz.index], selected=quiz.answers[quiz.index];
    mount(gameBar(`Pregunta ${quiz.index+1} de ${questions.length}`)+pageHead(q.question,"Un juego sobre cosas q ya te he contado, mi vidaa.")+`<div class="pos-quiz-options">${q.options.map((option,i)=>`<button class="pos-quiz-option ${selected===i?"is-selected":""}" data-answer="${i}" type="button" ${selected!==undefined?'disabled':''}><span aria-hidden="true">${String.fromCharCode(65+i)}</span>${esc(option)}</button>`).join("")}</div><div class="pos-quiz-answer" ${selected===undefined?"hidden":""}><p>${selected!==undefined&&selected!==q.answer?"Yo estaba pensando en otra cosita: ":""}${esc(q.note)}</p><button class="pos-button" id="posQuizNext" data-action="quiz-next" type="button">${quiz.index===questions.length-1?"Ver el final":"Seguimos →"}</button></div>`);
    if(selected!==undefined)$("posQuizNext").focus({preventScroll:true});
  }

  function renderFiles() {
    mount(pageHead("Una carpetita de nosotros.","Fotos y cartas q ya son nuestras. Puedes abrirlas o guardarlas, preciosaa.")+`<div class="pos-file-list">${[
      ["03","Carta para Aroha","La primera carta PDF"],["06","Si estuvieras aquí","Un abrazo escrito para ti"],["07","Un ratito para nosotros","Nuestro diciembre, mi vidaa"]
    ].map(([day,title,hint])=>`<a class="pos-file" href="cartas/${day}.pdf" target="_blank" rel="noopener" aria-label="${esc(title)}: abrir PDF en otra pestaña"><span class="pos-file__type">PDF</span><span><strong>${title}</strong><small>${hint}</small></span><span aria-hidden="true">↗</span></a>`).join("")}<button class="pos-file" data-action="five-notes" type="button"><span class="pos-file__type">TXT</span><span><strong>Cinco cosas q me encantan de ti</strong><small>Guardar tus cinco notas como texto</small></span><span aria-hidden="true">↓</span></button><button class="pos-file" data-action="little-note" type="button"><span class="pos-file__type">TXT</span><span><strong>Muchas ganas de verte</strong><small>Una cosita q te he dejado aquí dentro</small></span><span aria-hidden="true">↓</span></button></div><figure class="pos-photo"><img src="${photo()}" alt="Los dos juntos" width="1600" height="1200" decoding="async"><figcaption>Mi parte favorita: estar a tu lado.</figcaption></figure><div class="pos-toolbar"><a class="pos-button pos-button--quiet" href="${photo()}" download="nosotros.jpg" target="_blank" rel="noopener">Guardar nuestra foto</a></div><p class="pos-small">Los PDF se abren aparte. Este ordenador no muestra archivos privados de tu móvil.</p>`);
  }
  function renderNotes() {
    mount(pageHead("Un papel en blanco para ti.","Aquí puedes escribir lo q quieras. No me llega a mí ni se envía a nadie.")+`<label class="pos-label" for="posNote">Mis notas</label><textarea class="pos-notepad" id="posNote" maxlength="12000" placeholder="Hoy me apetece escribir…" spellcheck="true"></textarea><div class="pos-note-meta"><span id="posNoteState" role="status"></span><span id="posNoteCount"></span></div><button class="pos-button" data-action="save-note" type="button">Guardar una copia .txt</button><p class="pos-small">Solo en este navegador. Si borras sus datos o cambias de móvil, no se trasladan: descarga una copia para conservarlas.</p>`);
    $("posNote").value=data.note;noteFeedback();
    $("posNote").addEventListener("input",()=>{
      data.note=$("posNote").value;$("posNoteState").textContent="Escribiendo…";$("posNoteCount").textContent=`${data.note.length} / 12000`;
      clearTimeout(noteTimer);noteTimer=setTimeout(()=>{save();noteFeedback();},450);
    });
  }
  function noteFeedback() {if(!$("posNoteState"))return;$("posNoteState").textContent=storageOK?"Guardado en este navegador":"No se puede guardar aquí. Descarga una copia.";$("posNoteCount").textContent=`${data.note.length} / 12000`;}

  let paintColor="#294b3b",paintWidth=5,paintUndo=[];
  function renderPaint() {
    mount(pageHead("Algo hecho por tus manos.","Dibuja con el dedo, preciosaa. No tiene q salir perfecto para ser bonito.")+`<div class="pos-paint-tools"><fieldset class="pos-colors"><legend class="sr-only">Color del pincel</legend>${[["#294b3b","Verde"],["#8d3e42","Lacre"],["#9b742d","Dorado"],["#315f82","Azul"],["#d47d77","Rosa"],["#f8f2e7","Goma"]].map(([color,label])=>`<button type="button" data-color="${color}" aria-label="${label}" aria-pressed="${color===paintColor}" style="--swatch:${color}"></button>`).join("")}</fieldset><label class="pos-brush">Trazo <select id="posBrush"><option value="3">Fino</option><option value="5">Medio</option><option value="11">Grueso</option></select></label></div><div class="pos-paint-pad"><canvas id="posCanvas" tabindex="0" aria-label="Lienzo para dibujar con el dedo o el teclado" aria-describedby="posPaintHelp"></canvas></div><div class="pos-toolbar"><button class="pos-button pos-button--quiet" data-action="paint-undo" type="button">Deshacer</button><button class="pos-button pos-button--quiet" data-action="paint-clear" type="button">Borrar lienzo</button><button class="pos-button" data-action="paint-save" type="button">Guardar dibujo PNG</button></div><p class="pos-small" id="posPaintHelp">También puedes dibujar con teclado: Espacio baja o levanta el pincel y las flechas lo mueven. Se guarda aquí, no se envía a nadie.</p>`);
    $("posBrush").value=String(paintWidth);$("posBrush").addEventListener("change",()=>paintWidth=Number($("posBrush").value));
    const canvas=$("posCanvas"),ctx=canvas.getContext("2d");
    if(!ctx){say("Este navegador no permite dibujar en el lienzo.");return;}
    let active=null,rect=null,keyboard=false,cursor=[0.5,0.5];
    const remember=()=>{paintUndo.push(JSON.stringify(data.drawing));if(paintUndo.length>20)paintUndo.shift();};
    function draw() {
      rect=canvas.getBoundingClientRect();const dpr=Math.min(devicePixelRatio||1,2);
      canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle="#f8f2e7";ctx.fillRect(0,0,rect.width,rect.height);
      [...data.drawing,...(active?[active]:[])].forEach(s=>{
        ctx.strokeStyle=s.color;ctx.fillStyle=s.color;ctx.lineWidth=s.width;ctx.lineCap="round";ctx.lineJoin="round";
        if(s.points.length===1){ctx.beginPath();ctx.arc(s.points[0][0]*rect.width,s.points[0][1]*rect.height,s.width/2,0,Math.PI*2);ctx.fill();}
        else {ctx.beginPath();s.points.forEach((p,i)=>{const x=p[0]*rect.width,y=p[1]*rect.height;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();}
      });
      if(document.activeElement===canvas){ctx.beginPath();ctx.strokeStyle="#294b3b";ctx.lineWidth=1;ctx.arc(cursor[0]*rect.width,cursor[1]*rect.height,6,0,Math.PI*2);ctx.stroke();}
    }
    const point=e=>[Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width)),Math.max(0,Math.min(1,(e.clientY-rect.top)/rect.height))];
    function finish() {if(!active)return;data.drawing.push(active);data.drawing=data.drawing.slice(-80);active=null;keyboard=false;save();draw();}
    canvas.addEventListener("pointerdown",e=>{if(e.button!==0)return;e.preventDefault();finish();remember();rect=canvas.getBoundingClientRect();canvas.setPointerCapture(e.pointerId);active={color:paintColor,width:paintWidth,points:[point(e)]};cursor=point(e);draw();});
    canvas.addEventListener("pointermove",e=>{if(!active||keyboard)return;if(active.points.length<500)active.points.push(point(e));cursor=point(e);draw();});
    canvas.addEventListener("pointerup",finish);canvas.addEventListener("pointercancel",finish);canvas.addEventListener("lostpointercapture",finish);
    canvas.addEventListener("keydown",e=>{
      if(e.key===" "){e.preventDefault();if(active)finish();else{remember();keyboard=true;active={color:paintColor,width:paintWidth,points:[cursor.slice()]};}draw();return;}
      const dir={ArrowLeft:[-0.025,0],ArrowRight:[0.025,0],ArrowUp:[0,-0.025],ArrowDown:[0,0.025]}[e.key];
      if(!dir)return;e.preventDefault();cursor=cursor.map((v,i)=>Math.max(0,Math.min(1,v+dir[i])));if(active&&active.points.length<500)active.points.push(cursor.slice());draw();
    });
    canvas.addEventListener("focus",draw);canvas.addEventListener("blur",()=>{finish();draw();});
    const observer=new ResizeObserver(draw);observer.observe(canvas);
    canvas.posDraw=draw;canvas.posFinish=finish;canvas.posRemember=remember;
    cleanupView=()=>{finish();observer.disconnect();};draw();
  }

  let terminalLines=["PreciosaaOS · Terminal del amor","Esto no ejecuta comandos en tu móvil. Solo sabe unas cuantas cosas bonitas.","Escribe ayuda para empezar, mi vidaa."];
  function renderTerminal() {
    mount(pageHead("Hay cosas q se dicen con comandos.","Este terminal es un juguete programado para ti. No accede a tu teléfono.")+`<div class="pos-terminal"><pre id="posTerminalOutput" aria-label="Respuestas del terminal"></pre><form id="posTerminalForm"><label for="posCommand">preciosaa@nosotros:~$</label><div><input id="posCommand" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="120" placeholder="ayuda"><button type="submit" aria-label="Enviar comando">↵</button></div></form></div><div class="pos-command-hints"><button class="pos-button pos-button--quiet" data-command="tequiero" type="button">tequiero</button><button class="pos-button pos-button--quiet" data-command="abrazame" type="button">abrazame</button><button class="pos-button pos-button--quiet" data-command="diciembre" type="button">diciembre</button></div>`);
    terminalOutput();$("posTerminalForm").addEventListener("submit",e=>{e.preventDefault();const input=$("posCommand"),command=input.value;input.value="";runCommand(command);});
  }
  function terminalOutput(){const out=$("posTerminalOutput");if(out){out.textContent=terminalLines.join("\n\n");out.scrollTop=out.scrollHeight;}}
  function runCommand(raw) {
    const command=String(raw).trim().toLowerCase();if(!command)return;
    terminalLines.push(`> ${raw}`);
    if(command==="limpiar"||command==="clear")terminalLines=[];
    else if(command.startsWith("abrir ")){
      const app={juegos:"games",paint:"paint",notas:"notes",archivos:"files",ajustes:"settings"}[command.slice(6)];
      if(app){openApp(app);return;}terminalLines.push("Prueba: abrir juegos, abrir paint, abrir notas, abrir archivos o abrir ajustes.");
    }else{
      const responses={
        ayuda:"Comandos: tequiero · abrazame · diciembre · ls · fecha · abrir juegos · abrir paint · abrir notas · abrir archivos · abrir ajustes · limpiar",
        tequiero:"Te quiero muchoo, mi princesa. Y sí, he programado un ordenador entero para volver a decírtelo.",
        abrazame:"[ Abrazo preparado ] Ojalá pudiera dártelo en persona, preciosaa. De momento te lo dejo aquí: cerquita, sin prisas y con un beso después.",
        diciembre:"Me gustan los ratitos nuestros. Los del diciembre pasado y los q todavía quiero compartir contigo, mi vidaa.",
        ls:"nosotros.jpg\ncarta-03.pdf\nsi-estuvieras-aqui.pdf\nun-ratito-para-nosotros.pdf\ncinco-cosas.txt\nmuchas-ganas-de-verte.txt",
        fecha:new Intl.DateTimeFormat("es-ES",{dateStyle:"full"}).format(new Date()),
        "sudo abrazame":"Permiso concedido: un abrazo de los q no caben en la pantalla, mi vidaa."
      };
      const response=Object.hasOwn(responses,command)?responses[command]:"";
      terminalLines.push(response||"Ese comando todavía no me lo sé, preciosaa. Escribe ayuda y te enseño los q sí.");
      say(response||"Comando no reconocido. Escribe ayuda.");
    }
    terminalLines=terminalLines.slice(-40);terminalOutput();
  }
  function renderSettings() {
    mount(pageHead("A tu gusto, mi princesa.","Elige el fondo de tu pequeño ordenador. Lo guardo solo en este navegador.")+`<fieldset class="pos-wallpapers"><legend>Fondo de escritorio</legend>${[["pine","Noche de invierno"],["moon","Nuestra luna"],["dawn","Luz de mañana"]].map(([id,name])=>`<button class="pos-wallpaper-choice" data-wallpaper="${id}" aria-pressed="${data.wallpaper===id}" type="button"><span class="pos-wallpaper-sample pos-wallpaper-sample--${id}" aria-hidden="true"></span>${name}</button>`).join("")}</fieldset><label class="pos-calm-setting"><input type="checkbox" id="posCalm" ${data.calm?"checked":""}> Animaciones más tranquilas</label><p class="pos-small">Si tu móvil tiene movimiento reducido, siempre lo respetamos.</p><div class="pos-about"><span aria-hidden="true">pOS</span><h4>PreciosaaOS 1.0</h4><p>Seis apps. Tres juegos nuestros.<br>Cero instalaciones. Muchoo cariño.</p><p>Lo q escribes o dibujas no se envía a nadie. El navegador lo guarda aquí; puedes descargar copias para no perderlo.</p></div>`);
    $("posCalm").addEventListener("change",()=>{data.calm=$("posCalm").checked;applyPreferences();save();say("Preferencia de movimiento guardada.");});
  }

  body.addEventListener("click",e=>{
    const button=e.target.closest("button");if(!button)return;
    if(button.dataset.game){if(button.dataset.game==="memory")startMemory();if(button.dataset.game==="puzzle")startPuzzle();if(button.dataset.game==="quiz")startQuiz();return;}
    if(button.dataset.card!==undefined){pickCard(Number(button.dataset.card));return;}
    if(button.dataset.tile!==undefined){movePuzzle(Number(button.dataset.tile));return;}
    if(button.dataset.answer!==undefined){quiz.answers[quiz.index]=Number(button.dataset.answer);renderQuiz();return;}
    if(button.dataset.command){runCommand(button.dataset.command);return;}
    if(button.dataset.color){paintColor=button.dataset.color;body.querySelectorAll("[data-color]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));return;}
    if(button.dataset.wallpaper){data.wallpaper=button.dataset.wallpaper;applyPreferences();save();body.querySelectorAll("[data-wallpaper]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));say("Fondo guardado.");return;}
    const action=button.dataset.action, canvas=$("posCanvas");
    if(action==="games"){leaveView();renderGames();}
    if(action==="memory-reset"){clearTimers();startMemory(true);}
    if(action==="puzzle-reset")startPuzzle(true);
    if(action==="puzzle-hint"&&puzzle.history.length)movePuzzle(puzzle.history.at(-1),true);
    if(action==="puzzle-peek"){puzzle.peek=!puzzle.peek;updatePuzzle();}
    if(action==="quiz-next"){quiz.index++;renderQuiz();}
    if(action==="quiz-reset")startQuiz(true);
    if(action==="five-notes"){
      const notes=window.AROHA_LETTERS?.[4]?.notes;
      if(notes)textFile(notes.items.map((item,i)=>`${i+1}. ${item.title}\n\n${item.body}`).join("\n\n—\n\n")+`\n\n${notes.closing}`,"cinco-cosas-para-mi-princesa.txt");
    }
    if(action==="save-note"){flushNotes();textFile(data.note,"mis-notas-preciosaa.txt");}
    if(action==="little-note")textFile("Mi vidaa,\n\nHe programado un ordenador y aun así hay algo q no he conseguido hacer: sacar un abrazo de esta pantalla.\n\nAsí q, cuando nos veamos, me acerco yo y te lo doy bien. Mientras tanto, te dejo este rinconcito y todas mis ganas de verte, preciosaa.\n\nTe amooo, mi princesa.","muchas-ganas-de-verte.txt");
    if(action==="paint-undo"&&canvas){canvas.posFinish();if(paintUndo.length)data.drawing=JSON.parse(paintUndo.pop());save();canvas.posDraw();}
    if(action==="paint-clear"&&canvas){canvas.posFinish();canvas.posRemember();data.drawing=[];save();canvas.posDraw();say("Lienzo en blanco. Puedes recuperar el dibujo con Deshacer.");}
    if(action==="paint-save"&&canvas){canvas.posFinish();canvas.blur();canvas.toBlob(blob=>{if(blob)download(blob,"mi-dibujo-preciosaa.png");},"image/png");}
  });
  body.addEventListener("keydown",e=>{
    if(game!=="puzzle"||!e.target.closest("#posPuzzle"))return;
    const blank=puzzle.tiles.indexOf(8),index={ArrowLeft:blank-1,ArrowRight:blank+1,ArrowUp:blank-3,ArrowDown:blank+3}[e.key];
    if(index===undefined)return;e.preventDefault();if(neighbors(blank).includes(index))movePuzzle(index);
  });
  $("osApps").innerHTML=apps.map((app,i)=>`<div role="listitem"><button class="pos-app-icon" data-open="${app.id}" style="--app-i:${i}" type="button"><span class="pos-app-icon__tile">${icon(app.icon)}</span><strong>${app.name}</strong><span class="sr-only">${app.hint}</span></button></div>`).join("");
  $("osApps").addEventListener("click",e=>{const b=e.target.closest("[data-open]");if(b)openApp(b.dataset.open);});
  $("osAppBack").addEventListener("click",()=>goDesktop());
  $("osStart").addEventListener("click",()=>goDesktop());
  $("osSkipBoot").addEventListener("click",enterDesktop);
  $("osExit").addEventListener("click",()=>close());launch.addEventListener("click",open);
  dialog.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(current)goDesktop();else close();return;}
    if(e.key!=="Tab"||e.altKey||e.ctrlKey||e.metaKey)return;
    const controls=[...dialog.querySelectorAll('button:not(:disabled),a[href],input,textarea,select,[tabindex="0"]')].filter(el=>!el.closest("[hidden],[inert]")&&el.getClientRects().length);
    const first=controls[0],last=controls.at(-1),active=document.activeElement;
    if(!controls.includes(active)){e.preventDefault();(e.shiftKey?last:first)?.focus();}
    else if(!e.shiftKey&&active===last){e.preventDefault();first?.focus();}
    else if(e.shiftKey&&active===first){e.preventDefault();last?.focus();}
  });
  dialog.addEventListener("cancel",e=>{e.preventDefault();e.stopPropagation();later(()=>{if(current)goDesktop();else close();},0);});
  dialog.addEventListener("close",()=>{leaveView();phase="closed";current="";clearInterval(clockTimer);clockTimer=0;if(restoreFocus&&$("letterDialog").open&&!$("letterComputer").hidden)launch.focus({preventScroll:true});});
  document.addEventListener("visibilitychange",()=>{shell.classList.toggle("is-paused",document.hidden);if(document.hidden){flushNotes();$("posCanvas")?.posFinish?.();}clock();});
  reduced.addEventListener("change",()=>{applyPreferences();if(dialog.open&&phase==="boot"&&reduced.matches)enterDesktop();});
  window.AROHA_POCKET_OS={
    configure(day,value){if(dialog.open)close(false);available=day===8&&Boolean(value);config=value||null;$("letterComputer").hidden=!available;},
    close,isOpen:()=>dialog.open
  };
})();
