import * as THREE from './vendor/three.module.js';

const root=document.querySelector('#game');
const loading=document.querySelector('#loading');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x91a9b7);
scene.fog=new THREE.Fog(0x91a9b7,100,360);
const camera=new THREE.PerspectiveCamera(66,innerWidth/innerHeight,.1,650);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.08;
root.insertBefore(renderer.domElement,root.firstChild);
scene.add(new THREE.HemisphereLight(0xdcecff,0x53604c,2));
const sun=new THREE.DirectionalLight(0xffe1b5,2.3);
sun.position.set(-80,130,65);sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);
sun.shadow.camera.left=-120;sun.shadow.camera.right=120;sun.shadow.camera.top=120;sun.shadow.camera.bottom=-120;
scene.add(sun);

const materials={};
function mat(name,color,rough=.8,metal=0){if(!materials[name])materials[name]=new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});return materials[name]}
function cube(parent,x,y,z,w,h,d,m,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o}
function cylinder(parent,x,y,z,r1,r2,h,m,segments=12){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
const city=new THREE.Group();scene.add(city);
const grass=mat('grass',0x526b4a),road=mat('road',0x282d30),sidewalk=mat('sidewalk',0x99958a),line=mat('line',0xe5dcc7),glass=mat('glass',0x243e50,.24,.25);
cube(city,0,-.7,0,430,1,430,grass,false);
cube(city,0,-.1,0,300,.12,300,mat('base',0x303638),false);
const rng=(a,b)=>a+Math.random()*(b-a);
const palette=[0x8d8170,0x777f83,0xb09c7d,0x59666d,0xc1b49b,0x72716b,0x9c8d80];
const grid=5,block=46,roadW=14,extent=grid*block;
for(let i=0;i<=grid;i++){
 const p=-extent/2+i*block;
 cube(city,p,.02,0,roadW,.12,extent,road,false);cube(city,0,.02,p,extent,.12,road,false);
 for(let s=0;s<extent/12;s++){const a=-extent/2+s*12+4;cube(city,p,.095,a,.15,.025,3.8,line,false);cube(city,a,.095,p,3.8,.025,.15,line,false)}
}
function tree(x,z){cylinder(city,x,1.2,z,.22,.3,2.4,mat('bark',0x60432b));const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(rng(1.3,1.8),1),mat('leaf'+Math.floor(Math.random()*3),[0x31583a,0x426d42,0x52784a][Math.floor(Math.random()*3)]));crown.position.set(x,3,z);crown.castShadow=true;city.add(crown)}
for(let gx=0;gx<grid;gx++)for(let gz=0;gz<grid;gz++){
 const cx=-extent/2+gx*block+block/2,cz=-extent/2+gz*block+block/2;
 cube(city,cx,.16,cz,block-roadW,.22,block-roadW,sidewalk,false);
 if(gx===2&&gz===1){cube(city,cx,.28,cz,28,.2,28,mat('park',0x477047),false);for(let i=0;i<12;i++)tree(cx+rng(-11,11),cz+rng(-11,11));continue}
 for(let bx=0;bx<2;bx++)for(let bz=0;bz<2;bz++){
  if(Math.random()<.13){tree(cx+(bx-.5)*14,cz+(bz-.5)*14);continue}
  const downtown=1-Math.hypot(gx-2,gz-2)/4,h=rng(10,24)+Math.max(0,downtown)*rng(10,30),w=rng(10,14),d=rng(10,14),x=cx+(bx-.5)*15,z=cz+(bz-.5)*15;
  cube(city,x,h/2+.28,z,w,h,d,mat('building'+palette[Math.floor(Math.random()*palette.length)],palette[Math.floor(Math.random()*palette.length)]));
  for(let row=0;row<Math.min(7,Math.floor(h/3.2));row++)for(let col=0;col<2;col++){cube(city,x-w*.25+col*w*.5,.8+row*3.1,z-d/2-.035,1.8,1.45,.06,glass,false);cube(city,x+w/2+.035,.8+row*3.1,z-d*.25+col*d*.5,.06,1.45,1.8,glass,false)}
  cube(city,x,h+.48,z,w+.25,.38,d+.25,mat('roof',0x44484a),false);
 }
}
for(let x=0;x<=grid;x++)for(let z=0;z<=grid;z++){const px=-extent/2+x*block+5,pz=-extent/2+z*block+5;cylinder(city,px,2.4,pz,.09,.12,4.8,mat('lamp',0x343b3e),7);cube(city,px+.55,4.7,pz,1.2,.12,.22,mat('lampglass',0xffd38b),false)}

const vehicleSpecs=[
 {name:'SEDÁN',color:0xc63e35,power:23,grip:1.0,scale:1},
 {name:'SUV',color:0x315f86,power:19,grip:.92,scale:1.13},
 {name:'DEPORTIVO',color:0xd49b32,power:29,grip:1.08,scale:.94}
];
const carRoot=new THREE.Group();scene.add(carRoot);
let car=null,wheels=[],speed=0,steer=0,heading=0,selected=0;
function buildCar(spec){
 const g=new THREE.Group(),s=spec.scale,bodyMat=new THREE.MeshStandardMaterial({color:spec.color,roughness:.34,metalness:.38});
 cube(g,0,.78,0,2.05*s,.62,4.15*s,bodyMat);
 cube(g,0,1.24,-.28*s,1.72*s,.78*s,4.0*s,bodyMat);
 const cabin=cube(g,0,1.72,.05*s,1.62*s,.78*s,2.0*s,glass,false);cabin.material=glass;
 cube(g,0,2.13,.05*s,1.66*s,.12,2.05*s,mat('roofmetal',spec.color,.4,.3));
 cube(g,0,1.65,-1.1*s,1.5*s,.48*s,.08,mat('windshield',0x182d3b,.2,.2),false);
 cube(g,0,1.65,1.12*s,1.5*s,.48*s,.08,mat('windshield2',0x182d3b,.2,.2),false);
 const bumper=mat('bumper',0x202528,.6,.2),lamp=mat('headlamp',0xffe8b0,.25,.1),tail=mat('taillamp',0xc51e20,.3,.1);
 cube(g,0,.58,-2.12*s,1.95*s,.2,.12,bumper);cube(g,0,.58,2.12*s,1.95*s,.2,.12,bumper);
 for(const x of [-.73,.73]){cube(g,x,1.0,-2.09*s,.38,.2,.08,lamp,false);cube(g,x,1.0,2.09*s,.38,.2,.08,tail,false)}
 wheels=[];
 for(const x of [-1,1])for(const z of [-1.35,1.35]){
  const pivot=new THREE.Group();pivot.position.set(x*s,.53,z*s);g.add(pivot);
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.43*s,.43*s,.28*s,16),mat('tire',0x17191b,.95));tire.rotation.z=Math.PI/2;tire.castShadow=true;pivot.add(tire);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.23*s,.23*s,.295*s,12),mat('hub',0x9ba3a8,.32,.75));hub.rotation.z=Math.PI/2;pivot.add(hub);wheels.push({pivot,tire,front:z<0});
 }
 return g;
}
function selectCar(index){selected=index;speed=0;steer=0;if(car)carRoot.remove(car);car=buildCar(vehicleSpecs[index]);carRoot.add(car);document.querySelector('#car-name').textContent=vehicleSpecs[index].name;document.querySelectorAll('[data-car]').forEach(b=>b.classList.toggle('active',Number(b.dataset.car)===index))}
selectCar(0);carRoot.position.set(0,0,12);
const parking=new THREE.Group();scene.add(parking);parking.position.set(0,.08,-28);
const pad=new THREE.Mesh(new THREE.RingGeometry(3.2,3.6,48),new THREE.MeshBasicMaterial({color:0x62e6a4,side:THREE.DoubleSide}));pad.rotation.x=-Math.PI/2;parking.add(pad);
const padFill=new THREE.Mesh(new THREE.CircleGeometry(3.2,48),new THREE.MeshBasicMaterial({color:0x62e6a4,transparent:true,opacity:.13,side:THREE.DoubleSide}));padFill.rotation.x=-Math.PI/2;parking.add(padFill);
const controls={left:false,right:false,gas:false,brake:false,hand:false};
const keys={};
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()});
window.addEventListener('keyup',e=>keys[e.code]=false);
function bindHold(id,key){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();controls[key]=true;el.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>controls[key]=false))}
bindHold('gas','gas');bindHold('brake','brake');bindHold('left','left');bindHold('right','right');bindHold('handbrake','hand');
document.querySelectorAll('[data-car]').forEach(b=>b.addEventListener('click',()=>selectCar(Number(b.dataset.car))));
let lookDrag=false,lastX=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.clientX>innerWidth*.38){lookDrag=true;lastX=e.clientX}});
window.addEventListener('pointerup',()=>lookDrag=false);
window.addEventListener('pointermove',e=>{if(lookDrag&&e.pointerType==='touch'){camera.userData.orbit=(camera.userData.orbit||0)-(e.clientX-lastX)*.004;lastX=e.clientX}});
let parkingDone=false;
function update(dt){
 const spec=vehicleSpecs[selected],gas=controls.gas||keys.KeyW||keys.ArrowUp,brake=controls.brake||keys.KeyS||keys.ArrowDown,left=controls.left||keys.KeyA||keys.ArrowLeft,right=controls.right||keys.KeyD||keys.ArrowRight;
 const steerInput=(right?1:0)-(left?1:0);
 speed+= (gas?spec.power:0)*dt;speed-= (brake?spec.power*1.55:0)*dt;
 if(!gas&&!brake)speed*=Math.pow(.986,dt*60);
 if(controls.hand||keys.Space)speed*=Math.pow(.91,dt*60);
 speed=THREE.MathUtils.clamp(speed,-9,selected===2?48:38);
 steer=THREE.MathUtils.damp(steer,steerInput,.16,dt);
 const turnFactor=Math.min(1,Math.abs(speed)/5)*spec.grip;
 heading-=steer*turnFactor*dt*(speed>=0?1:-1)*.95;
 carRoot.rotation.y=heading;
 carRoot.position.x+=Math.sin(heading)*speed*dt;
 carRoot.position.z+=Math.cos(heading)*speed*dt;
 carRoot.position.x=THREE.MathUtils.clamp(carRoot.position.x,-extent/2+5,extent/2-5);
 carRoot.position.z=THREE.MathUtils.clamp(carRoot.position.z,-extent/2+5,extent/2-5);
 wheels.forEach(w=>{if(w.front)w.pivot.rotation.y=-steer*.42;w.tire.rotation.x-=speed*dt*1.8});
 const orbit=camera.userData.orbit||0,angle=heading+orbit;
 const target=new THREE.Vector3(carRoot.position.x-Math.sin(angle)*8,carRoot.position.y+4.5,carRoot.position.z-Math.cos(angle)*8);
 camera.position.lerp(target,1-Math.exp(-4.8*dt));camera.lookAt(carRoot.position.x,carRoot.position.y+1,carRoot.position.z);
 document.querySelector('#speed').textContent=Math.round(Math.abs(speed)*3.6).toString().padStart(3,'0');
 const near=carRoot.position.distanceTo(parking.position);
 if(near<3.5&&Math.abs(speed)<1.4&&!parkingDone){parkingDone=true;document.querySelector('#mission').textContent='¡APARCAMIENTO COMPLETADO!';document.querySelector('#mission').classList.add('complete')}
 if(near>6&&parkingDone){parkingDone=false;document.querySelector('#mission').textContent='OBJETIVO: APARCA EN LA ZONA VERDE';document.querySelector('#mission').classList.remove('complete')}
}
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera)}
animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});
setTimeout(()=>loading.classList.add('hidden'),850);
