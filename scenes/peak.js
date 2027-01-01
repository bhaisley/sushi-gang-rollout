// Wasabi Peak. Tea terraces, a frozen cave, blossoms and steaming pools.
import * as T from '../vendor/three.module.js'
import {Batch,canvasTexture,red,lemon,teal,pink,brass,cream} from '../sky-paint.js'
import {markers as M,clamp,branchRatio} from '../sky-track.js'
import {sky,water,weather,near,prop,clearance,frame,widthAt,lowPath,random} from './kit.js'
import {survey,buildLand,beside,snowAt,pinkAt,noise,Grove,isBridge,cave,GAP,STEP} from './peak-land.js'
import {buildCave} from './peak-cave.js'
import {paintSky} from './peak-sky.js'
import * as plants from './peak-plants.js'
import * as toys from './peak-toys.js'
export const look={
 id:'peak',indoors:false,background:0xbfdcf6,fog:[0xc3daf5,.00072],far:2100,
 sun:[0xfff0d2,3.25],sunFrom:[95,120,85],center:[-10,50,-30],reach:330,
 sky:[0xa9d4ff,0xb9c4a8,1.02],shine:.7,slick:'ice',
 eye:[60,140,90],min:[-500,-2,-500],max:[500,500,460],
 road:{base:'#4b5160',edge:'#2b3350',bright:'#e8453c'},short:{base:'#4f7fa8',edge:'#234a74',bright:'#ff9a3c',roughness:.5}
}
export const edgeLight=(s,branch,M)=>branch?0xffc24a:s<M.climb?lemon:s<M.fork?0xfff08a:s<M.summit?teal:s<M.out?0xff6a4a:s<M.home?pink:brass
export const gates=M=>[
 [0,'WASABI PEAK',0x3f9e4d,12,{finish:true}],
 [M.climb+300,'TEA TERRACES',0x3f9e4d,12,{tint:'#a4f07a'}],
 [M.fork-14,'FORK',red,13,{split:['← ICE CAVE','RIDGE →']}],
 [M.summit+340,'THE SUMMIT',red,12,{tint:'#ffffff'}],
 [M.out+20,'BIG AIR!',0xe0559a,12,{tint:'#ffb3dd'}],
 [M.home+14,'HOT SPRINGS',red,12,{tint:'#ffc634'}]
]
export const curves=M=>[[M.climb+20,M.exit],[M.fork+6,M.join-6],[M.summit+10,M.out],[M.out+20,M.home],[M.home+31,M.length-25]]

// Obstacles: frozen sushi in the cave, a tea basket, a snowman, a bath tub.
export function hazard(stage,pivot,j,branch){
 const b=new Batch(pivot,stage.toy),{orb,wheel,ring}=toys.shapes
 if(branch){
  const ice=new T.Mesh(new T.BoxGeometry(4.6,2.6,3.6),new T.MeshStandardMaterial({color:0xa8ecff,transparent:true,opacity:.42,roughness:.08,metalness:.1,depthWrite:false}))
  ice.position.y=1.75;ice.name='Ice block';ice.userData.effects=true;pivot.add(ice)
  b.box(0x8b5330,0,.26,0,5.2,.34,4);for(const s of [-1,1])b.box(red,s*2.1,.14,0,.34,.3,4.6)
  b.mesh(orb,0xfffbed,0,1.35,0,1.75,.65,.85);b.mesh(orb,0xff7a4a,0,1.95,0,1.95,.42,.95)
  for(let i=-1;i<2;i++)b.box(0xffc9a0,i*.95,2.2,0,.24,.3,1.5)
  for(const x of [-2.3,2.3])for(const z of [-1.8,1.8])b.box(0xf4fdff,x,1.75,z,.14,2.6,.14)
  for(const y of [.47,3.05]){for(const z of [-1.8,1.8])b.box(0xf4fdff,0,y,z,4.7,.14,.14);for(const x of [-2.3,2.3])b.box(0xf4fdff,x,y,0,.14,.14,3.7)}
 }else if(j<4){
  b.mesh(wheel,0xd9a04f,0,.85,0,2.45,1.6,2.45);for(const y of [.25,.9,1.5])b.mesh(ring,0x9a5f2c,0,y,0,2.5,2.5,2,Math.PI/2)
  for(let i=0;i<14;i++){const a=i*2.4,r=.48*Math.sqrt(i);b.dot(i%3?0x7cc63f:0xb0e25c,Math.cos(a)*r,1.95+.5*(1-r/2),Math.sin(a)*r,.72,.5,.72)}
  for(const s of [-1,1])b.mesh(ring,0x9a5f2c,s*2.45,1.5,0,.7,.7,1.6,0,Math.PI/2)
 }else if(j===5){
  // A tumbling daruma on a purple cushion, with a face on both sides.
  for(const k of [0,1]){const o=toys.darumaMesh(stage,4);o.position.set(0,.4,.2-k*.4);o.rotation.y=k*Math.PI;pivot.add(o)}
  b.mesh(wheel,0x7a3fb0,0,.35,0,2.5,.6,2.3);b.mesh(ring,brass,0,.35,0,2.55,2.35,1.8,Math.PI/2)
 }else if(j<6){
  // A snowman out for a ride on a red sled.
  for(const d of [-1,1]){b.rod(brass,[-2.5,.2,d*1.3],[2.2,.2,d*1.3],.2);b.rod(brass,[2.2,.2,d*1.3],[2.9,1,d*1.3],.2);for(const x of [-1.6,1.2])b.box(0x8b5330,x,.5,d*1.3,.3,.6,.3)}
  b.box(red,-.1,.85,0,5.1,.34,3.3)
  b.mesh(orb,0xf6faff,0,1.9,0,1.75,1.2,1.6);b.mesh(orb,0xf6faff,0,3.35,0,1.15,.98,1.1);b.mesh(wheel,0xff8a2a,0,2.75,0,1.18,.4,1.12)
  for(const f of [-1,1]){for(const s of [-1,1]){b.dot(0x18202e,s*.42,3.55,f,.17);b.dot(0xff9ea5,s*.75,3.2,f*.88,.2,.12)}b.rod(0xff8a2a,[0,3.3,f*.9],[0,3.25,f*1.8],.2,true);b.box(0xff8a2a,.6*f,2.15,f*1.45,.5,1,.25)}
  b.mesh(wheel,0x2f6fd6,0,4.25,0,.82,.6,.82);b.mesh(wheel,0x2f6fd6,0,3.98,0,1.15,.16,1.15)
 }else{
  b.mesh(wheel,0xd79a58,0,.95,0,2.5,1.9,2.5);for(const y of [.4,1.45])b.mesh(ring,brass,0,y,0,2.55,2.55,1.6,Math.PI/2)
  b.mesh(wheel,0x86e4e8,0,1.92,0,2.2,.12,2.2)
  b.mesh(orb,0xffc928,0,2.35,-.1,1.25,.85,1.5);b.mesh(orb,0xffc928,0,3.15,.4,.75,.72,.72);b.box(0xff7a2a,0,3.05,1.2,.7,.24,.6)
  for(const s of [-1,1])b.dot(0x18202e,s*.4,3.35,.98,.12)
 }
 b.finish('Rolling obstacle')
}

// Flattened building plots. side 1 is the driver's left, e is metres from the edge.
const plots=M=>[
 ['innA',46,-1,22,15,-.6],['innB',98,-1,21,14,-.6],['innC',34,1,20,14,-.6],['innD',M.length-62,1,22,14,-.4],['innE',M.length-26,-1,20,13,-.6],
 ['root',M.climb+66,-1,13,7,-1],['teapot',M.climb+92,1,20,13,1],['tea',M.climb+214,-1,19,12,-1.6],['root2',M.climb+330,-1,14,8,-1],
 ['mushA',M.climb+430,-1,13,8,-1],['mushB',M.climb+505,1,14,8,1],['shrine',M.exit+30,-1,24,15,-.4],
 ['riceA',M.fork+150,-1,14,8,-1],['dolls',M.fork+222,-1,12,8,-1],
 ['riceB',M.summit+96,-1,13,8,-1],['snowA',M.summit+190,1,14,8,1],['ice',M.summit+252,-1,14,9,-1],['hutA',M.summit+128,1,11,6,.6],['hutB',M.summit+318,1,11,6,.6],['hutC',M.fork+92,-1,11,6,-.6],['snowB',M.summit+420,1,14,8,1],
 ['dangoA',M.out+226,-1,13,7,-1],['dangoB',M.out+340,1,14,8,1],['dangoC',M.out+432,-1,13,7,-1],['rest',M.home+34,1,21,12,-.6],
 ['pool1',M.home+74,1,26,15,-1.2],['pool2',M.home+120,1,29,17,-1.4],['pool3',M.home+172,1,28,16,-1.2],['pool4',M.home+224,1,27,15,-1],
 ['carp',M.home+150,-1,12,6,-1],['innF',M.home+206,-1,22,14,-.8]
]
function sites(M){
 const list=plots(M).map(([id,s,side,e,r,dy])=>{const p=beside(s,side,e);return {id,s,side,r,x:p.x,z:p.z,y:p.y+dy,yaw:p.yaw}})
 list.push({id:'daruma',x:-121,z:-92,y:111,r:22,soft:7,crag:true,yaw:Math.atan2(95,-78)})
 list.push({id:'rope',x:263,z:-22,y:24,r:11,yaw:-Math.PI/2})
 list.push({id:'pagoda',x:60,z:-245,y:104,r:15,soft:5,crag:true,yaw:.35})
 list.push({id:'monkey',x:250,z:238,y:19,r:31,yaw:-1.75})
 return list
}
let places
export function build(stage){
 places??=sites(M)
 const land=survey(places),by=Object.fromEntries(places.map(p=>[p.id,p])),r=random(2029)
 const leafy=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,side:T.DoubleSide});leafy.name='Painted plants'
 leaves(leafy);stage.matte=leafy;stage.words=toys.boards()
 sky(stage,{zenith:0x2a6fc8,high:0x77b4ec,horizon:0xe6f0fc,ground:0xa9cbb0,image:'peak-pano',paint:paintSky,bottom:-4,top:34,turn:.55})
 water(stage,{y:3,size:1700,color:0x36a9bd,roughness:.1,tile:46,strength:.35})
 buildLand(stage,land);buildCave(stage)
 const lamps=[]
 ropeway(stage,land);figures(stage,by,lamps);village(stage,by,land,lamps);pools(stage,by,land,leafy,r);bridges(stage,land);ropes(stage,land);shrineRoad(stage,lamps)
 forest(stage,land,leafy,r);valley(stage,land,leafy,r);crops(stage,land,leafy);falls(stage,land);clouds(stage,r)
 indoors(stage);shadows(stage)
 stage.root.userData.lanterns=lamps.slice(0,48)
 weather(stage,{count:230,size:.3,shape:new T.CircleGeometry(.5,5),colors:[0xffb3cd,0xffd3e2,0xff9dbf],box:[74,36,74],fall:2.1,sway:2.6,when:c=>c.position.y<80&&(c.position.z>20||c.position.x>150)})
 weather(stage,{count:330,size:.2,shape:new T.CircleGeometry(.5,6),box:[72,36,72],fall:3.6,sway:1.5,when:c=>c.position.y>84&&c.position.z<75})
}
// Sunlight shines through leaves, so their shaded side stays fresh.
function leaves(m){
 m.customProgramCacheKey=()=>'peak leaves'
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {vec3 c=diffuseColor.rgb;totalEmissiveRadiance+=c*(.07+.27*smoothstep(.12,.4,c.r-c.g)*smoothstep(.1,.3,c.b));}`)
 }
}
// The ice hides everything far away while a camera is in the cave.
const deep=c=>{
 const [a,b]=cave(),p=c.position
 return lowPath.some((q,i)=>{const s=M.fork+i/branchRatio;return i%6===0&&s>a+6&&s<b-34&&Math.hypot(q.x-p.x,q.z-p.z)<9&&Math.abs(p.y-q.y-5)<7})
}
function indoors(stage){
 const names=/^(Far woods|Valley|Crags|Bath|Pool|Hot spring|Mountain inn|Tea hedges|Wasabi|Terrace|Koinobori|Giant|Hanami|Trestle|Prayer|Ropeway|Stone|Snowman|Snow pagoda|Snow hut)/,list=[],ranged=new Set((stage.ranged||[]).map(([o])=>o))
 stage.root.traverse(o=>{if(o.isMesh&&!o.userData.course&&names.test(o.name))list.push(o)})
 stage.views.push(c=>{
  const hide=deep(c)
  for(const o of list)if(hide)o.visible=false
  else if(!ranged.has(o))o.visible=true
 })
}
// The sun camera covers the whole mountain, but only things near a player cast.
function shadows(stage,range=105){
 const list=[],seen=new Map();let now=0
 stage.root.traverse(o=>{
  if(!o.isMesh||!o.castShadow||o.name==='Mountain'||o.userData.course&&!['Edge carpentry','Main conveyor','Short cut'].includes(o.name))return
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
  if(o.matrixAutoUpdate)o.updateMatrix()
  const s=o.geometry.boundingSphere,k=o.matrix.getMaxScaleOnAxis()
  list.push([o,s.center.clone().applyMatrix4(o.matrix),s.radius*k+range])
 })
 stage.updates.push(()=>{now++})
 stage.views.push(c=>{
  if(!seen.has(c))seen.set(c,{p:new T.Vector3(),at:0})
  const own=seen.get(c);own.p.copy(c.position);own.at=now
  own.less=deep(c)?60:0
  for(const [o,q,d] of list){
   o.castShadow=false
   for(const e of seen.values())if(now-e.at<3&&q.distanceToSquared(e.p)<(d-e.less)**2){o.castShadow=true;break}
  }
 })
}
// Draw one thing in its own batches: toy, glow and painted boards.
function set(stage,p,draw,range=0,name='Scenery',cast=true,soft=false){
 const b=new Batch(stage.root,soft?stage.matte:stage.toy).origin(p.x,p.y,p.z,p.yaw),lit=new Batch(stage.root,stage.glow).origin(p.x,p.y,p.z,p.yaw),text=new Batch(stage.root,stage.words).origin(p.x,p.y,p.z,p.yaw)
 draw(b,lit,text)
 const made=[b.finish(name,cast),lit.finish(name+' lights',false),text.finish(name+' signs',false)]
 if(range)for(const o of made)near(stage,o,range)
 return made
}
function lanterns(stage,name,lamps,list){
 const b=new Batch(stage.root,stage.toy),lit=new Batch(stage.root,stage.glow)
 for(const [x,y,z,r,hang=0] of list){toys.paperLantern(b,lit,x,y,z,r,hang);lamps.push([x,y,z,r])}
 near(stage,b.finish(name,false),300);near(stage,lit.finish('Paper lanterns',false),300)
}
const spot=(p,x,y,z)=>[p.x+x*Math.cos(p.yaw)+z*Math.sin(p.yaw),p.y+y,p.z+z*Math.cos(p.yaw)-x*Math.sin(p.yaw)]

function figures(stage,by,lamps){
 const d=by.daruma
 if(!prop(stage,'daruma',d.x,d.y-.5,d.z,54,d.yaw,{shine:.36})){
  const o=toys.darumaMesh(stage,54);o.position.set(d.x,d.y-.6,d.z);o.rotation.y=d.yaw;stage.root.add(o)
  set(stage,d,b=>{
   // Fresh snow on his head and around his feet.
   const {orb}=toys.shapes
   b.mesh(orb,0xf6faff,0,52.1,-2.2,13,3.4,12);b.mesh(orb,0xf6faff,5,51.4,2,8,2.4,7);b.mesh(orb,0xe6effc,-6,51.2,1,7.4,2.2,7)
  },0,'Daruma snow',false,true)
 }
 set(stage,d,b=>{
  const {orb}=toys.shapes
  for(let i=0;i<18;i++){const a=i*Math.PI/9+.1;b.mesh(orb,i%2?0xf6faff:0xe3edfb,Math.cos(a)*19.5,.2,Math.sin(a)*19.5,4+i%3*.6,1.9+i%2*.5,3.6)}
 },0,'Daruma snow',false,true)
 const p=by.pagoda
 if(!prop(stage,'pagoda',p.x,p.y-.5,p.z,62,p.yaw))set(stage,p,(b,lit)=>{for(const o of [b,lit])o.base.scale(new T.Vector3(.92,.92,.92));toys.pagoda(b,lit)},0,'Snow pagoda')
 const m=by.monkey
 if(!prop(stage,'onsen-monkey',m.x,m.y-.3,m.z,40,m.yaw,{range:460}))set(stage,{...m,y:m.y-.5},b=>{
  const grown=b.base;b.origin(m.x,m.y-.5,m.z,m.yaw);grown.scale(new T.Vector3(1.28,1.28,1.28));toys.monkey(b)
 },460,'Bathing monkey',true,true)
 for(const [id,h] of [['riceA',14],['riceB',16]])set(stage,by[id],b=>toys.onigiri(b,h),420,'Giant onigiri',true,true)
 set(stage,by.ice,b=>toys.shavedIce(b,17),460,'Giant shaved ice')
 for(const id of ['hutA','hutB','hutC']){
  const p=by[id],f=frame(p.s-16),q={...p,yaw:Math.atan2(f.x-p.x,f.z-p.z)}
  set(stage,q,(b,lit)=>toys.kamakura(b,lit,5.4),300,'Snow hut');lamps.push([...spot(q,0,2.6,7),1.2])
 }
 for(const [id,h] of [['snowA',15],['snowB',13]])set(stage,by[id],b=>toys.snowman(b,h),420,'Snowman',true,true)
 for(const [id,h] of [['dangoA',21],['dangoB',23],['dangoC',20]])set(stage,by[id],b=>toys.dango(b,h),460,'Hanami dango',true,true)
 for(const [id,h] of [['root',19],['root2',17]])set(stage,by[id],b=>toys.root(b,h),460,'Wasabi root',true,true)
 set(stage,by.teapot,b=>toys.teapot(b),420,'Giant teapot')
 for(const id of ['mushA','mushB'])set(stage,by[id],b=>{
  toys.shiitake(b,13)
  for(const [x,z,h] of [[-6.5,2,7.5],[5.8,3.2,6],[2.4,-6,8.5]]){const k=b.base.clone();b.origin(...spot(by[id],x,0,z),by[id].yaw+x);toys.shiitake(b,h,h>7?0x9c6240:0x7a4630);b.base.copy(k)}
 },360,'Giant shiitake',true,true)
 const q=by.dolls
 for(const [x,z,h] of [[-4,0,8],[4,1.5,6.5],[0,-5.5,10]]){const o=toys.darumaMesh(stage,h);o.position.set(...spot(q,x,-.2,z));o.rotation.y=q.yaw+x*-.06;o.castShadow=false;stage.root.add(o);near(stage,o,330)}
}
function village(stage,by,land,lamps){
 const toRoad=(p,turn=0)=>{const f=frame(p.s);return {...p,yaw:Math.atan2(f.x-p.x,f.z-p.z)+turn}}
 const houses=[['innA',{w:11,d:7,floors:3,word:0},.35],['innB',{w:8.5,d:6.5,floors:2,word:10,roofs:0x8a3f38},.3],['innC',{w:8.5,d:6.5,floors:2,word:3,roofs:0x2f6b74},-.35],['innD',{w:9,d:6.5,floors:2,word:1},-.4],['innE',{w:8,d:6,floors:2,word:15,roofs:0x2f6b74},.3],['innF',{w:8.5,d:6.5,floors:2,word:14,roofs:0x8a3f38},.3],['rest',{w:7,d:5.5,floors:1,word:9,roofs:0x8a3f38},-.3],['tea',{w:7,d:5.5,floors:1,word:11,roofs:0x3f6b46},.3]]
 const hung=[]
 for(const [id,o,turn] of houses){
  const p=toRoad(by[id],turn)
  set(stage,p,(b,lit,text)=>{
   toys.inn(b,lit,text,o)
   for(const s of [-1,1]){const k=b.base.clone();b.origin(...spot(p,s*(o.w+1),0,o.d+4),p.yaw);lit.base.copy(b.base);toys.toro(b,lit);b.base.copy(k);lit.base.copy(k)}
  },400,'Mountain inn')
  for(const s of [-1,1])hung.push([...spot(p,s*3.2,4.5,o.d+1.2),.85])
 }
 // Lantern posts lead along the start straight.
 const b=new Batch(stage.root,stage.toy)
 for(let s=14;s<M.climb;s+=26)for(const side of [-1,1]){
  const q=beside(s,side,4.6),y=land.y(q.x,q.z)
  b.origin(q.x,y,q.z,q.yaw);b.box(toys.dark,0,4,0,.5,8.6,.5);b.box(red,0,8,0,2.6,.35,.5);b.box(toys.dark,0,.3,0,1.1,1.4,1.1)
  hung.push([q.x,y+6,q.z,1.15,.4])
 }
 near(stage,b.finish('Lantern posts',false),320)
 const zones=new Map();for(const h of hung){const k=(h[2]<40)+','+(h[0]<100);zones.set(k,[...(zones.get(k)||[]),h])}
 for(const list of zones.values())lanterns(stage,'Lantern caps',lamps,list)
 set(stage,by.carp,b=>toys.koinobori(b,24),460,'Koinobori')
}
function pools(stage,by,land,leafy,r){
 const p=[],c=[],ix=[],deep=new T.Color(0x0b9fb6),pale=new T.Color(0x62dcd8),white=new T.Color(0xf2fffb),rocks=new Grove(stage,Batch,leafy,{tile:200,name:'Pool stones',cast:false}),steam=[]
 for(const id of ['pool1','pool2','pool3','pool4','monkey']){
  const q=by[id],R=q.r-(id==='monkey'?2:1.5),n=36,y=q.y+.55,base=p.length/3
  const rim=a=>R*(1+.07*Math.sin(3*a+q.x)+.05*Math.sin(5*a))
  p.push(q.x,y,q.z);c.push(deep.r,deep.g,deep.b)
  for(const [k,col] of [[.6,deep],[.86,pale],[1,white]])for(let i=0;i<n;i++){const a=i/n*Math.PI*2,e=rim(a)*k;p.push(q.x+Math.cos(a)*e,y,q.z+Math.sin(a)*e);c.push(col.r,col.g,col.b)}
  for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(base,base+1+j,base+1+i);for(const o of [0,n])ix.push(base+1+o+i,base+1+o+j,base+1+o+n+i,base+1+o+j,base+1+o+n+j,base+1+o+n+i)}
  // Low stones towards the road, tall ones behind.
  const f=id==='monkey'?frame(M.home+215):frame(q.s-12),ux=f.x-q.x,uz=f.z-q.z,far=Math.hypot(ux,uz)
  for(let i=0;i<30;i++){
   const a=i/30*Math.PI*2,e=rim(a)+.6,front=(Math.cos(a)*ux+Math.sin(a)*uz)/far>.1,s=front?.75+r()*.5:1.5+r()*1.5
   rocks.add(plants.boulder,q.x+Math.cos(a)*e,y-(front?.35:.5),q.z+Math.sin(a)*e,s,r()*6,front?0xfff4e6:r()>.5?0xffffff:0xd9d2d6)
  }
  if(id!=='monkey')set(stage,{...q,y:y-.2,yaw:Math.atan2(ux,uz)},(b,lit)=>{
   toys.basin(b,lit,0,-R*.5,R*.44,0,1.7);toys.basin(b,lit,R*.52,-R*.66,R*.34,0,3.1);toys.basin(b,lit,-R*.5,-R*.72,R*.3,0,2.5);toys.basin(b,lit,R*.06,-R*.92,R*.3,0,4.3)
  },420,'Bath terraces',false)
  const count=6
  for(let i=0;i<count;i++){const a=r()*6.28,e=R*.85*Math.sqrt(r());steam.push([q.x+Math.cos(a)*e,y,q.z+Math.sin(a)*e,id==='monkey'?4+r()*3:6+r()*5,r()*6])}
 }
 rocks.finish()
 const g=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(p,3)
 g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3))
 g.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:pos.count},(_,i)=>[pos.getX(i)/18,pos.getZ(i)/18]).flat(),2));g.setIndex(ix)
 const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.12,metalness:.05,emissive:0x0c6a74,emissiveIntensity:.35}))
 o.name='Hot spring pools';o.receiveShadow=true;o.matrixAutoUpdate=false;stage.root.add(o)
 // Visitors: bath ducks the size of a car.
 set(stage,{...by.pool2,y:by.pool2.y+.6,yaw:by.pool2.yaw+Math.PI/2},b=>{
  const {orb}=toys.shapes
  for(const [x,z,k] of [[-5,2,1.5],[5,-3,1.1],[2,7,.8]]){b.mesh(orb,0xffc928,x,1.1*k,z,2*k,1.5*k,2.5*k);b.mesh(orb,0xffc928,x,3.1*k,z+1.3*k,1.25*k,1.25*k,1.25*k);b.box(0xff7a2a,x,2.9*k,z+2.7*k,1.1*k,.4*k,.9*k);for(const s of [-1,1])b.dot(0x18202e,x+s*.6*k,3.5*k,z+2.35*k,.2*k)}
 },300,'Bath ducks')
 clouding(stage,steam)
}
// Rising steam: soft cards which grow, drift and fade on the graphics card.
function clouding(stage,list){
 const map=canvasTexture(128,128,(c,w)=>{
  for(const [x,y,q,a] of [[64,70,54,.8],[44,56,34,.5],[86,52,32,.5]]){const g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,w)}
 })
 const time={value:0},m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.5})
 m.onBeforeCompile=s=>{
  s.uniforms.steamTime=time
  s.vertexShader='uniform float steamTime; varying float vSteam;\n'+s.vertexShader.replace('#include <project_vertex>',`
   float size=instanceMatrix[0][0],phase=instanceMatrix[1][1],life=fract(phase+steamTime*.11);
   vSteam=smoothstep(0.,.2,life)*(1.-smoothstep(.45,1.,life));
   vec4 mvPosition=modelViewMatrix*vec4(instanceMatrix[3].xyz+vec3(life*5.,life*13.+1.,sin(phase*9.+life*4.)*2.),1.);
   mvPosition.xy+=transformed.xy*size*(.6+life);
   gl_Position=projectionMatrix*mvPosition;`)
  s.fragmentShader='varying float vSteam;\n'+s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=vSteam;\n#include <opaque_fragment>')
 }
 const o=new T.InstancedMesh(new T.PlaneGeometry(1,1),m,list.length),k=new T.Matrix4()
 list.forEach(([x,y,z,s,a],i)=>{k.makeScale(s,a,1);k.setPosition(x,y,z);o.setMatrixAt(i,k)})
 o.name='Steam';o.userData.effects=true;o.frustumCulled=false;o.renderOrder=940;stage.root.add(o)
 stage.updates.push(t=>{time.value=t})
 stage.views.push(c=>{o.visible=c.position.z>60&&c.position.y<110})
}
// Timber trestles carry the road where it leaves the mountain.
function bridges(stage,land){
 const clear=(x,y0,z,y1)=>clearance(x,y0,z,y1)>1.3
 const spans=[[M.join+7,M.summit+14],[M.out-46,M.out+136]]
 for(const [a,z1] of spans){
  const b=new Batch(stage.root,stage.toy)
  for(let s=a+6;s<z1;s+=17){
   const f=frame(s),foot=[]
   for(const d of [-1,1]){
    const q=beside(s,d,-2),y=land.y(q.x,q.z)-2,top=f.y+(f.ly/Math.hypot(f.lx,f.lz))*d*(widthAt(s)-2)-1.5
    if(top-y<4)continue
    const wide=Math.min(5,(top-y)*.09),e=beside(s,d,-2+wide)
    if(!clear(e.x,y,e.z,top-5)||!clear(q.x,y,q.z,top-5))continue
    foot.push([q,e,y,top,d]);b.origin()
    b.rod(toys.vermilion,[e.x,y,e.z],[q.x,top,q.z],.95);b.cyl(0x9a98a6,e.x,y+1.4,e.z,2.1,3.6)
   }
   if(foot.length<2)continue
   const [[q,e,y,top],[q2,e2,y2,top2]]=foot,at=(A,B,y0,t,k)=>[B.x+(A.x-B.x)*k,y0+(t-y0)*k,B.z+(A.z-B.z)*k]
   for(let n=Math.max(1,Math.round((top-Math.max(y,y2))/15)),i=1;i<=n;i++){
    const k=i/n*.97,l=(i-1)/n*.97,A=at(q,e,y,top,k),B=at(q2,e2,y2,top2,k),C=at(q,e,y,top,l),D=at(q2,e2,y2,top2,l)
    b.rod(0xb8382c,A,B,.6);if(i>1||y>20){b.rod(0x9b4a34,C,B,.34);b.rod(0x9b4a34,D,A,.34)}
   }
  }
  // Red rails with gilded caps, outside the lights of the road edge.
  for(let s=a;s<z1;s+=6)for(const d of [-1,1]){
   if(s>M.out-10&&s<M.out+40&&s<M.out+34)continue
   const w=d*(widthAt(s)+1.15),f=frame(s,false,w),g=frame(Math.min(z1,s+6),false,d*(widthAt(s+6)+1.15)),up=(p,h)=>[p.x+p.ux*h,p.y+p.uy*h,p.z+p.uz*h]
   b.origin();b.rod(toys.vermilion,up(f,-1.3),up(f,1.9),.26);b.rod(brass,up(f,1.9),up(f,2.4),.36)
   b.rod(toys.vermilion,up(f,1.55),up(g,1.55),.17);b.rod(toys.vermilion,up(f,.75),up(g,.75),.13)
   if(s%12<6)b.rod(0x9b4a34,up(f,-1),up({...f,x:f.x-f.lx*d*2,y:f.y-f.ly*d*2,z:f.z-f.lz*d*2},-1.2),.2)
  }
  b.finish('Trestle bridge')
 }
}
// Rope rails on the cliffs, prayer flags across the spiral.
function ropes(stage,land){
 const runs=[[M.climb+410,M.exit,-1],[M.fork+40,M.join-14,-1],[M.fork+60,M.join-50,1],[M.summit+20,M.out-50,-1]]
 for(const [a,z1,d] of runs)for(let from=a;from<z1;from+=110){
  const b=new Batch(stage.root,stage.toy);let old=null
  for(let s=from;s<=Math.min(z1,from+110);s+=10){
   const q=beside(s,d,3.4),f=q.p,w=(widthAt(s)+3.4)*d/Math.hypot(f.lx,f.lz),y=Math.max(land.y(q.x,q.z),q.y+f.ly*w-3),top=Math.max(y+2,q.y+f.ly*w+1.1)
   b.origin();b.rod(0x8a5a38,[q.x,y-1,q.z],[q.x,top+.25,q.z],.32);b.cyl(cream,q.x,top-.3,q.z,.4,.3)
   if(old)for(const h of [-.3,-1.2]){
    const A=[old[0],old[1]+h,old[2]],B=[q.x,top+h,q.z],m=k=>[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k-.55*Math.sin(Math.PI*k),A[2]+(B[2]-A[2])*k]
    for(let i=0;i<4;i++)b.rod(0xf0dcb0,m(i/4),m((i+1)/4),.12)
   }
   old=[q.x,top,q.z]
  }
  near(stage,b.finish('Cliff ropes',false),150)
 }
 const flags=[0x2f7fe0,0xffffff,0xf0443c,0x36b45a,0xffcb2e]
 for(const s of [M.summit+62,M.summit+138,M.summit+226,M.summit+300,M.summit+396,M.fork+110,M.fork+190]){
  const b=new Batch(stage.root,stage.toy)
  const q=beside(s,-1,2.5),e=beside(s+14,1,5),y0=Math.max(q.y,land.y(q.x,q.z))+15,y1=Math.max(e.y,land.y(e.x,e.z))+17
  b.origin()
  for(const [p,y] of [[q,y0],[e,y1]]){b.rod(0x8a5a38,[p.x,land.y(p.x,p.z)-1,p.z],[p.x,y,p.z],.4);b.dot(brass,p.x,y+.4,p.z,.7)}
  const at=k=>[q.x+(e.x-q.x)*k,y0+(y1-y0)*k-2.2*Math.sin(Math.PI*k),q.z+(e.z-q.z)*k],n=15
  for(let i=0;i<n;i++){
   const A=at(i/n),B=at((i+1)/n),u=(a,b,k)=>a+(b-a)*k,sway=.35*Math.sin(i*1.9)
   b.rod(0xf0dcb0,A,B,.07)
   const l=[0,1,2].map(j=>u(A[j],B[j],.12)),t=[0,1,2].map(j=>u(A[j],B[j],.88))
   b.quad(flags[i%5],[l[0]+sway,l[1]-1.75,l[2]+sway],[t[0]+sway*.6,t[1]-1.75,t[2]+sway],t,l)
  }
  near(stage,b.finish('Prayer flags',false),300)
 }
}
// Red gates over the road in front of the fork, and the small mountain shrine.
function shrineRoad(stage,lamps){
 const list=[]
 for(let i=0;i<9;i++)list.push(M.exit-38+i*9.5)
 for(let k=0;k<3;k++)set(stage,{x:0,y:0,z:0,yaw:0},b=>{
  for(const s of list.slice(k*3,k*3+3)){const f=frame(s);b.at(f,0,-GAP-.2,0);toys.torii(b,widthAt(s)+2.3,15.4,{r:.72})}
 },0,'Torii tunnel')
 // Stone lanterns lead the pilgrims through the forest.
 const walk=new Batch(stage.root,stage.toy),lit=new Batch(stage.root,stage.glow)
 for(let s=M.climb+424;s<M.exit-44;s+=21){const g=beside(s,1,4.2);for(const k of [walk,lit]){k.origin(g.x,g.y-1.9,g.z,g.yaw);k.base.scale(new T.Vector3(1.25,1.25,1.25))}toys.toro(walk,lit)}
 near(stage,walk.finish('Stone lanterns',false),220);near(stage,lit.finish('Stone lantern lights',false),220)
 const p=places.find(q=>q.id==='shrine'),f=frame(p.s),q={...p,yaw:Math.atan2(f.x-p.x,f.z-p.z)}
 set(stage,q,(b,lit,text)=>{
  const {ring}=toys.shapes
  b.box(0x9a98a6,0,.6,0,17,1.4,13);b.box(0xb9b6bd,0,.7,8,7,.9,4)
  b.box(0xf7e7c6,0,4,-1,11,5.6,7);for(const x of [-5.6,-2,2,5.6])b.cyl(toys.vermilion,x,4,3,.5,5.8)
  b.box(toys.vermilion,0,6.6,3,12.6,.7,.7);lit.box(0xffd88a,0,3.6,2.55,3.4,4,.2);for(const x of [-3.8,3.8])lit.box(0xffc766,x,4,2.55,2.4,2.6,.2)
  toys.roof(b,0x2f6b74,9,7,6.6,5.6,{lift:1.6,top:.12,snow:0})
  // Straw rope with paper streamers.
  for(let i=0;i<8;i++){const k=i/8*2-1,l=(i+1)/8*2-1,y=x=>6+.8*x*x-.9;b.rod(0xe8cf8a,[k*5.4,y(k),3.7],[l*5.4,y(l),3.7],.42);if(i%2)b.box(0xffffff,k*5.4,y(k)-1.1,3.8,.5,1.5,.08,0,0,.2)}
  text.origin(q.x,q.y,q.z,q.yaw);toys.card(text,5,0,8.4,7.3,2.6);b.box(toys.dark,0,8.4,7.1,3,3,.3)
  for(const s of [-1,1]){const k=b.base.clone();b.origin(...spot(q,s*6.5,0,10),q.yaw);lit.base.copy(b.base);toys.toro(b,lit);b.base.copy(k);lit.base.copy(k)}
 },480,'Mountain shrine')
 const warm=[...cave()].flatMap((s,i)=>[-1,1].map(d=>{const g=beside(s+(i?-9:9),d,3.3,true);return [g.x,g.y+5.6,g.z,1.1,.3]}))
 lanterns(stage,'Cave lanterns',lamps,warm)
}
function forest(stage,land,leafy,r){
 // Keep the view open from the road to the pools, and ahead to the monkey.
 const bath=places.find(p=>p.id==='monkey'),views=places.filter(p=>/^pool/.test(p.id)).flatMap(p=>[-34,0].map(d=>{const f=frame(p.s+d);return [f.x,f.z,p.x,p.z,p.r*.7]}))
 for(const d of [90,160,206]){const f=frame(M.home+d);views.push([f.x,f.z,bath.x,bath.z,15])}
 const trees=new Grove(stage,Batch,leafy,{tile:120,name:'Trees'}),woods=new Grove(stage,Batch,leafy,{tile:330,name:'Far woods',cast:false}),small=new Grove(stage,Batch,leafy,{tile:95,name:'Undergrowth',cast:false}),taken=[]
 const open=(x,z,q)=>{
  for(const p of places)if(Math.hypot(x-p.x,z-p.z)<p.r+q)return false
  for(const [a,b,c,d,w] of views){const u=c-a,v=d-b,k=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);if(Math.hypot(a+u*k-x,b+v*k-z)<w+q)return false}
  for(const [a,b,c] of taken)if((x-a)**2+(z-b)**2<(q+c)**2*.55)return false
  return true
 }
 const inCave=(x,z)=>lowPath.some((p,i)=>i>40&&i<185&&i%4===0&&Math.hypot(p.x-x,p.z-z)<16)
 const plant=(x,z,into=trees)=>{
  const y=land.y(x,z),up=land.up(x,z),snow=snowAt(x,y,z),pinkish=pinkAt(x,y,z)
  if(y<4.5||up<.66||inCave(x,z))return
  const k=r(),cherry=k<pinkish*.72&&snow<.45,s=cherry?1+r()*.55:.78+r()*.62,q=cherry?4.4*s:3.3*s
  if(!open(x,z,q)||clearance(x,y-1,z,y+17*s)<q+1.6)return
  taken.push([x,z,q])
  const kind=cherry?into===woods?plants.farSakuras:plants.sakuras:snow>.42?plants.snowCedars:plants.cedars
  into.add(kind[r()>.5?1:0],x,y-.5,z,s,r()*6.28,null,cherry?1:.9+r()*.3)
 }
 // Groves line the road first, then fill the slopes behind.
 for(let s=0;s<M.length;s+=3.4)for(const side of [-1,1]){
  if(s>M.fork&&s<M.join&&side>0)continue
  const terrace=s>M.climb+10&&s<M.climb+405
  if(terrace&&r()<.8)continue
  const q=beside(s+r()*3,side,terrace?34+r()*16:9+r()*r()*46)
  plant(q.x,q.z)
 }
 for(let i=0;i<1150;i++){const x=-330+r()*650,z=-390+r()*720;if(noise(x/60+30,z/60)>.43)plant(x,z,land.edge(x,z)>34?woods:trees)}
 // Bamboo stands where the lower climb runs under the cliff.
 for(let s=M.climb+112;s<M.climb+470;s+=3.3)for(const side of [1,-1]){
  const wall=side>0&&s>M.climb+215&&s<M.climb+345
  if(side<0&&s>M.climb+190||!wall&&noise(s/23,side+4)<.4)continue
  const q=beside(s,side,(wall?5.9:7.5)+r()*(wall?4:8)),y=land.y(q.x,q.z)
  if(land.up(q.x,q.z)>.6&&open(q.x,q.z,1.5)&&clearance(q.x,y,q.z,y+13)>2.9)small.add(plants.bamboo,q.x,y,q.z,.85+r()*.4,r()*6)
 }
 // Rocks, bushes and flowers soften the shoulder of the road.
 for(let s=4;s<M.length;s+=3.1)for(const side of [-1,1]){
  if(isBridge(s)||s>M.climb+10&&s<M.climb+400&&r()<.35)continue
  const q=beside(s+r()*2,side,4.6+r()*9),y=land.y(q.x,q.z),snow=snowAt(q.x,y,q.z),k=r()
  if(side>0&&places.some(p=>/^pool/.test(p.id)&&Math.abs(s-p.s+8)<p.r*1.2))continue
  if(land.up(q.x,q.z)<.6||inCave(q.x,q.z)||clearance(q.x,y,q.z,y+3)<2.4)continue
  if(snow>.5){small.add(k<.5?plants.snowball:plants.rock,q.x,y-.2,q.z,.8+r()*1.5,r()*6,k<.5?null:0x9db4dd);continue}
  if(k<.22)small.add(plants.rock,q.x,y-.2,q.z,.7+r()*1.4,r()*6,0xb9a795)
  else if(k<.55)small.add(plants.bush,q.x,y-.2,q.z,.7+r()*.8,r()*6,pinkAt(q.x,y,q.z)>.4&&r()>.4?0xffb0d8:null)
  else for(let i=0;i<3;i++){const x=q.x+r()*3,z=q.z+r()*3;if(clearance(x,y,z)>1.6)small.add(plants.flower,x,land.y(x,z),z,1+r()*.6,r()*6,[0xffffff,0xffdc5e,0xff9fc4,0xfff3c0][Math.floor(r()*4)])}
 }
 // Crags jut out of the cliffs, most with a tree or a tuft on top.
 const crags=new Grove(stage,Batch,leafy,{tile:230,name:'Crags',cast:false}),warm=[0xa98a72,0x947561,0xbd9d83],cold=[0x7f8db2,0x95a3c6,0x6f7da3]
 for(let i=0,n=0;i<9000&&n<190;i++){
  const x=-250+r()*500,z=-320+r()*470,up=land.up(x,z)
  if(up>.62)continue
  const y=land.y(x,z),s=4+r()*5.5,snow=snowAt(x,y,z)
  if(clearance(x,y-s,z,y+s+7)<s*1.15+2.5||!open(x,z,3)||inCave(x,z))continue
  n++;crags.add(plants.rock,x,y-s*.35,z,s,r()*6,(snow>.5?cold:warm)[n%3],.75+r()*.3)
  const top=y+s*.33
  if(snow>.5)crags.add(plants.snowball,x,top-s*.55,z,s*.8,r()*6,null,.8)
  else if(n%3<2)crags.add(plants.bush,x,top,z,s*.33,r()*6,null,.7)
  if(n%2&&clearance(x,y,z,top+15)>5)crags.add((snow>.5?plants.snowCedars:z>-60&&x>0||z>40?plants.farSakuras:plants.cedars)[n%4>1?1:0],x,top+(snow>.5?s*.1:0),z,.55+r()*.35,r()*6)
 }
 crags.finish();trees.finish();woods.finish()
 for(const o of small.finish())near(stage,o,105)
}
// Clipped tea hedges follow the terraces as long ribbons, wasabi grows below.
function crops(stage,land,leafy){
 const beds=new Grove(stage,Batch,leafy,{tile:150,name:'Wasabi beds',cast:false}),dark=new T.Color(0x3b8433),light=new T.Color(0xa4dd58),c=new T.Color()
 const free=(q,y)=>!places.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<p.r+3)&&land.up(q.x,q.z)>.7&&clearance(q.x,y,q.z,y+2)>2.5
 for(let from=M.climb+22;from<M.climb+392;from+=93){
  const P=[],C=[],I=[]
  for(const side of [-1,1])for(let n=0;n<4;n++)for(const o of n?[11.8,14.9]:[12.8]){
   let old=-1
   for(let s=from;s<=Math.min(from+93,M.climb+392);s+=1.55){
    const q=beside(s,side,(n-1)*8+4+o),y=land.y(q.x,q.z),wet=side<0&&s>M.climb+200&&s<M.climb+340&&n<3
    // Gaps let the pickers through.
    if(wet||(s+n*9)%31<3||!free(q,y)){old=-1;continue}
    const k=1+.13*Math.sin(s*2.1+n)+.07*Math.sin(s*5.3),l=Math.hypot(q.p.lx,q.p.lz),x=q.p.lx/l,z=q.p.lz/l,at=P.length/3
    for(let i=0;i<7;i++){
     const a=i/6*Math.PI,w=-Math.cos(a)*1.35*k,u=Math.sin(a)**.6*1.7*k
     P.push(q.x+x*w,y-.25+u,q.z+z*w)
     c.copy(dark).lerp(light,Math.min(1,(u/1.8)**2.2*(.72+.28*Math.sin(s*3.7+i*2.2+n))));C.push(c.r,c.g,c.b)
    }
    if(old>=0)for(let i=0;i<6;i++)I.push(old+i,at+i,old+i+1,old+i+1,at+i,at+i+1)
    else for(let i=1;i<6;i++)I.push(at,at+i,at+i+1)
    old=at
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals()
  const o=new T.Mesh(g,leafy);o.name='Tea hedges';o.receiveShadow=true;o.matrixAutoUpdate=false;stage.root.add(o);near(stage,o,260)
 }
 for(let s=M.climb+202;s<M.climb+340;s+=3.1)for(let n=0;n<3;n++)for(const o of n?[12.1,14.6]:[12.8]){
  const q=beside(s+n,-1,(n-1)*8+4+o),y=land.y(q.x,q.z)
  if(free(q,y))beds.add(plants.wasabi,q.x,y,q.z,1.3,s+n)
 }
 for(const o of beds.finish())near(stage,o,240)
 // Dry stone walls hold up the terraces on the mountain side.
 for(let from=M.climb+20;from<M.climb+396;from+=94){
  const b=new Batch(stage.root,stage.toy);b.origin()
  for(let s=from;s<Math.min(from+94,M.climb+396);s+=4.7)for(let n=1;n<4;n++){
   const e=3.6+8*n,a=beside(s,1,e),z=beside(s+4.7,1,e)
   if(places.some(p=>Math.hypot(p.x-a.x,p.z-a.z)<p.r+6))continue
   const A=a.y-GAP+1+(n-1)*STEP,B=z.y-GAP+1+(n-1)*STEP,tone=[0xa59c93,0xb5aba0,0x978f8b]
   for(let k=0;k<2;k++)for(let i=0;i<2;i++){
    const u=(i+(k?.0:.3))/2,v=Math.min(1,u+.48),x=t=>a.x+(z.x-a.x)*t,w=t=>a.z+(z.z-a.z)*t,y=t=>A+(B-A)*t-.6+k*2
    b.quad(tone[(i+k*2+n+Math.round(s))%3],[x(u),y(u),w(u)],[x(v),y(v),w(v)],[x(v),y(v)+1.9,w(v)],[x(u),y(u)+1.9,w(u)])
   }
   const c=beside(s,1,e+2.8),d=beside(s+4.7,1,e+2.8)
   b.quad(0x6f655f,[a.x,A-.8,a.z],[z.x,B-.8,z.z],[z.x,B+STEP-.1,z.z],[a.x,A+STEP-.1,a.z])
   b.quad(0xa8cf5c,[a.x,A+STEP,a.z],[z.x,B+STEP,z.z],[d.x,B+STEP+.1,d.z],[c.x,A+STEP+.1,c.z])
  }
  near(stage,b.finish('Terrace walls',false),330)
 }
}
// Farmhouses and orchards between the fields of the valley.
function valley(stage,land,leafy,r){
 const g=new Grove(stage,Batch,leafy,{tile:320,name:'Valley',cast:false})
 for(let i=0;i<620;i++){
  const a=r()*6.283,d=190+r()*r()*420,x=Math.cos(a)*d-10,z=Math.sin(a)*d-20,y=land.y(x,z),e=land.edge(x,z)
  if(e<52||y<5||y>44||land.up(x,z)<.86)continue
  if(i%5)g.add([plants.cedars,plants.farSakuras][i%3?0:1][i%2],x,y-.4,z,.7+r()*.5,r()*6)
  else for(let k=0;k<3;k++)g.add(plants.hut,x+k*9-9+r()*3,y-.3,z+r()*14-7,1+r()*.4,r()*6,[null,0xffd9cf,0xd8e8ff][k])
 }
 g.finish()
}
// A ropeway with maki roll cabins climbs from the inns to the highest top.
export function rope(land){
 const top=[46,-96],list=[[263,-22,37],[234,-25,51],[159,-44,123],[...top,land.y(...top)+12]],line=[]
 list.slice(1).forEach((b,i)=>{
  const a=list[i],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  for(let k=0;k<(i===2?12:11);k++){const t=k/11;line.push([a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t-l*.16*t*(1-t),a[1]+(b[1]-a[1])*t])}
 })
 return {list,line}
}
function ropeway(stage,land){
 const {list,line}=rope(land),b=new Batch(stage.root,stage.toy),lit=new Batch(stage.root,stage.glow),walk=[0],out=[]
 line.forEach((p,i)=>{
  const a=line[Math.max(0,i-1)],c=line[Math.min(line.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[2]-a[2])
  out.push([-(c[2]-a[2])/l,(c[0]-a[0])/l]);if(i)walk.push(walk[i-1]+Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]))
 })
 const at=(i,d)=>[line[i][0]+out[i][0]*d,line[i][1],line[i][2]+out[i][1]*d]
 for(let i=1;i<line.length;i++)for(const d of [-3.6,3.6])b.rod(0x39435c,at(i-1,d),at(i,d),.13)
 // Red pylons with a yellow arm.
 for(const [n,i] of [[1,11],[2,22]]){
  const [x,z,y]=list[n],low=land.y(x,z)-3,[ox,oz]=out[i],w=Math.min(4.5,(y-low)*.1)
  for(const d of [-1,1])for(const e of [-1,1])b.rod(toys.vermilion,[x+ox*w*d+oz*w*e,low,z+oz*w*d-ox*w*e],[x+ox*d*.7,y-.8,z+oz*d*.7],.42)
  for(let k=1;k<5;k++){const t=k/5,q=w*(1-t)+.7*t;for(const d of [-1,1])b.rod(0xfff3d5,[x-ox*q-oz*q*d,low+(y-low)*t,z-oz*q+ox*q*d],[x+ox*q-oz*q*d,low+(y-low)*t,z+oz*q+ox*q*d],.22)}
  b.rod(brass,[x-ox*5,y+.3,z-oz*5],[x+ox*5,y+.3,z+oz*5],.5)
  for(const d of [-3.6,3.6])b.dot(0x39435c,x+ox*d,y+.1,z+oz*d,.8)
 }
 // Stations at both ends: an open timber hall with a turning wheel.
 for(const n of [0,3]){
  const [x,z,y]=list[n],i=n?line.length-1:0,low=land.y(x,z),yaw=Math.atan2(out[i][0],out[i][1])
  for(const k of [b,lit])k.origin(x,low,z,yaw)
  const h=y-low
  b.box(0x9a98a6,0,-1,0,17,3.4,13);b.box(0xf7e7c6,0,2.4,0,15,2.6,9)
  for(const sx of [-1,1])for(const sz of [-1,1])b.cyl(toys.vermilion,sx*4.6,h/2+1,sz*6.6,.55,h+3)
  lit.box(0xffcf7a,0,3.1,4.6,11,1.5,.2);lit.box(0xffcf7a,0,3.1,-4.6,11,1.5,.2)
  b.mesh(toys.shapes.wheel,brass,0,h+.4,0,3.7,.5,3.7)
  toys.roof(b,n?0xe8442f:0x2f6b74,7.5,9.5,h+2.4,5,{lift:1.5,snow:n?.5:0})
  if(n){b.rod(brass,[0,h+7,0],[0,h+16,0],.25);b.quad(0xffffff,[0,h+12,0],[7,h+12.5,.6],[7,h+15.5,.6],[0,h+15.6,0]);b.dot(red,3.5,h+13.9,.3,1,1,.35)}
 }
 b.finish('Ropeway');lit.finish('Ropeway lights',false)
 const parts=[stage.toy,stage.glow].map(m=>new Batch(null,m)),cars=[],n=12,all=walk.at(-1),put=new T.Object3D()
 toys.cabin(...parts)
 for(const k of parts){
  const g=new T.BufferGeometry()
  for(const [q,v,w] of [['position',k.p,3],['normal',k.n,3],['color',k.c,3],['uv',k.uv,2]])g.setAttribute(q,new T.Float32BufferAttribute(v,w))
  g.setIndex(k.indices);const o=new T.InstancedMesh(g,k.mat,n);o.name='Ropeway cabins';o.frustumCulled=false;stage.root.add(o);cars.push(o)
 }
 const move=t=>{
  for(let j=0;j<n;j++){
   const v=(j/n*2*all+t*5)%(2*all),up=v<all,d=up?v:2*all-v;let i=1;while(i<walk.length-1&&walk[i]<d)i++
   const k=(d-walk[i-1])/(walk[i]-walk[i-1]),A=at(i-1,up?3.6:-3.6),B=at(i,up?3.6:-3.6)
   put.position.set(A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k);put.rotation.set(0,Math.atan2(out[i][0],out[i][1]),.05*Math.sin(t*1.3+j));put.updateMatrix()
   for(const o of cars)o.setMatrixAt(j,put.matrix)
  }
  for(const o of cars)o.instanceMatrix.needsUpdate=true
 }
 move(0);stage.updates.push(move)
}
// Falling water follows the steepest way down from a spring.
function falls(stage,land){
 const map=canvasTexture(128,512,(c,w,h)=>{
  const r=random(9);c.fillStyle='#8fd3ee';c.fillRect(0,0,w,h)
  for(let i=0;i<190;i++){c.fillStyle=['#ffffffd0','#d8f4ffc0','#5fb6e080'][i%3];const x=r()*w,y=r()*h,l=40+r()*150;for(const o of [0,-h])c.fillRect(x,y+o,2+r()*7,l)}
 })
 const m=new T.MeshStandardMaterial({map,roughness:.3,side:T.DoubleSide,emissive:0x2c6f90,emissiveIntensity:.35})
 for(const [X,Z,low,wide] of [[170,-58,34,7],[96,-236,52,6],[16,48,60,8]]){
  let x=X,z=Z,y=land.y(x,z),dx=0,dz=0;const p=[],uv=[],ix=[];let run=0
  for(let i=0;i<60&&y>low;i++){
   const gx=land.y(x+2.5,z)-land.y(x-2.5,z),gz=land.y(x,z+2.5)-land.y(x,z-2.5),l=Math.hypot(gx,gz)||1
   dx=dx*.6-gx/l*.4;dz=dz*.6-gz/l*.4
   const k=Math.hypot(dx,dz)||1,ux=dx/k,uz=dz/k,w=wide*(.42+.16*Math.sin(i*.7)+Math.min(.3,i*.02)),n=p.length/3
   if(clearance(x,y-2,z,y+3)<wide*.7)break
   for(const s of [-1,0,1]){const a=x-uz*w*s,b=z+ux*w*s;p.push(a+ux*.6,Math.max(y-.3,land.y(a,b))+.8+(s?0:.35),b+uz*.6);uv.push((s+1)/2,-run/22)}
   x+=ux*2.4;z+=uz*2.4;const next=land.y(x,z);run+=Math.hypot(2.4,next-y);y=next
   if(i)for(const q of [0,1])ix.push(n-3+q,n+q,n-2+q,n-2+q,n+q,n+1+q)
  }
  if(ix.length<12)continue
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
  const o=new T.Mesh(g,m);o.name='Waterfall';o.receiveShadow=true;o.matrixAutoUpdate=false;stage.root.add(o)
 }
 stage.updates.push(t=>{map.offset.y=t*.55%1})
}
// Cotton clouds: some far over the valley, a ring of them below the summit.
function clouds(stage,r){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,emissive:0xbdd3f2,emissiveIntensity:.42});m.name='Cotton cloud';m.userData.noShadow=true
 const g=new Grove(stage,Batch,m,{tile:640,name:'Cotton clouds',cast:false})
 for(let i=0;i<34;i++){
  const a=i/34*6.283+r()*.14,d=440+r()*200,x=Math.cos(a)*d-10,z=Math.sin(a)*d-20,low=i%3
  g.add(plants.cloud,x,low?52+r()*16:150+r()*60,z,15+r()*13,r()*6,null,low?.55:.7)
 }
 const moving=g.finish()
 stage.updates.push(t=>{for(const o of moving){o.position.x=7*Math.sin(t*.05);o.updateMatrix();o.matrixWorldNeedsUpdate=true}})
}
export const stops=[
 ['Mountain inn','It is a long climb. Draft the car ahead to save speed.',(at,M,d)=>({eye:at(-39+d*1.1,-2.6+2.8*d,12.8+d*.7),target:at(-11,0,.09),angle:48})],
 ['Tea terraces','Hit every green stripe on the way up.',(at,M,d)=>({eye:at(M.climb+34,-15+d*3,17),target:at(M.climb+140,18,5),angle:56})],
 ['Ice cave','The short cut is slippery. Steer early.',(at,M,d)=>({eye:at(M.fork+19,-.1+d*4,6+d,true),target:at(M.fork+74,-.75,1.7,true),angle:50})],
 ['The summit','Press Roll Check in the air. Land the spin for a boost.',(at,M,d)=>({eye:at(M.summit+408,-3+d*3,9),target:at(M.summit+492,-2,9),angle:62})],
 ['The big drop','Four ramps in a row, down to the hot springs.',(at,M,d)=>({eye:at(M.out+30,6+d*3,15),target:at(M.out+130,0,0),angle:62})]
]
