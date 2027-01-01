// Big Tuna Harbor. Sunrise over the wharves and a glass road under the sea.
// The scenery lives in harbor-*.js; this is its lighting, gates and tour.
import {red,lemon,teal,brass,cream,ink,Batch,canvasTexture} from '../sky-paint.js'
import * as T from '../vendor/three.module.js'
import {sky,halos,near,scatter,random,clearance} from './kit.js'
import {clock,woodMaterial,boardMaterial,SEA,iceCrate,fish,ball,drum,loft,curve,rock,turn,shift,white,plate,rope} from './harbor-parts.js'
import {horizon} from './harbor-sky.js'
import {port,crab,octopus} from './harbor-port.js'
import {sea} from './harbor-sea.js'
import {lighthouse,leapingTuna,trophy,puffer,sashimiShip,bigGull,carpStreamers,weddedRocks,iceHouse} from './harbor-marks.js'
export const look={
 id:'harbor',indoors:false,background:0xffc49a,fog:[0xf6c3a2,.00105],far:2100,
 sun:[0xffdcae,3.25],sunFrom:[128,80,-74],center:[-50,0,-90],reach:420,
 sky:[0x9fd4ff,0xd09a86,1.02],shine:.9,slick:'ice',glass:0x49b9cf,
 eye:[0,60,-100],min:[-420,-2,-560],max:[420,400,360],
 road:{base:'#4b5361',edge:'#2a3348',bright:'#f2572f'},short:{base:'#6f9fb8',edge:'#245b7d',bright:'#1492d6',roughness:.5}
}
export const edgeLight=(s,branch,M)=>branch?cream:s<M.loop?lemon:s<M.exit?0xffc23d:s<M.join?lemon:s<M.city?cream:lemon
export const gates=M=>[
 [0,'BIG TUNA HARBOR',0x1789b5,12,{finish:true}],
 [M.loop-14,'CRANE LOOP',0xe2782a,12,{tint:'#ffb04d'}],
 [M.fork-14,'FORK',red,13,{split:['← ICE HOUSE','WHARF →']}],
 [M.join+22,'DIVE! DIVE!',0x138bab,12,{tint:'#77ffdb'}],
 [M.out+33,'BREAKWATER',0x138bab,12,{tint:'#9ae3ff'}],
 [M.home+190,'HOME PORT',red,12]
]
export const curves=M=>[[M.fork+6,M.join-6],[M.out+19,M.city],[M.city,M.home],[M.home+31,M.length-25]]
// Sliding ice on the belt, scuttling crabs in the tube, fish crates on
// castors everywhere else. All wear a yellow and black bumper.
export function hazard(stage,pivot,j,branch){
 const b=new Batch(pivot,stage.toy)
 b.cyl(ink,0,.42,0,2.6,.7)
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;b.box(i%2?ink:lemon,2.58*Math.cos(a),.46,2.58*Math.sin(a),.22,.6,1.02,0,-a)}
 if(branch){
  // A hot orange sled keeps the ice apart from the pale belt below it.
  b.box(0xff7a1f,0,1.15,0,4.1,.8,4.1,0,.1);b.box(0xc23a22,0,1.62,0,4.4,.22,4.4,0,.1)
  for(const [y,s,a] of [[2.3,2.9,.1],[3.35,2,.6]]){b.box(0x58c2ee,0,y,0,s,1.05,s,0,a);b.box(0xf4feff,0,y+.5,0,s*.94,.1,s*.94,0,a)}
  b.origin(0,4.5,0);turn(b,0,.7,0);fish(b,4.8,{kind:'bream',lod:1,fat:1.35})
 }else if(j===2||j===3){b.origin(0,.7,0);turn(b,0,Math.PI,0);crab(b,.82,0xff4a2e)}
 else if(j===5){
  // A cheeky octopus in a wash tub.
  drum(b,0xd9a566,0,1.3,0,2.35,1.5);for(const h of [.95,1.75])drum(b,brass,0,h,0,2.42,.2);drum(b,0x9fe6f2,0,2.02,0,2.1,.12)
  b.origin(0,1.9,0);octopus(b,.66,0xf0506a)
 }else{b.origin(0,.8,0,j);iceCrate(b,3.7,3.3,1.3,[['tuna'],['salmon','salmon'],['bream'],['mackerel','salmon']][j%4],j+2,[0x2b86c5,0xffa52e,0x2fa58c,0xe5503c][j%4])}
 b.finish('Sliding catch')
}

function gulls(stage){
 // The wings beat in the shader and each bird glides around its own circle.
 const shape=new Batch(stage.root,stage.toy);ball(shape,0xffffff,0,0,0,.42,.38,1.25);ball(shape,0xffffff,0,.16,1.15,.34,.33,.42);shape.rod(0xffa21f,[0,.12,1.45],[0,.02,2],.12,true)
 plate(shape,0xffffff,[[-.5,-1],[.5,-1],[.3,-1.9],[-.3,-1.9]],(x,z,d)=>[x,d*.05,z])
 for(const k of [-1,1]){plate(shape,0xdfe6ee,[[.2,.7],[1.7,.9],[1.8,.1],[.2,-.5]],(x,z,d)=>[k*x,.1+d*.05,z]);plate(shape,0xc3cfdb,[[1.7,.9],[3.2,.35],[3.1,.05],[1.8,.1]],(x,z,d)=>[k*x,.1+d*.04,z]);plate(shape,0x2b3346,[[3.15,.38],[4,-.25],[3.1,.03]],(x,z,d)=>[k*x,.1+d*.03,z])}
 const o=shape.finish('x');o.removeFromParent()
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.7})
 m.onBeforeCompile=s=>{s.uniforms.seaTime=clock;s.vertexShader='uniform float seaTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float who=float(gl_InstanceID)*1.7;float beat=sin(seaTime*5.+who)*smoothstep(-.2,.6,sin(seaTime*.45+who));
  transformed.y+=abs(position.x)*(.12+.42*beat)-.04*position.x*position.x;`)}
 m.customProgramCacheKey=()=>'gull'
 const r=random(23),at=[[-110,44,160,24],[-30,58,70,34],[120,42,110,28],[250,48,10,42],[205,40,-90,26],[-180,38,-330,36],[-250,44,-200,30],[-90,58,-110,26],[30,62,-150,36],[140,64,-170,22],[-260,40,40,30],[-60,44,-20,30]]
 const birds=at.flatMap(([x,y,z,R])=>Array.from({length:3},(_,i)=>({x:x+r()*14,y:y+r()*13,z:z+r()*14,R:R*(.7+r()*.5),a:r()*6.3,v:(i%2?1:-1)*(.16+r()*.1),s:1.1+r()*.7})))
 const mesh=new T.InstancedMesh(o.geometry,m,birds.length),q=new T.Object3D()
 mesh.name='Gulls';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;stage.root.add(mesh);stage.above.push(mesh)
 stage.updates.push(t=>{birds.forEach((b,i)=>{const a=b.a+t*b.v,d=Math.sign(b.v);q.position.set(b.x+b.R*Math.cos(a),b.y+2.5*Math.sin(t*.3+b.a),b.z+b.R*Math.sin(a));q.rotation.set(0,d>0?-a:Math.PI-a,d*.34,'YXZ');q.scale.setScalar(b.s);q.updateMatrix();mesh.setMatrixAt(i,q.matrix)});mesh.instanceMatrix.needsUpdate=true})
}
// Small pods circle in open water and leap out of it in turn.
function dolphins(stage){
 const shape=new Batch(stage.root,stage.toy),k=curve([[0,.1],[.06,.2],[.1,.55],[.25,.95],[.42,1],[.65,.7],[.85,.3],[1,.12]])
 loft(shape,12,12,(u,v)=>{const a=v*6.2832;return [-1.05*k(u)*Math.sin(a),1.15*k(u)*Math.cos(a)-1.6*(u-.45)**2,4.4-9*u]},(u,v)=>Math.cos(v*6.2832)>-.3?0x3f86b4:0xf6f4ea)
 for(const d of [-1,1]){plate(shape,0x35729c,[[0,-3.8],[1.9,-5.5],[1.3,-5.6],[0,-5]],(x,z,e)=>[d*x,-.45+e*.08,z]);plate(shape,0x35729c,[[.8,1.6],[2.5,.1],[2.3,-.2],[.8,.5]],(x,z,e)=>[d*x,-.5-.3*x+e*.07,z]);shape.dot(0x10182c,d*.72,.25,3.1,.13,.16,.16)}
 plate(shape,0x35729c,[[.5,.9],[-1,2.1],[-1.1,1.9],[-.9,.8]],(z,y,e)=>[e*.08,y,z])
 const o=shape.finish('x'),q=new T.Object3D(),R=22,pods=[];o.removeFromParent()
 for(const [x,z] of [[100,-286],[-305,-225],[262,112],[-95,20]]){
  const mesh=new T.InstancedMesh(o.geometry,stage.toy,4);mesh.name='Dolphins';mesh.castShadow=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.boundingSphere=new T.Sphere(new T.Vector3(x,SEA,z),R+8);stage.root.add(mesh);stage.above.push(mesh);pods.push([mesh,x,z])
 }
 stage.updates.push(t=>{for(const [mesh,x,z] of pods){
  for(let i=0;i<4;i++){const a=t*.52+i*.42+x,r=R-i%2*5;q.position.set(x+r*Math.cos(a),SEA-2.6+7.4*Math.sin(a*3),z+r*Math.sin(a));q.rotation.set(-Math.atan(.85*Math.cos(a*3)),-a,0,'YXZ');q.scale.setScalar(1.15-i%2*.25);q.updateMatrix();mesh.setMatrixAt(i,q.matrix)}
  mesh.instanceMatrix.needsUpdate=true
 }})
}
// The low sun throws its map over the whole port, so only what stands near
// one of the players is drawn into it.
function shadows(stage,range=95){
 const list=[],seen=new Map();let now=0
 stage.root.updateMatrixWorld(true)
 stage.root.traverse(o=>{
  if(!o.isMesh||!o.castShadow||o.userData.course||o.isInstancedMesh&&o.name==='Gulls')return
  const s=o.isInstancedMesh?o.boundingSphere:o.geometry.boundingSphere
  if(s)list.push([o,s.center.clone().applyMatrix4(o.matrixWorld),s.radius*o.matrixWorld.getMaxScaleOnAxis()+range])
 })
 stage.updates.push(()=>{now++})
 stage.views.push(c=>{
  if(!seen.has(c))seen.set(c,{p:new T.Vector3(),at:0})
  const own=seen.get(c);own.p.copy(c.position);own.at=now
  for(const [o,q,d] of list){
   o.castShadow=false
   for(const e of seen.values())if(now-e.at<3&&q.distanceToSquared(e.p)<d*d){o.castShadow=true;break}
  }
 })
}
// Rings of foam around everything that stands in the water.
function foam(stage){
 const map=canvasTexture(128,128,(c,w)=>{const r=random(3);for(const [R,a,l] of [[38,.95,9],[48,.5,5],[57,.3,3]]){c.lineWidth=l;c.lineCap='round';for(let i=0;i<9;i++){const k=i/9*6.283+r()*.3;c.strokeStyle='rgba(255,255,255,'+a*(.6+.4*r())+')';c.beginPath();c.arc(64,64,R+r()*3,k,k+.35+r()*.3);c.stroke()}}})
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0xe6fbf6,polygonOffset:true,polygonOffsetFactor:-2});m.userData.keepShader=true
 const g=new T.PlaneGeometry(2,2);g.rotateX(-Math.PI/2)
 const made=scatter(stage,'Foam',g,m,stage.foam.map(([x,z,s],i)=>[x,SEA+.09,z,s,i]),{range:260,cast:false,tile:110})
 for(const o of made)o.renderOrder=-5
}
function sunrise(stage){
 // The disc sits low over the lighthouse, in the same direction as the light.
 const map=canvasTexture(512,512,(c,w)=>{const g=c.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'#fffdf0');g.addColorStop(.19,'#fff6d2');g.addColorStop(.205,'#ffe3a0b0');g.addColorStop(.34,'#ffc98050');g.addColorStop(.62,'#ffb27022');g.addColorStop(1,'#ffb07000');c.fillStyle=g;c.fillRect(0,0,w,w)})
 const o=new T.Mesh(new T.PlaneGeometry(330,330),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false}))
 o.name='Rising sun';o.renderOrder=-18;o.position.set(720,118,-416-120);o.lookAt(0,20,-120);stage.root.add(o)
}
export function build(stage){
 stage.planks=woodMaterial();stage.boards=boardMaterial()
 const frost=canvasTexture(128,128,(c,w)=>{
  const r=random(9);c.fillStyle='#7fcdf09c';c.fillRect(0,0,w,w);c.lineCap='round'
  for(let i=0;i<9;i++){const x=r()*w,y=r()*w;c.strokeStyle='#ffffff70';c.lineWidth=1+r()*5;c.beginPath();c.moveTo(x,y);c.lineTo(x+22,y-26);c.stroke()}
  c.strokeStyle='#ffffffd0';c.lineWidth=9;c.strokeRect(0,0,w,w)
 })
 stage.ice=new T.MeshStandardMaterial({map:frost,vertexColors:true,transparent:true,opacity:.86,roughness:.08,metalness:.1,emissive:0x2a7f9c,emissiveIntensity:.35,depthWrite:false})
 stage.frozen=new T.MeshStandardMaterial({vertexColors:true,transparent:true,roughness:.4,side:T.DoubleSide})
 Object.assign(stage,{bobbing:[],foam:[],above:[],glows:[]});stage.root.userData.lanterns=[]
 stage.lit=new Batch(stage.root,stage.glow)
 sky(stage,{zenith:0x3d86c6,high:0x84c8ea,horizon:0xffb983,gain:1.14,ground:0x2a8297,image:'harbor-pano',paint:horizon,bottom:-2,top:34})
 sunrise(stage);sea(stage);port(stage)
 lighthouse(stage,306,-22);leapingTuna(stage,-10,52);trophy(stage,-118,216,0)
 puffer(stage);sashimiShip(stage,34,-128,.35);bigGull(stage,154,-176,-2.1);weddedRocks(stage,-118,-112);carpStreamers(stage,34,-268,70);carpStreamers(stage,-345,-196,48);iceHouse(stage)
 gulls(stage);dolphins(stage);foam(stage)
 halos(stage,stage.glows,.5,900)
 stage.lit.finish('Paper lanterns',false)
 stage.updates.push(t=>{
  clock.value=t
  for(const {o,x,y,z,yaw,a,roll,lift} of stage.bobbing){o.position.y=y+lift*Math.sin(t*.9+a);o.rotation.set(roll*.6*Math.sin(t*.8+a*2),yaw,roll*Math.sin(t*1.05+a))}
 })
 shadows(stage)
}
export const stops=[
 ['Morning auction','Draft behind a rival, then boost past on the wharf.',(at,M,d)=>({eye:at(-39+d*1.1,-2.6+2.8*d,12.8+d*.7),target:at(-11,0,.09),angle:48})],
 ['Crane loop','Keep the gas down all the way around.',(at,M,d)=>({eye:[-96+d*9,46+d*3,20],target:[-42,41,160],angle:60})],
 ['Ice house','Green belts carry you forward. Ice makes you slide.',(at,M,d)=>({eye:at(M.fork+24,8+d*2,5,true),target:at(M.fork+92,-.5,0,true),angle:54})],
 ['Undersea tube','Ride the walls and the ceiling along the sea bed.',(at,M,d)=>({eye:[88+d*5,-13+d*2,-286],target:[128,-26,-345],angle:68})],
 ['Gull pier','Fly off the ramps and press Roll Check to spin.',(at,M,d)=>({eye:at(M.city+230,4+d*3,13),target:at(M.city+300,0,0),angle:58})]
]
