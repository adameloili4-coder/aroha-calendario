import * as T from "../../vendor/three/build/three.module.min.js";
import { drawStar } from "./craft.js";
import { portrait } from "./portraits.js";
import { glassWidth, glassHeight } from "./television.js";

// La maqueta está en metros. Las dos paredes se encuentran en (-3.6, 0, -3).
export const point = (x,y,z) => new T.Vector3(x,y,z);
const tau = 2*Math.PI;
function texture(w,h,paint) {
  const tile = document.createElement("canvas");
  tile.width=w; tile.height=h;
  const c=tile.getContext("2d");
  paint(c,w,h);
  const map=new T.CanvasTexture(tile);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

function woven(c,w,h) {
  c.fillStyle="#a73531"; c.fillRect(0,0,w,h);
  c.translate(w/2,h/2);
  function diamond(x,y,a,b,color) {
    c.fillStyle=color;
    c.beginPath(); c.moveTo(x-a,y); c.lineTo(x,y-b); c.lineTo(x+a,y); c.lineTo(x,y+b); c.fill();
  }
  ["#f3c696","#752523","#385653","#d8ad79","#882920"].forEach((col,i)=>{
    const k=10+i*8;c.strokeStyle=col;c.lineWidth=7;c.strokeRect(k-w/2,k-h/2,w-2*k,h-2*k);
  });
  for(let i=0;i<4;i++){
    const a=i%2?h:w,b=i%2?w:h;
    for(let x=62-a/2;x<a/2-50;x+=30)diamond(x,26-b/2,11,7,"#ffdfaa");
    c.rotate(Math.PI/2);
  }
  for(const s of [-1,1]){
    for (let x=-3;x<=3;x++) {
      diamond(x*86,216*s,38,33,"#ffdfac");
      diamond(x*86,216*s,30,26,"#305859");
      diamond(x*86,216*s,12,10,"#e1a25b");
    }
    for(let y=-2;y<=2;y++)diamond(265*s,y*62,19,19,"#ffdda1");
  }
  ["#ffcea0","#692228","#f2ac58","#214a49","#ebb363","#a13a2b"].forEach((col,i)=>diamond(0,0,234-31*i,177-22*i,col));
  for(let i=0;i<8;i++){
    diamond(0,44,12,30,"#ffda9d");
    c.rotate(Math.PI/4);
  }
  diamond(0,0,17,17,"#274948");
  c.globalAlpha=.095;c.fillStyle="#210d0c";
  for(let i=-h/2;i<h/2;i+=3)c.fillRect(-w/2,i,w,1);
}

function city(c,w,h) {
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,"#0a1a46");sky.addColorStop(.58,"#568bb3");sky.addColorStop(1,"#e2af90");
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.fillStyle="#fff6da";c.beginPath();c.arc(.73*w,.2*h,39,0,tau);c.fill();
  let n=612;
  const rand=()=> (n=n*16807%2147483647)/2147483647;
  for(let b=0;b<3;b++){
    for(let x=-30;x<w;x+=69){
      const y=h*(.38+.18*b+rand()*.16);
      c.fillStyle=["#3c5573","#203453","#101d38"][b];c.fillRect(x,y,70,h);
      c.beginPath();c.moveTo(x-3,y);c.lineTo(x+30,y-32);c.lineTo(x+74,y);c.fill();
      c.strokeStyle="#b9ddf8"; c.lineWidth=5;c.stroke();
      for(let j=0;j<5;j++)for(let k=0;k<3;k++){
        if(rand()<.4)continue;
        c.fillStyle=rand()<.4?"#fabb6b":"#fff1c8";
        c.fillRect(x+k*18+11,y+j*38+21,9,16);
      }
    }
  }
  c.fillStyle="#fff";
  for(let i=0;i<260;i++){c.beginPath();c.arc(rand()*w,rand()*h,rand()*2.9,0,tau);c.fill();}
}

function card(text,bg,fg,size,script=false) {
  return texture(768,384,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(17,17,w-34,h-34);
    c.textAlign="center";c.textBaseline="middle";
    c.font=size+(script?"px Parisienne, cursive":"px Georgia, serif");
    c.fillStyle=fg;c.fillText(text,w/2,h*.52,w-64);
  });
}

// El perfil conserva las caras planas y redondea únicamente los cantos.
function beveled(w,h,d,r) {
  const g=new T.BoxGeometry(w,h,d,4,4,4);
  const p=g.attributes.position,n=g.attributes.normal;
  const a=point(w/2,h/2,d/2), v=point(), k=point(), normal=point();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    for(const axis of ["x","y","z"]){
      const half=a[axis], s=Math.sign(v[axis]);
      k[axis]=s*(half-r);
      v[axis]=Math.abs(v[axis])<half*.8?k[axis]:s*half;
    }
    normal.subVectors(v,k).normalize();
    v.copy(k).addScaledVector(normal,r);
    p.setXYZ(i,v.x,v.y,v.z); n.setXYZ(i,normal.x,normal.y,normal.z);
  }
  return g;
}

export function buildInterior(scene, colors, photos, refresh) {
  let seed=1201;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const boxGeo=new T.BoxGeometry(), ballGeo=new T.SphereGeometry(1,14,9);
  const tinGeo=new T.CylinderGeometry(1,1,1,24);
  const batches=new Map(), curves=new Map();
  const matte=new T.MeshStandardMaterial({roughness:.89});
  const gold=new T.MeshStandardMaterial({roughness:.34,metalness:.22});
  const lit=new T.MeshBasicMaterial();
  const root=new T.Group();scene.add(root);
  const green="#21473e",pine="#194034",dark="#421f1b",wood="#945334",oak="#c8884e";
  const cream="#ffdda2",brass="#ffba53",red="#be3233",berry="#861e2a",blue="#16354a";
  const frameViews=[];
  function piece(geo,material,x,y,z,sx,sy,sz,color,rx=0,ry=0,rz=0){
    const id=geo.uuid+material.uuid;
    if(!batches.has(id))batches.set(id,{geo,material,items:[]});
    const rotation=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz));
    const matrix=new T.Matrix4().compose(point(x,y,z),rotation,point(sx,sy,sz));
    batches.get(id).items.push([matrix,new T.Color(color)]);
  }
  function box(x,y,z,w,h,d,color,r=0,rx=0,ry=0,rz=0,material=matte){
    if(!r)return piece(boxGeo,material,x,y,z,w,h,d,color,rx,ry,rz);
    const id=[w,h,d,r].join();
    if(!curves.has(id))curves.set(id,beveled(w,h,d,Math.min(w/2,h/2,d/2,r)));
    piece(curves.get(id),material,x,y,z,1,1,1,color,rx,ry,rz);
  }
  function ball(x,y,z,r,color,sy=r,sz=r,material=matte,rx=0,ry=0,rz=0){
    piece(ballGeo,material,x,y,z,r,sy,sz,color,rx,ry,rz);
  }
  function tin(x,y,z,r,h,color,material=matte,rx=0,rz=0){
    piece(tinGeo,material,x,y,z,r,h,r,color,rx,0,rz);
  }
  function hoop(x,y,z,r,t,color,rx=0,ry=0) {
    const id="ring"+[r,t];
    if(!curves.has(id))curves.set(id,new T.TorusGeometry(r,t,6,36));
    piece(curves.get(id),gold,x,y,z,1,1,1,color,rx,ry);
  }
  function sheet(map,x,y,z,w,h,ry=0,rx=0,light=false,transparent=false) {
    const M=light?T.MeshBasicMaterial:T.MeshLambertMaterial;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new M({map,transparent,depthWrite:!transparent}));
    mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0);
    mesh.receiveShadow=!light;root.add(mesh);return mesh;
  }
  const shadeMap=texture(128,128,c=>{
    const f=c.createRadialGradient(64,64,2,64,64,64);
    f.addColorStop(0,"#1d0803cf");f.addColorStop(.58,"#22100894");f.addColorStop(1,"#220c0700");
    c.fillStyle=f;c.fillRect(0,0,128,128);
  });
  const shadow=(x,y,z,w,h)=>sheet(shadeMap,x,y,z,w,h,0,-Math.PI/2,true,true);
  const glint=texture(64,64,c=>{
    const g=c.createRadialGradient(32,32,1,32,32,32);
    g.addColorStop(0,"#ffe7aacc");g.addColorStop(.25,"#ffb64370");g.addColorStop(1,"#ff831000");
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  const lightMaterial=new T.SpriteMaterial({map:glint,blending:T.AdditiveBlending,depthWrite:false,transparent:true});
  function halo(x,y,z,r){
    const s=new T.Sprite(lightMaterial);s.position.set(x,y,z);s.scale.setScalar(r);root.add(s);
    return s;
  }

  // Zócalo de nogal, suelo de tablas y molduras.
  box(0,-.38,0,7.72,.45,6.51,dark,.14);
  box(0,-.36,0,7.73,.045,6.52,"#e4a95c",.02);
  box(0,-.157,0,7.59,.18,6.39,wood,.06);
  for(let j=0;j<15;j++){
    const z=-2.8+.4*j;
    let x=-3.6;
    while(x<3.59){
      const width=Math.min(3.6-x,x===-3.6?1+random()*2:2.55);
      box(x+width/2,-.045,z,width-.01,.09,.392,["#bd784b","#b77343","#c38454","#d29260"][Math.floor(random()*4)]);
      for(let i=0;i<5;i++)box(x+width/2,.0002,z+random()*.32-.16,width*random(),.001,.005,"#a5643a");
      x+=width;
    }
  }
  sheet(card("A  +  A   ·   24 XII", "#c18a4d","#482615",82),0,-.348,3.271,1.56,.31);
  box(-3.7,2.25,0,.2,4.52,6.27,"#bb915f");
  box(0,2.25,-3.1,7.6,4.52,.2,"#48705f");
  const paper=texture(840,510,(c,w,h)=>{
    c.fillStyle="#345d54";c.fillRect(0,0,w,h);
    c.fillStyle="#c6bc864e";
    for(let j=0;j<15;j++)for(let i=0;i<23;i++){
      const x=38*i+j%2*19,y=37*j;
      c.beginPath();c.moveTo(x,y-7);c.lineTo(x+2,y);c.lineTo(x,y+7);c.lineTo(x-2,y);c.fill();
      c.fillRect(x-4,y-1,8,2);
    }
  });
  sheet(paper,0,2.24,-2.988,7.2,4.5);
  for(let j=0;j<2;j++){
    const back=j===1;
    const panel=(offset,y,w,h,d,col)=>back?box(offset,y,-3+d/2,w,h,d,col):box(-3.6+d/2,y,offset,d,h,w,col);
    const length=back?7.56:6.25;
    panel(0,.52,length,1.04,.07,"#653933");
    for(let i=-5;i<=5;i++)panel(i*(length-.3)/10,.52,.06,1.04,.096,wood);
    for(const [y,h,d,col] of [[.12,.22,.16,dark],[1,.09,.16,oak],[1.09,.055,.18,dark],[4.34,.1,.18,dark],[4.46,.14,.23,wood],[4.54,.065,.26,oak]])panel(0,y,length,h,d,col);
    panel(length/2-.16,2.27,.18,4.53,.2,wood);
  }
  box(-3.52,2.25,-2.91,.23,4.48,.21,dark);
  sheet(cityTexture(),-3.564,2.63,-1.88,1.63,2.4,Math.PI/2,0,true);
  function cityTexture(){return texture(400,590,city);}
  for(const z of [-2.7,-1.88,-1.06])box(-3.495,2.63,z,.14,2.52,.075,cream);
  for(const y of [1.41,2.48,3.84])box(-3.487,y,-1.88,.16,.09,1.74,cream);
  box(-3.4,1.36,-1.88,.4,.1,1.95,oak,.04);

  // La alfombra está tejida también por el borde.
  box(.08,.02,.57,3.65,.035,3.32,berry,.016);
  sheet(texture(720,640,woven),.08,.041,.57,3.65,3.32,0,-Math.PI/2);
  for(let i=0;i<56;i++)for(const s of [-1,1])box(.075+(i-27.5)*.064,.025,.57+1.7*s,.04,.027,.15,cream,0,0,(random()-.5)*.28);
  shadow(-2.51,.045,.66,2.86,5.1);
  // Sofá azul petróleo, cojines, manta de rayas.
  for(const x of [-3.21,-1.96])for(const z of [-.98,2.27])tin(x,.19,z,.087,.38,dark);
  box(-2.55,.47,.65,1.79,.45,3.82,"#175252",.16);
  box(-3.27,1.03,.65,.41,1.4,3.82,"#266061",.19);
  for(const z of [-.13,1.43]){
    box(-2.39,.81,z,1.48,.36,1.53,"#3f8280",.17);
    box(-2.91,1.29,z,.45,1.1,1.53,"#377b79",.21,0,0,.16);
    for(const dz of [-.37,.37])ball(-2.671,1.31,z+dz,.032,"#236462",.045,.045);
  }
  for(const z of [-1.06,2.36])box(-2.5,.91,z,1.8,.89,.41,"#296563",.18);
  for(const [z,col,angle] of [[-.54,"#e7ac4c",-.3],[1.94,"#d45739",.27],[1.38,"#ffdb9c",-.12]]){
    box(-2.41,1.31,z,.39,.82,.8,col,.18,angle,0,.28);
    ball(-2.221,1.36,z,.034,cream,.05,.05);
  }
  for(let i=0;i<18;i++){
    const col=["#edc9a1","#dcb187","#baa37a","#ac4132","#e0bb90","#f3c999"][i%6];
    box(-2.05,1.006,.17+i*.035,.91,.05,.036,col,.01);
    box(-1.609,.684,.17+i*.035,.06,.69,.036,col,.01);
    tin(-1.59,.29,.17+i*.035,.011,.11,cream);
  }
  // Marcos y paspartú sobre el sofá.
  const layouts=[[-.36,2.79,.94,1.48],[.83,3.12,.97,.85],[.83,2.16,.97,.78],[2,2.79,.94,1.48]];
  // Las dos fotos verticales van en los extremos y se ven de izquierda a derecha.
  const framed=[photos[1],photos[2],photos[3],photos[0]];
  const picture=new T.CanvasTexture(portrait(2));
  picture.colorSpace=T.SRGBColorSpace;
  picture.magFilter=T.NearestFilter;
  const prints=[texture(430,550,city),picture,card("A + A","#2b524e","#efc380",125),texture(490,560,woven)];
  layouts.forEach(([z,y,w,h],i)=>{
    box(-3.51,y,z,.135,h,w,i%2?dark:oak,.035);
    box(-3.431,y,z,.032,h-.095,w-.095,brass);
    box(-3.407,y,z,.025,h-.155,w-.155,"#ffeace");
    const plane=sheet(prints[i],-3.387,y,z,w-.25,h-.25,Math.PI/2,0,true);
    frameViews.push(plane);
    const file=framed[i];
    if(!file)return;
    const map=new T.TextureLoader().load(file,()=>{
      const aspect=(w-.25)/(h-.25)/(map.image.width/map.image.height);
      map.repeat.set(Math.min(1,aspect),Math.min(1,1/aspect));
      map.offset.set((1-map.repeat.x)/2,(1-map.repeat.y)/2);
      plane.material.map.dispose();
      plane.material.map=map;
      refresh();
    });
    map.colorSpace=T.SRGBColorSpace;
  });

  // Aparador de madera y televisor de tubo.
  shadow(-.48,.018,-2.28,3.76,1.48);
  for(const x of [-1.91,.86])for(const z of [-2.75,-1.89])tin(x,.17,z,.07,.34,dark);
  for(const y of [.34,.96])box(-.53,y,-2.34,3.35,.13,1.16,wood,.04);
  for(const x of [-2.12,-1.12,.19,1.06])box(x,.65,-2.34,.1,.59,1.12,wood);
  box(-.5,.65,-2.82,3.2,.6,.1,dark);
  box(-.47,.66,-2.28,1.12,.49,1,oak,.04);
  ball(-.46,.66,-1.75,.066,brass,.066,.066,gold);
  for(const x of [-2.02,.29])for(let i=0;i<6;i++){
    const h=.29+random()*.2;
    box(x+i*.118,.4+h/2,-2.14,.097,h,.58,[red,green,oak,blue,cream,berry][i]);
    box(x+i*.118,.48,-1.84,.097,.022,.015,brass);
  }
  box(-.54,1.83,-2.32,2.42,1.55,1.04,"#5a2a1c",.14);
  box(-.54,1.83,-1.807,2.3,1.45,.12,oak,.055);
  box(-.73,1.83,-1.73,1.78,1.26,.15,"#221d24",.075);
  const tv=sheet(card("A + A", "#19283e","#ffe3af",204,true),-.73,1.83,-1.646,glassWidth,glassHeight,0,0,true);
  for(const y of [2.26,1.92]){
    tin(.384,y,-1.695,.134,.12,dark,gold,Math.PI/2);
    tin(.384,y,-1.62,.105,.052,brass,gold,Math.PI/2);
    box(.38,y,-1.588,.027,.15,.016,dark,0,0,0,-.4);
  }
  for(let i=0;i<6;i++)box(.386,1.29+i*.069,-1.727,.29,.032,.06,dark);
  ball(.58,1.21,-1.72,.029,"#ff4629",.028,.028,lit);
  for(const sign of [-1,1])tin(-.54+sign*.25,2.9,-2.4,.016,1,dark,gold,0,-sign*.62);
  ball(-.54,2.6,-2.4,.18,dark,.13,.18);

  // Dos tazas esmaltadas, las gafas y una caja con lazo.
  shadow(.08,.047,.55,2.72,2.99);
  for(let i=0;i<3;i++)tin(.1+.63*Math.cos(tau*i/3),.37,.55+.63*Math.sin(tau*i/3),.068,.69,dark);
  tin(.1,.73,.55,1.01,.14,wood);
  tin(.1,.808,.55,1.01,.045,oak);
  for(const [x,z,col] of [[.55,.98,cream],[-.44,.74,red]]){
    tin(x,.984,z,.14,.305,col);
    hoop(x,1.132,z,.129,.016,cream,Math.PI/2);
    tin(x,1.14,z,.119,.012,"#512518");
    hoop(x+.148,.995,z,.082,.022,col);
  }
  for(const z of [.32,.58])hoop(.72,.855,z,.098,.014,"#241c25",Math.PI/2);
  box(.72,.856,.45,.02,.027,.08,dark);
  for(const z of [.21,.69])box(.85,.856,z,.26,.02,.017,dark);
  function parcel(x,y,z,w,col,ribbon) {
    box(x,y+.34*w,z,w,.68*w,.89*w,col,.03);
    box(x,y+.63*w,z,w*1.04,.19*w,.94*w,col,.03);
    box(x,y+.37*w,z,w*.14,.74*w,.95*w,ribbon);
    box(x,y+.37*w,z,w*1.05,.74*w,.13*w,ribbon);
    for(const s of [-1,1])hoop(x+s*.128*w,y+w*.795,z,.113*w,.027*w,ribbon,.39);
  }
  // El paquete de la mesa es hueco y la tapa tiene su propia bisagra.
  const parcelGroup=new T.Group();
  parcelGroup.position.set(-.075,.836,.29);
  root.add(parcelGroup);
  const lid=new T.Group(),note=new T.Group();
  lid.position.set(0,.39,-.32);
  parcelGroup.add(lid,note);
  const redPaper=new T.MeshStandardMaterial({color:berry});
  const braid=new T.MeshStandardMaterial({color:brass,metalness:.18,roughness:.36});
  const fold=(parent,material,x,y,z,w,h,d)=>{
    const obj=new T.Mesh(boxGeo,material);
    obj.position.set(x,y,z);obj.scale.set(w,h,d);
    obj.castShadow=obj.receiveShadow=true;parent.add(obj);
  };
  for(const s of [-1,1]){
    fold(parcelGroup,redPaper,.338*s,.2,0,.044,.4,.64);
    fold(parcelGroup,redPaper,0,.2,.3*s,.64,.4,.04);
    fold(parcelGroup,braid,.36*s,.2,0,.008,.4,.092);
    fold(parcelGroup,braid,0,.2,.32*s,.1,.4,.008);
    const bow=new T.Mesh(new T.TorusGeometry(.081,.019,8,24),braid);
    bow.position.set(.094*s,.175,.32);bow.rotation.x=.45;lid.add(bow);
  }
  fold(lid,redPaper,0,.05,.32,.753,.13,.674);
  fold(lid,braid,0,.05,.32,.106,.135,.68);
  fold(lid,braid,0,.05,.32,.76,.135,.094);
  const ivory=new T.MeshStandardMaterial({color:"#fff3d4"});
  fold(note,ivory,0,0,0,.565,.339,.022);
  const seal=new T.Mesh(tinGeo,redPaper);seal.rotation.x=Math.PI/2;
  seal.scale.set(.055,.014,.055);seal.position.z=.018;note.add(seal);
  for(const sign of [-1,1]){
    const edge=new T.Mesh(boxGeo,braid);
    edge.position.set(sign*.14,.087,.013);edge.scale.set(.318,.008,.007);
    edge.rotation.z=.51*sign;note.add(edge);
  }
  note.position.y=.2;
  parcel(2.84,.05,-.46,.79,"#f9d697",red);
  parcel(1.75,.05,-.64,.52,red,cream);
  parcel(2.75,.05,-1.39,.82,blue,brass);

  function plant(x,y,z,s) {
    tin(x,y+s*.233,z,s*.32,.46*s,"#b55935");
    tin(x,y+.46*s,z,s*.377,.14*s,"#e28350");
    tin(x,y+.54*s,z,s*.334,.03*s,dark);
    for(let i=0;i<17;i++){
      const a=i*tau/17,h=random()*.48;
      ball(x+.29*s*Math.sin(a),y+(.72+h)*s,z+.29*s*Math.cos(a),.103*s,
        ["#28574a","#61854f","#3c7750"][i%3],.47*s,.125*s,matte,.89-h,a,.22);
    }
  }
  plant(-2.87,.02,-2.26,1.27);
  plant(2.81,.02,2.18,.88);
  // Abeto. Cada piso tiene su propio borde recortado e irregular.
  const tx=2.15,tz=-1.87;
  shadow(tx,.018,tz,2.94,2.42);
  tin(tx,.43,tz,.32,.82,dark);
  for(let k=0;k<6;k++){
    const radius=1.19-.145*k, y=.58+k*.475, height=k===5?.96:1.32;
    const geo=new T.ConeGeometry(radius,height,42,3);
    const pos=geo.attributes.position;
    for(let j=0;j<pos.count;j++) {
      const angle=Math.atan2(pos.getZ(j),pos.getX(j));
      const t=Math.max(0,.5-pos.getY(j)/height);
      pos.setY(j,pos.getY(j)+t*t*(.061*Math.cos(14*angle)+.035*Math.sin(6*angle)));
    }
    geo.computeVertexNormals();
    piece(geo,matte,tx,y+height/2,tz,1,1,1,k%2?"#21624d":"#1c5547",0,k*.4);
    for(let i=0;i<13-k;i++){
      const a=tau*i/(13-k)+k*.3;
      const x=tx+(radius-.047)*Math.cos(a),z=tz+(radius-.047)*Math.sin(a);
      ball(x,y+.081,z,.11-.007*k,[brass,red,cream,berry,"#62bdbc"][i%5],.119,.102,gold);
      tin(x,y+.20,z,.025,.049,brass,gold);
    }
  }
  const star=sheet(texture(384,384,c=>{c.translate(192,192);c.scale(1.19,1.19);drawStar(c,colors);}),tx,3.973,tz,.92,.92,.45,0,true,true);
  star.material.side=T.DoubleSide;
  const bulbs=new T.MeshBasicMaterial({color:"#ffedab"});
  for(let i=0;i<69;i++){
    const t=i/69,a=t*31.416+.3,r=1.21-t*.994,y=.64+t*2.99;
    const x=tx+r*Math.sin(a),z=tz+r*Math.cos(a);
    ball(x,y,z,.039,"#fffde9",.039,.039,bulbs);
    if(z>tz-.14)halo(x,y,z,.38);
  }
  // Cuerda de luces a lo largo de las dos paredes.
  for(let side=0;side<2;side++){
    for(let i=0;i<=72;i++){
      const t=i/72,bend=Math.sin(Math.PI*t*2);
      const x=side?-3.31:t*6.86-3.35,z=side?t*5.7-2.7:-2.75;
      const y=4.23-.43*Math.abs(bend);
      ball(x,y,z,.066,pine,.068,.071);
      if(i%4===0){
        ball(x+.034,y-.083,z+.064,.057,"#fff7da",.068,.057,bulbs);
        halo(x+.04,y-.085,z+.07,.47);
      }
    }
  }
  // Lámpara de pie de pantalla plisada.
  tin(-1.47,.11,2.53,.315,.095,dark);
  tin(-1.47,1.22,2.53,.035,2.23,brass,gold);
  const silk=new T.MeshBasicMaterial({color:"#ffdfa0",side:T.DoubleSide});
  piece(new T.CylinderGeometry(.325,.52,.64,28,1,false),silk,-1.47,2.57,2.53,1,1,1,"#ffffff");
  for(const y of [2.25,2.89])hoop(-1.47,y,2.53,y<2.5?.52:.325,.022,wood,Math.PI/2);
  for(let i=0;i<24;i++){
    const a=tau*i/24;
    tin(-1.47+.423*Math.cos(a),2.57,2.53+.423*Math.sin(a),.009,.678,oak,gold,-.289*Math.sin(a),.289*Math.cos(a));
  }
  const lampHalo=halo(-1.47,2.54,2.53,2.28);
  for(const {geo,material,items} of batches.values()){
    const inst=new T.InstancedMesh(geo,material,items.length);
    items.forEach(([matrix,col],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,col);});
    inst.castShadow=inst.receiveShadow=material===matte || material===gold;
    root.add(inst);
  }
  const sun=new T.DirectionalLight("#ffe2b7",2.05);
  sun.position.set(3.2,8,4.2);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.25,far:23});
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.normalBias=.018;sun.shadow.bias=-.00032;
  scene.add(sun,new T.HemisphereLight("#ffeddb","#e9ae9d",1.24));
  const lamp=new T.PointLight("#ffb650",7.7,6,1.6);lamp.position.set(-1.47,2.28,2.49);
  const treeGlow=new T.PointLight("#ffbb52",5.5,5,1.7);treeGlow.position.set(2.28,2.28,-.48);
  const moon=new T.PointLight("#8dd6ff",4.4,4);moon.position.set(-3,2.75,-1.97);
  scene.add(lamp,treeGlow,moon);
  return {tv,star,lampHalo,frameViews,unwrap(t){
    lid.rotation.x=-1.98*Math.min(1,t*1.9);
    note.position.y=.2+.72*Math.max(0,(t-.32)/.68);
    note.rotation.y=-.18*t;
    note.rotation.x=-.26*t;
  },lights(on){
    lamp.intensity=on?7.7:.3;treeGlow.intensity=on?5.5:0;
    bulbs.color.set(on?"#ffedab":"#7e7565");
    silk.color.set(on?"#ffdfa0":"#b3805a");
    lightMaterial.visible=on;
    sun.intensity=on?2.05:.9;
  }};
}
