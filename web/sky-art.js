import * as T from './vendor/three.module.js'
import {sceneFor} from './scenes/index.js'
import {routeSigns,changeLights} from './sky-signs.js'
import {roadEffects,animateRoad} from './road-effects.js'
import {markers as M,activeCourse,LENGTH,frame,advance,cycle,clamp,gap,mix,inPipe,widthAt,boostStrips,jumps,hazards,swingAt,TRACK_CHUNKS,lowRoute,highRoute,CIRCLE,gridLane,ROWS,smooth} from './sky-track.js'
import {Batch,sign,skyPlace,solidMaterial,surfaceMaterial,disposeTree,ink,navy,red,brass,lemon,cream,teal,pink} from './sky-paint.js'
export {skyPlace}
let current
const plot=(p,x=0,y=0,z=0)=>[p.x+p.lx*x+p.ux*y+p.fx*z,p.y+p.ly*x+p.uy*y+p.fy*z,p.z+p.lz*x+p.uz*y+p.fz*z]
const anchor=(p,x,y,z)=>{let a=plot(p,x,y,z);return {...p,x:a[0],y:a[1],z:a[2]}}

// Long straight sections only need a few stations. Refine the glass flare at
// both mouths of the tube, and use tight arc sampling on the loop and banks.
function stations(c,s1,s2){
 const tube=c.s===M.pipe
 const cuts=[s1,...(tube?[M.pipe+16,M.out-16]:[M.fork-36,M.join+36]).filter(s=>s>s1&&s<s2),s2]
 const result=[s1]
 for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i]
   const straight=c.s===0||c.s===M.exit
   let step=straight?(b<=M.fork-36?c.step:2.38):c.step||2.38
   if(tube)step=a>=M.pipe+16&&b<=M.out-16?c.step||35:.94
   const n=Math.ceil((b-a)/step)
   for(let k=1;k<=n;k++)result.push(mix(a,b,k/n))
 }
 return result
}

function deliveryLanes(stage,marks){
 const positions=[],uv=[],normals=[],indices=[]
 const panels=(rows,arc,half,cols)=>{
   if(rows.length<2)return
   for(let i=0;i<rows.length;i++){
     const s=rows[i],w=half(s)
     for(let j=0;j<=cols;j++){
       const u=j/cols,f=frame(s,false,arc+w*(2*u-1),.007)
       const n=positions.length/3
       positions.push(f.x,f.y,f.z);normals.push(f.ux,f.uy,f.uz);uv.push(1-u,(s-M.pipe)/13)
       if(i<rows.length-1&&j<cols)indices.push(n,n+cols+1,n+1,n+1,n+cols+1,n+cols+2)
     }
   }
 }
 panels(marks,0,s=>mix(9.25,6.96,clamp(Math.min(s-M.pipe,M.out-s)/16,0,1)),16)
 const closed=marks.filter(s=>inPipe(s))
 panels(closed,CIRCLE/2,()=>5.37,14)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeBoundingSphere()
 const mesh=new T.Mesh(geo,stage.rubber)
 mesh.name='Magnetic delivery belts'
 mesh.receiveShadow=true;mesh.matrixAutoUpdate=false
 stage.root.add(mesh)
 if(closed.length<2)return
 const first=closed[0],last=closed.at(-1)
 const ribs=new Batch(stage.root,stage.toy),filament=new Batch(stage.root,stage.glow)
 const span=(b,color,a,z,l,r,h=-.2)=>{
   const point=(s,v)=>plot(frame(s,false,v,h))
   const rows=closed.filter(s=>s>=a&&s<=z)
   for(let i=1;i<rows.length;i++)b.quad(color,point(rows[i-1],l),point(rows[i],l),point(rows[i],r),point(rows[i-1],r))
 }
 // Four uninterrupted steel extrusions and reflex stripes. The offset
 // windows keep the kitchen and its lanterns visible at every roll angle.
 for(const d of [-1,1])for(const v of [10.4,CIRCLE/2-9.12]){
   const x=d*v
   span(ribs,ink,first,last,x-.67,x+.67)
   span(filament,v<15?teal:brass,first,last,x-.22,x+.22,-.16)
   span(filament,0xa7e9ff,first,last,x+1.26,x+1.36,-.16)
 }
 const sections=Math.round((M.out-M.pipe-32)/19.56),n=40
 for(let i=0;i<=sections;i++){
   const s=mix(M.pipe+16,M.out-16,i/sections)
   if(s<first||s>=last&&i<sections||s>last)continue
   const major=i%4===0,wide=major?1.15:.59
   for(let k=0;k<n;k++){
     const l=CIRCLE*(k/n-.5),r=l+CIRCLE/n,top=k<5||k>=n-5
     const bottom=k>=n*3/8&&k<n*5/8
     const a=frame(s,false,l,-.53),b=frame(s,false,r,-.53)
     const band=(batch,col,height,z0,z1)=>batch.quad(col,
       plot(a,0,height,z0),plot(a,0,height,z1),plot(b,0,height,z1),plot(b,0,height,z0))
     band(ribs,major?0x162442:0x375376,0,-wide,wide)
     if(major){
       band(ribs,brass,.042,-.93,-.54)
       band(ribs,brass,.042,.54,.93)
     }
     band(filament,top?lemon:bottom?teal:(k%5===0?cream:0xff587b),.072,-.16,.16)
   }
 }
 ribs.finish('Delivery collars',false)
 filament.finish('Tube navigation lights',false)
}

function roadGeometry(stage,c,s1,s2){
 const tube=c.s===M.pipe,branch=c===lowRoute
 const parent=stage.root
 const p=[],uv=[],norm=[],index=[]
 const marks=stations(c,s1,s2),steps=marks.length-1
 const cols=tube?56:2,panels=tube?5:1
 const sides=new Batch(parent,stage.toy),glow=new Batch(parent,stage.glow)
 let old=[]
 for(let i=0;i<=steps;i++){
  const s=marks[i],w=widthAt(clamp(s,c.s+1e-4,c.end-1e-4),branch)
  const aft=s===c.end?s-.001:s
  const wrap=tube&&inPipe(aft)
  const row=[]
  for(let k=0;k<=cols;k++){
    const u=k/cols,lane=(u*2-1)*w
    const q=frame(s,branch,lane,tube?-.12:0,{},c)
    const j=p.length/3
    p.push(q.x,q.y,q.z);norm.push(q.ux,q.uy,q.uz)
    uv.push((1-u)*panels,(s-c.s)*c.count/(c.end-c.s)/18)
    if(i<steps&&k<cols)index.push(j,j+cols+1,j+1,j+1,j+cols+1,j+cols+2)
    row.push(q)
  }
  if(i){
   for(const k of [0,cols]){
    if(wrap&&inPipe(marks[i-1]))continue
    const a=old[k],b=row[k],d=k?1:-1
    sides.quad(ink,plot(a,0,-1.36),plot(b,0,-1.36),plot(b),plot(a))
    sides.quad(d<0?red:brass,plot(a,d*.01,-1.17),plot(b,d*.01,-1.17),plot(b,d*.01,-.66),plot(a,d*.01,-.66))
    if(!tube){
      const light=stage.scenery.edgeLight(s,branch,M)
      sides.quad(light,plot(a,d*.14,.065),plot(b,d*.14,.065),plot(b,0,.065),plot(a,0,.065))
      sides.quad(navy,plot(a,d*.11,-.42),plot(b,d*.11,-.42),plot(b,d*.11,.063),plot(a,d*.11,.063))
    }
   }
   if(!tube)sides.quad(navy,plot(old[0],0,-1.35),plot(old[cols],0,-1.35),plot(row[cols],0,-1.35),plot(row[0],0,-1.35))
  }
  old=row
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 geo.setIndex(index);geo.computeBoundingSphere()
 const mesh=new T.Mesh(geo,tube?stage.pipe:branch?stage.short:stage.road)
 mesh.castShadow=!tube;mesh.receiveShadow=!tube;mesh.matrixAutoUpdate=false
 mesh.name=tube?'Delivery tube':branch?'Short cut':'Main conveyor'
 mesh.userData.course=true
 parent.add(mesh)
 if(!tube){
  const spacing=c===lowRoute?14:11
  for(let n=Math.ceil(s1/spacing);n*spacing<s2;n++){
    const s=n*spacing,w=widthAt(s,branch)
    for(const d of [-1,1]){
     const f=frame(s,branch,d*(w+.18),0,{},c)
     glow.at(f)
     glow.box(ink,0,.25,0,.42,1.4,.5)
     glow.box(n%3===0?teal:lemon,0,.82,0,.46,.22,.54)
     glow.box(red,0,.16,0,.48,.28,.56)
    }
  }
 }else deliveryLanes(stage,marks)
 sides.finish('Edge carpentry')
 const lights=glow.finish('Route lights',false)
 if(lights)lights.userData.serviceRange=112
}

function roadMarkings(stage){
 const paint=new Batch(stage.root,stage.glow)
 for(const [s,x,w,branch,len] of boostStrips){
  // Each chevron needs its two wings on a ruled ribbon. Only the round
  // tube needs the denser lateral sampling to follow its circumference.
  const n=inPipe(s)?Math.ceil(w):2,q=(i,d,h)=>plot(frame(s+d,branch,x+w*(i/n-.5),h))
  for(let i=0;i<n;i++){
   for(let j=0;j<4;j++){
    const a=len*j/4,b=len*(j+1)/4
    paint.quad(j%2===0?0x0ec69e:0x069ca4,q(i,a,.083),q(i+1,a,.083),q(i+1,b,.083),q(i,b,.083))
   }
   for(let j=0;j<3;j++){
    const shift=i=>.48+len*(j*.28+.21*(1-Math.abs(2*i/n-1)))
    const a=shift(i),b=shift(i+1)
    paint.quad(0xfff687,q(i,a,.125),q(i+1,b,.125),q(i+1,b+1.04,.125),q(i,a+1.04,.125))
   }
  }
 }
 for(const [s,x,w] of jumps){
   const q=frame(s,false,x)
   paint.at(q)
   paint.box(brass,0,.39,-1.2,w,.23,4.7,-.21)
   for(const sign of [-1,1])for(let j=0;j<3;j++)
     paint.box(cream,sign*w*.22,.26+j*.31,-2.61+j*1.39,w*.48,.12,.45,-.21,sign*.37)
 }
 const stripe=(c,x,z,w,d)=>{
  const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2
  paint.quad(c,[a,.013,u],[a,.013,v],[b,.013,v],[b,.013,u])
 }
 for(let j=0;j<18;j++)for(let k=0;k<3;k++){
   const p=frame(0,false,j-8.5,.033)
   paint.at(p);stripe((j+k)%2?ink:cream,0,k-1,1,1)
 }
 for(let row=0;row<ROWS;row++)for(let side of [-1,1]){
   const p=frame(-5-row*6.5,false,gridLane(row,side),.048)
   paint.at(p);stripe(cream,0,1.8,3.6,.17)
   for(let s of [-1,1])stripe(cream,1.72*s,1,.16,1.7)
 }
 paint.finish('Hand-painted lane graphics',false)
}

// look: {tint, split:[left,right], finish} picks the sign artwork.
export function portal(stage,s,label,color=red,width=12,look={}){
 const p=frame(s,false,0,s===0?-1.14:0)
 const top=new T.Group()
 const posts=[]
 stage.root.add(top)
 for(const d of [-1,1]){
  const b=new Batch(stage.root,stage.toy).at(p)
  b.cyl(ink,width*d,3.5,0,.85,14)
  b.cyl(color,width*d,5.2,0,.89,9.1)
  for(let y of [1,1.64,7.8,9.2])b.cyl(brass,width*d,y,0,.99,.29)
  b.box(ink,width*d,1.2,0,1.92,1.7,1.92)
  posts.push({o:b.finish(label+' post'),x:width*d})
 }
 const b=new Batch(top,stage.toy).at(p)
 for(const d of [-1,1]){
  b.box(color,width*d,10.3,0,3.3,1.72,1.68,0,0,.31*d)
  b.oval(brass,width*d,11.3,0,.69,.98,.69)
 }
 b.box(ink,0,10.36,0,width*2+5,.74,2.42)
 b.box(brass,0,9.84,0,width*2+4,.45,1.95)
 b.box(color,0,8.22,0,width*2+3,.55,1.45)
 b.box(ink,0,9.1,0,width*1.52,3.22,1.3)
 b.finish(label+' portal')
 sign(top,anchor(p,0,8.74,-1.34),label,width*1.5,2.83,look)
 stage.portals.push({s,p,top,posts})
}
function architecture(stage){
 const scenery=stage.scenery
 for(const gate of scenery.gates(M))portal(stage,...gate)
 for(const [j,[s,branch]] of hazards.entries()){
   const pivot=new T.Group();stage.root.add(pivot)
   scenery.hazard(stage,pivot,j,!!branch)
   stage.hazards.push({pivot,s,branch,j})
 }
}
export function buildSky(scene,g){
 disposeSky(scene)
 const scenery=sceneFor(activeCourse.id),look=scenery.look
 const stage=current={scene,scenery,root:new T.Group(),road:surfaceMaterial('road',look.road),short:surfaceMaterial('cut',look.short),rubber:surfaceMaterial('pipe',look.belt),
  toy:solidMaterial(),glow:solidMaterial(true),hazards:[],portals:[],arrowBoards:[],updates:[],views:[]}
 stage.pipe=new T.MeshStandardMaterial({transparent:true,opacity:.25,roughness:.17,metalness:.13,color:look.glass||0x91dcff,
  side:T.DoubleSide,depthWrite:false})
 stage.pipe.forceSinglePass=true;stage.pipe.userData.noShadow=true;stage.pipe.userData.tube=true
 scene.add(stage.root)
 scene.userData.look=look
 scene.background=new T.Color(look.background);scene.fog=new T.FogExp2(...look.fog)
 for(const c of TRACK_CHUNKS){
   const count=Math.ceil(c.count/184)
   for(let j=0;j<count;j++)roadGeometry(stage,c,mix(c.s,c.end,j/count),mix(c.s,c.end,(j+1)/count))
 }
 roadMarkings(stage);roadEffects(stage);architecture(stage);routeSigns(stage)
 stage.root.traverse(o=>{o.userData.course=true})
 scenery.build(stage)
 skyUpdate(g,0)
}
export function disposeSky(scene){
 if(current&&current.scene===scene){
   disposeTree(current.root);current=null
 }
}
export function skyUpdate(g,dt){
 if(!current||!g.sky)return
 current.scenery.animate?.(current,g)
 for(const update of current.updates)update(g.t,g)
 animateRoad(current,g.t)
 changeLights(current,g)
 for(const {pivot,s,branch,j} of current.hazards){
   const p=frame(s,branch,swingAt(j,g.t))
   skyPlace(pivot,p)
   pivot.rotateZ(Math.cos(g.t*3+j)*.1)
 }
}

const cameras=new WeakMap()
// Everything which depends on one camera: food culling, water, murk, skies.
function view(stage,c,width,rescue=null){
 c.far=stage.scenery.look.far;c.updateProjectionMatrix()
 stage.scenery.focus?.(stage,c,width,rescue)
 for(const see of stage.views)see(c,width)
}
export function focusDemo(c,width){
 if(!current)return
 view(current,c,width)
 for(const {top,posts} of current.portals){
  top.position.set(0,0,0);top.visible=true
  for(const {o} of posts)o.visible=true
 }
 current.startLamps.visible=current.pods.visible=true
 for(const {pivot} of current.hazards)pivot.visible=true
}
// Move each overhead crest out through the top of THIS viewport before the
// camera passes the beam. A split-screen rival still sees the normal gate.
function protectChase(stage,p){
 const facing=!p.dead&&Math.cos(p.yaw||0)<0?-1:1
 const crash=p.launch||p.dead
 for(const gate of stage.portals){
   const ahead=gap(p.s,gate.s)*facing
   const near=ahead>-19&&ahead<11
   const lift=near?5.1*smooth((11-ahead)/12):0
   const {ux,uy,uz}=gate.p
   gate.top.position.set(lift*ux,lift*uy,lift*uz)
   gate.top.visible=!(near&&(ahead<-.5||crash||ahead<8&&Math.abs(Math.sin(p.yaw||0))>.41))
   let clear=true
   for(const {o,x} of gate.posts){
     o.visible=!(near&&ahead<3&&Math.abs(p.lane-x)<(crash?8:5.1))
     clear=clear&&o.visible
   }
   if(gate.s===0)stage.startLamps.visible=stage.pods.visible=clear
 }
 for(const item of stage.hazards){
   const d=gap(p.s,item.s)*facing
   item.pivot.visible=!(d<1.2&&d>-14&&!!item.branch===!!p.branch&&
     Math.abs(swingAt(item.j,stage.time)-p.lane)<(crash?12:5))
 }
 if(crash){
  const m=cycle(p.s)
  for(const {o,start,end} of stage.arrowBoards)if(m>start-15&&m<end+15)o.visible=false
 }
}
const A=new T.Vector3(),U=new T.Vector3(),F=new T.Vector3(),L=new T.Vector3(),look=new T.Vector3()
const sight={},behind={}
// When turning across a lane the chase camera can reach the neighbouring
// counter before the tyres reach the curb. Follow the actual ribbon back
// through the fork and move the camera inward and up by just the excess.
function keepClear(position,p,back){
 const s=cycle(p.s)
 if(s>M.pipe&&s<M.out)return
 sight.s=p.s;sight.branch=p.branch;sight.lane=p.lane
 advance(sight,-back/clamp(1-p.kl*p.lane,.66,1.57))
 const m=cycle(sight.s)
 if(m>M.pipe&&m<M.out)return
 const a=frame(sight.s,sight.branch,0,0,behind)
 const side=(position.x-a.x)*a.lx+(position.y-a.y)*a.ly+(position.z-a.z)*a.lz
 const margin=widthAt(m,sight.branch)-.26
 const excess=Math.abs(side)-margin
 if(excess>0){
  const d=-Math.sign(side)*excess
  position.x+=a.lx*d;position.y+=a.ly*d;position.z+=a.lz*d
  position.addScaledVector(U,excess*.69)
 }
 return !!current?.scenery.camera?.(position,m,U,M)||excess>0
}
// The replay crane moves with the winner, then locks above the painted
// line. In portrait, follow the ribbon up the screen to keep all lanes in.
export function lineCamera(c,p,g,width,height){
 const aspect=width/height,wide=aspect>1.05
 const until=p.s-g.cfg.laps*LENGTH
 const f=frame(Math.min(0,until+4),false,0)
 A.set(f.x,f.y,f.z);L.set(f.lx,f.ly,f.lz);F.set(f.fx,f.fy,f.fz);U.set(f.ux,f.uy,f.uz)
 const up=wide?L:F
 c.up.copy(up)
 c.position.copy(A).addScaledVector(U,22).addScaledVector(up,-(wide?7.8:5.2))
 c.lookAt(A);c.clearViewOffset()
 c.aspect=aspect;c.near=.9;c.far=560
 c.fov=360/Math.PI*Math.atan((wide?15:Math.max(17,11.8/aspect))/c.position.distanceTo(A))
 c.updateProjectionMatrix()
 focusDemo(c,width)
 for(const gate of current.portals)if(gate.s===0)gate.top.visible=false
 cameras.delete(c)
}
export function skyCamera(c,p,g,dt,width,height,j=0){
 let state=cameras.get(c)
 const rawYaw=p.dead?0:(p.yaw||0)*(g.cfg.assist!==false?.53:1)
 const cut=!state||state.g!==g||state.i!==p.i||state.cutID!==p.cutID||Math.abs(state.s-p.s)>26||state.rescue!==!!p.dead
 if(cut){
   state={g,i:p.i,cutID:p.cutID,rescue:!!p.dead,yaw:rawYaw,zoom:0}
   cameras.set(c,state);c.userData.cut=true
 }
 state.s=p.s
 const aspect=width/height,truck=p.model===2||p.model===4
 const fast=clamp((Math.abs(p.v)-15)/62,0,1),boost=clamp(p.boost*3,0,1)
 state.zoom=mix(state.zoom,fast+boost*.42,1-Math.exp(-dt*7))
 state.yaw+=Math.atan2(Math.sin(rawYaw-state.yaw),Math.cos(rawYaw-state.yaw))*(1-Math.exp(-dt*9))
 const cy=Math.cos(state.yaw),sy=Math.sin(state.yaw)
 A.set(p.x,p.y,p.z)
 L.set(p.lx,p.ly,p.lz).normalize()
 U.set(p.ux,p.uy,p.uz).normalize()
 F.set(p.fx,p.fy,p.fz).multiplyScalar(cy).addScaledVector(L,sy).normalize()
 A.addScaledVector(U,-Math.max(0,p.h||0)*.19)
 // The three helpers and their flags spread almost ten metres across.
 // Trade some distance for FOV in side-by-side and portrait layouts.
 // Preserve the original angle and distance on a full landscape screen.
 const back=p.dead?8.5*clamp(1.01/Math.sqrt(aspect),1,1.6):(truck?9.7:9.08)*(aspect<1.05?1.16:1)
 const lift=p.dead?1.3+2.2*back/8.5:(truck?5.98:5.4)
 c.position.copy(A).addScaledVector(U,lift).addScaledVector(F,-back)
 const constrained=keepClear(c.position,p,back*cy)
 c.up.copy(U)
 if(constrained){
   // Preserve the screen height of the pilot as the camera swings up
   // during a manual U-turn. Blend toward the nose at a bird's-eye angle
   // to keep the horizon from flipping when the lens is directly above it.
   const depth=A.dot(F)-c.position.dot(F)
   c.up.addScaledVector(F,clamp(1-depth/back,0,1.52)).normalize()
 }
 look.copy(A).addScaledVector(F,p.dead||constrained?0:4.4).addScaledVector(U,p.dead?1.3:1.53)
 c.lookAt(look)
 if(constrained&&!p.dead)c.rotateX(Math.atan2(lift-1.53,back)-Math.atan2(lift-1.53,back+4.4))
 c.clearViewOffset()
 c.near=p.dead?2.35:2.25;c.far=610;c.aspect=aspect
 c.fov=p.dead?Math.max(50,360/Math.PI*Math.atan(5.36/((back-.75)*aspect))):57.5+state.zoom*10.8
 c.updateProjectionMatrix()
 if(current){
   current.time=g.t
   view(current,c,width,p.dead?p:null)
   protectChase(current,p)
 }
}
