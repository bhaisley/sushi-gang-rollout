// The landmark: a ramen bowl as wide as a stadium. Its broth spills over the
// rim and becomes the river. Two chopsticks lie across it as a railway bridge.
import * as T from '../vendor/three.module.js'
import {Batch,canvasTexture,red,brass,cream} from '../sky-paint.js'
import {random} from './kit.js'
import {BOWL,BROTH,afloat} from './canyon-land.js'
import {ball,pipe,coil,swirl,halfEgg,orb,wheel,ring,noodle,noodle2,nori,white,pork,wood,dark} from './canyon-rocks.js'
const {sin,cos,PI,abs}=Math,TAU=PI*2
const {x:BX,z:BZ,rim:RIM,r:R}=BOWL,SOUP=RIM-2.6
// Onion rings are small and many.
const hoop=new T.TorusGeometry(1,.16,4,14)
const time={value:0}

function glaze(){
 return canvasTexture(1024,1024,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c92a1c');g.addColorStop(.6,'#a81d18');g.addColorStop(1,'#6e1218')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#ffc53a';c.fillRect(0,0,w,26);c.fillRect(0,292,w,16)
  c.fillStyle='#fff0cf';c.fillRect(0,44,w,232)
  // Square spirals, the border found on every ramen bowl.
  c.strokeStyle='#c4261b';c.lineWidth=25;c.lineJoin='miter'
  for(let i=0;i<4;i++){const x=i*256,y=60;c.beginPath();for(const [k,[a,b]] of [[22,188],[234,188],[234,20],[62,20],[62,128],[186,128],[186,76],[116,76]].entries())c[k?'lineTo':'moveTo'](x+a,y+b);c.stroke()}
  // Teal waves below, each a fan of arcs.
  for(let j=0;j<7;j++)for(let i=-1;i<9;i++){const x=i*128+(j%2)*64,y=430+j*44;for(const [q,f] of [[66,'#0f6f74'],[56,'#1fb3ab'],[42,'#fff0cf'],[32,'#1fb3ab'],[18,'#fff0cf'],[9,'#1fb3ab']]){c.fillStyle=f;c.beginPath();c.arc(x,y,q,PI,0);c.lineTo(x+q,y+60);c.lineTo(x-q,y+60);c.fill()}}
  c.fillStyle='#8c1618';c.fillRect(0,738,w,h);c.fillStyle='#ffc53a';c.fillRect(0,738,w,14)
  c.fillStyle='#ffffff14';for(let i=0;i<60;i++)c.fillRect((i*397)%w,0,6+i%9,h)
 })
}
const broth=()=>canvasTexture(1024,1024,(c,w)=>{
 const r=random(5),g=c.createRadialGradient(w/2,w/2,60,w/2,w/2,w/2);g.addColorStop(0,'#eb9a35');g.addColorStop(.75,'#d67a1c');g.addColorStop(1,'#b85a10');c.fillStyle=g;c.fillRect(0,0,w,w)
 for(let i=0;i<90;i++){c.strokeStyle=i%2?'#ffc56a30':'#9a430c28';c.lineWidth=6+r()*16;const a=r()*TAU,q=60+r()*430;c.beginPath();c.arc(w/2,w/2,q,a,a+.5+r());c.stroke()}
 // Golden drops of oil with bright rims.
 for(let i=0;i<210;i++){const a=r()*TAU,q=Math.sqrt(r())*490,x=w/2+cos(a)*q,y=w/2+sin(a)*q,s=4+r()*r()*26;c.fillStyle='#ffc34a70';c.beginPath();c.arc(x,y,s,0,TAU);c.fill();c.strokeStyle='#ffe7a0c0';c.lineWidth=2.5;c.stroke();c.strokeStyle='#fffbe0';c.beginPath();c.arc(x,y,s*.7,3.6,4.9);c.stroke()}
})
export function buildBowl(stage,matte){
 const at=(x,y,z)=>[BX+x,y,BZ+z]
 const shell=(profile,map,name,rough)=>{
  const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),96),uv=g.attributes.uv,low=profile[0][1],high=profile.at(-1)[1]
  for(let i=0;i<uv.count;i++){const y=g.attributes.position.getY(i);uv.setXY(i,uv.getX(i)*10,(y-low)/(high-low))}
  const o=new T.Mesh(g,new T.MeshStandardMaterial({map,color:map?0xffffff:0xfff0d8,roughness:rough,metalness:.05,side:T.DoubleSide}));o.name=name;o.position.set(BX,0,BZ);o.castShadow=o.receiveShadow=true;o.updateMatrix();o.matrixAutoUpdate=false;stage.root.add(o)
 }
 shell([[30,-1],[32,3],[46,8],[60,17],[70,27],[75,33],[R-1,RIM]],glaze(),'Big bowl',.22)
 shell([[67,RIM-9],[71.5,RIM-5],[74,RIM]],null,'Big bowl inside',.3)
 const b=new Batch(stage.root,stage.toy).origin(BX,0,BZ)
 pipe(b,0xffc53a,Array.from({length:96},(_,i)=>[cos(i/96*TAU)*(R-1.4),RIM,sin(i/96*TAU)*(R-1.4)]),1.35,8,true)
 b.finish('Bowl rim')
 const soup=new T.Mesh(new T.CircleGeometry(73,64),new T.MeshStandardMaterial({map:broth(),roughness:.14,metalness:.12,emissive:0x7a3206,emissiveIntensity:.5}))
 soup.rotation.x=-PI/2;soup.position.set(BX,SOUP,BZ);soup.name='Broth';soup.receiveShadow=true;stage.root.add(soup)
 stage.updates.push(t=>{soup.rotation.z=t*.022;soup.updateMatrix()})
 food(stage,matte);spill(stage);flotsam(stage,matte)
 steam(stage)
}
// The toppings. Everything stays below the railway.
function food(stage,matte){
 const b=new Batch(stage.root,matte).origin(BX,SOUP,BZ),r=random(19)
 // A tangled hill of noodles with loops on top of loops.
 for(let i=0;i<64;i++){
  const a=i*2.4,k=Math.sqrt(i/64),x=-8+cos(a)*30*k,z=-4+sin(a)*26*k,h=9.5*(1-k*k),q=7+r()*6,turn=r()*6,tall=.5+r()*.6
  pipe(b,[noodle,noodle2,0xffe6ac][i%3],Array.from({length:26},(_,n)=>{const u=n/26*TAU;return [x+cos(u+turn)*q,h+.4+sin(u*2+i)*tall*1.3,z+sin(u+turn)*q*(.55+.2*sin(i))+sin(u*3)*.8]}),.95,7,true)
 }
 // Long strands lie in folded rows, as a careful cook would leave them.
 for(let k=0;k<11;k++)pipe(b,k%2?noodle:noodle2,Array.from({length:22},(_,n)=>{const t=n/21;return [-46+t*78,.8+sin(t*PI)*9.5+.5*sin(n*1.1+k),15+k*1.75+5*sin(t*6+.2*k)]}),.85,7)
 halfEgg(b,38,2.5,22,14,.3,.5,-.16);halfEgg(b,44,2.2,-12,13,.1,-.4,-.3)
 for(const [x,z,s,tilt,yaw] of [[-38,34,13,.25,.4],[-16,49,11.5,.16,2],[14,46,12,.3,1]]){
  const keep=b.base.clone();b.base.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,yaw,.12)).setPosition(x,2.6,z))
  b.mesh(wheel,0xb5623f,0,0,0,s,2.2,s*.9);b.mesh(wheel,pork,0,.15,0,s*.95,2.2,s*.85)
  for(const [k,c] of [[.78,0xfbe3cd],[.46,0xf6d2b8]])b.mesh(ring,c,k*.6,1.25,0,s*k,s*k*.86,7,PI/2)
  b.mesh(wheel,0xd57f5f,0,.3,0,s*.3,2.2,s*.24);b.base.copy(keep)
 }
 swirl(b,16,5,-38,12,2.6,.2,-PI/2+.3);swirl(b,-14,12,-18,11,2.6,.5,-.5);swirl(b,-44,4,0,11,2.4,.9,-PI/2+.35)
 // Slices lean on the rim, where drivers see them over the lip.
 for(const [a,s] of [[2.55,8.5],[3.4,9.5],[5.05,10],[5.75,9],[.15,9.5]])swirl(b,cos(a)*63,5.5,sin(a)*63,s,2.4,PI/2-a,.22)
 // Seaweed sheets stand against the far rim.
 for(const [a,s] of [[3.95,1],[4.2,1.1],[4.46,1]]){const x=cos(a)*62,z=sin(a)*62,dx=-sin(a)*9*s,dz=cos(a)*9*s,n=5;for(let k=0;k<n;k++){const u=k/n*2-1,v=(k+1)/n*2-1,w=t=>1.3*sin(t*4+a*3);b.quad(k%2?nori:0x2c5340,[x+dx*u,-2,z+dz*u+w(u)],[x+dx*v,-2,z+dz*v+w(v)],[x+dx*v*1.05-cos(a)*-5,17*s+w(v*2),z+dz*v*1.05+sin(a)*5],[x+dx*u*1.05-cos(a)*-5,17*s+w(u*2),z+dz*u*1.05+sin(a)*5])}}
 for(let i=0;i<9;i++)b.box(i%2?0xc98a3c:0xb5742c,-30+i*2.3,3.4+(i%3)*.8,-44+(i%2)*2,1.9,1.5,17,.08*(i%3),.5+.06*i,0)
 for(let i=0;i<46;i++){const a=r()*TAU,k=18+r()*48,s=1.4+r()*1.3;b.mesh(hoop,i%3?0x6cbb3c:0xa9dc62,cos(a)*k,i%4?.5:2+r()*3,sin(a)*k,s,s,5,PI/2+.3*(r()-.5),0,r()-.5)}
 b.finish('Ramen toppings')
}
function spill(stage){
 // Broth runs over the front lip and falls into the gorge.
 const map=canvasTexture(256,512,(c,w,h)=>{const r=random(8);c.fillStyle='#d9801f';c.fillRect(0,0,w,h);for(let i=0;i<230;i++){c.fillStyle=['#ffd07ad0','#f6a53cc0','#a84f0e90','#fff0c0c0'][i%4];const x=r()*w,y=r()*h,l=50+r()*190;for(const o of [0,-h])c.fillRect(x,y+o,2+r()*9,l)}})
 const p=[],uv=[],ix=[],cols=14,prof=[[71,SOUP+.1],[75,RIM+1.1],[78,RIM+1.3],[81,RIM-1],[83.5,RIM-7],[85,RIM-18],[86,BROTH-1]];let run=0
 prof.forEach(([r,y],j)=>{
  if(j)run+=Math.hypot(r-prof[j-1][0],y-prof[j-1][1])
  for(let i=0;i<=cols;i++){const a=PI/2+(i/cols-.5)*(.36+.02*j),q=r+(j>2?.9*sin(i*1.9+j):0);p.push(BX+cos(a)*q,y,BZ+sin(a)*q);uv.push(i/cols*1.6,-run/26)}
  if(j)for(let i=0;i<cols;i++){const n=(j-1)*(cols+1)+i;ix.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1)}
 })
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 const o=new T.Mesh(g,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.2,emissive:0x8a3d08,emissiveIntensity:.5}));o.name='Broth fall';o.receiveShadow=true;o.matrixAutoUpdate=false;stage.root.add(o)
 stage.updates.push(t=>{map.offset.y=t*.5%1})
 const b=new Batch(stage.root,stage.toy).origin(BX,BROTH,BZ+87),r=random(3)
 for(let i=0;i<26;i++){const u=i/25*2-1,s=1.6+r()*2;b.mesh(ball,i%3?0xffe7b8:0xfff6e0,u*19,-.2,1.5+r()*4-abs(u)*3,s,s*.6,s)}
 b.finish('Foam',false)
}
// Slices of naruto, eggs and onion rings drift down the broth river.
function flotsam(stage,matte){
 const draw=[b=>swirl(b,0,.3,0,4.4,1.2,0,PI/2),b=>halfEgg(b,0,.6,0,3.8),b=>{for(let k=0;k<3;k++)b.mesh(hoop,0x7cc244,k*3-3,.25,sin(k*3)*2,1.5,1.5,4,PI/2)}],o=new T.Object3D(),sets=[]
 draw.forEach((d,k)=>{
  const b=new Batch(null,matte);d(b);const g=new T.BufferGeometry()
  for(const [q,v,w] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(q,new T.Float32BufferAttribute(v,w))
  g.setIndex(b.indices);const m=new T.InstancedMesh(g,matte,12);m.name='River snacks';m.frustumCulled=false;stage.root.add(m);sets.push([m,k])
 })
 const move=t=>{for(const [m,k] of sets){for(let i=0;i<12;i++){const u=((i+k/3)/12+t*.0042)%1,[x,z]=afloat(.02+u*.97,.62*sin(i*5.1+k*2));o.position.set(x,BROTH+.25*sin(t*1.4+i),z);o.rotation.set(.06*sin(t+i),t*.15+i*2,.06*cos(t*1.2+i));o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true}}
 move(0);stage.updates.push(move)
}
// Soft cards which grow, drift and fade on the graphics card.
function steam(stage){
 const map=canvasTexture(128,128,(c,w)=>{for(const [x,y,q,a] of [[64,70,54,.8],[44,56,34,.5],[86,52,32,.5]]){const g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,`rgba(255,246,228,${a})`);g.addColorStop(1,'rgba(255,246,228,0)');c.fillStyle=g;c.fillRect(0,0,w,w)}})
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.4,fog:false}),list=[],r=random(12)
 for(let i=0;i<22;i++){const a=r()*TAU,k=Math.sqrt(r())*52;list.push([BX+cos(a)*k,SOUP+3,BZ+sin(a)*k,22+r()*20,i/22])}
 for(let i=0;i<5;i++)list.push([BX-16+i*8,BROTH,BZ+90,13,i/5])
 m.onBeforeCompile=s=>{
  s.uniforms.steamTime=time
  s.vertexShader='uniform float steamTime; varying float vSteam;\n'+s.vertexShader.replace('#include <project_vertex>',`
   float size=instanceMatrix[0][0],phase=instanceMatrix[1][1],life=fract(phase+steamTime*.055);
   vSteam=smoothstep(0.,.2,life)*(1.-smoothstep(.45,1.,life));
   vec3 puff=(modelViewMatrix*vec4(instanceMatrix[3].xyz+vec3(life*16.+sin(phase*9.+life*5.)*4.,life*size*2.1,sin(phase*19.+life*4.)*6.),1.)).xyz;
   // Thin out close to a camera, so a driver on the rim can still see.
   vSteam*=smoothstep(26.,80.,-puff.z);
   vec4 mvPosition=vec4(puff,1.);
   mvPosition.xy+=transformed.xy*size*(.5+life);
   gl_Position=projectionMatrix*mvPosition;`)
  s.fragmentShader='varying float vSteam;\n'+s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=vSteam;\n#include <opaque_fragment>')
 }
 const o=new T.InstancedMesh(new T.PlaneGeometry(1,1),m,list.length),k=new T.Matrix4()
 list.forEach(([x,y,z,s,a],i)=>{k.makeScale(s,a,1);k.setPosition(x,y,z);o.setMatrixAt(i,k)})
 o.name='Steam';o.userData.effects=true;o.frustumCulled=false;o.renderOrder=940;stage.root.add(o)
 stage.updates.push(t=>{time.value=t})
}

// The railway. It leaves one hollow maki roll, crosses the bowl on a pair of
// chopsticks and vanishes into another.
export const RAIL={a:[-116,67,-34],b:[163,67,2]}
export function railway(stage,matte){
 const {a,b:e}=RAIL,dx=e[0]-a[0],dz=e[2]-a[2],L=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),b=new Batch(stage.root,stage.toy).origin(a[0],a[1],a[2],yaw)
 for(const s of [-1,1]){
  pipe(b,0xc2301f,[[s*2.7,-2.3,6],[s*2.2,-1.9,L*.5],[s*1.9,-1.5,L-4]],t=>2.3-t,10);for(const [z,r] of [[22,2.3],[26,2.28],[30,2.26]])b.mesh(wheel,0xffc53a,s*2.66,-2.24,z,r,1.3,r,PI/2)
  b.box(0x6f5a58,s*1.25,.35,L/2,.26,.36,L-6)
  // A light noodle railing.
  for(let n=0;n<Math.floor(L/12);n++)pipe(b,n%2?noodle:noodle2,Array.from({length:6},(_,i)=>[s*3.3,2.3-1.1*sin(i/5*PI),8+n*12+i*2.4]),.2,5)
  for(let z=8;z<L-4;z+=12)b.rod(wood,[s*3.3,-.6,z],[s*3.3,2.6,z],.22)
 }
 for(let z=6;z<L-4;z+=3)b.box(z%2?wood:0x854b2a,0,0,z,7.2,.4,1.25)
 b.finish('Chopstick railway')
 for(const [q,turn] of [[a,yaw],[e,yaw+PI]]){
  const k=new Batch(stage.root,matte).origin(q[0],q[1],q[2],turn),n=36,tube=(r0,r1,z0,z1,c)=>{for(let i=0;i<n;i++){const u=i/n*TAU,v=(i+1)/n*TAU;k.quad(typeof c==='function'?c(i):c,[cos(u)*r0,5+sin(u)*r0,z0],[cos(v)*r0,5+sin(v)*r0,z0],[cos(v)*r1,5+sin(v)*r1,z1],[cos(u)*r1,5+sin(u)*r1,z1])}}
  tube(13,13,-22,8,i=>i%2?nori:0x274a36);tube(13,12,8,8.6,0x2d5039);tube(12,7.6,8.6,8.8,white)
  for(let i=0;i<46;i++){const u=i*2.4,r=8.2+3.4*((i*7)%10)/10;k.mesh(ball,i%3?white:0xffe8cc,cos(u)*r,5+sin(u)*r,8.9,.95,.75,.5,0,0,u)}
  for(let i=0;i<4;i++){const u=i*PI/2+.6;k.mesh(orb,[0xff7a4a,0x7cc244,0xffc53a,0xff7a4a][i],cos(u)*9.8,5+sin(u)*9.8,9.1,2.1,1.5,.7,0,0,u+PI/2)}
  tube(7.6,7.2,8.8,2,0xe8c9a0);tube(7.2,0,2,1.9,0x170d12);tube(13,0,-22,-22.1,white)
  k.finish('Maki tunnel',false)
 }
 train(stage,matte,L,yaw)
}
function shape(draw,m){
 const b=new Batch(null,m);draw(b);const g=new T.BufferGeometry()
 for(const [q,v,w] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(q,new T.Float32BufferAttribute(v,w))
 g.setIndex(b.indices);return g
}
function bogie(b,l){b.box(dark,0,1.25,0,2.6,.5,l);for(const s of [-1,1])for(const z of [-l*.32,0,l*.32]){b.cyl(0x3b2b30,s*1.35,.95,z,.72,.3,0,0,PI/2);b.cyl(brass,s*1.52,.95,z,.3,.12,0,0,PI/2)}}
function train(stage,m,L,yaw){
 // A kettle for an engine, rolls of maki for carriages.
 const engine=shape(b=>{
  bogie(b,9);b.mesh(wheel,0x149a94,0,3.1,1.2,1.75,6.2,1.75,PI/2);for(const z of [-1,1.2,3.4])b.mesh(ring,brass,0,3.1,z,1.8,1.8,1.5)
  b.mesh(orb,0x0f7a78,0,3.1,4.3,1.7,1.7,.6);b.mesh(orb,0xfff0b0,0,3.5,4.9,.6,.6,.4);b.rod(red,[0,1.3,5.4],[0,1.9,4],1.4)
  b.cyl(0x3b2b30,0,5.7,3.2,.5,2.4);b.rod(0x3b2b30,[0,8,3.2],[0,6.6,3.2],1.05,true);b.mesh(orb,brass,0,5,.8,.75,.8,.75)
  b.box(0xc8321f,0,3.9,-3,3.3,4.4,3.2);b.box(0xffd98a,0,4.7,-3,3.4,1.5,1.9);b.box(0x3b2b30,0,6.3,-3,4,.45,4.2)
  for(const s of [-1,1]){b.dot(0x1b1520,s*.62,3.7,4.85,.24);b.rod(0xd9d0c8,[s*1.6,.95,-2.6],[s*1.6,.95,2.6],.14)}
 },m),roll=shape(b=>{
  bogie(b,7.4);b.mesh(wheel,nori,0,3.5,0,2,7,2,PI/2)
  for(const s of [-1,1]){b.mesh(wheel,white,0,3.5,s*3.55,1.75,.2,1.75,PI/2);b.mesh(wheel,0xff7a4a,0,3.6,s*3.7,.85,.16,.85,PI/2)}
  for(const z of [-2,0,2])for(const s of [-1,1])b.box(0xffe08a,s*1.86,3.9,z,.3,1,1.2);b.box(red,0,5.6,0,1.6,.3,6.6)
 },m),place=new T.Object3D(),cars=[new T.InstancedMesh(engine,m,1),new T.InstancedMesh(roll,m,6)]
 const puffs=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:0xfffaf0,roughness:1,transparent:true,opacity:.86}),14)
 cars[0].name='Steam train';cars[1].name='Maki carriages';puffs.name='Train smoke';puffs.userData.effects=true
 const all=[...cars,puffs]
 for(const o of all){o.frustumCulled=false;stage.root.add(o)}
 const at=d=>{const k=d/L;return [RAIL.a[0]+(RAIL.b[0]-RAIL.a[0])*k,RAIL.a[1]+.5,RAIL.a[2]+(RAIL.b[2]-RAIL.a[2])*k]}
 const put=(o,i,d,bob)=>{const on=d>1&&d<L-1,[x,y,z]=at(d);place.position.set(x,y+bob,z);place.rotation.set(0,yaw,0);place.scale.setScalar(on?1.25:.0001);place.updateMatrix();o.setMatrixAt(i,place.matrix)}
 const speed=21,span=L+150
 const move=t=>{
  const d=(t*speed+140)%span
  put(cars[0],0,d,.06*abs(sin(t*9)))
  for(let i=0;i<6;i++)put(cars[1],i,d-11.6-i*9.9,.05*abs(sin(t*9+i)))
  for(let i=0;i<14;i++){
   const age=(t*2.2+i)%14/2.2,from=d-age*speed+4,[x,y,z]=at(from),s=from>6&&from<L-4?1.3+age*.62:.0001
   place.position.set(x+age*.8,y+9+age*2.3,z+sin(i*3)*age*.4);place.scale.setScalar(age>5.4?s*Math.max(0,(6.36-age)):s);place.updateMatrix();puffs.setMatrixAt(i,place.matrix)
  }
  for(const o of all)o.instanceMatrix.needsUpdate=true
 }
 move(0);stage.updates.push(move)
}
export {shape}
