import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

const root=document.querySelector('#game');
const loading=document.querySelector('#loading');
const cover=document.querySelector('#cover');
const startButton=document.querySelector('#start-game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bb4c2);
scene.fog=new THREE.Fog(0x9bb4c2,150,520);
const camera=new THREE.PerspectiveCamera(66,innerWidth/innerHeight,.1,900);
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
const sun=new THREE.DirectionalLight(0xffe1b5,2.2);
sun.position.set(-80,130,65);sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);
sun.shadow.camera.left=-180;sun.shadow.camera.right=180;sun.shadow.camera.top=180;sun.shadow.camera.bottom=-180;
scene.add(sun);

const loader=new GLTFLoader();
const cache=new Map();
async function asset(path){
 if(!cache.has(path))cache.set(path,new Promise((resolve,reject)=>loader.load('./assets/models/'+path,g=>resolve(g.scene),undefined,reject)));
 return (await cache.get(path)).clone(true);
}
function prepare(model){model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats){m.needsUpdate=true}}}});return model}
function fit(model,w,h,d){
 const b=new THREE.Box3().setFromObject(model),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());
 model.position.sub(c);
 model.scale.set(w/Math.max(s.x,.001),h/Math.max(s.y,.001),d/Math.max(s.z,.001));
 model.position.y=h/2;
 return model;
}
const city=new THREE.Group();scene.add(city);
const carRoot=new THREE.Group();scene.add(carRoot);
const parking=new THREE.Group();scene.add(parking);parking.position.set(0,.12,-35);
const marker=new THREE.Mesh(new THREE.RingGeometry(3.2,3.7,48),new THREE.MeshBasicMaterial({color:0x62e6a4,side:THREE.DoubleSide}));
marker.rotation.x=-Math.PI/2;parking.add(marker);

const vehicleSpecs=[
 {name:'SEDÁN',file:'cars/sedan.glb',power:23,grip:1.0,width:2.2,height:1.55,length:4.4},
 {name:'SUV',file:'cars/suv.glb',power:19,grip:.92,width:2.35,height:2.0,length:4.7},
 {name:'DEPORTIVO',file:'cars/sedan-sports.glb',power:29,grip:1.08,width:2.2,height:1.35,length:4.5}
];
let car=null,speed=0,steer=0,heading=0,selected=0;
const extent=230;
async function loadCar(index){
 selected=index;speed=0;steer=0;
 if(car)carRoot.remove(car);
 const spec=vehicleSpecs[index];
 car=prepare(await asset(spec.file));
 fit(car,spec.width,spec.height,spec.length);
 carRoot.add(car);
 document.querySelector('#car-name').textContent=spec.name;
 document.querySelectorAll('[data-car]').forEach(b=>b.classList.toggle('active',Number(b.dataset.car)===index));
}
function place(model,x,z,w,h,d,rotation=0){fit(model,w,h,d);model.position.x+=x;model.position.z+=z;model.rotation.y=rotation;city.add(model)}
async function buildWorld(){
 // The ground, roads, buildings, trees and vehicles are imported GLB assets, not meshes generated in code.
 const ground=prepare(await asset('nature/ground-grass.glb'));
 for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
  const tile=ground.clone(true);fit(tile,48,.25,48);tile.position.set(x*48,-.2,z*48);city.add(tile);
 }
 const straight=prepare(await asset('roads/road-straight.glb'));
 const cross=prepare(await asset('roads/road-crossroad.glb'));
 for(let i=-2;i<=2;i++){
  const roadA=straight.clone(true);fit(roadA,13,.3,48);roadA.position.set(i*48,.02,0);city.add(roadA);
  const roadB=straight.clone(true);fit(roadB,13,.3,48);roadB.rotation.y=Math.PI/2;roadB.position.set(0,.025,i*48);city.add(roadB);
 }
 for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
  const node=cross.clone(true);fit(node,13,.32,13);node.position.set(x*48,.04,z*48);city.add(node);
 }
 const buildingFiles=['building-type-a.glb','building-type-c.glb','building-type-e.glb','building-type-g.glb','building-type-i.glb','building-type-k.glb','building-type-m.glb','building-type-o.glb','building-type-q.glb','building-type-s.glb','building-skyscraper-a.glb','building-skyscraper-c.glb'];
 const buildings=await Promise.all(buildingFiles.map(f=>asset((f.includes('skyscraper')?'commercial/':'suburban/')+f)));
 let n=0;
 for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
  if(x===0&&z===0)continue;
  for(let side=0;side<2;side++){
   const model=prepare(buildings[n%buildings.length].clone(true));
   const px=x*48+(side?13:-13),pz=z*48+(side?-13:13);
   const tall=n%5===4;
   fit(model,tall?20:14,tall?42:20,tall?20:16);
   model.position.set(px,(tall?21:10),pz);
   city.add(model);n++;
  }
 }
 const treeFiles=['tree-default.glb','tree-oak.glb','tree-palm.glb','plant-bushlarge.glb'];
 const trees=await Promise.all(treeFiles.map(f=>asset('nature/'+f)));
 for(let i=0;i<54;i++){
  const model=prepare(trees[i%trees.length].clone(true));
  fit(model,i%4===3?3:5,i%4===3?2.5:9,i%4===3?3:5);
  const x=((i*37)%190)-95,z=((i*61)%190)-95;
  if(Math.abs(x)<18||Math.abs(z)<18)continue;
  model.position.set(x,1.0,z);city.add(model);
 }
}
const controls={left:false,right:false,gas:false,brake:false,hand:false},keys={};
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()});
window.addEventListener('keyup',e=>keys[e.code]=false);
function bindHold(id,key){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();controls[key]=true;el.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>controls[key]=false))}
bindHold('gas','gas');bindHold('brake','brake');bindHold('left','left');bindHold('right','right');bindHold('handbrake','hand');
document.querySelectorAll('[data-car]').forEach(b=>b.addEventListener('click',()=>loadCar(Number(b.dataset.car)).catch(showLoadError)));
let lookDrag=false,lastX=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.clientX>innerWidth*.38){lookDrag=true;lastX=e.clientX}});
window.addEventListener('pointerup',()=>lookDrag=false);
window.addEventListener('pointermove',e=>{if(lookDrag&&e.pointerType==='touch'){camera.userData.orbit=(camera.userData.orbit||0)-(e.clientX-lastX)*.004;lastX=e.clientX}});
let parkingDone=false;
function update(dt){
 const spec=vehicleSpecs[selected],gas=controls.gas||keys.KeyW||keys.ArrowUp,brake=controls.brake||keys.KeyS||keys.ArrowDown,left=controls.left||keys.KeyA||keys.ArrowLeft,right=controls.right||keys.KeyD||keys.ArrowRight;
 const steerInput=(right?1:0)-(left?1:0);
 speed+=(gas?spec.power:0)*dt;speed-=(brake?spec.power*1.55:0)*dt;
 if(!gas&&!brake)speed*=Math.pow(.986,dt*60);
 if(controls.hand||keys.Space)speed*=Math.pow(.91,dt*60);
 speed=THREE.MathUtils.clamp(speed,-9,selected===2?48:38);
 steer=THREE.MathUtils.damp(steer,steerInput,.16,dt);
 heading-=steer*Math.min(1,Math.abs(speed)/5)*spec.grip*dt*(speed>=0?1:-1)*.95;
 carRoot.rotation.y=heading;
 carRoot.position.x+=Math.sin(heading)*speed*dt;
 carRoot.position.z+=Math.cos(heading)*speed*dt;
 carRoot.position.x=THREE.MathUtils.clamp(carRoot.position.x,-extent/2+5,extent/2-5);
 carRoot.position.z=THREE.MathUtils.clamp(carRoot.position.z,-extent/2+5,extent/2-5);
 const orbit=camera.userData.orbit||0,angle=heading+orbit;
 const target=new THREE.Vector3(carRoot.position.x-Math.sin(angle)*8,carRoot.position.y+4.5,carRoot.position.z-Math.cos(angle)*8);
 camera.position.lerp(target,1-Math.exp(-4.8*dt));camera.lookAt(carRoot.position.x,carRoot.position.y+1,carRoot.position.z);
 document.querySelector('#speed').textContent=Math.round(Math.abs(speed)*3.6).toString().padStart(3,'0');
 const near=carRoot.position.distanceTo(parking.position);
 if(near<3.5&&Math.abs(speed)<1.4&&!parkingDone){parkingDone=true;document.querySelector('#mission').textContent='¡APARCAMIENTO COMPLETADO!';document.querySelector('#mission').classList.add('complete')}
 if(near>6&&parkingDone){parkingDone=false;document.querySelector('#mission').textContent='OBJETIVO: APARCA EN LA ZONA VERDE';document.querySelector('#mission').classList.remove('complete')}
}
function showLoadError(error){console.error(error);loading.querySelector('span').textContent='No se pudieron cargar algunos modelos. Revisa los recursos incluidos.';loading.classList.remove('hidden')}
async function start(){
 try{
  await buildWorld();
  await loadCar(0);
  carRoot.position.set(0,0,12);
  loading.classList.add('hidden');
 }catch(error){showLoadError(error)}
}
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(car)update(dt);renderer.render(scene,camera)}
animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});
startButton.addEventListener('click',()=>{
 startButton.disabled=true;
 cover.classList.add('hidden');
 loading.classList.remove('hidden');
 start();
});
