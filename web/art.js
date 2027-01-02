import * as T from './vendor/three.module.js'
import {createPipeline} from './pipeline.js'
import {buildSky,disposeSky,skyUpdate,skyCamera,skyPlace,lineCamera} from './sky-art.js'
import {makePet,animatePet,setPetDetail,makeCar,animateCar,setCarDetail,disposeGarage} from './gang.js'
import {celebrate} from './prizes.js'
import {tourCamera} from './tour.js'
import {seatRoom} from './counter.js'
import {Batch} from './sky-paint.js'
import {gap,clamp,laneDelta,frame,widthAt,cycle,inPipe,RACERS} from './sky-track.js'
import {colors} from './sim.js'
import {makeEffects} from './impact.js'
const pi=Math.PI,ink=0x182139,milk=0xfffbe9,gold=0xffbc23
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#world'),antialias:false,alpha:false})
const scene=new T.Scene(),cams=Array.from({length:4},()=>new T.PerspectiveCamera(58,1,.16,610))
let pipe=createPipeline(renderer)
let party=null,prepared=false,models=[],spectators=[],parcels=[],cones=[],fx=null,viewRects=[]
let reduced=localStorage.rollingMotion?localStorage.rollingMotion==='reduce':matchMedia('(prefers-reduced-motion: reduce)').matches
pipe.setReduced(reduced)
export function setMotion(v){reduced=v;localStorage.rollingMotion=v?'reduce':'full';pipe.setReduced?.(v)}
export function limitedMotion(){return reduced}
export function setQuality(value){pipe.setQuality(value);pipe.reset()}
setQuality(localStorage.rollingQuality||'auto')
export const resetView=()=>pipe.reset()
export function cutReview(g){
 pipe.reset()
 cams[0].userData.cut=true
 for(const p of g.drivers){
   const u=models[p.i]?.userData
   if(!u)continue
   u.lastHp=p.hp;u.lastShots=p.shots;u.hurtUntil=u.fireUntil=u.passAt=-20
   u.leading=g.leader===p.i
 }
}
const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const shared=new T.MeshStandardMaterial({vertexColors:true,roughness:.41,metalness:.09})
function castBatch(b){const m=b.finish('Pit crew');m.userData.owned=true}
// A low, lacquered serving tray catches the rescue crew even off an open
// edge. The three footprint pads and the bottle all share the road normal.
const hover=1.14
const ovalTray=new T.CylinderGeometry(1,1,1,48)
const mint=0x12edbf
function medicalTray(o){
 const socket=group(o),rim=new Batch(socket,shared)
 const ring=(color,y,w,h,d)=>rim.mesh(ovalTray,color,0,y,0,w,h,d)
 ring(0x0d2543,-.795,2.74,.113,1.21)
 ring(0xf56c31,-.755,2.87,.08,1.32)
 ring(gold,-.711,2.89,.047,1.33)
 ring(0x16234a,-.698,2.795,.039,1.245)
 ring(milk,-.677,2.66,.018,1.175)
 for(let j=0;j<32;j++){
   const a=j*Math.PI/16
   rim.box(j%4===0?gold:0xc54230,2.555*Math.cos(a),-.665,1.12*Math.sin(a),.072,.012,.083)
 }
 for(const x of [-1.68,0,1.68]){
   rim.oval(0xe2c3a2,x,-.674,0,.685,.018,.46)
   rim.oval(0xb99782,x,-.669,0,.506,.018,.327)
 }
 for(const side of [-1,1]){
  rim.mesh(ovalTray,0x171635,side*1.51,-.891,.172,.588,.217,.62)
  rim.mesh(ovalTray,0x0ecdb9,side*1.51,-1.01,.172,.48,.086,.54)
  rim.mesh(ovalTray,0xadfff0,side*1.51,-1.069,.172,.34,.064,.409)
  rim.box(ink,side*.83,-.745,1.294,.51,.197,.055,0,side*.141)
  rim.box(mint,side*.83,-.742,1.331,.42,.11,.047,0,side*.141)
 }
 castBatch(rim)
 o.userData.pad=socket
 const hearts=group(socket)
 const plus=new Batch(hearts,shared)
 for(const [x,y,z,k] of [[-.54,.25,.84,.84],[.58,.49,.62,1],[.14,.12,.88,.61],[-.02,.77,.54,.59]]){
   plus.box(mint,x,y,z,k*.4,k*.132,k*.1,0,0,x*.5)
   plus.box(mint,x,y,z,k*.132,k*.4,k*.1,0,0,x*.5)
 }
 castBatch(plus)
 o.userData.heal=hearts
}
function family(p){
 const o=group(scene)
 for(let j of [-1,0,1]){
  const a=group(o,j*1.68,0,0),b=new Batch(a,shared)
  const pet=makePet(a,p.char,'family')
  pet.scale.setScalar(.84)
  a.userData.pet=pet
  if(j===0){
   const vial=o.userData.vial=group(a,-.805,.21,.71)
   b.parent=vial
   b.oval(0x00c998,0,0,0,.423,.48,.396)
   b.cyl(0x32f2c1,0,.48,0,.21,.33)
   b.cyl(0x0d6b70,0,.594,0,.253,.086)
   b.cyl(gold,0,.697,0,.23,.15)
   b.cyl(0xfff0a2,0,.78,0,.184,.021)
   b.box(milk,0,.06,.41,.53,.147,.062)
   b.box(milk,0,.06,.41,.147,.53,.062)
   b.oval(milk,-.21,.29,.23,.048,.083,.04)
   b.oval(0x8cfff7,.239,-.215,.218,.043,.059,.035)
  }else{
   b.rod(ink,[j*.27,-.20,-.079],[j*.93,1.45,0],.042)
   for(let x=0;x<4;x++)for(let y=0;y<3;y++)b.box((x+y)%2?colors[p.paint]:milk,j*(.88+x*.22),1.29-y*.21-x*.031,0,.23,.216,.06,0,0,-j*.14)
  }
  castBatch(b)
 }
 medicalTray(o)
 return o
}
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
// An edge launch can leave the crash point *inside* a counter. Keep the
// burst at the point of impact, then bring the tray and its camera in over
// this same section of conveyor. Only the pose moves. Neither checkpoint,
// race time nor the networked driver changes. A full tube has no open edge.
const rescueViews=Array.from({length:RACERS},()=>({}))
function rescuePose(p,phase){
 if(inPipe(p.s))return p
 const margin=Math.max(0,widthAt(cycle(p.s),p.branch)-5.23)
 const ease=reduced?1:smooth((phase-.03)/.73)
 const lane=p.lane+(clamp(p.lane,-margin,margin)-p.lane)*ease
 const h=p.h+(clamp(p.h,0,.85)-p.h)*ease
 const view=Object.assign(rescueViews[p.i],p)
 view.lane=lane;view.h=h
 return frame(p.s,p.branch,lane,h,view)
}
function rush(o,p,t,phase){
 const {vial,pad,heal}=o.userData
 pad.visible=!!p.dead
 if(p.dead){
   const arrival=1-smooth((phase-.06)/.91)
   const focus=o.userData.rescue=rescuePose(p,phase)
   const side=p.lane>0?-1:1
   skyPlace(o,focus,side*arrival*9,1.21+hover,-.3).rotateY(pi)
   o.scale.setScalar(1.36)
   const tilt=smooth((phase-1.28)/.61)*(1-smooth((phase-2.36)/.39))
   const lift=smooth((phase-.93)/.65)*(1-smooth((phase-2.3)/.45))
   vial.rotation.z=-tilt*(reduced?.35:1.08)
   vial.position.set(-.693-.042*lift,.17+.43*lift,.54+.13*lift)
   vial.scale.setScalar(.77)
   const q=clamp((phase-1.56)/1.21,0,1)
   heal.visible=q>0&&q<1
   heal.position.set(0,-.53+q*(reduced?.61:1.36),.57)
   heal.scale.setScalar(Math.sin(pi*q)*1.22)
 }else{
   vial.position.set(-.805,.21,.71);vial.rotation.z=0;vial.scale.setScalar(.96)
 }
 for(let j=0;j<3;j++){
   const a=o.children[j],pet=a.userData.pet
   setPetDetail(pet,p.dead?0:60);animatePet(pet,t+j*.13,p.dead?'rescue':'cheer',j,phase)
   const racing=p.dead&&phase<.94,cheering=!p.dead||phase>1.92
   const lift=racing?.24:cheering?.208:.033
   a.position.x=(j-1)*(p.dead?1.784:1.68)
   a.position.y=Math.abs(Math.sin(t*(racing?14:6)+j*2))*(reduced?.032:lift)
   a.rotation.z=Math.sin(t*7+j)*(reduced?.03:racing?.167:cheering?.113:.043)
 }
}
function parcel(){
 const o=group(scene),b=new Batch(o,shared)
 b.box(0x00998e,0,0,0,1.8,1.52,1.8)
 b.box(0xff5f40,0,.74,0,1.94,.24,1.94)
 b.box(gold,0,.67,0,2,.068,2)
 for(let s of [-1,1]){
  b.box(milk,0,0,s*.91,.32,1.65,.054)
  b.box(milk,s*.91,0,0,.064,1.65,.32)
  b.oval(0xffc516,s*.34,1.09,0,.42,.235,.21,0,0,.48*s)
 }
 b.oval(0xfc4851,0,.98,0,.25)
 castBatch(b);return o
}
const rings=Array.from({length:5},(_,i)=>new T.CylinderGeometry(.84-.134*(i+1),.84-.134*i,.408,16))
function makeCone(){
 const o=group(scene),toy=group(o),b=new Batch(toy,shared)
 b.box(0xb82523,0,-.84,0,2.12,.32,2.12)
 b.box(0xff6e15,0,-.645,0,1.93,.17,1.93)
 for(let i=0;i<5;i++)b.mesh(rings[i],i%2?milk:0xff580c,0,-.36+i*.403,0,1,1,1)
 b.cyl(0xac2515,0,1.47,0,.162,.04)
 castBatch(b)
 return o
}
// Three restores the WebGL context, but offscreen-only data (the room
// probes and temporal histories) has no CPU image to put back on the GPU.
// Rebuild the presentation from the current frame, leaving race state intact.
export function restoreGraphics(g){
 pipe=createPipeline(renderer)
 pipe.setReduced(reduced)
 setQuality(localStorage.rollingQuality||'auto')
 build(g)
}
// Detach the old renderer's disposal hooks while its context is lost.
// Waiting until restoration would try to delete resources in the new context.
export function releaseScene(){
 if(prepared)pipe.release(scene)
 prepared=false
 disposeSky(scene);disposeGarage(scene);fx?.dispose();party?.dispose();party=fx=null
 scene.traverse(o=>{if(o.shadow)o.shadow.dispose();if(o.userData.owned)o.geometry.dispose()})
 scene.clear();viewRects=[]
}
export function build(g){
 if(renderer.getContext().isContextLost())return
 releaseScene()
 const sun=new T.DirectionalLight(0xffe5bf,2.3)
 sun.position.set(68,119,-64);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:300})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.029
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 scene.add(new T.HemisphereLight(0xfffaff,0xe2bfca,1.4),sun)
 if(g.preview)seatRoom(scene)
 else buildSky(scene,g)
 models=g.drivers.map(p=>makeCar(scene,p))
 spectators=g.preview?[]:g.drivers.map(family)
 cones=g.cones.map(makeCone);parcels=g.pickups.map(parcel)
 fx=g.preview?null:makeEffects(scene,g)
 if(g.win&&!reduced)party=celebrate(scene)
 cams.forEach(c=>{c.up.set(0,1,0);c.clearViewOffset();c.far=610;c.userData.cut=true})
 update(g,performance.now()/1000,0,g.preview?'home':'')
 pipe.prepare(scene,false,g.preview?'preview':'orbit');prepared=true
}
function update(g,t,dt,show){
 if(!show){
  skyUpdate(g,dt)
  parcels.forEach((m,i)=>{
    const gift=g.pickups[i]
    m.visible=gift.ready<=g.t
    if(m.visible)skyPlace(m,gift,0,1.73+Math.sin(g.t*4+i)*.265,0).rotateY(g.t*1.57+i)
  })
  cones.forEach((o,i)=>{
    const b=g.cones[i]
    skyPlace(o,b,0,-b.h,0)
    const toy=o.children[0]
    toy.rotation.x=b.tilt;toy.position.y=b.h+1.046
  })
 }
 for(const p of g.drivers){
   const m=models[p.i]
   if(show)m.rotation.y=show==='garage'?-orbit:0
   if(!show){
     // A drifting car points into the corner while it travels across it.
     const lean=m.userData.slip=(m.userData.slip||0)+((p.slide||0)*(reduced?.16:.4)-(m.userData.slip||0))*(1-Math.exp(-dt*9))
     skyPlace(m,p,0,-p.h,0).rotateY(p.yaw+lean+(p.spin/1.12)*2*pi+(p.launch&&!reduced?p.launch.t*pi*3:0))
     if(p.trick>0&&!reduced){
       const q=1-p.trick/.55,turn=q*q*(3-2*q)
       m.translateY(1.1*Math.sin(turn*pi)).rotateZ(p.trickSide*turn*2*pi);m.translateY(-1.1*Math.sin(turn*pi))
     }
     if(!reduced&&p.check>0){
       const lean=p.check>.28?-.64*Math.sin(pi*(p.check-.28)/.2):Math.sin(pi*p.check/.28)
       m.rotateZ(-p.checkSide*.14*lean)
     }
   }
   animateCar(m,p,t,dt,{show,ground:g.sky?.024:0,height:g.sky?p.h:0,time:show?t:g.t,lead:g.leader===p.i,reduced})
   if(show)continue
   const o=spectators[p.i],phase=2.8-p.dead
   if(!p.dead){
     const point=g.path[20+p.i*5]
     skyPlace(o,point,p.i%2?-11.2:11.2,.97,0).rotateY(pi+(p.i%2?-.69:.69))
     o.scale.setScalar(1.32)
   }
   rush(o,p,t,phase)
 }
 fx?.update(g,t,dt,reduced)
 party?.update(t)
}
let orbit=0
export function orbitGarage(delta){orbit+=delta}
export function resetOrbit(){orbit=0}
function displayCamera(c,p,g,w,h,t,show){
 const garage=show==='garage',win=show==='win',ratio=w/h,vertical=ratio<1.05
 // Keep the lens inside the counter. Widen the field of view for long
 // portrait canvases and turn the toy in place, clear of the lanterns.
 const angle=garage?.54:win?.43+(reduced?0:.34*Math.sin(t*.93)):.69+(reduced?0:.105*Math.sin(t*.7))
 const truck=p.model===2||p.model===4
 const tall=p.model===6||p.model===9
 const distance=truck?8.7:7.94,y=truck?1.77:tall?1.53:1.4
 const bodyRoom=[1,1,1.124,1.147,1.085,1.085,1.085,1.106,1.113,1.099][p.model]??1
 const magnify=vertical?Math.max(garage||win?1.92:1.48,.97/ratio)*bodyRoom:Math.max(1,(garage?1.72:win?1.76:1.56)*bodyRoom/ratio)
 const offsetY=vertical?(garage||win?.302:.117):garage?.073:.134
 c.position.set(distance*Math.sin(angle),y+distance*(garage?.357:.279),distance*Math.cos(angle))
 c.lookAt(0,y,0)
 c.fov=2*Math.atan(Math.tan(pi/10)*magnify)*180/pi
 c.near=.18;c.far=72;c.aspect=ratio
 c.setViewOffset(w,h,vertical?0:-w*(garage||win?.24:.216),h*offsetY,w,h)
 c.updateProjectionMatrix()
}
function behindDriver(p,obj){
 const d=gap(p.s,obj.s)
 return d<.3&&d>-13.6&&Math.abs(laneDelta(p,obj))<4.18&&Math.abs(obj.y-p.y)<12
}
function visible(g,p,c,show){
 if(!show){
   parcels.forEach((o,j)=>o.visible=g.pickups[j].ready<=g.t&&!behindDriver(p,g.pickups[j]))
   cones.forEach((o,j)=>o.visible=!behindDriver(p,g.cones[j]))
 }
 for(const q of g.drivers){
   const m=models[q.i],d=show?0:Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)
   const behind=show?0:gap(q.s,p.s)
   m.visible=!q.dead&&(show||d<167&&!(behind>1.85&&behind<10&&Math.abs(p.h-q.h)<2.69&&Math.abs(laneDelta(p,q))<2.17))
   if(show){m.visible=q===p;setCarDetail(m,0);continue}
   const f=spectators[q.i],fd=f.position.distanceTo(c.position)
   f.visible=fd<76&&(p===q&&q.dead>0||!p.dead&&fd>(q.dead?16:6.3))
   if(p.dead&&q!==p&&d<10)m.visible=false
   if(m.visible)setCarDetail(m,d)
 }
}
renderer.info.autoReset=false
const projected=new T.Vector3()
// Project a road-relative point with this player's previous complete camera.
// The DOM marker is never sampled by the temporal resolve or the blur pass.
export function projectDriver(i,p){
 const j=viewRects.findIndex(v=>v.i===i),c=cams[j]
 if(!c)return
 projected.set(p.x+p.ux*3.3,p.y+p.uy*3.3,p.z+p.uz*3.3).project(c)
 const {x,y,z}=projected
 if(z<0||z>1||x<-.85||x>.85||y<-.43||y>.58)return
 return [(x+1)*50,(1-y)*50]
}
export const world=()=>scene
export const metrics=()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...renderer.info.memory,pipeline:pipe.stats()})
export function render(g,dt,views=[0],show='',t=performance.now()/1000){
 const w=innerWidth,h=innerHeight
 const ratio=renderer.getPixelRatio()
 if(renderer.domElement.width!==Math.floor(w*ratio)||renderer.domElement.height!==Math.floor(h*ratio))renderer.setSize(w,h,false)
 renderer.info.reset()
 const tour=show==='tour'
 if(tour&&!reduced)g.t+=dt
 update(g,t,dt,tour?'':show)
 const many=views.length,stacked=many===2&&w/h<1.35,triple=many===3&&w/h<.9
 pipe.start(w,h,views,dt)
 for(let j=0;j<views.length;j++){
  const i=views[j],p=g.drivers[i],c=cams[j]
  const cols=many===1||stacked||triple||many===3&&j===0?1:2,rows=triple?3:many>2||stacked?2:1
  const col=cols===1?0:(many===3?j-1:j)%2,row=triple?j:many===3?+!!j:stacked?j:Math.floor(j/2)
  const vx=Math.floor(w*col/cols),vy=h-Math.floor(h*(row+1)/rows),width=Math.floor(w*(col+1)/cols)-vx,height=h-Math.floor(row*h/rows)-vy
  viewRects[j]={x:vx,y:h-vy-height,width,height,i}
  if(g.lineView)lineCamera(c,p,g,width,height)
  else if(tour)tourCamera(c,g,w,h,t,reduced)
  else if(show)displayCamera(c,p,g,w,h,t,show)
  else{
    skyCamera(c,p.dead?spectators[p.i].userData.rescue:p,g,dt,width,height,j)
    if(p.dead)c.position.addScaledVector(c.up,hover*(reduced?1:smooth((2.8-p.dead)/.63)))
    if(!reduced)fx.kick(c,p,g)
  }
  if(tour||g.lineView){
    for(let k=0;k<models.length;k++){
      const distance=models[k].position.distanceTo(c.position)
      models[k].visible=distance<140&&!g.drivers[k].dead;setCarDetail(models[k],distance*(g.lineView?.24:.55))
      spectators[k].visible=spectators[k].position.distanceTo(c.position)<110
    }
  }else visible(g,p,c,show)
  pipe.draw(scene,c,j,vx,vy,width,height)
 }
 pipe.finish()
}

