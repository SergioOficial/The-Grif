import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const loading=document.querySelector('#loading');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9ab5c5);
scene.fog=new THREE.Fog(0x9ab5c5,115,410);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,700);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
root.insertBefore(renderer.domElement,root.firstChild);

scene.add(new THREE.HemisphereLight(0xdcecff,0x53604c,2.0));
const sun=new THREE.DirectionalLight(0xffe1b5,2.2);
sun.position.set(-90,150,70);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-150;sun.shadow.camera.right=150;sun.shadow.camera.top=150;sun.shadow.camera.bottom=-150;
scene.add(sun);

const mats={};
function mat(name,color,rough=.85,metal=0){if(!mats[name])mats[name]=new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});return mats[name]}
function box(parent,x,y,z,w,h,d,material,cast=true,receive=true){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=receive;parent.add(m);return m;
}
function cylinder(parent,x,y,z,rt,rb,h,material,segments=8){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
}
const city=new THREE.Group();scene.add(city);
const ground=box(city,0,-.65,0,430,1,430,mat('grass',0x526b4a),false);
box(city,0,-.12,0,300,.12,300,mat('base',0x303638),false);
const rng=(a,b)=>a+Math.random()*(b-a);
const palette=[0x8d8170,0x777f83,0xb09c7d,0x59666d,0xc1b49b,0x72716b,0x9c8d80];
const glass=mat('glass',0x263e4a,.3,.25);
const road=mat('road',0x252a2d),sidewalk=mat('sidewalk',0x99958a),line=mat('line',0xe3d8bd);
const grid=5,block=46,roadW=14,extent=grid*block;
for(let i=0;i<=grid;i++){
 const p=-extent/2+i*block;
 box(city,p,.02,0,roadW,.12,extent,road,false);
 box(city,0,.02,p,extent,.12,road,false);
 for(let s=0;s<extent/12;s++){
  let a=-extent/2+s*12+4;
  box(city,p,.095,a,.15,.025,3.8,line,false);
  box(city,a,.095,p,3.8,.025,.15,line,false);
 }
}
for(let gx=0;gx<grid;gx++)for(let gz=0;gz<grid;gz++){
 const cx=-extent/2+gx*block+block/2,cz=-extent/2+gz*block+block/2;
 box(city,cx,.16,cz,block-roadW,.22,block-roadW,sidewalk,false);
 if(gx===2&&gz===1){makePark(cx,cz);continue}
 for(let bx=0;bx<2;bx++)for(let bz=0;bz<2;bz++){
  if(Math.random()<.16){makeTree(cx+(bx-.5)*14,cz+(bz-.5)*14);continue}
  let downtown=1-Math.hypot(gx-2,gz-2)/4;
  let h=rng(10,24)+Math.max(0,downtown)*rng(10,33);
  let w=rng(10,14),d=rng(10,14),x=cx+(bx-.5)*15,z=cz+(bz-.5)*15;
  const facade=mat('facade'+palette[Math.floor(Math.random()*palette.length)],palette[Math.floor(Math.random()*palette.length)]);
  box(city,x,h/2+.28,z,w,h,d,facade,true);
  // Facade windows are combined into a few efficient strips.
  const rows=Math.min(7,Math.floor(h/3.2));
  for(let row=0;row<rows;row++){
   for(let col=0;col<2;col++){
    box(city,x-w*.25+col*w*.5,.8+row*3.1,z-d/2-.035,1.8,1.45,.06,glass,false);
    box(city,x+w/2+.035,.8+row*3.1,z-d*.25+col*d*.5,.06,1.45,1.8,glass,false);
   }
  }
  // Roof parapet and occasional rooftop equipment.
  box(city,x,h+.48,z,w+.25,.38,d+.25,mat('roof',0x44484a),false);
  if(Math.random()<.5)box(city,x+rng(-2,2),h+1.15,z+rng(-2,2),2,1.1,2,mat('roofbox',0x62686a),false);
 }
}
function makeTree(x,z){
 cylinder(city,x,1.2,z,.22,.32,2.4,mat('bark',0x60432b));
 const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(rng(1.25,1.7),1),mat('leaves'+Math.floor(Math.random()*4),[0x31583a,0x426d42,0x52784a,0x294d35][Math.floor(Math.random()*4)]));
 crown.position.set(x,3,z);crown.castShadow=true;city.add(crown);
}
function makePark(x,z){
 box(city,x,.28,z,28,.2,28,mat('park',0x477047),false);
 for(let i=0;i<12;i++)makeTree(x+rng(-11,11),z+rng(-11,11));
 for(let i=-1;i<=1;i++)box(city,x+i*5,.4,z,1.3,.18,22,mat('path',0xc4b99c),false);
 // benches
 for(let i=0;i<3;i++){let bx=x-8+i*8;box(city,bx,.9,z+9,2.4,.18,.7,mat('bench',0x65462e));cylinder(city,bx-.8,.48,z+9,.08,.08,.9,mat('metal',0x333a3d),6);cylinder(city,bx+.8,.48,z+9,.08,.08,.9,mat('metal',0x333a3d),6)}
}
for(let x=0;x<=grid;x++)for(let z=0;z<=grid;z++){
 const px=-extent/2+x*block+5,pz=-extent/2+z*block+5;
 cylinder(city,px,2.4,pz,.09,.12,4.8,mat('lamp',0x343b3e),7);
 box(city,px+.55,4.7,pz,1.2,.12,.22,mat('lampglass',0xffd38b),false);
}
// Street-level details: sidewalks, crossings and small storefronts.
for(let i=0;i<grid;i++)for(let j=0;j<grid;j++){
 const x=-extent/2+i*block+block/2,z=-extent/2+j*block+block/2;
 if(i%2===0){for(let k=0;k<5;k++)box(city,x-18+k*1.5,.12,z-block/2+8, .85,.04,3.8,line,false)}
}

const player=new THREE.Group();scene.add(player);player.position.set(0,0,12);
const avatar=new THREE.Group();player.add(avatar);
const skin=mat('skin',0x9c6848),shirt=mat('shirt',0x243c5c),pants=mat('pants',0x20252b),shoe=mat('shoe',0x17191c),hair=mat('hair',0x241b18);
function limb(name,x,y,z,w,h,d,material){const p=new THREE.Group();p.position.set(x,y,z);avatar.add(p);box(p,0,-h/2,0,w,h,d,material);p.name=name;return p}
box(avatar,0,1.25,0,.68,.78,.34,shirt);
const head=new THREE.Mesh(new THREE.SphereGeometry(.24,14,12),skin);head.position.y=1.83;head.castShadow=true;avatar.add(head);
const haircap=new THREE.Mesh(new THREE.SphereGeometry(.245,12,8,0,Math.PI*2,0,Math.PI*.48),hair);haircap.position.y=1.9;avatar.add(haircap);
const leftArm=limb('leftArm',-.43,1.55,0,.2,.68,.22,skin),rightArm=limb('rightArm',.43,1.55,0,.2,.68,.22,skin);
const leftLeg=limb('leftLeg',-.18,.83,0,.25,.75,.28,pants),rightLeg=limb('rightLeg',.18,.83,0,.25,.75,.28,pants);
box(avatar,-.18,.12,.07,.28,.2,.42,shoe);box(avatar,.18,.12,.07,.28,.2,.42,shoe);
const playerShadow=new THREE.Mesh(new THREE.CircleGeometry(.52,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22}));playerShadow.rotation.x=-Math.PI/2;playerShadow.position.y=.02;player.add(playerShadow);

let yaw=0,pitch=-.16,vertical=0,onGround=true,run=false;
const keys={};let joy={x:0,y:0};let pointerLocked=false,dragLook=false,lastX=0,lastY=0;
function moveLook(dx,dy){yaw-=dx*.004;pitch=Math.max(-.75,Math.min(.3,pitch-dy*.003))}
renderer.domElement.addEventListener('click',()=>{if(innerWidth>760&&renderer.domElement.requestPointerLock)renderer.domElement.requestPointerLock()});
document.addEventListener('pointerlockchange',()=>pointerLocked=document.pointerLockElement===renderer.domElement);
document.addEventListener('mousemove',e=>{if(pointerLocked)moveLook(e.movementX,e.movementY)});
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||innerWidth<=760){dragLook=true;lastX=e.clientX;lastY=e.clientY}});
window.addEventListener('pointerup',()=>dragLook=false);
window.addEventListener('pointermove',e=>{if(dragLook&&e.pointerType==='touch'&&e.clientX>innerWidth*.42){moveLook(e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY}});
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()});
window.addEventListener('keyup',e=>keys[e.code]=false);
const stickZone=document.querySelector('#stick-zone'),stick=document.querySelector('#stick');
let stickId=null;
stickZone.addEventListener('pointerdown',e=>{stickId=e.pointerId;stickZone.setPointerCapture(stickId);updateStick(e)});
stickZone.addEventListener('pointermove',e=>{if(e.pointerId===stickId)updateStick(e)});
function updateStick(e){const r=stickZone.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=43,k=len>max?max/len:1;joy.x=dx*k/max;joy.y=dy*k/max;stick.style.transform=`translate(${joy.x*43}px,${joy.y*43}px)`}
function releaseStick(){stickId=null;joy={x:0,y:0};stick.style.transform='translate(0,0)'}
stickZone.addEventListener('pointerup',releaseStick);stickZone.addEventListener('pointercancel',releaseStick);
const runBtn=document.querySelector('#run-btn'),jumpBtn=document.querySelector('#jump-btn');
runBtn.addEventListener('pointerdown',()=>run=true);runBtn.addEventListener('pointerup',()=>run=false);runBtn.addEventListener('pointercancel',()=>run=false);
jumpBtn.addEventListener('pointerdown',()=>{if(onGround){vertical=6.2;onGround=false}});
function update(dt){
 const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;
 const s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
 const inputLen=Math.hypot(f,s),speed=(run||keys.ShiftLeft||keys.ShiftRight?8.4:5.0);
 if(inputLen>.08){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const dir=forward.multiplyScalar(f/inputLen).add(right.multiplyScalar(s/inputLen)).normalize();
  player.position.addScaledVector(dir,speed*dt);
  avatar.rotation.y=THREE.MathUtils.lerp(avatar.rotation.y,Math.atan2(dir.x,dir.z),Math.min(1,dt*11));
  const gait=performance.now()*.012*(speed/5);
  leftLeg.rotation.x=Math.sin(gait)*.55;rightLeg.rotation.x=-Math.sin(gait)*.55;
  leftArm.rotation.x=-Math.sin(gait)*.42;rightArm.rotation.x=Math.sin(gait)*.42;
 }else{leftLeg.rotation.x=THREE.MathUtils.damp(leftLeg.rotation.x,0,10,dt);rightLeg.rotation.x=THREE.MathUtils.damp(rightLeg.rotation.x,0,10,dt);leftArm.rotation.x=THREE.MathUtils.damp(leftArm.rotation.x,0,10,dt);rightArm.rotation.x=THREE.MathUtils.damp(rightArm.rotation.x,0,10,dt)}
 if((keys.Space||keys.ArrowUp&&keys.ShiftLeft)&&onGround){vertical=6.2;onGround=false;keys.Space=false}
 vertical-=18*dt;player.position.y+=vertical*dt;if(player.position.y<=0){player.position.y=0;vertical=0;onGround=true}
 const target=new THREE.Vector3(player.position.x+Math.sin(yaw)*Math.cos(pitch)*7,player.position.y+2.5-Math.sin(pitch)*7,player.position.z+Math.cos(yaw)*Math.cos(pitch)*7);
 camera.position.lerp(target,1-Math.exp(-8*dt));camera.lookAt(player.position.x,player.position.y+1.25,player.position.z);
 // Keep player within the built district for now.
 player.position.x=THREE.MathUtils.clamp(player.position.x,-extent/2+5,extent/2-5);
 player.position.z=THREE.MathUtils.clamp(player.position.z,-extent/2+5,extent/2-5);
}
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera)}
animate();
setTimeout(()=>loading.classList.add('hidden'),900);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
document.querySelector('#toast').style.opacity='1';setTimeout(()=>document.querySelector('#toast').style.opacity='0',3500);
