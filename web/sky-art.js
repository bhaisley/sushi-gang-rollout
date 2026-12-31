import * as T from './vendor/three.module.js'
import {buildVenue,animateVenue,focusVenue} from './sky-venue.js'
import {makeDish} from './sky-food.js'
import {markers as M,frame,cycle,clamp,gap,mix,inPipe,widthAt,boostStrips,jumps,hazards,swingAt,TRACK_CHUNKS,lowRoute,highRoute,CIRCLE,TAU,gridLane} from './sky-track.js'
import {Batch,sign,skyPlace,solidMaterial,surfaceMaterial,disposeTree,ink,navy,red,brass,lemon,cream,teal,pink} from './sky-paint.js'
export {skyPlace}
let current
const plot=(p,x=0,y=0,z=0)=>[p.x+p.lx*x+p.ux*y+p.fx*z,p.y+p.ly*x+p.uy*y+p.fy*z,p.z+p.lz*x+p.uz*y+p.fz*z]
const anchor=(p,x,y,z)=>{let a=plot(p,x,y,z);return {...p,x:a[0],y:a[1],z:a[2]}}
const backdrop=0x493654

// Long straight sections only need a few stations. Refine the glass flare at
// both mouths of the tube, and use tight arc sampling on the loop and banks.
function stations(c,s1,s2){
 const tube=c.s===M.pipe
 const cuts=[s1,...(tube?[M.pipe+16,M.out-16]:[M.fork-36,M.join+36]).filter(s=>s>s1&&s<s2),s2]
 const result=[s1]
 for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i]
   let step=c.s===M.loop?1.31:c===lowRoute?2.96:2.38
   if(tube)step=a>=M.pipe+16&&b<=M.out-16?35:.94
   if(c.s===0||c.s===M.exit&&b<=M.fork-36)step=12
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
   b.quad(color,point(a,l),point(z,l),point(z,r),point(a,r))
 }
 // Four uninterrupted steel extrusions and reflex stripes. The offset
 // windows keep the kitchen and its lanterns visible at every roll angle.
 for(const d of [-1,1])for(const v of [10.4,CIRCLE/2-9.12]){
   const x=d*v
   span(ribs,ink,first,last,x-.67,x+.67)
   span(filament,v<15?teal:brass,first,last,x-.22,x+.22,-.16)
   span(filament,0xa7e9ff,first,last,x+1.26,x+1.36,-.16)
 }
 const sections=16,n=40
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
      const light=s<M.loop?lemon:s<M.exit?teal:s<M.fork?brass:branch?pink:s<M.join?lemon:s<M.out?teal:brass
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
 mesh.name=tube?'Delivery tube':branch?'Kitchen cut':'Counter conveyor'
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
  const n=Math.max(5,Math.ceil(w)),q=(i,d,h)=>plot(frame(s+d,branch,x+w*(i/n-.5),h))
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
 paint.origin()
 for(let j=0;j<18;j++)for(let k=0;k<3;k++){
   const p=frame(0,false,j-8.5,.033)
   paint.at(p).box((j+k)%2?ink:cream,0,0,k-1,1,.026,1)
 }
 for(let row=0;row<3;row++)for(let side of [-1,1]){
   const p=frame(-5-row*6.5,false,gridLane(row,side),.048)
   paint.at(p).box(cream,0,0,1.8,3.6,.027,.17)
   for(let s of [-1,1])paint.box(cream,1.72*s,0,1,.16,.027,1.7)
 }
 paint.finish('Hand-painted lane graphics',false)
}

function portal(stage,s,label,color=red,width=12,branch=false){
 const p=frame(s,branch,0,s===0?-1.14:0)
 const b=new Batch(stage.root,stage.toy).at(p)
 for(const d of [-1,1]){
  b.cyl(ink,width*d,3.5,0,.85,14)
  b.cyl(color,width*d,5.2,0,.89,9.1)
  for(let y of [1,1.64,7.8,9.2])b.cyl(brass,width*d,y,0,.99,.29)
  b.box(color,width*d,10.3,0,3.3,1.72,1.68,0,0,.31*d)
  b.oval(brass,width*d,11.3,0,.69,.98,.69)
  b.box(ink,width*d,1.2,0,1.92,1.7,1.92)
 }
 b.box(ink,0,10.36,0,width*2+5,.74,2.42)
 b.box(brass,0,9.84,0,width*2+4,.45,1.95)
 b.box(color,0,8.22,0,width*2+3,.55,1.45)
 b.box(ink,0,9.1,0,width*1.52,3.22,1.3)
 b.finish(label+' portal')
 sign(stage.root,anchor(p,0,8.74,-1.34),label,width*1.5,2.83)
}
function architecture(stage){
 portal(stage,0,'COUNTER ESCAPE',red)
 portal(stage,M.loop-14,'CONVEYOR LOOP',0x267fb8)
 portal(stage,M.fork-14,'← CUT   /   DINING →',red,13)
 portal(stage,M.join+22,'RIDE THE WALLS',0x138bab,12)
 portal(stage,M.out+33,'TEA BAR',0x138bab,12)
 portal(stage,M.home+163,'LAST ORDER',red,12)
 for(const [j,[s,branch]] of hazards.entries()){
   const pivot=new T.Group();stage.root.add(pivot)
   const dish=makeDish(['salmon','maki','shrimp','egg','roe','maki','tuna','shrimp'][j],.34,1)
   dish.position.y=.93;pivot.add(dish)
   const b=new Batch(pivot,stage.toy)
   b.cyl(ink,0,.46,0,2.61,.86)
   b.cyl(red,0,.53,0,2.66,.52)
   b.box(lemon,0,.52,-2.61,1.2,.39,.14)
   b.finish('Sliding sushi order')
   stage.hazards.push({pivot,s,branch,j})
 }
}
export function buildSky(scene,g){
 disposeSky(scene)
 const stage=current={scene,root:new T.Group(),road:surfaceMaterial(),short:surfaceMaterial('cut'),rubber:surfaceMaterial('pipe'),
  toy:solidMaterial(),glow:solidMaterial(true),hazards:[]}
 stage.pipe=new T.MeshStandardMaterial({transparent:true,opacity:.25,roughness:.17,metalness:.13,color:0x91dcff,
  side:T.DoubleSide,depthWrite:false})
 stage.pipe.forceSinglePass=true;stage.pipe.userData.noShadow=true;stage.pipe.userData.tube=true
 scene.add(stage.root)
 scene.background=new T.Color(backdrop);scene.fog=new T.FogExp2(0xad8679,.00175)
 for(const c of TRACK_CHUNKS){
   const count=Math.ceil(c.count/184)
   for(let j=0;j<count;j++)roadGeometry(stage,c,mix(c.s,c.end,j/count),mix(c.s,c.end,(j+1)/count))
 }
 roadMarkings(stage);architecture(stage);buildVenue(stage)
 skyUpdate(g,0)
}
export function disposeSky(scene){
 if(current&&current.scene===scene){
   disposeTree(current.root);current=null
 }
}
export function skyUpdate(g,dt){
 if(!current||!g.sky)return
 animateVenue(current,g)
 for(const {pivot,s,branch,j} of current.hazards){
   const p=frame(s,branch,swingAt(j,g.t))
   skyPlace(pivot,p)
   pivot.rotateZ(Math.cos(g.t*3+j)*.1)
 }
}

const cameras=new WeakMap()
const A=new T.Vector3(),U=new T.Vector3(),F=new T.Vector3(),L=new T.Vector3(),look=new T.Vector3(),a0=new T.Vector3()
export function skyCamera(c,p,g,dt,width,height,j=0){
 let state=cameras.get(c)
 const cut=!state||state.g!==g||state.i!==p.i||state.cutID!==p.cutID||Math.abs(state.s-p.s)>26
 if(cut){
   state={g,i:p.i,cutID:p.cutID,roll:0,yaw:p.yaw||0,zoom:0}
   cameras.set(c,state);c.userData.cut=true
 }
 state.s=p.s
 const aspect=width/height,truck=p.model===2||p.model===4
 const fast=clamp((Math.abs(p.v)-15)/62,0,1),boost=clamp(p.boost*3,0,1)
 state.zoom=mix(state.zoom,fast+boost*.42,1-Math.exp(-dt*7))
 const rawYaw=(p.yaw||0)*(g.cfg.assist!==false?.53:1)
 state.yaw+=Math.atan2(Math.sin(rawYaw-state.yaw),Math.cos(rawYaw-state.yaw))*(1-Math.exp(-dt*9))
 const cy=Math.cos(state.yaw),sy=Math.sin(state.yaw)
 A.set(p.x,p.y,p.z)
 L.set(p.lx,p.ly,p.lz).normalize()
 U.set(p.ux,p.uy,p.uz).normalize()
 F.set(p.fx,p.fy,p.fz).multiplyScalar(cy).addScaledVector(L,sy).normalize()
 A.addScaledVector(U,-Math.max(0,p.h||0)*.19)
 const back=p.dead?8.5:(truck?9.7:9.08)*(aspect<1.05?1.16:1)
 const lift=p.dead?3.5:(truck?5.98:5.4)
 c.position.copy(A).addScaledVector(U,lift).addScaledVector(F,-back)
 c.up.copy(U)
 look.copy(A).addScaledVector(F,p.dead?0:4.4).addScaledVector(U,p.dead?1.3:1.53)
 c.lookAt(look)
 c.clearViewOffset()
 c.near=p.dead?2.35:2.25;c.far=610;c.aspect=aspect
 c.fov=p.dead?50:57.5+state.zoom*10.8
 c.updateProjectionMatrix()
 if(current)focusVenue(current,c,width)
}
