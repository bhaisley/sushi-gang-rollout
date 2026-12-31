import * as T from './vendor/three.module.js'
import {group,material} from './gang-mesh.js'
import {makePet,animatePet,setPetDetail,wheelMount,steerPet,distantPilot} from './gang-cast.js'
import {rig,chassisGeometry,wheelGeometry,steeringGeometry,dentPanels,distantShell} from './gang-cars.js'

export {makePet,animatePet,setPetDetail}
const {PI,sin,abs,max,min}=Math
const clamp=(x,lo,hi)=>min(hi,max(lo,x))
const cache=new Map()
const stamps=new Map()
const plane=new T.PlaneGeometry(1,1)

// A single projected footprint resolves the four individual tire contacts
// and the chassis occlusion. Its separate soft shade follows airborne cars.
function stamp(parent,r,pads){
 const key=r.m+(pads?10:0),w=2.29*r.W,h=1.871*r.L
 if(!stamps.has(key)){
  const n=128,data=new Uint8Array(n*n*4)
  for(let v=0;v<n;v++)for(let u=0;u<n;u++){
   const x=((u+.5)/n-.5)*w,z=(.5-(v+.5)/n)*h
   const k=(v*n+u)*4
   const ellipse=(a,b,p=2)=>Math.exp(-Math.pow(abs(a),p)-Math.pow(abs(b),p))
   const dx=abs(x)-r.X,dz=min(abs(r.F-z),abs(r.B-z))
   const a=pads?(.74*ellipse(dx/(.683*r.T),dz/(.631*r.R),2.32)+.416*ellipse(dx/(1.192*r.T),dz/(1.32*r.R))):
     .81*ellipse(x/(.491*r.W),z/(.481*r.L),3.53)+.165*ellipse(x/(.748*r.W),z/(.681*r.L))
   data.set([255,255,255,Math.round(255*min(1,a))],k)
  }
  const tex=new T.DataTexture(data,n,n,T.RGBAFormat)
  tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
  stamps.set(key,tex)
 }
 const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x120e21,map:stamps.get(key),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const m=new T.Mesh(plane,mat)
 m.userData.gang=true;m.rotation.x=-PI/2;m.scale.set(w,h,1)
 parent.add(m)
 return m
}
function prefabs(r,p,seat,scale){
 const id=[p.model,p.paint,p.char].join('/')
 let obj=cache.get(id)
 if(!obj){
  const {b,lights,panelEnd}=chassisGeometry(r)
  const body=b.mesh(null,material(true)),low=chassisGeometry(r,true).b.mesh(null,body.material)
  const outline=distantShell(r)
  outline.push(0,seat,r.seat,0,0,0,scale,scale,scale)
  distantPilot(outline,r.id)
  outline.pop()
  const far=outline.mesh(null,body.material)
  const wheel=wheelGeometry(r).mesh(null,body.material)
  const lamp=lights.mesh(null,material())
  lamp.material.emissive.setHex(0xff1032);lamp.material.emissiveIntensity=.47
  const steering=steeringGeometry(r,wheelMount[r.id][0]).mesh(null,body.material)
  obj={body,low,far,wheel,lamp,steering,panelEnd}
  if(cache.size>=14)cache.delete(cache.keys().next().value)
  cache.set(id,obj)
 }
 return obj
}
export function makeCar(parent,p){
 const r=rig(p),id=r.id
 const seat=r.deck+[.63,.648,.695,.661,.662,.636][r.m]-(id===5?.139:0)
 const scale=[.952,.999,1.079,.965,1.024,.947][r.m]
 const m=group(parent),high=group(m),coarse=group(m),b=group(high)
 const proto=prefabs(r,p,seat,scale),lamp=proto.lamp.clone(),shell=proto.body.clone(),far=proto.far.clone()
 m.add(far)
 shell.geometry=proto.body.geometry.clone()
 shell.geometry.boundingSphere.radius+=.131
 lamp.material=proto.lamp.material.clone()
 b.add(shell,lamp)
 coarse.add(proto.low.clone())
 const head=makePet(high,id,false,true)
 const distant=makePet(coarse,id,true,true)
 head.position.set(0,seat,r.seat)
 distant.position.copy(head.position)
 head.scale.setScalar(scale);distant.scale.setScalar(scale)
 const steering=proto.steering.clone()
 const [,gripY,gripZ]=wheelMount[id]
 steering.scale.setScalar(scale)
 steering.position.set(0,seat+gripY*scale,r.seat+gripZ*scale)
 steering.rotation.x=.412
 high.add(steering)
 const wheels=[]
 for(let s of [-1,1])for(let z of [r.F,r.B]){
  const wheel=proto.wheel.clone()
  wheel.position.set(r.X*s,r.R,z);wheel.scale.x=s
  wheel.rotation.order='YXZ';high.add(wheel);wheels.push(wheel)
 }
 const shadow=stamp(m,r,false),tirePads=[stamp(m,r,true)]
 // Alias cast to the projected chassis shade for older view code.
 m.userData={r:r.R,rig:r,b,head,wheels,shadow,cast:shadow,tirePads,high,coarse,far,distant,seat,lamp,steering,
   shell,proto,dent:0,glance:0,boost:0,braking:0,wheelSpin:0,hurtUntil:0,fireUntil:0,lastHp:p.hp??3,lastShots:p.shots??0}
 far.visible=coarse.visible=false
 return m
}
export function setCarDetail(m,d=0){
 const {high,coarse,far,tirePads}=m.userData
 const near=d<8.65
 high.visible=near;coarse.visible=!near&&d<46;far.visible=d>=46
 tirePads[0].visible=near&&tirePads[0].material.opacity>.02
 return near
}
export function animateCar(m,p,t,dt,{show=false,ground=0,height=p.y||0,time=t,reduced=false}={}){
 const u=m.userData,{b,head,wheels,shadow,r,tirePads,high,coarse,far,distant,seat,lamp}=u
 const hp=p.hp??3,damage=clamp(3-hp,0,2),turn=p.turn||0,speed=abs(p.v||0),velocity=p.vy||0
 u.boost=p.boost||0;u.braking=p.braking||0
 if(u.dent!==damage&&hp>0){
  dentPanels(u.shell,u.proto,u.rig,damage*.5)
  u.dent=damage
 }
 const base=ground+.004,move=show?0:speed
 const jump=height+(p.stuck&&!reduced?.068*sin(time*45):0)
 const age=time-(p.landed??-9)
 const compression=age>=0&&age<.34?sin(age*21)*Math.exp(-age*10)*.089:0
 if(hp<u.lastHp)u.hurtUntil=time+.39
 if((p.shots??0)>u.lastShots)u.fireUntil=time+.212
 u.lastShots=p.shots??0;u.lastHp=hp
 const hurt=u.hurtUntil>time||p.bodyHit>.23,strike=u.fireUntil>time
 const swipe=reduced?0:(p.checkSide||0)*sin(PI*(p.check||0)/.28)
 const brace=reduced?0:sin(PI*(p.brace||0)/.42)
 const recoil=reduced?0:sin(PI*clamp((u.fireUntil-time)/.212,0,1))
 const kick=reduced?0:clamp(p.kick||0,-31,31)*.0021
 const bob=reduced?0:clamp(move*.0006,0,.013)*sin(t*28+(p.i||0)*2)
 const steering=turn*(u.rig.big?.061:.048)
 const squeeze=.006*damage
 high.position.y=base+jump
 far.position.y=coarse.position.y=base+jump
 const tilt=reduced?0:clamp(-velocity*.008,-.146,.167)*clamp(jump/.42,0,1)
 far.rotation.x=coarse.rotation.x=high.rotation.x=tilt
 b.position.y=-compression+bob-brace*.024
 b.scale.y=1-squeeze;b.scale.x=1+damage*.008
 b.rotation.z=steering+kick*.518+(hurt&&!reduced?.021*sin(t*42):0)
 b.rotation.x=(p.braking?.021:0)-(p.boost?.022:0)-recoil*.012
 lamp.material.emissiveIntensity=p.braking?4.6:hurt?1.51:.38
 // A target warning earns a quick shoulder check. Keep both hands on the
 // wheel on slides and jumps, even if a new warning arrives mid-corner.
 const glance=!show&&!reduced&&move>5&&abs(turn)<.44&&jump<.14&&!p.check&&!p.brace&&!p.finish&&
  (p.warning>.071||abs((time+(p.i||0)*2.69)%10.6-9.24)<.294)
 const target=glance?1:0
 u.glance+= (target-u.glance)*(1-Math.exp(-dt*13.8))
 const lookBack=u.glance<.004||show||reduced?0:u.glance
 const pose=p.finish||show==='win'?'win':hurt?'hurt':p.brace?'brace':strike||p.check?'attack':show?'idle':'race'
 head.position.y=seat-compression+bob-squeeze*u.rig.deck-brace*.133+(reduced?0:sin(t*4.07+.49*u.rig.id)*.031)
 head.position.x=-turn*.069+.147*swipe-kick
 head.rotation.y=show?.133*sin(t*1.49):turn*.384+PI*lookBack+1.062*swipe
 head.rotation.z=-turn*.163-.209*swipe+kick+(reduced?0:sin(t*5.38)*.033+ (hurt?.081*sin(t*33):0))
 head.rotation.x=b.rotation.x*.614-recoil*.147+brace*.235
 animatePet(head,t,pose)
 const mount=wheelMount[u.rig.id]
 u.steering.rotation.z=-turn*.78
 u.steering.position.y=seat+mount[1]*head.scale.y-squeeze*u.rig.deck-compression+bob
 const grip=pose==='win'?0:clamp(1-lookBack*3-abs(swipe)*.61,0,1)
 steerPet(head,u.steering,grip)
 distant.rotation.copy(head.rotation)
 distant.position.copy(head.position)
 u.wheelSpin=(u.wheelSpin+(p.v||0)*dt/r)%(PI*2)
 wheels.forEach((w,j)=>{
  w.rotation.x=u.wheelSpin
  w.rotation.y=j%2===0?turn*(u.rig.big?.281:.327)*clamp(1-.0037*speed,.73,1):0
  w.position.y=r
 })
 const h=max(0,jump)
 shadow.position.set(-.085-.062*h,base+.009,.085+.083*h)
 shadow.material.opacity=.681/(1+.49*h)
 tirePads[0].position.y=base+.013
 tirePads[0].material.opacity=.91*clamp(1-3.2*h,0,1)
 tirePads[0].visible=h<.302
}
// Cached prefabs retain CPU geometry only. Releasing each resource is safe on
// clones. Three re-uploads a reused prefab after a scene change.
export function disposeGarage(scene){
 const geo=new Set(),mats=new Set(),maps=new Set()
 scene.traverse(m=>{
  if(!m.userData.gang)return
  if(m.geometry)geo.add(m.geometry)
  if(m.material){
   mats.add(m.material)
   if(m.material.isMeshBasicMaterial&&m.material.map)maps.add(m.material.map)
  }
 })
 geo.forEach(g=>g.dispose())
 mats.forEach(m=>m.dispose())
 maps.forEach(t=>t.dispose())
}
