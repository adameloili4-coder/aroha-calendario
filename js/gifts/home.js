import { decorations, frontDoor, drawStar } from "./craft.js";
import { reduced } from "./art.js";
import { printStrip } from "./portraits.js";
import { tvFrame } from "./television.js";

const visited = new Map();

// La alternativa para móviles sin WebGL usa un render de la misma maqueta.
function flatRoom(stage, colors) {
  const canvas=document.createElement("canvas");
  canvas.className="apt-model apt-flat";
  canvas.width=1380;canvas.height=1210;
  const c=canvas.getContext("2d");
  const source=new Image();
  let placed=false, bright=true;
  const positions={star:[.76,.215],frames:[.24,.31],tv:[.54,.367],box:[.48,.5]};
  function paint(){
    if(!source.naturalWidth)return;
    c.clearRect(0,0,1380,1210);
    c.drawImage(source,0,0);
    if(placed){
      c.save();c.translate(1047,271);c.scale(.37,.37);drawStar(c,colors);c.restore();
    }
    canvas.style.filter=bright?"":"brightness(.6) saturate(.75)";
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight,s=Math.min(w/1380,h/1210);
    for(const pin of stage.querySelectorAll("[data-pin]")){
      const [x,y]=positions[pin.dataset.pin];
      pin.style.left=w/2+(x-.5)*1380*s+"px";pin.style.top=h/2+(y-.5)*1210*s+"px";
    }
  }
  source.onload=paint;
  source.src="assets/regalos/24/salon.webp";
  stage.prepend(canvas);
  const watcher=new ResizeObserver(resize);watcher.observe(stage);
  return {
    canvas,flat:true,
    place(value){placed=value;paint();},
    lamps(on){bright=on;paint();},
    clean(){watcher.disconnect();canvas.remove();source.onload=null;},
    capture:()=>canvas,
    screen(video,frame){
      if(!video)return;
      video.style.transform=`rotate(${frame.angle}rad) scale(${frame.zoom}) translate(${-100*frame.x}%,${-100*frame.y}%)`;
    },
    focus(name){
      const xy=positions[name];
      canvas.style.transformOrigin=xy?xy[0]*100+"% "+xy[1]*100+"%":"";
      canvas.style.transform=xy?"scale(1.33)":"";
    }
  };
}

function wallpaper(image) {
  const canvas=document.createElement("canvas");
  canvas.width=1200;canvas.height=2160;
  const c=canvas.getContext("2d");
  const night=c.createRadialGradient(590,1030,90,600,980,1320);
  night.addColorStop(0,"#425f72");night.addColorStop(.63,"#10263d");night.addColorStop(1,"#08132a");
  c.fillStyle=night;c.fillRect(0,0,1200,2160);
  for(let i=0;i<690;i++){
    const x=(i*673)%1200,y=(i*i*31+29*i)%2160;
    c.fillStyle=i%4?"#faffff66":"#fffffff2";
    c.beginPath();c.arc(x,y,i%3+1,0,Math.PI*2);c.fill();
  }
  c.drawImage(image,0,485,1200,1052);
  c.textAlign="center";
  c.font="108px Parisienne, cursive";c.fillStyle="#ffe8b3";c.fillText("Para Aroha",600,1685);
  c.font="34px Georgia, serif";c.fillText("A  +  A     ·     24  /  12  /  2026",600,1770);
  const download=document.createElement("a");
  download.href=canvas.toDataURL("image/png");
  download.download="Nochebuena-de-Aroha.png";
  download.click();
}

export function openHome(section,gift,options) {
  const parts=gift.video ? ["star","frames","tv"] : ["star","frames"];
  const {signal,store,preview}=options;
  const {colors,lines}=decorations(options);
  const dialog=document.getElementById("apartment");
  const get=selector=>dialog.querySelector(selector);
  const stage=get(".apt-stage"), consoleBar=get(".apt-console"), nav=get(".apt-places");
  const status=get(".apt-status"), buttons=get(".apt-actions"), pins=get(".apt-pins");
  const view=get(".apt-view"), commands=get(".apt-view-buttons"), paper=get(".apt-paper");
  const photo=get(".apt-photo"), tv=get(".apt-tv"), video=get("video");
  const exit=get("[data-exit]"), light=get("[data-lights]");
  const key="aroha.dec26.room."+(preview?"preview":"live");
  const saved=visited.get(key) || store.get(key,[]);
  const done=new Set(parts.filter(name=>Array.isArray(saved)&&saved.includes(name)));
  const places=[...dialog.querySelectorAll("[data-place]")];
  const enter=section.querySelector("button");
  let session, room, mode="", drag, rotate, reveal, currentPhoto=0;
  let television;
  const ready=()=>parts.every(name=>done.has(name));
  frontDoor(section.querySelector("canvas"),lines);

  function button(target,text,fn,primary=false) {
    const b=document.createElement("button");
    b.type="button";b.textContent=text;
    b.className=primary?"apt-button main-btn":"apt-button";
    b.onclick=fn;
    target.append(b);
    return b;
  }
  function update() {
    for(const el of places){
      const name=el.dataset.place;
      el.classList.toggle("seen",done.has(name));
      el.classList.toggle("available",name==="box"&&ready());
      el.setAttribute("aria-label",el.textContent.trim()+(done.has(name)?", visto":""));
    }
    for(const pin of pins.children){
      pin.classList.toggle("seen",done.has(pin.dataset.pin));
    }
  }
  function collect(name){
    done.add(name);
    visited.set(key,[...done]);
    if(!preview)store.set(key,[...done]);
    update();
  }
  function overlay(show) {
    view.onkeydown=photo.ontouchstart=photo.ontouchend=null;
    view.hidden=!show;
    for(const item of [get(".apt-head"),stage,consoleBar])item.inert=show;
    photo.hidden=paper.hidden=true;
    commands.replaceChildren();
    photo.querySelector("img").removeAttribute("src");
    if(!show&&dialog.open)buttons.lastChild?.focus({preventScroll:true});
  }
  function album(){
    overlay(true);
    photo.hidden=false;
    const all=gift.photos;
    const img=photo.querySelector("img"),caption=photo.querySelector("figcaption");
    caption.hidden=false;
    function swap(offset){
      currentPhoto=(currentPhoto+offset+all.length)%all.length;
      img.alt=gift.photoAlt?.[currentPhoto] || "Los dos · "+(currentPhoto+1);
      img.src=all[currentPhoto];
      caption.textContent=(currentPhoto+1)+" / "+all.length;
    }
    currentPhoto=0;
    swap(0);
    if(all.length>1)button(commands,"Anterior",()=>swap(-1));
    button(commands,"Cerrar",()=>overlay(false),true).focus();
    if(all.length>1){
      button(commands,"Siguiente",()=>swap(1));
      let start;
      photo.ontouchstart=e=>{start=e.touches.length===1 ? e.touches[0].clientX : null;};
      photo.ontouchend=e=>{
        if(start===null || e.touches.length)return;
        const distance=e.changedTouches[0].clientX-start;
        if(Math.abs(distance)>44)swap(distance<0 ? 1 : -1);
      };
      view.onkeydown=e=>{
        if(e.key==="ArrowLeft" || e.key==="ArrowRight"){
          e.preventDefault();
          swap(e.key==="ArrowLeft" ? -1 : 1);
        }
      };
    }
  }
  function booth(){
    overlay(true);
    photo.hidden=false;
    photo.querySelector("figcaption").hidden=true;
    const img=photo.querySelector("img");
    img.src=printStrip();
    img.alt="Los dos en tres dibujos de fotomatón. En el último hacemos la V.";
    button(commands,"Cerrar",()=>overlay(false)).focus();
    button(commands,"Guardar la tira",()=>{
      const link=document.createElement("a");
      link.href=img.src;link.download="Fotomaton-Aroha.png";link.click();
    },true);
  }
  function letter(){
    overlay(true);
    paper.hidden=false;
    paper.replaceChildren();
    const label=document.createElement("small");
    label.textContent="Nochebuena · 2026";paper.append(label);
    const heading=document.createElement("h3");heading.textContent="Aroha,";paper.append(heading);
    for(const paragraph of gift.letter){
      const p=document.createElement("p");p.textContent=paragraph;paper.append(p);
    }
    paper.scrollTop=0;
    button(commands,"Volver al salón",()=>{overlay(false);visit("");}).focus({preventScroll:true});
    button(commands,"Guardar fondo",()=>wallpaper(room.capture()),true);
  }
  function turnOff(){
    if(!television)return;
    television.abort();
    television=null;
    video.pause();
    room.screen(null);
    video.style.removeProperty("transform");
    video.removeAttribute("src");
    video.load();
    tv.hidden=true;
    tv.classList.remove("apt-tv-flat");
    get(".apt-playback").hidden=true;
  }
  function turnOn(){
    status.textContent="";
    if(!gift.video)return;
    television=new AbortController();
    const watch={signal:television.signal};
    const bar=get(".apt-playback"),seek=bar.querySelector("input");
    const time=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
    let frame;
    function sync(){
      if(!Number.isFinite(video.duration))return;
      seek.max=video.duration;
      seek.value=video.currentTime;
      bar.firstElementChild.textContent=time(video.currentTime);
      bar.lastElementChild.textContent=time(video.duration);
      seek.setAttribute("aria-valuetext",time(video.currentTime)+" de "+time(video.duration));
      bar.hidden=false;
    }
    function showFrame(time=video.currentTime){
      if(video.readyState<2 || watch.signal.aborted)return;
      room.screen(video,tvFrame(gift.videoFraming,time,video.videoWidth/video.videoHeight));
    }
    function tick(now,metadata){
      frame=null;
      if(video.paused || watch.signal.aborted)return;
      showFrame(metadata?.mediaTime);
      frame=video.requestVideoFrameCallback?.(tick) ?? requestAnimationFrame(tick);
    }
    function stopTick(){
      if(frame==null)return;
      if(video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(frame);
      else cancelAnimationFrame(frame);
      frame=null;
    }
    function toggle(){
      if(!video.paused){video.pause();return;}
      if(!done.has("tv"))collect("tv");
      status.textContent="";
      if(!video.hasAttribute("src") || video.error)video.src=gift.video;
      video.play().catch(error=>{
        if(watch.signal.aborted || error.name==="AbortError")return;
        status.textContent="No se ha podido reproducir el vídeo.";
        play.textContent="Reintentar";
      });
    }
    tv.hidden=false;
    tv.classList.toggle("apt-tv-flat",!!room.flat);
    const play=button(buttons,"Ver el vídeo",toggle,true);
    stage.addEventListener("click",event=>{
      if(event.target===room.canvas || (room.flat && event.target===stage))toggle();
    },watch);
    seek.addEventListener("input",()=>{video.currentTime=Number(seek.value);},watch);
    video.addEventListener("timeupdate",sync,watch);
    video.addEventListener("loadedmetadata",sync,watch);
    video.addEventListener("loadeddata",()=>showFrame(),watch);
    video.addEventListener("seeked",()=>showFrame(),watch);
    video.addEventListener("play",()=>{play.textContent="Pausar";},watch);
    video.addEventListener("playing",()=>{
      stopTick();
      tick();
    },watch);
    video.addEventListener("pause",()=>{
      stopTick();
      play.textContent=video.ended?"Volver a ver":"Seguir";
    },watch);
    video.addEventListener("ended",()=>{play.textContent="Volver a ver";},watch);
    watch.signal.addEventListener("abort",stopTick,{once:true});
  }
  function visit(place){
    if(!room)return;
    clearTimeout(reveal);
    turnOff();
    mode=place;
    nav.hidden=pins.hidden=!!place;
    buttons.replaceChildren();
    room.focus(place);
    if(!place){
      status.textContent=ready()?"Ya puedes abrir el regalo de la mesa.":
        room.flat?"Toca los puntos del salón.":"Arrastra para girar el salón y toca los puntos.";
      if(ready())button(buttons,"Guardar fondo",()=>wallpaper(room.capture()));
      update();
      return;
    }
    const back=button(buttons,"Volver",()=>visit(""));
    if(place==="star"){
      status.textContent=done.has("star")?"Le queda bien ahí arriba.":"Te dejé la parte de arriba del árbol.";
      if(!done.has("star"))button(buttons,"Poner mi estrella",()=>{
        collect("star");room.place(true,true);
        status.textContent="Sabía que ibas a elegir bien los colores.";
        buttons.replaceChildren();
        button(buttons,"Volver al salón",()=>visit(""),true).focus({preventScroll:true});
      },true);
    }
    if(place==="frames"){
      collect("frames");
      status.textContent=gift.photos.length?"Las quería tener aquí, una a cada lado.":"A ver si reconoces la pose que hacemos en la última.";
      button(buttons,"Fotomatón",booth,!gift.photos.length);
      if(gift.photos.length)button(buttons,"Ver las fotos",album,true);
    }
    if(place==="tv")turnOn();
    if(place==="box"){
      if(ready()){
        status.textContent="Este sí es el último.";
        const open=button(buttons,"Desatar el lazo",()=>{
          open.disabled=true;
          room.unwrap?.();
          reveal=setTimeout(()=>{
            open.disabled=false;
            letter();
          },reduced.matches || room.flat ? 0 : 1320);
        },true);
      }else{
        const pending=parts.find(name=>!done.has(name));
        status.textContent="Antes de abrirlo, te falta "+parts.filter(name=>!done.has(name)).map(name=>(
          {star:"poner la estrella",frames:"mirar los cuadros",tv:"encender la tele"}[name]
        )).join(", ")+".";
        button(buttons,({star:"Ir al árbol",frames:"Ver cuadros",tv:"Ir a la tele"})[pending],()=>visit(pending),true);
      }
    }
    if(back.isConnected)buttons.lastChild.focus({preventScroll:true});
  }
  function dispose() {
    session?.abort();session=null;
    turnOff();
    clearTimeout(reveal);
    cancelAnimationFrame(rotate);drag=null;
    overlay(false);
    room?.clean();room=null;
    stage.querySelectorAll(".apt-model").forEach(el=>el.remove());
    buttons.replaceChildren();mode="";
  }
  async function load(){
    if(dialog.open)return;
    const run=session=new AbortController();
    nav.hidden=pins.hidden=true;
    light.setAttribute("aria-pressed","true");
    light.disabled=true;
    status.textContent="Abriendo la puerta…";
    dialog.showModal();
    try {
      const {makeRoom}=await import("./room.js");
      if(run.signal.aborted)return;
      room=makeRoom(stage,colors,gift.photos);
    }catch(error){
      if(run.signal.aborted)return;
      stage.querySelectorAll(".apt-model").forEach(el=>el.remove());
      room=flatRoom(stage,colors);
    }
    room.place(done.has("star"));
    light.disabled=false;
    visit("");
  }
  enter.addEventListener("click",load,{signal});
  dialog.addEventListener("close",dispose,{signal});
  for(const el of [...places,...pins.children]){
    el.addEventListener("click",()=>visit(el.dataset.place||el.dataset.pin),{signal});
  }
  exit.addEventListener("click",()=>dialog.close(),{signal});
  light.addEventListener("click",()=>{
    const on=light.getAttribute("aria-pressed")!=="true";
    light.setAttribute("aria-pressed",String(on));
    room.lamps(on);
  },{signal});
  stage.addEventListener("pointerdown",e=>{
    if(mode||!room?.turn||e.target!==room.canvas||!e.isPrimary)return;
    stage.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY};
  },{signal});
  stage.addEventListener("pointermove",e=>{
    if(!drag||mode||!stage.hasPointerCapture(e.pointerId))return;
    cancelAnimationFrame(rotate);
    rotate=requestAnimationFrame(()=>{
      if(!drag||mode||!room)return;
      room.turn((e.clientX-drag.x)/stage.clientWidth,(e.clientY-drag.y)/stage.clientHeight);
      drag={x:e.clientX,y:e.clientY};
    });
  },{signal});
  stage.addEventListener("lostpointercapture",()=>drag=null,{signal});
  function goBack(e){
    e.preventDefault();
    e.stopPropagation();
    if(!view.hidden)overlay(false);
    else if(mode)visit("");
    else dialog.close();
  }
  dialog.addEventListener("cancel",goBack,{signal});
  dialog.addEventListener("keydown",e=>{
    if(e.key==="Escape")return goBack(e);
    if(!mode && room?.turn && ["ArrowRight","ArrowLeft"].includes(e.key)){
      e.preventDefault();room.turn(e.key==="ArrowRight" ? .06 : -.06,0);
    }
  },{signal});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden)video.pause();
  },{signal});
  signal.addEventListener("abort",()=>{if(dialog.open)dialog.close();dispose();});
}
