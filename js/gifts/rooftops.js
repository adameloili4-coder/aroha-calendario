import { reduced } from "./art.js";

// Cartucho del televisor. El muñeco solo avanza cuando Aroha pulsa saltar.
const blue="#132345",snow="#fff8d8",red="#d23848",dark="#251d2e",gold="#ffc96b";
function fill(c,col,x,y,w,h){
  c.fillStyle=col;
  c.fillRect(Math.round(x),Math.round(y),w,h);
}

function person(c,x,y,glasses,jumping) {
  c.save();
  c.translate(Math.round(x),Math.round(y));
  if(glasses)c.scale(-1,1);
  const coat=glasses?"#275b88":"#c3344a";
  const scarf=glasses?"#ffc452":"#ffe6c2";
  const skin="#f2ae85";
  fill(c,dark,-8,-32,15,glasses?11:24);
  fill(c,dark,-6,-34,11,3);
  fill(c,dark,-4,-35,7,2);
  if(!glasses)fill(c,"#50273a",-7,-28,2,18);
  fill(c,skin,-4,-29,11,8);
  fill(c,skin,-2,-21,8,2);
  fill(c,dark,-4,-30,4,3);
  fill(c,dark,3,-26,2,2);
  if(glasses){
    fill(c,dark,-5,-26,6,1);
    fill(c,dark,0,-28,8,6);
    fill(c,"#d1e2e4",1,-27,6,4);
    fill(c,blue,3,-26,2,3);
    fill(c,dark,-8,-34,3,4);
    fill(c,dark,4,-35,3,4);
  }else{
    fill(c,"#ffcc6c",-5,-25,2,2);
    fill(c,"#e17d70",0,-23,3,1);
  }
  fill(c,dark,2,-21,3,1);
  fill(c,blue,-5,-8,4,8);
  fill(c,blue,2,-8,4,jumping?4:8);
  fill(c,snow,-5,-3,6,3);
  fill(c,snow,2,jumping?-6:-3,6,3);
  fill(c,coat,-6,-19,12,12);
  fill(c,scarf,1,-17,2,9);
  fill(c,scarf,-6,-20,13,3);
  fill(c,scarf,jumping?-13:-8,-19,jumping?10:4,2);
  fill(c,coat,-8,-16,3,6);
  fill(c,skin,6,-14,3,3);
  if(jumping){fill(c,skin,8,-17,3,5);fill(c,scarf,-15,-18,4,2);}
  c.restore();
}

function draw(c,step,t) {
  const pos=step+t, shift=pos*72, done=pos===3;
  const grad=c.createLinearGradient(0,0,0,128);
  grad.addColorStop(0,"#101945");grad.addColorStop(1,"#d1788a");
  c.fillStyle=grad;c.fillRect(0,0,192,128);
  for(let i=0;i<80;i++)fill(c,i%3?snow:"#90c1ef",(i*53+7)%193,(17*i*i+7)%89,1,1);
  for(let y=-10;y<=10;y++){
    const dx=Math.round(Math.sqrt(100-y*y));
    fill(c,snow,152-dx-shift*.105,20+y,dx*2,1);
  }
  for(let j=0;j<2;j++)for(let i=0;i<19;i++){
    const x=i*21-shift*(.24+j*.33);
    const y=49+((i*37+j*21)%34)+j*13;
    fill(c,j?"#373453":"#4f4f76",x,y,22,92);
    for(let s=0;s<11;s++)fill(c,j?"#252b4e":"#43436e",x+s,y-10+s,23-2*s,1);
    for(let n=0;n<3;n++)for(let k=0;k<4;k++){
      fill(c,(i+n*k)%3?gold:blue,x+3+n*6,y+5+k*8,3,4);
    }
  }
  for(let i=0;i<5;i++){
    const x=i*72-shift-7;
    const width=i===3?131:55;
    fill(c,i%2?"#852e47":"#394373",x,99,width,29);
    for(let k=0;k<width-10;k+=15){
      fill(c,blue,x+k+6,108,10,16);
      fill(c,"#ffaf62",x+k+7,109,8,14);
      fill(c,blue,x+k+10,109,2,14);
    }
    fill(c,"#9fcbf4",x-2,100,width+4,3);
    fill(c,snow,x-3,96,width+6,5);
    if(i===3)break;
  }
  const lamp=325-shift;
  fill(c,dark,lamp,47,3,50);fill(c,dark,lamp-4,38,11,16);fill(c,gold,lamp-2,40,7,12);
  fill(c,snow,lamp-6,36,15,3);fill(c,snow,lamp-3,34,8,3);
  person(c,272-shift,95,true,false);
  person(c,36+(step===2?t*2:0),95-41*4*t*(1-t),false,t>0&&t<1);
  if(done){
    const heart=["0110110","1111111","1111111","0111110","0011100","0001000"];
    heart.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==="1")fill(c,red,40+x*2,41+y*2,2,2);}));
  }
  for(let i=0;i<45;i++)fill(c,"#fffffbbf",((i*63+500-shift)%192),(i*37+shift*.6)%128,i%2+1,1);
}

export function roofs(canvas,update,arrived){
  const c=canvas.getContext("2d");
  let step=0,frame,prev=0;
  function paint(t){draw(c,step,t);update(canvas);}
  paint(0);
  return {
    jump(){
      if(frame || step===3)return;
      const start=performance.now();
      function tick(now){
        const t=reduced.matches?1:Math.min(1,(now-start)/650);
        if(t===1 || now-prev>38){prev=now;paint(t);}
        if(t<1)frame=requestAnimationFrame(tick);
        else{
          frame=null;
          step++;
          if(step===3)arrived();
        }
      }
      tick(start);
    },
    stop(){cancelAnimationFrame(frame);}
  };
}
