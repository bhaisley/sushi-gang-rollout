// Ramen Canyon. Everything in the noodle west is made of dinner: miso stone
// mesas with noodle strata, a river of broth and a bowl the size of a stadium.
import * as T from '../vendor/three.module.js'
import {Batch,red,lemon,teal} from '../sky-paint.js'
import {markers as M,clamp,swingAt} from '../sky-track.js'
import {sky,water,weather,near,clearance,random} from './kit.js'
import {beside,Grove} from './peak-land.js'
import {survey,buildLand,stoneMaterial,stream,isBridge,BOWL,BROTH} from './canyon-land.js'
import {paintSky,eggSun} from './canyon-sky.js'
import * as shapes from './canyon-rocks.js'
import {buildSlot} from './canyon-rocks.js'
import {buildBowl,railway,RAIL} from './canyon-bowl.js'
import {boards,plots,town,crowd,gorgeBridge,trestle,vultures,tumbleweeds,obstacle} from './canyon-town.js'
export const look={
 id:'canyon',indoors:false,background:0xf7c68a,fog:[0xf5bf88,.00082],far:2100,
 sun:[0xffd59a,3.5],sunFrom:[95,66,-34],center:[10,40,85],reach:345,
 sky:[0xbfe4ea,0xd98a58,1.06],shine:.62,slick:'broth',
 eye:[60,120,90],min:[-560,-5,-560],max:[560,460,620],
 road:{base:'#57474d',edge:'#3b2a30',bright:'#12a99f'},short:{base:'#8c5440',edge:'#4f2a24',bright:'#ffae2e'}
}
export const edgeLight=(s,branch,M)=>branch?0xffb52e:s<M.rise?lemon:s<M.exit?0xff5a3c:s<M.join?0x3fe0cf:s<M.out?0xffc24a:s<M.mine?0x3fe0cf:s<M.bowl?0xff8a2e:s<M.home?0xff4f3e:teal
export const gates=M=>[
 [0,'RAMEN CANYON',0xd8502c,12,{finish:true}],
 [M.rise+70,'CHILLI PASS',0xc8321f,12,{tint:'#ff7a4a'}],
 [M.fork-14,'FORK',red,13,{split:['← SLOT CANYON','MESA TOP →']}],
 [M.join+34,'GORGE LEAP!',0x149a94,12,{tint:'#4fe8d8'}],
 [M.mine+8,'MINE HILLS',0x8a5230,12,{tint:'#ffc634'}],
 [M.bowl+14,'THE BIG BOWL',0xc8321f,12,{tint:'#ffc634'}],
 [M.home+36,'CACTUS FLATS',0x149a94,12,{tint:'#ffe08a'}]
]
export const curves=M=>[[M.rise+20,M.exit],[M.fork+6,M.join-6],[M.out+10,M.mine],[M.bowl+20,M.home],[M.home+200,M.length-80]]
// The obstacles turn as they swing from side to side.
export function hazard(stage,pivot,j,branch){
 const list=obstacle(stage,pivot,j,branch)
 stage.updates.push(t=>{const x=swingAt(j,t);for(const o of list)o.rotation.z=-x/o.userData.r})
}
function sites(){
 const list=plots(),spot=(id,s,side,e,r,dy=-1)=>{const p=beside(s,side,e);list.push({id,s,x:p.x,z:p.z,y:p.y+dy,r,yaw:p.yaw})}
 spot('tower',124,1,20,9,-1);list.at(-1).yaw=.5
 list.push({id:'statue',x:-121,z:322,y:62,r:17,yaw:.1})
 list.push({id:'west',x:RAIL.a[0]-9,z:RAIL.a[2]-1,y:RAIL.a[1]-6.5,r:17,soft:4})
 list.push({id:'east',x:RAIL.b[0]+8,z:RAIL.b[2]+1,y:RAIL.b[1]-6.5,r:17,soft:4})
 return list
}
let places
export function build(stage){
 places??=sites()
 const land=survey(places),stone=stoneMaterial(),r=random(2031),lamps=[]
 const matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0,side:T.DoubleSide});matte.name='Painted food'
 stage.matte=matte;stage.words=boards()
 sky(stage,{zenith:0x1590ad,high:0x45bcc2,horizon:0xffdf9f,ground:0xe79a5c,paint:paintSky,bottom:-4,top:30,repeat:4,turn:.3,center:[0,0,60]})
 eggSun(stage,{turn:.5,height:150,size:480,center:[0,0,60]})
 river(stage)
 buildLand(stage,land,stone);buildSlot(stage,land,stone,matte)
 buildBowl(stage,matte);railway(stage,matte)
 town(stage,places,land,lamps);crowd(stage,places,land);gorgeBridge(stage,land);trestle(stage,land)
 rocks(stage,land,stone,matte,r);vultures(stage);tumbleweeds(stage,land)
 shadows(stage)
 stage.root.userData.lanterns=lamps.slice(0,48)
 weather(stage,{count:150,size:.11,shape:new T.CircleGeometry(.5,5),colors:[0xffe2a8,0xffc877,0xfff3d0],box:[64,26,64],fall:.5,sway:3.4,opacity:.7})
}
// Broth with slow ribbons of oil. Patches of gold follow the current.
function river(stage){
 const o=water(stage,{y:BROTH,size:2000,center:[0,60],color:0xc8761c,roughness:.2,metalness:.15,tile:52,strength:.4}),m=o.material,clock={value:0}
 m.emissive.set(0x6b2c05);m.emissiveIntensity=.55
 m.customProgramCacheKey=()=>'broth river'
 m.onBeforeCompile=s=>{
  s.uniforms.brothTime=clock
  s.vertexShader='varying vec3 vBroth;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vBroth=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='uniform float brothTime;varying vec3 vBroth;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec2 p=vBroth.xz*.055+vec2(brothTime*.16,0.);
    for(int i=0;i<3;i++)p+=vec2(sin(p.y*1.7+brothTime*.3+float(i)*2.),cos(p.x*1.4-brothTime*.2+float(i)))*.6;
    float v=sin(p.x+p.y*.7);
    diffuseColor.rgb=mix(vec3(.42,.13,.015),vec3(.72,.33,.05),smoothstep(-.7,.5,v));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.66,.22),smoothstep(.72,.8,v)*.8);
    vec2 c=fract(vBroth.xz*.11+brothTime*vec2(.03,.0))-.5,id=floor(vBroth.xz*.11+brothTime*vec2(.03,.0));
    float h=fract(sin(dot(id,vec2(12.99,78.23)))*437.5),d=length(c-.22*vec2(h-.5,fract(h*7.)-.5)),e=.06+.2*fract(h*13.);
    diffuseColor.rgb+=vec3(.3,.2,.07)*step(.78,h)*smoothstep(e,e-.02,d)*(.35+smoothstep(e-.07,e-.03,d));}`)
 }
 stage.updates.push(t=>{clock.value=t})
}
function rocks(stage,land,stone,matte,r){
 const big=new Grove(stage,Batch,stone,{tile:290,name:'Buttes'}),dress=new Grove(stage,Batch,matte,{tile:290,name:'Butte toppings',cast:false}),far=new Grove(stage,Batch,stone,{tile:520,name:'Far buttes',cast:false}),farTop=new Grove(stage,Batch,matte,{tile:520,name:'Far toppings',cast:false})
 const plants=new Grove(stage,Batch,matte,{tile:190,name:'Chilli cacti'}),small=new Grove(stage,Batch,matte,{tile:150,name:'Undergrowth',cast:false}),stones=new Grove(stage,Batch,stone,{tile:190,name:'Boulders'}),taken=[]
 const line=[[RAIL.a[0],RAIL.a[2],RAIL.b[0],RAIL.b[2],14]]
 const open=(x,z,q)=>{
  for(const p of places)if(Math.hypot(x-p.x,z-p.z)<p.r+q)return false
  for(const [a,b,c,d,w] of line){const u=c-a,v=d-b,k=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);if(Math.hypot(a+u*k-x,b+v*k-z)<w+q)return false}
  if(Math.hypot(x-BOWL.x,z-BOWL.z)<BOWL.r+6+q)return false
  for(const [a,b,c] of taken)if((x-a)**2+(z-b)**2<(q+c)**2*.7)return false
  return true
 }
 const top=(into,x,y,z,s,k,yaw)=>{
  const kind=Math.floor(r()*7)
  // Far away only the simple caps are worth drawing.
  if(into===farTop){into.add(kind>4?shapes.eggcap:shapes.caps[kind%2],x,y,z,s*(kind>4?.8:1),yaw);return}
  if(kind<2)into.add(shapes.caps[kind],x,y,z,s,yaw)
  else if(kind<4)into.add(shapes.nests[kind-2],x,y,z,s*.95,yaw)
  else if(kind===4)into.add(shapes.eggcap,x,y-s*.1,z,s*.8,yaw)
  else into.add(shapes.ricecaps[kind-5],x,y,z,s*.92,yaw)
 }
 // dress a butte: table, tower or hoodoo, each with its own flat top.
 const butte=(x,z,kind,s,distant=false)=>{
  const set=[shapes.tables,shapes.towers,shapes.hoodoos][kind],rad=[15,8,2.6][kind]*s,tall=[26,37,11.6][kind]*s,y=land.y(x,z)-1
  if(!open(x,z,rad)||clearance(x,y-2,z,y+tall+6)<rad*1.25+2.4)return false
  taken.push([x,z,rad])
  const yaw=r()*6.28,hue=[0xffffff,0xffe3cc,0xf3cdb8][Math.floor(r()*3)]
  ;(distant?far:big).add(set[r()>.5?1:0],x,y,z,s,yaw,hue)
  top(distant?farTop:dress,x,y+tall,z,[10.6,4.9,1.5][kind]*s,kind,yaw)
  return true
 }
 // Famous rocks near the road, placed by hand.
 for(const [s,d,e,k,z] of [[M.rise+34,-1,34,1,1],[M.rise+92,1,22,2,1.7],[M.rise+120,-1,26,0,.8],[M.rise+196,-1,24,1,.95],[M.exit+22,-1,26,0,.9],[M.exit-24,1,20,2,1.6],[M.fork+70,-1,15,2,1.5],[M.fork+120,-1,19,1,.7],[M.fork+214,-1,17,2,1.9],[M.fork+262,-1,26,0,.7],[M.join+20,-1,20,1,.85],[M.out+36,-1,22,1,.9],[M.out+100,-1,24,0,.9],[M.out+150,-1,20,2,1.8],[M.out+196,-1,26,1,1],[M.bowl+80,1,22,1,.8],[M.bowl+140,1,26,0,1],[M.bowl+196,1,18,2,1.7],[M.home+66,-1,24,1,.9],[M.home+168,-1,22,2,1.8],[M.home+190,1,24,0,.75],[M.home+262,1,24,1,.9],[M.home+300,1,18,2,1.7],[M.home+336,1,26,0,.9],[M.home+96,1,22,1,.7]]){const q=beside(s,d,e);butte(q.x,q.z,k,z)}
 for(let i=0,n=0;i<1500&&n<34;i++){const x=-280+r()*560,z=-290+r()*740,k=r()<.45?0:r()<.65?1:2;if(stream(x,z)>30&&land.up(x,z)>.9&&butte(x,z,k,k===2?1.3+r():.7+r()*.6))n++}
 for(let i=0,n=0;i<900&&n<64;i++){const a=r()*6.283,d=300+r()*360,x=Math.cos(a)*d,z=Math.sin(a)*d+70;if(stream(x,z)>34&&land.edge(x,z)>60&&butte(x,z,r()<.7?0:1,1.1+r()*1.5,true))n++}
 // Naruto boulders and meatballs have rolled down from the cliffs.
 const loose=(x,z,s,kind)=>{const y=land.y(x,z);if(land.up(x,z)<.72||!open(x,z,s)||clearance(x,y,z,y+s*2)<s*1.25+1.3)return;taken.push([x,z,s]);if(kind<2)small.add(shapes.naruto[kind],x,y-.3,z,s,r()*6);else if(kind===2)small.add(shapes.meatball,x,y-.3,z,s*.9,r()*6);else stones.add(shapes.boulders[kind%2],x,y-.3,z,s,r()*6)}
 for(let s=6;s<M.length;s+=8.5)for(const d of [-1,1]){if(isBridge(s)||s>M.fork&&s<M.join&&d>0)continue;const q=beside(s+r()*7,d,5+r()*r()*20);loose(q.x,q.z,1.1+r()*r()*3.2,Math.floor(r()*7))}
 // Chilli cacti: thick on the pass and the flats, thin elsewhere.
 for(let s=0;s<M.length;s+=3.3)for(const d of [-1,1]){
  if(isBridge(s)||s>M.fork&&s<M.join&&d>0)continue
  const hot=s>M.rise-10&&s<M.exit||s>M.home+20&&s<M.length-80
  if(r()<(hot?.42:.8))continue
  const q=beside(s+r()*3,d,4.6+r()*r()*32),y=land.y(q.x,q.z),k=.8+r()*.75
  if(land.up(q.x,q.z)<.84||!open(q.x,q.z,2*k)||clearance(q.x,y,q.z,y+8*k)<2.9*k+1.3)continue
  taken.push([q.x,q.z,1.8*k]);plants.add(shapes.cacti[r()>.5?1:0],q.x,y-.2,q.z,k,r()*6.28)
 }
 for(let i=0;i<330;i++){const x=-260+r()*520,z=-260+r()*660,y=land.y(x,z);if(y>6&&land.up(x,z)>.9&&open(x,z,2)&&clearance(x,y,z,y+8)>6)plants.add(shapes.cacti[i%2],x,y-.2,z,.8+r()*.8,r()*6.28)}
 // Spring onions, little chilli bushes, pebbles and prawn tails on the kerb.
 for(let s=3;s<M.length;s+=3.1)for(const d of [-1,1]){
  if(isBridge(s)||s>M.fork+40&&s<M.join-40&&d>0)continue
  const q=beside(s+r()*2,d,3.6+r()*9),y=land.y(q.x,q.z),k=r()
  if(land.up(q.x,q.z)<.75||!open(q.x,q.z,.8)||clearance(q.x,y,q.z,y+2)<1.7)continue
  if(k<.5)small.add(shapes.scallion,q.x,y-.1,q.z,.9+r()*.9,r()*6)
  else if(k<.68)small.add(shapes.pepperBush,q.x,y-.1,q.z,1.1+r()*.9,r()*6)
  else if(k<.95)stones.add(shapes.boulders[k<.8?0:1],q.x,y-.25,q.z,.5+r()*.8,r()*6)
  else small.add(shapes.skull,q.x,y,q.z,1.2,r()*6)
 }
 big.finish();dress.finish();far.finish();farTop.finish()
 for(const o of plants.finish())near(stage,o,150)
 for(const o of stones.finish())near(stage,o,110)
 for(const o of small.finish())near(stage,o,70)
}
// The sun camera covers the whole canyon, but only things near a player cast.
function shadows(stage,range=45){
 const list=[],seen=new Map();let now=0
 stage.root.traverse(o=>{
  if(!o.isMesh||!o.castShadow||o.name==='Canyon'||o.isInstancedMesh||o.userData.course&&!['Edge carpentry','Main conveyor','Short cut'].includes(o.name))return
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
  if(o.matrixAutoUpdate)o.updateMatrix()
  const s=o.geometry.boundingSphere,k=o.matrix.getMaxScaleOnAxis()
  list.push([o,s.center.clone().applyMatrix4(o.matrix),s.radius*k+range])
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
 ['Noodle town','Sundown at the noodle bar. Be first out of town.',(at,M,d)=>({eye:at(-39+d*1.1,-2.6+2.8*d,12.8+d*.7),target:at(-11,0,.09),angle:48})],
 ['Slot canyon','The short cut is narrow. Dodge the rolling naruto.',(at,M,d)=>({eye:at(M.fork+62,-.4+d*2.6,6.6+d,true),target:at(M.fork+118,0,2.6,true),angle:56})],
 ['Broth gorge','Two ramps in a row. Press Roll Check in the air.',(at,M,d)=>({eye:at(M.leap+26,31+d*3,19+d*2),target:at(M.leap+122,-4,-3),angle:60})],
 ['Mine cart hills','Race the mine carts over the crests.',(at,M,d)=>({eye:at(M.mine+18,-20+d*4,18),target:at(M.mine+130,2,2),angle:56})],
 ['The big bowl','Drift the whole rim for one huge boost.',(at,M,d)=>({eye:at(M.bowl-70+d*6,-6,30),target:at(M.bowl+128,0,-6),angle:60})]
]
