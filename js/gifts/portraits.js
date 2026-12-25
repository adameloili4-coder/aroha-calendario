// Retratos de fotomatón a 96 × 68. Las tres poses comparten el mismo dibujo.
export function portrait(pose) {
  const img=document.createElement("canvas");
  img.width=96;img.height=68;
  const c=img.getContext("2d");
  const ink="#241d2a",skin="#f5b488",shade="#cc735c",white="#fff5df";
  function rect(color,x,y,w,h) {
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function heart(x,y) {
    ["0110110","1111111","1111111","0111110","0011100","0001000"].forEach((row,j)=>{
      [...row].forEach((v,i)=>{if(v==="1")rect("#ff6875",x+i,y+j,1,1);});
    });
  }
  function hand(x,y) {
    rect(skin,x-3,y-2,7,8);
    rect(shade,x-3,y+1,3,1);
    rect(shade,x-1,y-1,1,2);
    for(const s of [-1,1]){
      rect(skin,x+2*s-1,y-6,3,6);
      rect(skin,x+4*s-1,y-10,3,5);
    }
    rect(skin,x-2,y+5,5,14);
    rect("#f7d68c",x-3,y+7,7,1);
  }
  function face(x,y,glasses) {
    c.save();c.translate(x,y);
    rect(ink,-15,-9,30,glasses?15:55);
    rect(ink,-12,-12,24,7);
    rect(ink,-9,-14,18,4);
    rect(ink,-17,-5,34,glasses?9:46);
    if(!glasses){
      rect("#443142",-15,5,2,36);rect("#443142",12,12,2,26);
      rect("#744345",-13,-7,3,1);
    }
    rect(glasses?"#355885":white,-13,15,26,29);
    rect(glasses?"#244169":"#e6d6c6",-18,18,36,23);
    rect(glasses?"#355885":white,-13,16,26,28);
    rect(shade,-5,10,10,7);rect(skin,-4,14,8,4);
    rect(skin,-12,-5,24,14);rect(skin,-9,7,18,5);rect(skin,-5,10,10,4);
    rect(skin,-14,1,28,5);
    if(glasses){
      for(const [a,b] of [[-13,-8],[-9,-5],[-5,-7],[-2,-5],[2,-7],[6,-4],[10,-7]]){
        rect(ink,a,b,4,5);rect(ink,a+1,b-7,3,6);
      }
      rect(ink,0,-13,6,3);
      rect(ink,-14,0,28,2);
      for(const s of [-1,1]){
        rect(ink,s*6-6,-1,12,8);rect("#f3c7a0",s*6-4,0,8,5);
        rect(white,s*6-3,0,2,1);
      }
    }else{
      rect(ink,-12,-6,9,3);rect(ink,-12,-4,4,4);
      rect(ink,7,-6,5,3);
      rect("#ffdda1",-14,5,2,3);
    }
    for(const s of [-1,1]){
      if(pose===1 || (pose===0&&s===1&&!glasses)) {
        rect(ink,s*6-2,2,5,1);rect(ink,s*6-1,1,3,1);
      }else rect(ink,s*6-1,1,3,3);
      rect("#ed8e79",s*8-2,7,4,1);
    }
    rect("#a94f47",-3,9,7,2);
    rect(white,-3,9,7,1);
    rect("#a94f47",-4,8,1,1);rect("#a94f47",4,8,1,1);
    if(!glasses){
      rect(ink,-13,12,5,25);rect(ink,10,11,4,22);
      rect("#58333a",11,12,1,18);
    }
    c.restore();
  }
  rect(["#324964","#83454e","#305b55"][pose],0,0,96,68);
  for(let i=0;i<70;i++)rect("#ffdf9a",i*37%96,(i*i*11)%67,1,1);
  for(let i=0;i<13;i++){
    const y=2+Math.round(Math.abs(Math.sin(i*.53))*5);
    rect("#17252a",i*8,y,8,1);rect("#ffd47d",i*8+1,y+1,3,3);rect("#ffffe3",i*8+2,y+1,1,2);
  }
  face(pose===0?66:62,pose===2?29:27,true);
  face(pose===0?28:34,pose===1?32:35,false);
  if(pose===1){
    heart(44,11);heart(19,15);heart(77,10);
    rect("#27507b",14,44,8,7);
    rect(skin,15,45,7,5);
  }else if(pose===2){
    hand(15,54);hand(79,47);
  }else{
    hand(83,51);
  }
  return img;
}

export function printStrip(){
  const strip=document.createElement("canvas");
  strip.width=656;strip.height=1420;
  const c=strip.getContext("2d");
  c.fillStyle="#fff6e2";c.fillRect(0,0,656,1420);
  c.imageSmoothingEnabled=false;
  for(let i=0;i<3;i++)c.drawImage(portrait(i),40,36+i*428,576,408);
  c.textAlign="center";c.fillStyle="#693531";c.font="51px Parisienne, cursive";
  c.fillText("A + A   ·   Diciembre de 2026",328,1380,557);
  return strip.toDataURL("image/png");
}
