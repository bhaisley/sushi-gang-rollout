// Dragon Onsen. A bath house under a live volcano, and the stone dragon that
// sleeps round it. The pieces live in the onsen-*.js files.
import * as T from '../vendor/three.module.js'
import {red,lemon,teal,brass,cream,ink,Batch} from '../sky-paint.js'
import {markers as M,jumps} from '../sky-track.js'
import {sky,near,weather,clearance,frame,widthAt,path,lowPath} from './kit.js'
import {Grove} from './peak-land.js'
import {boards,shapes} from './peak-toys.js'
import {survey,buildLand,buildLava,fountains,rafts,clock,beside,noise,random,green,bridge,lakes,CONE} from './onsen-land.js'
import {dragon} from './onsen-dragon.js'
import {spa,gates as spaGates,duck} from './onsen-spa.js'
import {steam,geysers,glows} from './onsen-steam.js'
import {paintSky} from './onsen-sky.js'
import * as plants from './onsen-plants.js'
export const look={
 id:'onsen',indoors:false,background:0x5a2240,fog:[0x6a2c48,.00105],far:2100,
 sun:[0xffa27a,2.5],sunFrom:[-120,64,70],center:[20,40,20],reach:360,
 sky:[0xa892ff,0xff6e44,1.2],shine:.85,slick:'puddle',glass:0x4a2018,
 eye:[30,110,40],min:[-500,-2,-560],max:[500,420,560],
 road:{base:'#474658',edge:'#211d31',bright:'#12b5b0'},short:{base:'#5d4a52',edge:'#2a1c28',bright:'#ffe06a'},belt:{base:'#3b3548',edge:'#241d33',bright:'#22d3c8'}
}
export const edgeLight=(s,branch,M)=>branch?0xfff2c0:s<M.exit?0x7df5e6:s<M.join?cream:s<M.pipe?teal:s<M.crater?cream:s<M.home?0x7df5e6:cream
export const gates=M=>[
 [0,'DRAGON ONSEN',0xb32a2c,12,{finish:true}],
 [M.fork-14,'FORK',red,13,{split:['← LAVA CRUST','BATHS →']}],
 [M.out+34,'RIB GATE',0x2f7a74,12,{tint:'#ffe0a0'}],
 [M.crater-30,'GEYSER!',0x138bab,12,{tint:'#8df2e4'}],
 [M.spiral+190,'EMBER SPIRAL',0xb32a2c,12,{tint:'#ffb04d'}],
 [M.home+238,'LAST BATH',0xb32a2c,12,{tint:'#8df2e4'}]
]
export const curves=M=>[[M.maple+8,M.exit],[M.fork+6,M.join-6],[M.out+19,M.crater-20],[M.spiral+14,M.home],[M.home+300,M.length-70]]
// Lava bombs on the crust, and bath ducks that got away in their wash tubs.
export function hazard(stage,pivot,j,branch){
 const b=new Batch(pivot,stage.toy),lit=new Batch(pivot,stage.glow),{orb,wheel,ring}=shapes
 if(branch){
  lit.mesh(orb,0xff7a1e,0,1.85,0,2.16,1.8,2.1)
  for(let i=0;i<22;i++){const y=1-(i+.5)/11,a=i*2.4,r=Math.sqrt(1-y*y);b.dot(i%3?0x2b2129:0x43333a,Math.cos(a)*r*2.05,1.85+y*1.7,Math.sin(a)*r*2,.78,.66,.78)}
  lit.cyl(0xffc23a,0,.16,0,2.75,.18);b.cyl(ink,0,.2,0,2.45,.3)
 }else{
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2;b.box(i%2?0xd9a05c:0xc2864a,Math.sin(a)*2.42,1.05,Math.cos(a)*2.42,.9,2,.28,0,a)}
  for(const y of [.4,1.65])b.mesh(ring,0x17b5b0,0,y,0,2.52,2.52,1.8,Math.PI/2)
  b.mesh(wheel,0x3a2426,0,.2,0,2.3,.3,2.3);lit.mesh(wheel,0x8df2e4,0,1.78,0,2.25,.14,2.25)
  duck(b,0,1.5,-.1,1.16,j%2?Math.PI:0);b.box(0xffffff,0,5.3,j%2?-1:.9,1.7,.4,1.2,0,.1);b.box(0xe8453c,.45,5.32,j%2?-1:.9,.3,.44,1.24,0,.1)
 }
 b.finish('Runaway tub');lit.finish('Tub glow',false)
}
// Flattened plots. side 1 is the driver's left, e is metres from the edge.
const plots=M=>[
 ['inn0',58,-1,19,14,-.8],['inn1',108,-1,19,13,-.8],['inn2',M.length-34,-1,19,13,-.8],['inn3',M.home+196,-1,38,13,2],['inn4',M.length-150,-1,20,13,-.8],['inn5',M.exit+6,-1,22,13,-.8],
 ['pool0',18,-1,20,15,-1.1],['pool1',M.home+126,-1,18,15,-1.6],['pool2',M.home+262,-1,20,17,-1.2],['pool3',M.home+318,-1,19,15,-1.2],['pool4',M.length-78,-1,20,15,-1],['pool5',M.exit+44,-1,20,15,-1.4],['pool6',M.fork+206,-1,17,13,-1.2]
]
function sites(M){
 const list=plots(M).map(([id,s,side,e,r,dy])=>{const p=beside(s,side,e),f=frame(s-10);return {id,r,x:p.x,z:p.z,y:p.y+dy,look:[f.x,f.z]}})
 const p=beside(M.fork+124,-1,39),f=frame(M.fork+112);list.push({id:'house',x:p.x,z:p.z,y:p.y-1.4,r:33,yaw:Math.atan2(f.x-p.x,f.z-p.z)})
 return list
}
let places
export function build(stage){
 places??=sites(M)
 const land=survey(places),by=Object.fromEntries(places.map(p=>[p.id,p])),r=random(808),lamps=[],puffs=[]
 const leafy=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,side:T.DoubleSide});leafy.name='Painted plants';glowing(leafy)
 stage.matte=leafy;stage.words=boards()
 sky(stage,{zenith:0x1c1040,high:0x54245e,horizon:0xe8603f,ground:0x3a1830,image:'onsen-pano',paint:paintSky,bottom:-4,top:34,turn:2.5,fade:.45,center:[0,0,0]})
 buildLand(stage,land);buildLava(stage,land);rafts(stage);fountains(stage)
 dragon(stage,land,lamps)
 const rocks=new Grove(stage,Batch,leafy,{tile:700,name:'Pool stones',cast:false}),posts=[]
 for(let s=10;s<M.maple+20;s+=24)posts.push([s,1],[s+6,-1]);for(let s=M.home+150;s<M.length-8;s+=27)posts.push([s,1],[s+9,-1]);for(let s=M.fork+30;s<M.join-20;s+=26)posts.push([s,-1])
 spa(stage,by,places.filter(p=>/^pool/.test(p.id)).map((p,n)=>({...p,y:p.y+.55,r:p.r-2,n})),lamps,puffs,rocks,plants.rock,posts.filter(([s,d])=>{const q=beside(s,d,3.6);return !places.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<p.r-3)}))
 spaGates(stage,[M.exit-10,M.exit+6,M.exit+20],s=>({...frame(s),w:widthAt(s)}))
 piers(stage,land);shoulders(stage,land,leafy,r);forest(stage,land,leafy,r);rocks.finish()
 // Smoke leans away from the crater, vapour hangs where water meets lava.
 puffs.push([CONE[0]-6,104,CONE[1],62,170,0x4a2440],[CONE[0]+14,104,CONE[1]-8,44,130,0x9a4038]);for(const [x,y,z,w] of stage.splash)puffs.push([x,y+1,z,w*1.6+5,22,0xffb08a])
 const spouts=[[70,-1,30],[M.home+60,-1,22],[M.home+226,-1,16],[M.fork+40,-1,24],[M.length-116,1,12],[M.spiral+300,-1,20]].map(([s,d,e],i)=>{const q=beside(s,d,e);return [q.x,land.y(q.x,q.z)+.3,q.z,5,15+i%3*6,i*.37]}).filter(([x,y,z])=>clearance(x,y,z,y+10)>4)
 for(const [x,y,z,w,h] of geysers(stage,spouts))puffs.push([x,y+h*.6,z,w*1.9,12,0xe2f2f4])
 steam(stage,puffs)
 glows(stage,lamps)
 stage.root.userData.lanterns=lamps.slice(0,48).map(([x,y,z,s])=>[x,y,z,s/6])
 weather(stage,{count:190,size:.13,shape:new T.CircleGeometry(.5,5),colors:[0xffb03a,0xff7a24,0xffe08a],box:[70,36,70],fall:-3.4,sway:2.4,opacity:.95})
 weather(stage,{count:110,size:.34,shape:new T.CircleGeometry(.5,5),colors:[0xe0402c,0xf07a2c,0xc42434],box:[74,34,74],fall:1.9,sway:2.6,when:c=>c.position.y<62&&c.position.z>20})
 stage.updates.push(t=>{clock.value=t})
 shadows(stage)
}
// Leaves keep some colour of their own in the dusk.
function glowing(m){
 m.customProgramCacheKey=()=>'onsen leaves'
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {vec3 c=diffuseColor.rgb;totalEmissiveRadiance+=c*(.05+.3*smoothstep(.15,.45,c.r-c.g));}`)}
}
// Basalt piers carry the road over the spiral and across the crater.
function piers(stage,land){
 const b=new Batch(stage.root,stage.stone),hex=new T.CylinderGeometry(1,1.25,1,6);b.origin()
 for(let s=M.out+120;s<M.crater-14;s+=15)for(const d of [-1,1]){
  const q=beside(s,d,-3.8),f=frame(s),y=land.y(q.x,q.z)-2,top=f.y+f.ly/Math.hypot(f.lx,f.lz)*d*(widthAt(s)-3.8)-2.6
  if(top-y<4||clearance(q.x,y,q.z,top-5)<2.6)continue
  b.mesh(hex,0x6d6474,q.x,(y+top)/2,q.z,1.7,top-y,1.7);b.mesh(hex,0xa4906f,q.x,top-.9,q.z,2.5,1.4,2.5)
 }
 // Arches spring from the crater wall below the bridge.
 for(const d of [-1,1]){
  const n=14,at=(k,o)=>{const s=M.crater+2+(M.spiral-M.crater-6)*k,f=frame(s,false,d*(widthAt(s)-1.6),-2.8-o-15*(2*k-1)**2);return [f.x,f.y,f.z]}
  for(let i=0;i<n;i++){b.rod(i%2?0x6d6474:0x81778a,at(i/n,0),at((i+1)/n,0),1.35);if(i%2===0){const f=frame(M.crater+2+(M.spiral-M.crater-6)*i/n,false,d*(widthAt(M.crater)-1.6),-1.3);b.rod(0x6d6474,at(i/n,0),[f.x,f.y,f.z],.8)}}
 }
 // Chain posts mark the drop outside the edge lights.
 for(let s=M.crater-20;s<M.spiral+10;s+=8)for(const d of [-1,1]){
  if(jumps.some(([a])=>Math.abs(a+2-s)<5))continue
  const p=(s,h)=>{const f=frame(s,false,d*(widthAt(s)+1.2),h);return [f.x,f.y,f.z]},m=p(s+4,1.1)
  b.rod(0xb32a2c,p(s,-1.4),p(s,2.1),.34);b.dot(brass,...p(s,2.4),.52);b.rod(0xd9a24a,p(s,1.8),m,.15);b.rod(0xd9a24a,m,p(s+8,1.8),.15)
 }
 b.finish('Crater bridge')
}
// Columns, stones and ropes along the edges, where a driver looks most.
function shoulders(stage,land,leafy,r){
 const g=new Grove(stage,Batch,leafy,{tile:165,name:'Roadside',cast:false}),tall=new Grove(stage,Batch,leafy,{tile:600,name:'Basalt columns',cast:false})
 const free=(x,z,q)=>!places.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+q)&&!lakes.some(([a,b,c])=>Math.hypot(x-a,z-b)<c*1.1+q)
 for(const branch of [false,true])for(let s=branch?M.fork+26:4;s<(branch?M.join-30:M.length);s+=branch?3.4:3.1)for(const side of [-1,1]){
  if(!branch&&(bridge(s)||s>M.pipe-46&&s<M.out+4||s>M.fork&&s<M.join&&side>0))continue
  const q=beside(s+r()*2,side,(branch?3:4.4)+r()*9,branch),y=land.y(q.x,q.z),k=r(),park=green(q.x,q.z,y),s1=.7+r()*1.5
  if(!free(q.x,q.z,1)||clearance(q.x,y,q.z,y+3)<s1+1.2)continue
  if(park>.5&&k<.5)g.add(plants.bush,q.x,y-.2,q.z,.7+r()*.7,r()*6,[0xffffff,0xffd0a0,0x8fb070][Math.floor(r()*3)])
  else if(land.up(q.x,q.z)>.5)g.add(plants.rock,q.x,y-.25,q.z,s1,r()*6,land.hot(q.x,q.z)>.4?0x6a3a34:[0x544c5c,0x6b6072,0x433c4c][Math.floor(k*3)])
 }
 // Bundles of columns jut out of the slopes.
 for(let i=0,n=0;i<7000&&n<170;i++){
  const x=-240+r()*530,z=-370+r()*560,up=land.up(x,z),y=land.y(x,z),s=1+r()*1.35
  if(up>.8||up<.3||Math.hypot(x-CONE[0],z-CONE[1])<66||!free(x,z,5)||clearance(x,y-3,z,y+9*s)<4*s+2)continue
  n++;tall.add(plants.columns,x,y-1.5,z,s,r()*6,land.hot(x,z)>.3?0xd08a78:null,.7+r()*.7)
 }
 for(const o of g.finish())near(stage,o,150)
 tall.finish()
}
function forest(stage,land,leafy,r){
 const trees=new Grove(stage,Batch,leafy,{tile:330,name:'Maples'}),woods=new Grove(stage,Batch,leafy,{tile:900,name:'Far woods',cast:false}),taken=[]
 const house=places.find(p=>p.id==='house'),views=[M.exit,M.fork+20,M.fork+60,M.fork+90].map(s=>{const f=frame(s);return [f.x,f.z,house.x,house.z,22]})
 for(const p of places)if(/^(pool|inn)/.test(p.id)){const [x,z]=p.look,u=p.x-x,v=p.z-z;views.push([x,z,p.x,p.z,p.r*.8],[x-v*.5,z+u*.5,p.x,p.z,p.r*.6],[x+v*.5,z-u*.5,p.x,p.z,p.r*.6])}
 const open=(x,z,q)=>{
  for(const p of places)if(Math.hypot(x-p.x,z-p.z)<p.r+q)return false
  for(const [a,b,c,d,w] of views){const u=c-a,v=d-b,k=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));if(Math.hypot(a+u*k-x,b+v*k-z)<w+q)return false}
  for(const [a,b,c] of taken)if((x-a)**2+(z-b)**2<(q+c)**2*.5)return false
  return true
 }
 const plant=(x,z,into=trees)=>{
  const y=land.y(x,z),park=green(x,z,y),k=r(),s=.85+r()*.65
  if(y<6||land.up(x,z)<.66||land.hot(x,z)>.05||!open(x,z,3.6*s)||clearance(x,y-1,z,y+14*s)<5.2*s+1.5)return
  if(park<.3&&k>.3)return
  taken.push([x,z,3.8*s])
  if(park<.3)into.add(plants.snag,x,y,z,s*1.3,r()*6)
  else if(k<.68)into.add((into===woods?plants.farMaples:plants.maples)[Math.floor(r()*3)],x,y-.4,z,s,r()*6)
  else into.add(plants.pine,x,y-.4,z,s,r()*6)
 }
 for(let s=0;s<M.length;s+=3.6)for(const side of [-1,1])if(!(s>M.fork&&s<M.join&&side>0)){const q=beside(s+r()*3,side,8+r()*r()*46);plant(q.x,q.z)}
 for(let i=0;i<900;i++){const x=-330+r()*720,z=-420+r()*960;if(noise(x/60+30,z/60)>.45)plant(x,z,land.edge(x,z)>40?woods:trees)}
 trees.finish();woods.finish()
}
// Only things near a player cast into the map that covers the whole course.
function shadows(stage,range=100){
 const list=[],seen=new Map();let now=0
 stage.root.traverse(o=>{
  if(!o.isMesh||!o.castShadow||o.isInstancedMesh||o.name==='Volcano'||o.userData.course&&!['Edge carpentry','Main conveyor','Short cut'].includes(o.name))return
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
  if(o.matrixAutoUpdate)o.updateMatrix()
  const s=o.geometry.boundingSphere;list.push([o,s.center.clone().applyMatrix4(o.matrix),s.radius*o.matrix.getMaxScaleOnAxis()+range])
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
export const stops=[
 ['Lantern baths','Ten racers, one hot bath. Draft a rival down the lantern road.',(at,M,d)=>({eye:at(-39+d*1.1,-2.6+2.8*d,12.8+d*.7),target:at(-11,0,2.4),angle:52})],
 ['Lava crust','The left lane is short, narrow and very hot. Do not fall off.',(at,M,d)=>({eye:at(M.fork+40,-2+d*4,9+d,true),target:at(M.fork+112,1,1,true),angle:58})],
 ['Dragon\'s mouth','He is asleep. Ride the hot air along the walls of his belly.',(at,M,d)=>({eye:at(M.pipe-104,-7+d*5,13+d*2),target:at(M.pipe,0,21),angle:60})],
 ['Crater rim','Hit the geyser pad and press Roll Check over the lava.',(at,M,d)=>({eye:at(M.crater-25,-6+d*5,11),target:at(M.crater+48,2,0),angle:62})],
 ['Ember spiral','Steep and fast. Tap Brake to drift all the way round.',(at,M,d)=>({eye:at(M.spiral+52,-30+d*4,30),target:at(M.spiral+168,4,-6),angle:62})]
]
