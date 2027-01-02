import * as T from './vendor/three.module.js'
import {group,material} from './gang-mesh.js'
import {makePet,animatePet,setPetDetail,wheelMount,steerPet,distantPilot} from './gang-cast.js'
import {rig,chassisGeometry,wheelGeometry,steeringGeometry,aerialGeometry,dentPanels,distantShell} from './gang-cars.js'
import {signature,perform} from './gang-action.js'

export {makePet,animatePet,setPetDetail}
const {PI,sin,abs,max,min}=Math
const clamp=(x,lo,hi)=>min(hi,max(lo,x))
function ramp(x){x=clamp(x,0,1);return x*x*(3-2*x)}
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
  const body=b.mesh(null,material(true)),medium=chassisGeometry(r,true)
  const [radius,y,z]=wheelMount[r.id]
  medium.b.push(0,seat+y*scale,r.pilotZ+z*scale,.329,0,0,scale,scale,scale)
   .arc(0,0,0,radius,.037,0x171525,undefined,.958*PI,2.042*PI,11).pop()
  const low=medium.b.mesh(null,body.material)
  const outline=distantShell(r)
  outline.push(0,seat,r.pilotZ,0,0,0,scale,scale,scale)
  distantPilot(outline,r.id)
  outline.pop()
  const far=outline.mesh(null,body.material)
  const tire=wheelGeometry(r),wheel=tire.mesh(null,body.material)
  wheel.geometry.setDrawRange(0,tire.rimSplit)
  const lamp=lights.mesh(null,material())
  lamp.material.emissive.setHex(0xff1032);lamp.material.emissiveIntensity=.47
  const steering=steeringGeometry(r,wheelMount[r.id][0]).mesh(null,body.material)
  const aerial=r.m===5?aerialGeometry(r).mesh(null,body.material):null
  const flair=signature(r.id).mesh(null,material())
  flair.castShadow=false;flair.userData.noShadow=true;flair.visible=false
  obj={body,low,far,wheel,lamp,steering,aerial,panelEnd,flair,rimSplit:tire.rimSplit,
    traffic:{body:low,panelEnd:medium.panelEnd}}
  if(cache.size>=26)cache.delete(cache.keys().next().value)
  cache.set(id,obj)
 }
 return obj
}
export function makeCar(parent,p){
 const r=rig(p),id=r.id
 const seat=r.deck+[.63,.648,.695,.661,.662,.636,.66,.655,.645,.652][r.m]-(id===5?.139:0)
 const scale=[.952,.999,1.079,.965,1.024,.947,1.01,.987,.967,.985][r.m]
 const m=group(parent),high=group(m),coarse=group(m),rolling=group(m),b=group(rolling)
 const proto=prefabs(r,p,seat,scale),lamp=proto.lamp.clone(),shell=proto.body.clone(),far=proto.far.clone()
 m.add(far)
 shell.geometry=proto.body.geometry.clone()
 shell.geometry.boundingSphere.radius+=.131
 lamp.material=proto.lamp.material.clone()
 const low=proto.low.clone()
 low.geometry=proto.low.geometry.clone()
 low.geometry.boundingSphere.radius+=.131
 low.visible=false
 b.add(shell,low,lamp)
 const aerial=proto.aerial?.clone()
 if(aerial){aerial.position.set(.579,1.012,-.963);b.add(aerial)}
 const head=makePet(high,id,false,true)
 const flair=proto.flair.clone()
 head.add(flair)
 const distant=makePet(coarse,id,true,true)
 head.position.set(0,seat,r.pilotZ)
 distant.position.copy(head.position)
 head.scale.setScalar(scale);distant.scale.setScalar(scale)
 const steering=proto.steering.clone()
 const [,gripY,gripZ]=wheelMount[id]
 steering.scale.setScalar(scale)
 steering.position.set(0,seat+gripY*scale,r.pilotZ+gripZ*scale)
 steering.rotation.x=.329
 high.add(steering)
 const wheels=[],rim=proto.wheel.geometry.clone()
 for(let s of [-1,1])for(let z of [r.F,r.B]){
  const wheel=proto.wheel.clone()
  wheel.geometry=rim
  wheel.position.set(r.X*s,r.R,z);wheel.scale.x=s
  wheel.rotation.order='YXZ';rolling.add(wheel);wheels.push(wheel)
 }
 const shadow=stamp(m,r,false),tirePads=[stamp(m,r,true)]
 // Alias cast to the projected chassis shade for older view code.
 m.userData={r:r.R,rig:r,b,head,wheels,shadow,cast:shadow,tirePads,high,coarse,far,distant,seat,lamp,steering,
   shell,low,rolling,proto,flair,dent:0,glance:0,boost:0,braking:0,rescuing:!!p.dead,wheelSpin:0,hurtUntil:0,fireUntil:0,lastHp:p.hp??3,lastShots:p.shots??0,
   aerial,flexX:0,flexZ:0,leading:false,passAt:-20,celebrating:false,stage:'',stageAt:0}
 far.visible=coarse.visible=false
 return m
}
export function setCarDetail(m,d=0){
 const {high,coarse,far,tirePads,rolling,shell,low,wheels,proto}=m.userData
 const near=d<(m.userData.celebrating?19.4:8.65)
 if(near!==high.visible){
  for(const wheel of wheels)wheel.geometry.setDrawRange(near?0:proto.rimSplit,near?proto.rimSplit:Infinity)
 }
 high.visible=shell.visible=near
 low.visible=coarse.visible=!near&&d<46;far.visible=d>=46;rolling.visible=!far.visible
 tirePads[0].visible=d<23&&tirePads[0].material.opacity>.02
 return near
}
export function animateCar(m,p,t,dt,{show=false,ground=0,height=p.y||0,time=t,lead=false,reduced=false}={}){
 const u=m.userData,{b,head,wheels,shadow,r,tirePads,high,coarse,far,distant,seat,lamp}=u
 const hp=p.hp??3,damage=clamp(3-hp,0,2),turn=p.turn||0,speed=abs(p.v||0),velocity=p.vy||0
 if(show!==u.stage){u.stageAt=t;u.stage=show}
 if(!show&&lead&&!u.leading&&time>.726&&time-u.passAt>3.23&&!p.dead)u.passAt=time
 u.leading=lead
 const stageAge=max(0,t-u.stageAt)
 const win=show==='win'||lead&&!!p.finish
 const passAge=time-u.passAt
 const helloAge=(stageAge+.142*u.rig.id)%8.57-2.847
 u.boost=p.boost||0;u.braking=p.braking||0;u.rescuing=!!p.dead
 if(u.dent!==damage&&hp>0){
  dentPanels(u.shell,u.proto,u.rig,damage*.5)
  dentPanels(u.low,u.proto.traffic,u.rig,damage*.5)
  u.dent=damage
 }
 const base=ground+.004,move=show?0:speed
 const jump=height+(p.stuck&&!reduced?.068*sin(time*45):0)
 const age=time-(p.landed??-9)
 const compression=age>=0&&age<.34?sin(age*21)*Math.exp(-age*10)*.089:0
 if(hp<u.lastHp)u.hurtUntil=time+.39
 if((p.shots??0)>u.lastShots)u.fireUntil=time+.212
 u.lastShots=p.shots??0;u.lastHp=hp
 const hurt=u.hurtUntil>time||p.bodyHit>.23,strike=u.fireUntil+.066>time&&u.lastShots>0
 const swipe=reduced?0:(p.checkSide||0)*sin(PI*(p.check||0)/.28)
 const brace=reduced?0:sin(PI*(p.brace||0)/.42)
 const recoil=reduced?0:sin(PI*clamp((u.fireUntil-time)/.212,0,1))
 const kick=reduced?0:clamp(p.kick||0,-31,31)*.0021
 const bob=reduced?0:clamp(move*.0006,0,.013)*sin(t*28+(p.i||0)*2)
 const steering=turn*(u.rig.big?.061:.048)
 const squeeze=.006*damage
 u.rolling.position.y=high.position.y=base+jump
 far.position.y=coarse.position.y=base+jump
 const tilt=reduced?0:clamp(-velocity*.008,-.146,.167)*clamp(jump/.42,0,1)
 far.rotation.x=coarse.rotation.x=u.rolling.rotation.x=high.rotation.x=tilt
 b.position.y=-compression+bob-brace*.024
 b.scale.y=1-squeeze;b.scale.x=1+damage*.008
 b.rotation.z=steering+kick*.518+(hurt&&!reduced?.021*sin(t*42):0)
 b.rotation.x=(p.braking?.021:0)-(p.boost?.022:0)-recoil*.012
 // Tilt around the sprung mass. Budget the combined roll, pitch and
 // bump-travel at the lowest corner so a hard landing cannot bury a wheel.
 const limit=[.058,.058,.078,.056,.069,.066,.06,.066,.055,.063][u.rig.m]
 const travel=max(0,-b.position.y)+abs(b.rotation.z)*u.rig.X+abs(b.rotation.x)*u.rig.F+squeeze*r*2
 const gain=travel>limit?limit/travel:1
 b.position.y*=gain;b.rotation.z*=gain;b.rotation.x*=gain
 b.position.x=.689*u.rig.deck*sin(b.rotation.z)
 b.position.z=-.689*u.rig.deck*sin(b.rotation.x)
 lamp.material.emissiveIntensity=u.braking?1.22+3.38*min(1,u.braking):hurt?1.51:.38
 if(u.aerial){
  const a=u.aerial.rotation,h=min(.04,dt),damping=Math.exp(-h*11)
  const fore=clamp(-speed*.0013-.062*u.boost+.131*u.braking+compression*3-.007*velocity,-.192,.152)
  const side=clamp(turn*.133+kick*2+.016*sin(t*13.2),-.216,.13)
  u.flexX=reduced?0:(u.flexX+h*278*(fore-a.x))*damping
  u.flexZ=reduced?0:(u.flexZ+h*278*(side-a.z))*damping
  a.x=reduced?0:a.x+u.flexX*h
  a.z=reduced?0:a.z+u.flexZ*h
 }
 // A target warning earns a quick shoulder check. Keep both hands on the
 // wheel on slides and jumps, even if a new warning arrives mid-corner.
 const celebrate=!show&&!win&&!hurt&&!p.check&&!p.brace&&passAge>=0&&passAge<1.179
 u.celebrating=win||celebrate
 const greet=show==='home'&&!reduced&&helloAge>=0&&helloAge<1.24
 const glance=!show&&!reduced&&move>5&&abs(turn)<.44&&jump<.14&&!p.check&&!p.brace&&
  (p.warning>.071||abs((time+(p.i||0)*2.69)%10.6-9.24)<.294)
 const target=celebrate&&passAge<.809?.937:glance||win&&!show?1:0
 u.glance+=(target-u.glance)*(1-Math.exp(-dt*13.8))
 const lookBack=u.glance<.004||show||reduced?0:u.glance
 const pose=win?'win':hurt?'hurt':p.brace?'brace':celebrate?'lead':strike||p.check?'attack':greet?'hello':
  p.warning&&lookBack>.23?'warn':show?'idle':'race'
 const ageOnStage=win?show?stageAge:max(0,time-p.finish):celebrate?passAge:helloAge
 const effort=win?1:celebrate?ramp(passAge/.241)*ramp((1.179-passAge)/.375):
  greet?ramp(helloAge/.334)*ramp((1.24-helloAge)/.257):max(abs(swipe),recoil)
 const tuck=ramp(max(lookBack*7,abs(swipe)*2.019))
 // Untwist and sit up to keep a folded elbow clear of the seat bolster
 // when shoulder-checking midway through a loaded corner.
 const lean=1-.739*tuck
 head.position.y=seat-compression+bob-squeeze*u.rig.deck-brace*.107+(reduced?0:sin(t*4.07+.49*u.rig.id)*.031)
 head.position.x=-turn*.069+.147*swipe-kick
 head.rotation.y=show?(show==='garage'?.131:.287)+(reduced?0:.123*sin(t*1.49)):turn*.384*lean+PI*lookBack+.97*swipe
 head.rotation.z=lean*(-turn*.163-.209*swipe+kick+(reduced?0:sin(t*5.38)*.033+(hurt?.081*sin(t*33):0)))
 head.rotation.x=lean*(b.rotation.x*.614-recoil*.147+brace*([4,7,8].includes(u.rig.id)?.084:.154))
 animatePet(head,t,pose==='attack'?'race':pose)
 perform(u,pose,ageOnStage,effort,t,turn,speed,reduced,tuck)
 const mount=wheelMount[u.rig.id]
 // A braced driver tucks the yoke closer. Short travel on the two broad
 // faces prevents a mitten crossing an eye on full lock.
 const throwAngle=[.429,.628,.628,.628,.494,.628,.52,.494,.494,.55][u.rig.id]
 u.steering.rotation.z=-turn*throwAngle*(1-.602*brace)
 u.steering.position.y=seat+mount[1]*u.steering.scale.y-squeeze*u.rig.deck-compression+bob-brace*.062
 const grip=pose==='win'?0:clamp(1-lookBack*3-abs(swipe)*.61,0,1)
 steerPet(head,u.steering,grip)
 distant.rotation.copy(head.rotation)
 distant.position.copy(head.position)
 distant.scale.copy(head.scale)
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
