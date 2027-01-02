// Sakura Shrine. Picnic meadows, a thousand red gates, a pagoda on its hill, one
// enormous cherry tree and a pond full of giant koi on a bright spring morning.
import * as T from '../vendor/three.module.js'
import {Batch,red,lemon,brass,cream} from '../sky-paint.js'
import {markers as M,swingAt} from '../sky-track.js'
import {sky,weather,near,clearance,frame,widthAt,random} from './kit.js'
import {beside,Grove,noise,GAP} from './peak-land.js'
import {bush,flower,rock,cloud} from './peak-plants.js'
import {inn,toro,koinobori,dango,boards,darumaMesh} from './peak-toys.js'
import {survey,buildLand,centres,mossAt,free,WATER} from './sakura-land.js'
import {paintSky} from './sakura-sky.js'
import {pond} from './sakura-pond.js'
import * as plants from './sakura-plants.js'
import * as toys from './sakura-toys.js'
const {sin,cos,PI,hypot,min,max}=Math
export const look={
 id:'sakura',indoors:false,background:0xa9daf8,fog:[0xc6e2f4,.00066],far:2100,
 sun:[0xfff1d6,3.2],sunFrom:[-88,118,92],center:[-10,30,-60],reach:360,
 sky:[0xb4dcff,0xc9c79a,1.05],shine:.66,
 eye:[-20,90,-60],min:[-500,-2,-620],max:[500,500,520],
 road:{base:'#57596a',edge:'#3a2c40',bright:'#ea4630'},short:{base:'#5c6850',edge:'#2c4429',bright:'#8fce3f'}
}
export const edgeLight=(s,branch,M)=>branch?0xffe45a:s<M.torii?0xffd1e0:s<M.fork?lemon:s<M.spiral?cream:s<M.link?lemon:s<M.pond?0xff9cc2:s<M.home?cream:0xffd1e0
export const gates=M=>[
 [0,'SAKURA SHRINE',0xe0559a,12,{finish:true}],
 [M.torii+16,'THOUSAND GATES',red,12,{tint:'#ffb04d'}],
 [M.fork-14,'FORK',red,13,{split:['← BAMBOO','SHRINE →']}],
 [M.spiral+14,'PAGODA COIL',0x2f8f7c,12,{tint:'#9ff0d4'}],
 [M.tree+14,'THE OLD TREE',0xe0559a,12,{tint:'#ffb3dd'}],
 [M.pond+12,'KOI POND',0x1f8fa8,12,{tint:'#ffb04d'}],
 [M.home+24,'PICNIC TIME',0x3f9e4d,12,{tint:'#ffd1e0'}]
]
export const curves=M=>[[M.fork+6,M.join-6],[M.spiral+20,M.link-8],[M.tree+20,M.pond],[M.pond+30,M.home+84]]

// Darumas roll across the road like wheels. In the bamboo a bronze bell swings.
export function hazard(stage,pivot,j,branch){
 const b=new Batch(pivot,stage.toy)
 if(branch){toys.bell(b);b.finish('Temple bell');return}
 const roll=new T.Group();roll.position.y=2.35;pivot.add(roll)
 for(const k of [0,1]){const o=darumaMesh(stage,4.7);o.position.set(0,-2.35,.14-k*.28);o.rotation.y=k*PI;roll.add(o)}
 stage.updates.push(t=>{roll.rotation.z=-swingAt(j,t)/2.2})
}
function sites(){
 const list=[],add=(id,s,side,e,r,dy=-1.4)=>{const q=beside(s,side,e);list.push({id,s,side,x:q.x,z:q.z,y:q.y+dy,r,yaw:q.yaw})}
 add('lunch',58,-1,23,14);add('foxA',M.torii+23,1,9.5,7);add('foxB',M.torii+23,-1,9.5,7)
 ;[[20,1],[46,1],[14,-1],[84,1],[M.length-22,1],[M.length-26,-1],[M.length-56,-1],[M.length-96,-1]].forEach(([s,side],i)=>add('picnic'+i,s,side,13+i%3*2,7.5))
 add('tea',M.length-66,1,23,13);add('tea2',M.home+84,-1,24,13);add('hall',M.fork+148,-1,30,19,-.6)
 add('foxC',M.exit+15,1,7,4);add('foxD',M.exit+15,-1,7,4);add('dango',M.length-128,-1,15,7);add('carp',34,1,31,6)
 return list
}
const faceRoad=(p,turn=0)=>{const f=frame(p.s);return {...p,yaw:Math.atan2(f.x-p.x,f.z-p.z)+turn}}
function set(stage,p,draw,range=0,name='Scenery',cast=true){
 const all=[stage.toy,stage.glow,stage.words].map(m=>new Batch(stage.root,m).origin(p.x,p.y,p.z,p.yaw||0));draw(...all)
 const made=[all[0].finish(name,cast),all[1].finish(name+' lights',false),all[2].finish(name+' signs',false)]
 if(range)for(const o of made)near(stage,o,range)
}
let places
export function build(stage){
 places??=sites()
 const land=survey(places),by=Object.fromEntries(places.map(p=>[p.id,p])),leafy=plants.leafMaterial()
 stage.words=boards();stage.matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:0,side:T.DoubleSide});stage.matte.name='Matte paint'
 stage.root.userData.lanterns=[]
 sky(stage,{zenith:0x2f86d8,high:0x67b7f0,horizon:0xe9f3f7,ground:0xa9cf98,paint:paintSky,bottom:-4,top:34,turn:2.1,repeat:2,center:[0,0,-60]})
 buildLand(stage,land);pond(stage,land,leafy)
 landmarks(stage,land,leafy);tunnel(stage);frames(stage,land);shrine(stage,by,land);meadow(stage,by,land);chimes(stage,land)
 woods(stage,land,leafy);undergrowth(stage,land,leafy);clouds(stage);shadows(stage)
 weather(stage,{count:520,size:.27,shape:new T.CircleGeometry(.5,5),colors:[0xffb3cd,0xffd3e2,0xff9dbf,0xfff0f5],box:[76,38,76],fall:1.9,sway:2.9})
}
function landmarks(stage,land,leafy){
 const {pagoda,tree}=centres()
 set(stage,{x:pagoda.x,y:pagoda.y-.4,z:pagoda.z,yaw:.3},(b,lit)=>toys.pagoda(b,lit),0,'Great pagoda')
 // Stone lanterns ring the pagoda.
 set(stage,{x:0,y:0,z:0},(b,lit)=>{for(let i=0;i<12;i++){const a=i/12*PI*2+.13,x=pagoda.x+cos(a)*29,z=pagoda.z+sin(a)*29;for(const k of [b,lit]){k.origin(x,land.y(x,z),z,-a);k.base.scale(new T.Vector3(1.5,1.5,1.5))}toro(b,lit)}},330,'Stone lanterns',false)
 const wood=new Batch(stage.root,stage.matte).origin(tree.x,tree.y,tree.z),bloom=new Batch(stage.root,leafy).origin(tree.x,tree.y,tree.z)
 plants.oldTree(wood,bloom,{reach:72,floor:47});plants.bloom(bloom,tree.y+52,tree.y+104)
 wood.finish('Old cherry trunk');bloom.finish('Old cherry crown')
 // A sacred rope around the trunk, lanterns below the boughs, a tiny shrine.
 set(stage,{x:tree.x,y:tree.y,z:tree.z},(b,lit)=>{
  const n=18,R=6.6;for(let i=0;i<n;i++){const a=i/n*PI*2,y=15.5+.5*sin(a*2);b.mesh(toys.ball,i%2?0xf0d68c:0xdcb964,cos(a)*R,y,sin(a)*R,1.35,1.2,1.5,0,-a,.35);if(i%3===0)for(let k=0;k<3;k++)b.box(0xffffff,cos(a)*(R+1)+(k%2?.4:-.2)*sin(a),y-2-k*1.5,sin(a)*(R+1),.16,1.7,1.5,0,-a,.2)}
  for(let i=0;i<22;i++){const a=i*2.4,e=13+i%5*5.5,y=26+i*7%13,w=1.5;b.rod(0x573528,[cos(a)*e,y+2,sin(a)*e],[cos(a)*e,49,sin(a)*e],.09);lit.mesh(toys.ball,i%3?0xffa9c8:0xfff3da,cos(a)*e,y,sin(a)*e,w,w*1.25,w);for(const s of [-1,1])b.cyl(0x311f2f,cos(a)*e,y+s*w*1.2,sin(a)*e,w*.6,.35)}
  for(const [a,e] of [[.75,20],[3.5,20]]){b.origin(tree.x+cos(a)*e,tree.y+.3,tree.z+sin(a)*e,PI/2-a);toys.gate(b,3.4,7.5)}
 },0,'Tree of wishes')
}
// Rows of gates, one draw for every stretch of the climb.
function tunnel(stage){
 const runs=[[M.torii+36,M.torii+148],[M.torii+148,M.torii+258],[M.torii+290,M.torii+400],[M.torii+400,M.exit-8]],half=widthAt(M.torii+60)+2.55
 const g=new Batch(null,null);toys.gate(g,half,15.2);const one=toys.shape(g),m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.55,metalness:.04,emissive:0xff3a1c,emissiveIntensity:.05})
 for(const [a,z] of runs){
  const n=Math.floor((z-a)/2.8),mesh=new T.InstancedMesh(one,m,n)
  for(let i=0;i<n;i++){mesh.setMatrixAt(i,place(frame(a+i*2.8)))}
  mesh.name='Thousand gates';mesh.castShadow=mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;mesh.computeBoundingSphere();stage.root.add(mesh)
 }
}
const spotter=new Batch(null,null)
const place=(f,y=-GAP)=>spotter.at(f,0,y,0).base
// Tall timber frames carry both coils, and a red rail runs along every edge.
function frames(stage,land){
 const timber=0xc23a2c,beam=0x8d4a34
 for(const [from,to] of [[M.spiral+8,M.spiral+270],[M.spiral+270,M.link+14],[M.link+14,M.tree+290],[M.tree+290,M.pond+6]]){
  const b=new Batch(stage.root,stage.toy)
  for(let s=from+5;s<to;s+=15){
   const f=frame(s),feet=[]
   for(const d of [-1,1]){
    const q=beside(s,d,3.1),y=land.y(q.x,q.z)-2,top=f.y+f.ly*d*widthAt(s)-1.1
    if(clearance(q.x,y,q.z,top-4)<.75)continue
    b.origin();b.rod(timber,[q.x,y,q.z],[q.x,top+.4,q.z],.85);b.cyl(0xb6b8c0,q.x,max(y+2,WATER-1)+.6,q.z,1.7,3);b.cyl(brass,q.x,top+.5,q.z,.95,.35);feet.push([q.x,top-.9,q.z,y])
   }
   if(feet.length<2)continue
   const [p,q]=feet;b.rod(beam,p,q,.6)
   for(let y=p[1]-11;y>max(p[3],q[3])+5;y-=11){const e=[(p[0]+q[0])/2,y,(p[2]+q[2])/2];if(clearance(...e,y+2)<-1)continue;b.rod(beam,[p[0],y,p[2]],[q[0],y,q[2]],.42)}
  }
  rails(b,from,to);b.finish('Coil timber')
 }
 const b=new Batch(stage.root,stage.toy);rails(b,M.join+6,M.spiral+8);rails(b,M.pond+26,M.home-50);b.finish('Red rails')
}
function rails(b,from,to){
 const up=(p,h)=>[p.x+p.ux*h,p.y+p.uy*h,p.z+p.uz*h]
 b.origin()
 for(let s=from;s<to-1;s+=6)for(const d of [-1,1]){
  const z=min(to,s+6),f=frame(s,false,d*(widthAt(s)+1.15)),g=frame(z,false,d*(widthAt(z)+1.15))
  toys.rung(b,0xe8442f,up(f,-1.3),up(f,1.8),.26);b.rod(brass,up(f,1.8),up(f,2.3),.34,true)
  for(const [h,w] of [[1.5,.2],[.7,.14]]){const A=up(f,h-w),B=up(g,h-w),C=up(g,h+w),D=up(f,h+w),q=(p,k)=>[p[0]+f.lx*k,p[1]+f.ly*k,p[2]+f.lz*k];for(const k of [-w,w])b.quad(0xe8442f,q(A,k),q(B,k),q(C,k),q(D,k));b.quad(0xff7a5c,q(D,-w),q(C,-w),q(C,w),q(D,w))}
 }
}
function shrine(stage,by,land){
 const at=(p,draw,name,range=420)=>set(stage,p,draw,range,name)
 at(faceRoad(by.hall),(b,lit)=>toys.hall(b,lit),'Shrine hall',330)
 // Foxes wait at the first gate and again at the crossing.
 for(const [id,h,k] of [['foxA',17,1],['foxB',17,-1],['foxC',9,1],['foxD',9,-1]]){const p=by[id],f=frame(p.s-24);at({...p,y:p.y-.2,yaw:Math.atan2(f.x-p.x,f.z-p.z)},b=>toys.fox(b,h,k),'Stone fox',h>10?330:120)}
 // Broad stone steps climb beside the high road, lined with lanterns.
 set(stage,{x:0,y:0,z:0},(b,lit)=>{
  for(let s=M.fork+24;s<M.join-24;s+=2.1){const p=frame(s),q=beside(s,-1,4.6);b.origin(q.x,p.y-1.5,q.z,q.yaw);b.box(Math.round(s)%3?0xb6b8c0:0xcfd0d6,0,-.6,0,4.4,1.5,2.2)}
  for(let s=M.fork+30;s<M.join-20;s+=17)for(const e of [8.4]){const q=beside(s,-1,e),y=max(land.y(q.x,q.z)-.2,q.y-2.6);if(Math.abs(s-by.hall.s)<16)continue;for(const k of [b,lit]){k.origin(q.x,y,q.z,q.yaw);k.base.scale(new T.Vector3(1.35,1.35,1.35))}toro(b,lit)}
 },260,'Shrine steps')
 // Bamboo arches hold the two bells of the grove.
 set(stage,{x:0,y:0,z:0},b=>{
  for(const s of [M.fork+82,M.fork+150]){
   b.at(frame(s,true));const w=widthAt(s,true)+2.4,c=0x8fc94d
   for(const d of [-1,1])for(const z of [-.9,.9]){for(let k=0;k<5;k++){b.cyl(k%2?0x9fd65a:c,d*w,-1.6+k*3.3+1.6,z,.42,3.2);b.cyl(0xdff0a4,d*w,-1.6+k*3.3+3.25,z,.48,.14)}}
   for(const z of [-.9,.9]){b.cyl(c,0,14.3,z,.45,w*2+3.4,0,0,PI/2);b.cyl(0xdff0a4,0,14.3,z,.5,.3,0,0,PI/2)}
   for(const d of [-1,0,1])b.box(0xe8cf8a,d*w,14.3,0,1.3,1.1,2.9)
  }
 },260,'Bell arches')
}
// Hundreds of guests sway to the music: the beat lives in the vertex shader.
function meadow(stage,by,land){
 const r=random(61),seats=[[],[],[],[]],beat={value:0}
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.5,metalness:.03});m.customProgramCacheKey=()=>'sakura guests'
 m.onBeforeCompile=s=>{s.uniforms.beat=beat;s.vertexShader='uniform float beat;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float who=float(gl_InstanceID)*1.37,hop=abs(sin(beat*3.4+who));transformed.y=transformed.y*(.93+.1*hop)+.55*hop*hop*step(.3,fract(who*.37));transformed.x+=position.y*.09*sin(beat*3.4+who);`)}
 const sit=(x,z,yaw,s=1.1,y=land.y(x,z))=>{if(clearance(x,y,z,y+4)>2)seats[Math.floor(r()*4)].push([x,y,z,s,yaw])}
 const sheets=new Batch(stage.root,stage.toy)
 for(const p of places.filter(p=>/^picnic/.test(p.id))){
  const q=faceRoad(p,.2);sheets.origin(p.x,land.y(p.x,p.z)+.05,p.z,q.yaw);toys.picnic(sheets,+p.id.slice(6))
  for(let i=0;i<5;i++){const a=q.yaw+PI/2+(i-2)*.72+PI/2,x=p.x+sin(a)*6.4,z=p.z+cos(a)*6.4;sit(x,z,q.yaw+(r()-.5)*.8)}
 }
 near(stage,sheets.finish('Picnics',false),60)
 // A cheering row along the lane, more by the tea house and the shrine.
 for(let s=M.length-120;s<M.length+80;s+=5.2)for(const side of [-1,1]){const k=s%M.length,q=beside(k,side,6.2+r()*1.6);if(r()<.72&&!places.some(p=>hypot(p.x-q.x,p.z-q.z)<7))sit(q.x,q.z,q.yaw+side*PI/2+(r()-.5)*.5,.9+r()*.35)}
 for(let s=M.exit-2;s<M.fork-4;s+=4.5)for(const side of [-1,1]){const q=beside(s,side,5.4+r()*2);if(r()<.6&&!places.some(p=>hypot(p.x-q.x,p.z-q.z)<5))sit(q.x,q.z,q.yaw+side*PI/2,1)}
 for(let i=0;i<9;i++){const p=by.hall,f=faceRoad(p),a=f.yaw+(i/8-.5)*1.5;sit(p.x+sin(a)*20,p.z+cos(a)*20,f.yaw,1.1)}
 const crowds=seats.flatMap((list,k)=>[0,1].map(far=>[k,list.filter(q=>q[2]<100===!!far)])).filter(q=>q[1].length)
 for(const [k,list] of crowds){
  const b=new Batch(null,null);toys.guests[k](b)
  const mesh=new T.InstancedMesh(toys.shape(b),m,list.length),o=new T.Object3D()
  list.forEach(([x,y,z,s,yaw],i)=>{o.position.set(x,y-.1,z);o.rotation.set(0,yaw,0);o.scale.setScalar(s);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)})
  mesh.name='Picnic guests';mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;mesh.computeBoundingSphere();stage.root.add(mesh);near(stage,mesh,85)
 }
 stage.updates.push(t=>{beat.value=t})
 set(stage,faceRoad(by.lunch,-.25),b=>toys.lunch(b),260,'Giant lunch box');set(stage,by.carp,b=>koinobori(b,26),300,'Carp streamers');set(stage,faceRoad(by.dango),b=>dango(b,21),260,'Giant dango')
 for(const [id,o] of [['tea',{w:8.5,d:6.5,floors:2,word:11,roofs:0x2f8f7c,cloth:0xc8354a}],['tea2',{w:7.5,d:6,floors:1,word:9,roofs:0x8a3f38,cloth:0xe0559a}]]){
  const p=faceRoad(by[id],id==='tea'?-.3:.3);set(stage,p,(b,lit,text)=>{inn(b,lit,text,o);for(const s of [-1,1]){b.origin(p.x+cos(p.yaw)*s*8+sin(p.yaw)*11.5,p.y,p.z-sin(p.yaw)*s*8+cos(p.yaw)*11.5,p.yaw+(s>0?0:PI));if(clearance(b.base.elements[12],p.y,b.base.elements[14],p.y+8)>5)toys.parasol(b)}},250,'Tea house')
 }
 // Strings of paper lanterns cross the lane above the grid.
 const b=new Batch(stage.root,stage.toy),lit=new Batch(stage.root,stage.glow)
 for(let s=M.length+8;s<M.length+84;s+=18.5){
  const k=s%M.length,A=beside(k,1,3.6),B=beside(k,-1,3.6),y=A.y+16
  for(const q of [A,B]){b.origin();b.rod(0x573528,[q.x,q.y-3,q.z],[q.x,y+.6,q.z],.34);b.rod(0xe8442f,[q.x,q.y-3,q.z],[q.x,q.y+1.6,q.z],.5);b.dot(brass,q.x,y+.9,q.z,.6)}
  const at=t=>[A.x+(B.x-A.x)*t,y-6.4*t*(1-t),A.z+(B.z-A.z)*t]
  for(let i=0;i<9;i++){b.rod(0x573528,at(i/9),at((i+1)/9),.07);if(i){const [x,v,z]=at(i/9);lit.oval(i%2?0xff9cc2:0xfff0dc,x,v-1.05,z,.78,.95,.78);b.cyl(0x573528,x,v-.12,z,.42,.2);b.cyl(0x573528,x,v-2,z,.42,.16)}}
 }
 near(stage,b.finish('Lantern strings',false),330);near(stage,lit.finish('Paper lanterns',false),330)
}
// Glass wind chimes ring over the bridge between the two coils.
function chimes(stage,land){
 const spots=[],b=new Batch(stage.root,stage.toy)
 for(let s=M.link-14;s<M.tree+6;s+=7){
  const c=frame(s);if(clearance(c.x,c.y+12.5,c.z,c.y+17)<14)continue
  b.at(c);const w=widthAt(s)+2.3
  for(const d of [-1,1]){b.cyl(0xc98b57,d*w,6.6,0,.34,16.4);b.rod(0xc98b57,[d*w,11.6,0],[d*(w-2.6),14.4,0],.22)}
  b.box(0xc98b57,0,14.6,0,w*2+2.6,.55,.6);b.box(0xe8442f,0,15.05,0,w*2+3.2,.3,.9)
  for(let i=0;i<9;i++){const f=frame(s,false,(i/8-.5)*2*(w-1.4));spots.push([f.x+f.ux*14.3,f.y+f.uy*14.3,f.z+f.uz*14.3,f.a+(i*.7)])}
 }
 near(stage,b.finish('Chime frames'),420)
 const c=new Batch(null,null);toys.chime(c)
 const time={value:0},m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.12,metalness:.1,emissive:0x8fd8ff,emissiveIntensity:.12});m.customProgramCacheKey=()=>'sakura chimes'
 m.onBeforeCompile=s=>{s.uniforms.wind=time;s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float sway=.26*sin(wind*2.3+float(gl_InstanceID)*.9)+.1*sin(wind*5.1+float(gl_InstanceID));transformed.x+=position.y*sway;transformed.z+=position.y*sway*.5;`)}
 const mesh=new T.InstancedMesh(toys.shape(c),m,spots.length),o=new T.Object3D(),tint=new T.Color()
 spots.forEach(([x,y,z,a],i)=>{o.position.set(x,y,z);o.rotation.y=a;o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,tint.set([0xa8e6ff,0xffc2da,0xfff0a8,0xc9b8ff,0xb8f5cf][i%5]))})
 mesh.name='Wind chimes';mesh.matrixAutoUpdate=false;stage.root.add(mesh);near(stage,mesh,260);stage.updates.push(t=>{time.value=t})
}
function woods(stage,land,leafy){
 const r=random(1701),{pagoda,tree}=centres(),taken=new Map(),cell=14
 const trees=new Grove(stage,Batch,leafy,{tile:190,name:'Cherry trees'}),outline=new Grove(stage,Batch,leafy,{tile:190,name:'Cherry trees',cast:false}),woods=new Grove(stage,Batch,leafy,{tile:800,name:'Far woods',cast:false}),grove=new Grove(stage,Batch,leafy,{tile:110,name:'Bamboo'})
 const open=(x,z,q)=>{
  for(const p of places)if(hypot(x-p.x,z-p.z)<p.r+q*.8)return false
  const i=Math.floor(x/cell),j=Math.floor(z/cell)
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const [u,v,w] of taken.get((i+a)+','+(j+b))||[])if((x-u)**2+(z-v)**2<(q+w)**2*.5)return false
  return true
 }
 const keep=(x,z,q)=>{const k=Math.floor(x/cell)+','+Math.floor(z/cell);taken.set(k,[...(taken.get(k)||[]),[x,z,q]])}
 const plant=(x,z,pinkish,close)=>{
  const y=land.y(x,z),A=hypot(x-pagoda.x,z-pagoda.z),B=hypot(x-tree.x,z-tree.z)
  if(y<WATER+1.4||land.up(x,z)<.7||A<33||B<40||mossAt(x,z)>.4)return
  const k=r(),s=.95+r()*.6,q=5*s,cherry=k<pinkish
  if(!open(x,z,q)||clearance(x,y-1,z,y+12*s)<q+.9)return
  keep(x,z,q);const n=Math.floor(r()*3)
  const far=land.edge(x,z)>52
  ;(close?trees:woods).add(cherry?(close?plants.cherries:far?plants.farCherries:plants.hillCherries)[n]:!close?(far?plants.farGreens:plants.hillGreens)[n]:n===2?plants.pine:plants.greens[n],x,y-.4,z,s,r()*6.28,null,1)
  if(close)outline.add((cherry?plants.hillCherries:plants.hillGreens)[n],x,y-.4,z,s,0)
 }
 for(let s=0;s<M.length;s+=3)for(const side of [-1,1]){if(free(s))continue;const q=beside(s,side,7+r()*r()*40);plant(q.x,q.z,s>M.fork?.55:.8,true)}
 // Blossoms line both banks of the pond.
 for(let s=M.pond-40;s<M.home;s+=2.2)for(const side of [-1,1]){const q=beside(s,side,24+r()*40);plant(q.x,q.z,.72,true)}
 for(let i=0;i<2600;i++){const x=-330+r()*660,z=-430+r()*770,e=land.edge(x,z);if(noise(x/52+30,z/52)>.42)plant(x,z,.5,e<26)}
 for(let i=0;i<900;i++){const a=r()*6.283,d=300+r()*r()*430,x=cos(a)*d,z=sin(a)*d-60;if(land.edge(x,z)>60&&noise(x/70,z/70)>.5)plant(x,z,.42,false)}
 // Canes stand close along the short cut and lean together overhead.
 for(let s=M.fork+34;s<M.join-30;s+=1.5)for(const side of [-1,1]){
  if(side>0&&s>M.join-92)continue
  const q=beside(s+r()*2,side,2.4+r()*r()*30,true),y=land.y(q.x,q.z)
  if(land.up(q.x,q.z)<.45||!open(q.x,q.z,2)||clearance(q.x,y,q.z,y+28)<4.6)continue
  grove.add(plants.bamboos[r()>.5?1:0],q.x,y,q.z,.82+r()*.34,r()*6,null,1)
 }
 const full=trees.finish(),plain=outline.finish();woods.finish()
 // Beyond a hundred metres a whole tile of trees swaps to its simple twin.
 stage.views.push(c=>full.forEach((o,i)=>{const s=o.geometry.boundingSphere,d=hypot(s.center.x-c.position.x,s.center.z-c.position.z);o.visible=d<s.radius+62;plain[i].visible=!o.visible}))
 for(const o of grove.finish())near(stage,o,250)
}
function undergrowth(stage,land,leafy){
 const r=random(909),small=new Grove(stage,Batch,leafy,{tile:110,name:'Undergrowth',cast:false}),{pagoda,tree}=centres()
 const ok=(x,y,z,q)=>y>WATER+.5&&land.up(x,z)>.6&&clearance(x,y,z,y+3)>q&&!places.some(p=>hypot(p.x-x,p.z-z)<p.r*.8)
 const put=(x,z)=>{
  const y=land.y(x,z),k=r(),mossy=mossAt(x,z)>.5
  if(!ok(x,y,z,2.3))return
  if(mossy){k<.3?small.add(rock,x,y-.25,z,.8+r()*1.7,r()*6,0x8fae6a):k<.42?small.add(plants.shoot,x,y-.1,z,.8+r()*.7,r()*6):small.add(bush,x,y-.45,z,.7+r()*.5,r()*6,0x9fcf78);return}
  if(k<.14)small.add(rock,x,y-.25,z,.7+r()*1.3,r()*6,0xc9c4b8)
  else if(k<.5)small.add(bush,x,y-.25,z,.75+r()*.8,r()*6,r()>.55?0xffa6cf:null)
  else for(let i=0;i<4;i++){const u=x+r()*3.4,v=z+r()*3.4;if(clearance(u,y,v)>1.6)small.add(flower,u,land.y(u,v),v,1+r()*.6,r()*6,[0xffffff,0xffdc5e,0xff9fc4,0xc9b3ff][Math.floor(r()*4)])}
 }
 for(let s=3;s<M.length;s+=2.7)for(const side of [-1,1]){if(free(s))continue;const q=beside(s,side,4.4+r()*9);put(q.x,q.z)}
 for(let s=M.pond-30;s<M.home;s+=1.1)for(const side of [-1,1]){const q=beside(s,side,14+r()*34);put(q.x,q.z)}
 for(let s=M.fork+30;s<M.join-26;s+=2.3)for(const side of [-1,1]){const q=beside(s,side,2.6+r()*9,true);put(q.x,q.z)}
 for(const [c,a,b,n] of [[pagoda,24,44,120],[tree,11,26,46]])for(let i=0;i<n;i++){const k=r()*6.28,e=a+r()*(b-a);put(c.x+cos(k)*e,c.z+sin(k)*e)}
 for(const o of small.finish())near(stage,o,95)
}
function clouds(stage){
 const r=random(12),m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,emissive:0xcfe2f6,emissiveIntensity:.45});m.userData.noShadow=true
 const g=new Grove(stage,Batch,m,{tile:4000,name:'Spring clouds',cast:false})
 for(let i=0;i<20;i++){const a=i/20*6.283+r()*.2,d=430+r()*240;g.add(cloud,cos(a)*d,120+r()*90,sin(a)*d-60,14+r()*16,r()*6,i%4?null:0xffe3ec,.55)}
 const made=g.finish();stage.updates.push(t=>{for(const o of made){o.position.x=10*sin(t*.04);o.updateMatrix();o.matrixWorldNeedsUpdate=true}})
}
// One sun camera covers the whole valley, but only what stands near a player casts.
function shadows(stage,range=100){
 const list=[],seen=new Map();let now=0
 stage.root.updateMatrixWorld(true)
 stage.root.traverse(o=>{
  if(!o.isMesh||!o.castShadow||o.userData.course&&!['Edge carpentry','Main conveyor','Short cut'].includes(o.name))return
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
  const s=o.isInstancedMesh?o.boundingSphere:o.geometry.boundingSphere
  if(s)list.push([o,s.center.clone().applyMatrix4(o.matrixWorld),s.radius*o.matrixWorld.getMaxScaleOnAxis()+range])
 })
 stage.updates.push(()=>{now++})
 stage.views.push(c=>{
  if(!seen.has(c))seen.set(c,{p:new T.Vector3(),at:0})
  const own=seen.get(c);own.p.copy(c.position);own.at=now
  for(const [o,q,d] of list){o.castShadow=false;for(const e of seen.values())if(now-e.at<3&&q.distanceToSquared(e.p)<d*d){o.castShadow=true;break}}
 })
}
export const stops=[
 ['Picnic lane','Everybody saved you a seat. Draft a rival and boost past.',(at,M,d)=>({eye:at(-39+d*1.1,-2.6+2.8*d,12.8+d*.7),target:at(-11,0,.09),angle:48})],
 ['Thousand gates','Swing from side to side and hit every green stripe.',(at,M,d)=>({eye:at(M.torii+27,-5+d*3,9+d),target:at(M.torii+78,1,3),angle:62})],
 ['Bamboo grove','Shorter, but narrow. Slip past the temple bells.',(at,M,d)=>({eye:at(M.fork+56,-.1+d*3,6+d,true),target:at(M.fork+92,0,3,true),angle:54})],
 ['The old cherry tree','Two long bends, first left, then right. Drift!',(at,M,d)=>({eye:[118+d*8,92+d*4,-222],target:[-22,58,-196],angle:74})],
 ['Koi pond','Three ramps over the stones. Spin while the koi leap.',(at,M,d)=>({eye:at(M.pond+34,-22+d*4,19),target:at(M.pond+150,0,7),angle:60})]
]
