// The grand bath house, its little inns, the turquoise pools and the bathers.
import * as T from '../vendor/three.module.js'
import {Batch,cream,red,brass,ink} from '../sky-paint.js'
import {smooth} from '../sky-track.js'
import {cracks,clock,beside,random} from './onsen-land.js'
import {shapes,card,roof,inn,toro,torii,paperLantern} from './peak-toys.js'
const {sin,cos,abs,PI,max,hypot}=Math,{orb,wheel,ring}=shapes
const lacquer=0xb32a2c,timber=0x3a2426,beam=0x5d3528,tile=0x21424a,tile2=0x3a2440,wall=0xf0d2a0,warm=0xffc05c,bright=0xffe3a0,stone=0x4a4454
const low=new T.SphereGeometry(1,7,5),mid=new T.SphereGeometry(1,10,7),drum=new T.CylinderGeometry(1,1,1,12)
export const toWorld=(p,x,y,z)=>[p.x+x*cos(p.yaw)+z*sin(p.yaw),p.y+y,p.z+z*cos(p.yaw)-x*sin(p.yaw)]
// One storey: posts, glowing paper windows and a red veranda.
function storey(b,lit,w,d,y,h,{rail=true,dim=0}={}){
 b.box(wall,0,y+h/2,0,w*2,h,d*2)
 const side=(long,deep,turn)=>{
  const put=(k,c,u,v,o,a,e,t)=>k.box(c,...(turn?[o,v,u]:[u,v,o]),...(turn?[t,e,a]:[a,e,t]))
  for(const s of [-1,1]){
   const n=Math.max(3,Math.round(long/2.6))
   put(b,timber,0,y+.35,s*(deep+.1),long*2+.6,.8,.4);put(b,timber,0,y+h-.5,s*(deep+.1),long*2+.6,1,.5)
   for(let i=0;i<=n;i++)put(b,lacquer,(i/n*2-1)*long,y+h/2,s*(deep+.16),.62,h,.62)
   for(let i=0;i<n;i++){
    const u=((i+.5)/n*2-1)*long,e=long*2/n-1
    put(lit,(i+dim)%5===3?0xff9a48:(i+dim)%3?warm:bright,u,y+h*.48,s*(deep+.08),e,h*.6,.2)
    for(const q of [-.25,.25])put(b,timber,u+q*e,y+h*.48,s*(deep+.2),.13,h*.6,.1)
    put(b,timber,u,y+h*.56,s*(deep+.2),e,.13,.1)
   }
   if(rail){
    put(b,beam,0,y-.1,s*(deep+1.5),long*2+5,.4,3);put(b,lacquer,0,y+1.9,s*(deep+2.8),long*2+5.6,.3,.3);put(b,lacquer,0,y+1,s*(deep+2.8),long*2+5.6,.2,.2)
    for(let i=0;i<=n*2;i++)put(b,lacquer,(i/n-1)*(long+2.7),y+1,s*(deep+2.8),.26,2,.26)
   }
  }
 }
 side(w,d,false);side(d,w,true)
}
// Curved front gable which breaks out of a roof.
function gable(b,lit,x,y,z,w,h){
 const n=10,f=u=>h*(1-abs(u)**1.5)+.9*abs(u)**5
 for(let i=0;i<n;i++){
  const u=i/n*2-1,v=(i+1)/n*2-1,A=[x+u*w,y+f(u)],B=[x+v*w,y+f(v)]
  b.quad(tile,[...A,z-7],[...B,z-7],[...B,z],[...A,z]);b.quad(brass,[A[0],A[1]-.75,z+.05],[B[0],B[1]-.75,z+.05],[...B,z+.05],[...A,z+.05])
  b.quad(lacquer,[x+u*w*.84,y+.1,z-1.2],[x+v*w*.84,y+.1,z-1.2],[x+v*w*.84,y+max(.1,f(v)-.9),z-1.2],[x+u*w*.84,y+max(.1,f(u)-.9),z-1.2])
 }
 lit.mesh(wheel,0xffcf70,x,y+h*.42,z-1,h*.27,.3,h*.27,PI/2);b.mesh(ring,brass,x,y+h*.42,z-.9,h*.29,h*.29,2)
}
function bathHouse(stage,p,lamps,puffs){
 const b=new Batch(stage.root,stage.toy).origin(p.x,p.y,p.z,p.yaw),lit=new Batch(stage.root,stage.glow).origin(p.x,p.y,p.z,p.yaw),text=new Batch(stage.root,stage.words).origin(p.x,p.y,p.z,p.yaw)
 // Lava stone plinth with a broad stair.
 b.box(stone,0,-2,0,54,9,37);b.box(0x67607a,0,2.7,0,55,.7,38)
 for(let i=0;i<9;i++)for(const s of [-1,1])b.box(i%2?0x5c5568:0x3e394a,-24+i*6,-.5,s*18.6,5.4,3.6,.5)
 for(let i=0;i<5;i++)b.box(0x7c7489,0,2.5-i*.9,19.6+i*1.5,15,.9,1.8)
 storey(b,lit,22,13.5,3,8.4,{rail:false});roof(b,tile,27,18.4,11,4.6,{top:.66,lift:2.6,trim:lacquer,ridge:false})
 storey(b,lit,17,10.4,15.2,7,{dim:1});roof(b,tile2,21.6,15,21.8,4.2,{top:.62,lift:2.4,trim:lacquer,ridge:false})
 storey(b,lit,12,7.8,25.6,6.4,{dim:2});roof(b,tile,16.2,12,31.6,4,{top:.56,lift:2.2,trim:lacquer,ridge:false})
 storey(b,lit,7,5,35.2,6,{dim:3});roof(b,tile2,10.6,8.6,40.8,6.4,{top:.1,lift:2.2,trim:lacquer})
 for(const s of [-1,1]){b.mesh(orb,brass,s*5.2,49,0,.9,1.7,.9);b.rod(brass,[s*5.2,49,0],[s*7,52,0],.35,true)}
 gable(b,lit,0,13,18.6,9.5,5.4);gable(b,lit,0,23.2,14.6,6.6,4)
 // Entrance: the bath house curtain with its steaming sign.
 b.box(timber,0,7,13.9,15.5,7.6,.8);lit.box(0xffa94a,0,6.6,14.3,13,6.6,.3);b.box(beam,0,10.6,16.6,17,.7,.7)
 for(const x of [-7.8,7.8])b.cyl(lacquer,x,6.7,16.6,.7,8)
 for(let i=0;i<5;i++){b.box(i%2?0x1f5f86:0x17456b,-6+i*3,8.6,16.7,2.8,3.7,.16)}
 card(text,2,0,8.6,16.95,3.4)
 b.box(timber,0,20.1,17.6,13,3.6,.6);card(text,1,0,20.1,18,12,3.2)
 // Wings with their own tubs, and two tall chimneys.
 for(const s of [-1,1]){
  const k=b.base.clone();for(const q of [b,lit])q.origin(...toWorld(p,s*29,0,-3),p.yaw)
  b.box(stone,0,-2,0,18,8,20);storey(b,lit,7,8,2,6.6,{rail:false,dim:s+2});roof(b,tile2,10.4,11.4,8.4,5.2,{top:.14,lift:1.8,trim:lacquer})
  for(const q of [b,lit])q.base.copy(k)
  b.cyl(0x6a5a62,s*15.5,31,-11.5,1.5,36);for(let i=0;i<3;i++)b.cyl(i%2?cream:lacquer,s*15.5,44+i*1.8,-11.5,1.75,1.8);puffs.push([...toWorld(p,s*15.5,50,-11.5),9,26,0xd8c8d8])
  for(let i=0;i<4;i++){const z=toWorld(p,s*(6.5+i*5),9.2,19.6);paperLantern(...[b,lit].map(q=>q.origin(0,0,0)),...z,1.25,.9);lamps.push([...z,7,0xff8a3c]);for(const q of [b,lit])q.base.copy(k)}
  const a=toWorld(p,s*11,0,27);for(const q of [b,lit]){q.origin(...a,p.yaw);q.base.scale(new T.Vector3(1.7,1.7,1.7))}
  toro(b,lit);for(const q of [b,lit])q.base.copy(k);lamps.push([a[0],a[1]+6.5,a[2],9,0xffb45a])
 }
 lamps.push([...toWorld(p,0,7,19),24,0xff9a40],[...toWorld(p,0,29,10),34,0xff8a3a])
 b.finish('Bath house');lit.finish('Bath house windows',false);text.finish('Bath house signs',false)
}
// Milky blue water, shallow and pale at the rim. One mesh for all pools.
function water(stage,pools){
 const p=[],c=[],ix=[],deep=new T.Color(0x0796ad),mid=new T.Color(0x16c5cb),pale=new T.Color(0x8df2e4)
 for(const q of pools){
  const n=32,base=p.length/3;p.push(q.x,q.y,q.z);c.push(deep.r,deep.g,deep.b)
  for(const [k,col] of [[.55,mid],[.84,mid],[1,pale]])for(let i=0;i<n;i++){const a=i/n*PI*2,e=rim(q,a)*k;p.push(q.x+cos(a)*e,q.y,q.z+sin(a)*e);c.push(col.r,col.g,col.b)}
  for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(base,base+1+j,base+1+i);for(const o of [0,n])ix.push(base+1+o+i,base+1+o+j,base+1+o+n+i,base+1+o+j,base+1+o+n+j,base+1+o+n+i)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeBoundingSphere()
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.16,metalness:.05});m.name='Spa water';m.userData.keepShader=true
 m.customProgramCacheKey=()=>'onsen water'
 m.onBeforeCompile=s=>{
  s.uniforms.spots={value:cracks()};s.uniforms.lavaTime=clock
  s.vertexShader='varying vec3 vPool;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPool=position;')
  s.fragmentShader='uniform sampler2D spots;uniform float lavaTime;varying vec3 vPool;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {vec2 q=vPool.xz*.045;vec4 a=texture2D(spots,q+lavaTime*vec2(.006,.004)),b=texture2D(spots,q*1.7-lavaTime*vec2(.005,.007));
   float web=1.-smoothstep(.02,.16,min(a.g,b.g));totalEmissiveRadiance+=diffuseColor.rgb*(.42+.2*a.r)+vec3(.3,.62,.56)*web*.5;}`)
 }
 const o=new T.Mesh(g,m);o.name='Spa pools';o.receiveShadow=true;o.matrixAutoUpdate=false;stage.root.add(o)
}
const rim=(q,a)=>q.r*(1+.07*sin(3*a+q.x)+.05*sin(5*a+q.z))
// A bather: rice, topping, a blissful face and a folded towel.
const toppings=[0xff7a4a,0xff5660,0xffc63a,0xf7efe6,0xff8c5c,0x9fd06a]
function bather(b,x,y,z,s,yaw,kind){
 const k=b.base.clone();b.base.multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),new T.Vector3(s,s,s)))
 if(kind%4===3){
  // A maki roll, upright and wrapped to the chin.
  b.mesh(drum,0x1f3d36,0,.9,0,1.5,2.6,1.5);b.mesh(drum,0xfff8ea,0,2.2,0,1.36,.2,1.36);b.mesh(drum,toppings[kind%6],0,2.3,0,.6,.16,.6);b.mesh(mid,0xfff8ea,0,1.25,1.05,1.05,.85,.62)
 }else{
  b.mesh(mid,0xfff8ea,0,.9,0,1.5,1.55,1.2);b.mesh(mid,toppings[kind%6],0,2.2,-.05,1.75,.62,1.35)
  if(kind%4<2)for(const i of [-1,0,1])b.mesh(low,0xffd9c0,i*.85,2.68,0,.12,.14,1.05)
  else b.box(0x1f3d36,0,2.1,0,.7,1.5,2.75)
 }
 const f=kind%4===3?1.64:1.16,e=kind%4===3?1.3:1.1
 for(const d of [-1,1]){for(let i=0;i<4;i++){const a=i/3*PI;b.mesh(low,0x2b1a20,d*.5+cos(a)*.2,e+sin(a)*.16,f,.075,.08,.06)}b.mesh(low,0xff9aa0,d*.86,e-.28,f-.12,.2,.13,.1);b.mesh(low,0xfff8ea,d*1.45,.5,.55,.36,.36,.4)}
 b.mesh(low,0xa8343c,0,e-.34,f+.02,.16,.13,.06)
 b.box(0xffffff,0,2.95,0,1.7,.34,1.2,0,.12);b.box(0xf1f5ff,.04,3.25,0,1.6,.3,1.1,0,.12);b.box([0x1fb5b8,0xe8453c,0x6a5ad0][kind%3],.45,3.1,0,.26,.68,1.24,0,.12)
 b.base.copy(k)
}
export function duck(b,x,y,z,s,yaw=0){
 const k=b.base.clone();b.base.multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)).scale(new T.Vector3(s,s,s))
 b.mesh(mid,0xffca2a,0,.9,0,1.5,1.1,1.95);b.mesh(mid,0xffca2a,0,1.5,-1.6,.6,.6,.8,-.5);b.mesh(mid,0xffd84a,0,2.4,.95,1.05,1,1);b.mesh(low,0xff7a2a,0,2.25,2,.62,.22,.55)
 for(const d of [-1,1]){b.mesh(mid,0xf5b41c,d*1.35,1.1,-.1,.3,.65,1.1);b.mesh(low,0x1b1620,d*.48,2.7,1.72,.16,.2,.12);b.mesh(low,0xffffff,d*.52,2.78,1.82,.06,.06,.06)}
 b.base.copy(k)
}
function bucket(b,x,y,z,s){b.cyl(0xd9a566,x,y+.8*s,z,1.1*s,1.6*s);b.cyl(0x3a2426,x,y+.5*s,z,1.14*s,.16*s);b.cyl(0x3a2426,x,y+1.25*s,z,1.14*s,.16*s);b.cyl(0x8df2e4,x,y+1.58*s,z,.95*s,.1*s)}
function poolside(stage,list,lamps,puffs,rocks,boulder){
 const r=random(61),b=new Batch(stage.root,stage.matte),lit=new Batch(stage.root,stage.glow)
 water(stage,list)
 for(const q of list){
  const front=Math.atan2(q.look[1]-q.z,q.look[0]-q.x),n=Math.round(q.r*2)
  for(let i=0;i<n;i++){
   const a=i/n*PI*2,near=cos(a-front)>.25,s=near?.7+r()*.6:1.5+r()*1.9,e=rim(q,a)+.5
   rocks.add(boulder,q.x+cos(a)*e,q.y-.5,q.z+sin(a)*e,s,r()*6,[0x6d647a,0x585166,0x7f7488][i%3])
  }
  for(const c of [b,lit])c.origin(q.x,q.y,q.z,PI/2-front)
  // Guests lean on the far rim and watch the race.
  const guests=Math.round(q.r/2.6)
  for(let i=0;i<guests;i++){const a=(i+.5)/guests*2-1,x=a*q.r*.72,z=-q.r*(.5-.38*a*a)+r()*2.5;bather(b,x,-.9,z,(q.big||1.5)*(.85+r()*.35),-a*.5,i+q.n)}
  duck(b,q.r*.34,-.35,q.r*.36,1.15,2.2+q.n);bucket(b,-q.r*.5,-.3,q.r*.3,1)
  // A bamboo spout and a lantern on the tall side.
  const x=-q.r*.55,z=-q.r*.92;b.rod(0xa9b85a,[x,4.2,z-2],[x,3.2,z+2.6],.45);b.cyl(0x8a9a48,x,1.8,z-1.2,.5,5);lit.rod(0xaef6ea,[x,3.1,z+2.6],[x,0,z+3.1],.4)
  const k=b.base.clone();for(const c of [b,lit]){c.origin(...toWorld({...q,yaw:PI/2-front},q.r*.72,.6,-q.r*.86),0);c.base.scale(new T.Vector3(1.35,1.35,1.35))}
  toro(b,lit);lamps.push([...toWorld({...q,yaw:PI/2-front},q.r*.72,5.6,-q.r*.86),8,0xffb45a]);b.base.copy(k)
  for(let i=0;i<4;i++){const a=r()*6.28,e=q.r*.75*Math.sqrt(r());puffs.push([q.x+cos(a)*e,q.y,q.z+sin(a)*e,5+r()*5,13,0xcdebf0])}
 }
 b.finish('Bathing sushi',false);lit.finish('Pool lights',false)
}
export function spa(stage,by,pools,lamps,puffs,rocks,boulder,track){
 bathHouse(stage,by.house,lamps,puffs)
 const styles=[[{w:10,d:7,floors:3,word:0,roofs:tile},.3],[{w:8,d:6,floors:2,word:10,roofs:tile2},.2],[{w:9,d:6.5,floors:2,word:14,roofs:tile},-.3],[{w:8,d:6,floors:2,word:15,roofs:tile2},.25],[{w:7.5,d:6,floors:2,word:11,roofs:tile},-.2],[{w:8.5,d:6.5,floors:2,word:0,roofs:tile2},.2]]
 const parts=[stage.toy,stage.glow,stage.words].map(m=>new Batch(stage.root,m))
 styles.forEach(([o,turn],i)=>{
  const p=by['inn'+i];if(!p)return
  const q={...p,yaw:Math.atan2(p.look[0]-p.x,p.look[1]-p.z)+turn};for(const c of parts)c.origin(q.x,q.y,q.z,q.yaw)
  inn(...parts,o)
  for(const s of [-1,1]){const z=toWorld(q,s*3.4,4.7,o.d+1.4);for(const c of parts)c.origin();paperLantern(parts[0],parts[1],...z,.95);lamps.push([...z,6,0xff8a3c])}
 })
 parts.forEach((c,k)=>c.finish(['Spa inns','Spa inn windows','Spa inn signs'][k],!k))
 poolside(stage,pools,lamps,puffs,rocks,boulder)
 // Lantern posts along the start and the spa road, close enough to light both edges.
 const b=new Batch(stage.root,stage.toy),lit=new Batch(stage.root,stage.glow)
 for(const [s,side] of track){
  const e=beside(s,side,0).p,q=beside(s,side,5+10*abs(e.ly)+3*max(0,abs(e.kl)*40-.4));b.origin(q.x,q.y-2.4,q.z,q.yaw+(side>0?0:PI));lit.base.copy(b.base)
  b.box(timber,0,5,0,.55,10.6,.55);b.box(lacquer,1.2,9.7,0,3.4,.4,.5);b.box(stone,0,.2,0,1.3,1.6,1.3)
  const z=toWorld({...q,y:q.y-2.4,yaw:q.yaw+(side>0?0:PI)},2.3,7.5,0);b.origin();lit.origin();paperLantern(b,lit,...z,1.15,.6);lamps.push([...z,6.5,0xff7a34])
 }
 b.finish('Lantern posts',false);lit.finish('Paper lanterns',false)
}
// Black and red gates lead the way to the fork.
export function gates(stage,list,track){
 const b=new Batch(stage.root,stage.toy);for(const s of list){b.at(track(s),0,-2.4,0);torii(b,track(s).w+2.4,15.6,{color:lacquer,r:.75})}b.finish('Spa gates')
}
