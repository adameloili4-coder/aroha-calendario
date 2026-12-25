import { surface, glow, shade, oval, shape, spark } from "./art.js";

const jewels = [
  ["Ámbar", "#ffae33", "#fff1a0", "#b75017"],
  ["Turquesa", "#28b7b2", "#acfff6", "#00606b"],
  ["Rubí", "#c62d44", "#ffb78d", "#751125"],
  ["Zafiro", "#3c77df", "#b4eaff", "#263893"],
  ["Rosa", "#ea758f", "#fff0ce", "#96234f"],
  ["Nácar", "#ffe4c1", "#fffdf3", "#c59361"]
];
const initial = [0, 1, 0, 2, 0, 1];
const memory = new Map();
function read({store, preview}, item) {
  const name = "aroha.dec26." + (preview ? "prueba." : "") + item;
  return {
    value: memory.get(name) ?? store.get(name),
    write(data) {
      memory.set(name, data);
      if (!preview) store.set(name, data);
    }
  };
}

export function decorations(options) {
  const colors = read(options, "glass").value;
  const lines = read(options, "key").value;
  return {
    colors: Array.isArray(colors) && colors.length === 6 && colors.every(i => jewels[i]) ? [...colors] : [...initial],
    lines: Array.isArray(lines) ? lines : []
  };
}

function randomSequence() {
  let n = 64;
  return () => (n = n * 16807 % 2147483647) / 2147483647;
}

function brass(ctx, y, h) {
  return shade(ctx, y, y + h, "#78411a", "#ffdc80", "#fff6c1", "#c07a29", "#7b401f", "#ffda80", "#935622");
}

function line(c, d, stroke, w = 1) {
  shape(c, d, null, stroke, w);
}

function ring(c, x,y, r, w) {
  c.beginPath();
  c.arc(x,y,r,0,Math.PI*2);
  c.lineWidth = w+2;
  c.strokeStyle = "#492719";
  c.stroke();
  c.lineWidth = w;
  c.strokeStyle = brass(c, y-r,r*2);
  c.stroke();
}

function velvet(c, green = false) {
  const random = randomSequence();
  c.fillStyle = green ? glow(c,178,98,345,"#3e7265","#16413d","#082628","#0b1821") :
    shade(c, 0,380,"#061423","#163053","#2b5165","#10293d");
  c.fillRect(0,0,450,380);
  for (let i=0; i<25000; i++) {
    c.fillStyle = i % 2 ? "#ffffff0e" : "#09061714";
    c.fillRect(random()*450, random()*380, .4+random(), .8);
  }
  for (let i=0; i<43; i++) {
    const x=random()*450, y=random()*380, r=3+random()*17;
    if (green && (x>35 && x<408)) continue;
    oval(c,x,y,r*3,r*3,glow(c,x,y,r*3,"#ffc46773","#ffc46700"));
    oval(c,x,y,r,r,"#fff4cd42");
  }
}

function starTip(c, index) {
  const [,color,light,dark] = jewels[index];
  shape(c, "M0 -155 L44 -74 L0 0 L-44 -74 Z", shade(c,-146,0,light,color,dark), "#422416", 5);
  shape(c,"M0 -155 L0 0 L-44 -74 Z",shade(c,-145,0,color,light,color));
  shape(c,"M0 -148 L-6 -72 L-42 -74 Z","#ffffff42");
  shape(c,"M0 -148 L28 -72 L3 -16 Z","#3609112b");
  shape(c,"M-42 -73 L0 -53 L42 -73 L0 -26 Z","#ffffff2a");
  shape(c,"M0 -133 L19 -77 L0 -58 L-19 -77 Z",null,"#fffee78c",1);
  line(c,"M0 -155 L44 -74 L0 0 L-44 -74 Z", brass(c,-155,155),3.2);
  line(c,"M0 -153 V-3 M-43 -74 L0 -52 L43 -74", "#573319",2.4);
  line(c,"M1 -152 V-4 M-43 -75 L0 -53 L43 -75", "#ffe49a",1.3);
  const random=randomSequence();
  for(let i=0;i<420;i++){
    const y=random()*140+7;
    const x=(random()-.5)*Math.min(y,155-y);
    oval(c,x,-y,random()*1.1,random()*1.6,i%2?"#fff2c452":"#26072719");
  }
  spark(c,-9,-79,9,"#fffedf");
  oval(c,0,-53,4,4,brass(c,-58,10));
}

export function drawStar(c,colors) {
  c.save();
  for (const color of colors) {
    starTip(c,color);
    c.rotate(Math.PI/3);
  }
  oval(c,0,0,20,20,glow(c,-5,-6,25,"#fffedf","#ffd27c","#ad6625"));
  ring(c,0,0,19,3);
  spark(c,0,0,15,"#fffbea");
  c.restore();
}

export function makeStar(section, gift, options) {
  const {signal} = options;
  const c=surface(section.querySelector("canvas"));
  const {colors}=decorations(options);
  const controls=section.querySelector(".facets");
  const save=section.querySelector(".workshop__buttons button");
  const message=section.querySelector(".workshop__message");
  const stars=read(options,"glass");
  const backing=document.createElement("canvas");
  backing.width=900; backing.height=760;
  velvet(surface(backing));
  function paint() {
    c.drawImage(backing,0,0,450,380);
    line(c,"M225 0 V33", "#34170f", 4);
    line(c,"M224 0 V33", "#ffdb93", 1.6);
    ring(c,225,36,9,3);
    c.save();
    c.translate(225,198);
    oval(c,0,0,186,186,glow(c,0,0,186,"#ffbb6cbb","#ffcf8533","#ffab5600"));
    drawStar(c,colors);
    c.restore();
    for(const [i,el] of [...controls.children].entries()) {
      el.setAttribute("aria-label", "Punta " + (i+1) + ", " + jewels[colors[i]][0] + ". Cambiar color");
    }
  }
  message.textContent="";
  controls.replaceChildren();
  colors.forEach((_,i)=>{
    const b=document.createElement("button");
    b.type="button";
    b.style.left=(225 + 95*Math.sin(i*Math.PI/3))/4.5+"%";
    b.style.top=(198 - 95*Math.cos(i*Math.PI/3))/3.8+"%";
    b.addEventListener("click",()=>{
      colors[i]=(colors[i]+1)%jewels.length;
      paint();
      message.textContent="";
    },{signal});
    controls.append(b);
  });
  save.addEventListener("click",()=>{
    stars.write([...colors]);
    message.textContent=gift.message;
    section.querySelector(".craft").classList.add("polished");
  },{signal});
  section.querySelector(".craft").classList.remove("polished");
  paint();
}

function key(c) {
  c.save();
  c.translate(80,283);
  c.rotate(.064);
  c.shadowColor="#050909aa"; c.shadowBlur=12; c.shadowOffsetY=10;
  const steel="M33 -13 H67 V-22 H78 V-14 H276 L292 1 L276 15 H265 L257 7 L247 16 L231 6 L223 14 H210 L197 4 L189 14 H78 V22 H67 V14 H33 Z";
  shape(c,steel,brass(c,-19,40),"#713d1e",3);
  c.shadowColor="transparent";
  line(c,"M78 -6 H270 L280 0 M78 1 H246","#693818",3);
  line(c,"M79 -4 H271 M79 3 H246","#ffe497",1.6);
  ring(c,0,0,36,15);
  ring(c,0,0,37,2);
  shape(c,"M-8 -30 C-53 -55 -78 -13 -50 2 Q-34 7 -33 -11",null,brass(c,-52,70),5);
  c.restore();
}

function tag(c, ink) {
  c.save();
  const outline = "M98 41 H352 Q381 41 381 70 V186 Q381 215 352 215 H98 Q69 215 69 186 V70 Q69 41 98 41Z";
  c.shadowColor="#0009"; c.shadowBlur=18; c.shadowOffsetY=17;
  shape(c,outline,brass(c,41,174),"#5d3517",2);
  c.shadowColor="transparent";
  shape(c,"M99 48 H351 Q374 48 374 71 V185 Q374 208 351 208 H99 Q76 208 76 185 V71 Q76 48 99 48Z",
    shade(c,48,160,"#367382","#143755","#0b1c33"),"#4e210b",1.8);
  c.beginPath();c.roundRect(82,54,286,148,18);
  c.lineWidth=1.2; c.strokeStyle="#f1c673";c.stroke();
  oval(c,225,59,5,5,"#06131e");
  ring(c,225,56,4,1.3);
  line(c,"M222 56 C206 46 214 8 225 9 C240 10 238 41 233 42", brass(c,8,45),5);
  for(const x of [94,356]) spark(c,x,128,10,"#f6d69d");
  if (ink) c.drawImage(ink,97.5,72,255,112);
  c.restore();
}

function engrave(c, lines) {
  c.clearRect(0,0,510,224);
  c.lineJoin=c.lineCap="round";
  c.fillStyle=c.strokeStyle=brass(c,0,285);
  c.shadowColor="#0d0a09"; c.shadowOffsetY=3;
  c.textAlign="center"; c.font="italic 176px Georgia, serif";
  for(const stroke of lines) {
    if (stroke==="A") { c.fillText("A",255,174); continue; }
    if(!Array.isArray(stroke) || !stroke.length) continue;
    c.lineWidth=8;
    c.beginPath();c.moveTo(...stroke[0]);
    for (const point of stroke) c.lineTo(...point);
    c.stroke();
  }
}

export function engraveKey(section, gift, options) {
  const {signal}=options;
  const c=surface(section.querySelector("canvas"));
  const ink=section.querySelector(".etch");
  const ctx=ink.getContext("2d");
  const finish=section.querySelector("[data-engrave]");
  const message=section.querySelector(".workshop__message");
  const result=read(options,"key");
  let lines=structuredClone(decorations(options).lines), drawing=null;
  velvet(c,true);
  tag(c);
  key(c);
  function paint() {
    engrave(ctx,lines);
    finish.disabled=!lines.length;
    message.textContent="";
    section.querySelector(".craft").classList.remove("polished");
  }
  function point(e) {
    const rect=ink.getBoundingClientRect();
    const x=Math.round((e.clientX-rect.left)*ink.width/rect.width);
    const y=Math.round((e.clientY-rect.top)*ink.height/rect.height);
    return [Math.max(4,Math.min(x,506)),Math.max(4,Math.min(y,220))];
  }
  ink.addEventListener("pointerdown",e=>{
    if(drawing || lines.length>=90)return;
    ink.setPointerCapture(e.pointerId);
    const p=point(e);
    drawing=[p,[p[0]+.1,p[1]]];
    lines.push(drawing);
    paint();
  },{signal});
  ink.addEventListener("pointermove",e=>{
    if(!drawing || !ink.hasPointerCapture(e.pointerId))return;
    if(drawing.length<1400)drawing.push(point(e));
    paint();
  },{signal});
  ink.addEventListener("lostpointercapture",()=>drawing=null,{signal});
  section.querySelector("[data-initial]").addEventListener("click",()=>{lines=["A"];paint();},{signal});
  section.querySelector("[data-clear]").addEventListener("click",()=>{lines=[];paint();},{signal});
  finish.addEventListener("click",()=>{
    result.write(structuredClone(lines));
    section.querySelector(".craft").classList.add("polished");
    message.textContent=gift.message;
  },{signal});
  paint();
}

export function frontDoor(canvas, lines) {
  const c=surface(canvas), random=randomSequence();
  c.fillStyle=shade(c,0,275,"#55231b","#8f4630","#692f25");
  c.fillRect(0,0,450,275);
  for(let i=0;i<700;i++){
    const x=random()*450;
    line(c,"M"+x+" 0 q"+(random()*15-8)+" 110 0 280",i%2?"#ffbc8333":"#17070821",random()*.9);
  }
  for(const x of [25,47,401,423]){
    line(c,"M"+x+" 0 v275","#341211",7);
    line(c,"M"+(x+3)+" 0 v275","#e8a668",2);
  }
  c.save();
  c.translate(35,0);c.scale(.66,.66);
  c.shadowColor="#1f0a08";c.shadowBlur=14;c.shadowOffsetY=7;
  c.beginPath();c.roundRect(50,72,260,260,18);c.fillStyle=brass(c,72,270);c.fill();
  c.shadowColor="transparent";
  c.beginPath();c.roundRect(61,83,238,238,12);c.strokeStyle="#724118";c.lineWidth=3;c.stroke();
  for(const x of [73,286])for(const y of [96,308])ring(c,x,y,4,1);
  c.textAlign="center";c.fillStyle="#511f0e";c.font="100px Georgia,serif";c.fillText("24",180,186);
  ring(c,180,254,45,8);
  shape(c,"M170 250 A16 16 0 1 1 190 250 L196 280 H164 Z","#2d120c");
  c.restore();
  ring(c,326,80,40,9);
  c.save();c.translate(324,109);c.rotate(-.16);c.scale(.56,.56);c.translate(-225,0);
  const ink=document.createElement("canvas");ink.width=510;ink.height=224;
  engrave(ink.getContext("2d"),lines.length?lines:["A"]);
  tag(c,ink);
  c.restore();
}
