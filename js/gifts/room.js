import * as T from "../../vendor/three/build/three.module.min.js";
import { buildInterior, point } from "./interior.js";
import { reduced, ease } from "./art.js";

const spots = {
  star: point(2.15,3.98,-1.87),
  frames: point(-3.31,2.77,.84),
  tv: point(-.73,1.8,-1.65),
  box: point(-.07,1.38,.29)
};

const views = {
  star: [[2.03,2.65,-1.78],[.26,.19,1],4.7],
  frames: [[-3.42,2.64,.8],[1,.035,-.09],4.25],
  tv: [[-.54,1.83,-1.646],[0,0,1],2.54],
  box: [[-.05,1.1,.37],[.35,.67,1],2.65]
};
const corners=[];
for(const x of [-3.88,3.88])for(const z of [-3.25,3.28]){
  corners.push(point(x,-.61,z));
  if(x<0 || z<0)corners.push(point(x,4.62,z));
}

export function makeRoom(stage, colors, photos) {
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const canvas=renderer.domElement;
  canvas.className="apt-model";
  canvas.setAttribute("aria-label","Salón en miniatura. Arrastra para girar la casa.");
  canvas.setAttribute("role","img");
  stage.prepend(canvas);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(29,1,.05,80);
  const model=buildInterior(scene,colors,photos,()=>{if(!disposed)paint();});
  const pins=[...stage.querySelectorAll("[data-pin]")];
  const aim=point(0,1.84,0);
  let frame=0, angle=.69, height=.45, mode="", disposed=false;
  let transition=false;
  const firstStar=model.star.material.map;
  let sparkle, opening;
  const poster=model.tv.material.map;
  let tvMap;
  function paint() {
    camera.lookAt(aim);
    camera.updateMatrixWorld();
    model.star.quaternion.copy(camera.quaternion);
    renderer.render(scene,camera);
    if(!mode){
      for(const pin of pins){
        const {x,y}=spots[pin.dataset.pin].clone().project(camera);
        pin.style.left=(x+1)*50+"%";pin.style.top=(1-y)*50+"%";
      }
    }
  }
  function resize() {
    if(!stage.clientWidth||!stage.clientHeight)return;
    const w=stage.clientWidth,h=stage.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,2,1450/Math.max(w,h)));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    if(!transition)focus(mode,false);
  }
  function composition() {
    const field=Math.tan(camera.fov*Math.PI/360);
    if(mode){
      const [center,dir,width]=views[mode];
      const target=point(...center);
      const height=mode==="tv" ? 1.84 : width;
      const distance=Math.max(width/camera.aspect,height)/(2*field);
      return [target,target.clone().add(point(...dir).setLength(distance))];
    }
    const direction=point(Math.sin(angle),Math.tan(height),Math.cos(angle)).normalize();
    const right=point(0,1,0).cross(direction).normalize();
    const up=direction.clone().cross(right);
    const target=point(0,1.85,0);
    // Ajuste de la silueta proyectada al espacio entre cabecera y mandos.
    let distance=0;
    for(let i=0;i<3;i++){
      const points=corners.map(v=>v.clone().sub(target));
      distance=Math.max(...points.map(v=>v.dot(direction)+
        1.074*Math.max(Math.abs(v.dot(right))/camera.aspect,Math.abs(v.dot(up)))/field));
      const offsets=axis=>points.map(v=>v.dot(axis)/(distance-v.dot(direction)));
      const center=values=>(Math.min(...values)+Math.max(...values))*distance/2;
      if(i<2)target.addScaledVector(right,center(offsets(right))).addScaledVector(up,center(offsets(up)));
    }
    return [target,target.clone().addScaledVector(direction,distance)];
  }
  function focus(name="",animate=true) {
    mode=name;
    // La lámpara está delante del televisor. Su halo no debe teñir el vídeo.
    model.lampHalo.visible=mode!=="tv";
    cancelAnimationFrame(frame);
    cancelAnimationFrame(opening);
    model.unwrap(0);
    const origin=camera.position.clone(),previous=aim.clone();
    const start=performance.now();
    function move(now) {
      const t=animate&&!reduced.matches?ease((now-start)/820):1;
      transition=t<1;
      const [target,end]=composition();
      camera.position.lerpVectors(origin,end,t);
      aim.lerpVectors(previous,target,t);
      paint();
      if(t<1)frame=requestAnimationFrame(move);
    }
    move(start);
  }
  function turn(dx,dy) {
    angle=Math.max(.08,Math.min(1.47,angle-dx*2.85));
    height=Math.max(.17,Math.min(.93,height+dy*1.35));
    focus("",false);
  }
  function screen(video) {
    const panel=model.tv;
    if(!video){
      panel.material.map=poster;
      panel.scale.set(1,1,1);
      tvMap?.dispose();
      tvMap=null;
      return;
    }
    if(!tvMap){
      tvMap=new T.VideoTexture(video);
      tvMap.colorSpace=T.SRGBColorSpace;
      panel.material.map=tvMap;
      // Ajuste proporcional sobre el cristal. El fondo oscuro queda visible
      // donde termina el fotograma, sin cortar ni estirar la imagen.
      const {width,height}=panel.geometry.parameters;
      const aspect=(video.videoWidth/video.videoHeight)/(width/height);
      panel.scale.set(Math.min(1,aspect),Math.min(1,1/aspect),1);
    }
    tvMap.needsUpdate=true;
    if(!transition)paint();
  }
  function capture() {
    const dims=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio();
    const old=mode;
    try{
      renderer.setPixelRatio(1);
      renderer.setSize(1380,1210,false);
      camera.aspect=1380/1210;camera.updateProjectionMatrix();
      focus("",false);
      const still=document.createElement("canvas");
      still.width=1380;still.height=1210;
      still.getContext("2d").drawImage(canvas,0,0);
      return still;
    }finally{
      renderer.setPixelRatio(ratio);renderer.setSize(dims.x,dims.y,false);
      camera.aspect=dims.x/dims.y;camera.updateProjectionMatrix();focus(old,false);
    }
  }
  const watcher=new ResizeObserver(resize);watcher.observe(stage);
  function clean() {
    screen(null);
    disposed=true;watcher.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(sparkle);cancelAnimationFrame(opening);
    const resources=new Set([poster,firstStar]);
    scene.traverse(node=>{
      if(node.isInstancedMesh||node.isLight)node.dispose?.();
      if(node.geometry)resources.add(node.geometry);
      if(node.material)resources.add(node.material);
      if(node.material?.map)resources.add(node.material.map);
    });
    resources.forEach(item=>item.dispose());
    renderer.dispose();
    canvas.remove();
  }
  resize();
  return {
    focus,turn,screen,capture,clean,
    unwrap(){
      const start=performance.now();
      cancelAnimationFrame(opening);
      function animate(now){
        const t=reduced.matches?1:ease((now-start)/990);
        model.unwrap(t);
        paint();
        if(t<1)opening=requestAnimationFrame(animate);
      }
      animate(start);
    },
    place(placed,animate=false){
      cancelAnimationFrame(sparkle);
      model.star.visible=placed;
      const start=performance.now();
      function grow(now){
        const t=animate&&!reduced.matches?Math.min(1,(now-start)/650):1;
        model.star.scale.setScalar(ease(t)+.27*Math.sin(t*Math.PI));
        paint();
        if(t<1)sparkle=requestAnimationFrame(grow);
      }
      grow(start);
    },
    refresh:paint,
    lamps(on){model.lights(on);paint();},
    prints:model.frameViews.map(frame=>frame.material.map.image),
    canvas
  };
}
