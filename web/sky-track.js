// The active course. Distances are metres along a closed ribbon. The shorter
// branch has its own metric and shares only its endpoints with the high road.
// Exports are live bindings: setCourse swaps the whole road before a race and
// every importer, in the browser or on the host, sees the new one at once.
import {TAU,CIRCLE,RADIUS,WIDTH,clamp,mix,smooth,sample,cutCenter,mainCenter} from './course-kit.js'
import {courses,courseById} from './courses/index.js'
export {TAU,CIRCLE,RADIUS,WIDTH,clamp,mix,smooth}
// Every race has ten cars, two to a row of the starting grid.
export const RACERS=10,ROWS=RACERS/2
export const gridLane=(row,side)=>[2.1,5.25,3.2,5.6,2.4][row]*side
export const kitchenCenter=cutCenter,diningCenter=mainCenter

export let activeCourse,LENGTH=0,branchRatio=1
export let TRACK_CHUNKS=[],lowRoute,highRoute
export let path=[],lowPath=[],boostStrips=[],hazards=[],jumps=[],flows=[],slicks=[],openEdges=[],loops=[]
// Markers keep one identity. Sections a course does not have are NaN, so any
// comparison with them is false instead of quietly matching the start line.
export const markers={}
let corners=[],high,low,pipe,total=0
const compiled=new Map()
function compile(course){
 if(compiled.has(course.id))return compiled.get(course.id)
 const chunks=[],M={start:0,loop:NaN,exit:NaN,fork:NaN,join:NaN,pipe:NaN,out:NaN,city:NaN,home:NaN,late:NaN}
 let at=0
 for(const s of course.sections){
  const c=Object.assign(sample(s.pieces),{id:s.id,name:s.name,tube:!!s.tube,loop:!!s.loop,step:s.step||0,s:at})
  at+=c.count;c.end=at;M[s.id]=c.s;chunks.push(c)
 }
 M.length=at
 const find=f=>chunks.find(f),fork=find(c=>c.id==='fork')
 const cut=Object.assign(sample(course.low.pieces),{id:'cut',name:course.cutArea,step:course.low.step||0,s:fork.s,end:fork.end})
 M.join=fork.end
 const tube=find(c=>c.tube)
 if(tube){M.pipe=tube.s;M.out=tube.end}
 M.late=course.late(M)
 const data={course,chunks,cut,fork,tube,M}
 compiled.set(course.id,data)
 return data
}
export function setCourse(id){
 const course=courseById(id)
 if(activeCourse===course)return course
 const d=compile(course)
 activeCourse=course
 corners=d.chunks;high=highRoute=d.fork;low=lowRoute=d.cut;pipe=d.tube
 total=LENGTH=d.M.length
 for(const k in markers)delete markers[k]
 Object.assign(markers,d.M)
 TRACK_CHUNKS=corners.concat(low)
 branchRatio=low.count/high.count
 boostStrips=course.boosts(markers);hazards=course.hazards(markers);jumps=course.jumps(markers)
 flows=course.flows(markers);slicks=course.slicks(markers);openEdges=course.open(markers)
 loops=corners.filter(c=>c.loop)
 d.path??=Array.from({length:total},(_,s)=>frame(s,false,0,0,{s,lane:0}))
 d.lowPath??=Array.from({length:low.count},(_,i)=>frame(low.s+i/branchRatio,true,0,0,{s:low.s+i/branchRatio,lane:0}))
 path=d.path;lowPath=d.lowPath
 return course
}
export {courses}
export const cycle=s=>s-Math.floor(s/total)*total
export const gap=(a,b)=>cycle(b-a+total/2)-total/2
export const wrap=(a,c)=>a-c*Math.floor(a/c+.5)
export function inPipe(s){if(!pipe)return false;s=cycle(s);return s>=pipe.s+16&&s<=pipe.end-16}
export function laneDelta(p,q){
 const d=q.lane-p.lane
 return inPipe(p.s)&&inPipe(q.s)?wrap(d,CIRCLE):d
}
export function laneOrigin(s,branch=false){
 const m=cycle(s)
 return m>=high.s&&m<high.end?(branch?kitchenCenter:diningCenter):0
}

// A guided attack can follow a car across either mouth of the junction.
// It cannot cross the air between two separate decks. Only the portion
// travelled inside the Kitchen uses the shortcut's shorter metric.
export function shareRoad(p,q){
 if(!!p.branch===!!q.branch)return true
 return laneOrigin(p.branch?q.s:p.s)===0
}
export function roadGap(p,q){
 const d=gap(p.s,q.s)
 if(!p.branch&&!q.branch)return d
 if(p.branch&&q.branch)return d*branchRatio
 const low=cycle(p.branch?p.s:q.s)
 const inside=(p.branch?d:-d)>0?high.end-low:low-high.s
 return d-Math.sign(d)*(1-branchRatio)*Math.min(inside,Math.abs(d))
}
export function roadSide(p,q){
 return laneDelta(p,q)+(laneOrigin(q.s,q.branch)-laneOrigin(p.s,p.branch))
}
export function widthAt(s,branch=false){
 if(s>=high.s&&s<high.end){
   const t=smooth(Math.min(s-high.s,high.end-s)/30)
   return branch?mix(4.8,5.7,t):mix(7,WIDTH,t)
 }
 if(pipe&&s>=pipe.s&&s<pipe.end){
   const t=clamp(Math.min(s-pipe.s,pipe.end-s)/16,0,1)
   return mix(WIDTH,CIRCLE/2,smooth(t))
 }
 return WIDTH+2.55*smooth(1-Math.min(Math.abs(s-high.s),Math.abs(s-high.end))/36)
}

export function chunkAt(s,branch){
 if(branch&&s>=high.s&&s<high.end)return low
 for(const c of corners)if(s<c.end)return c
 return corners[corners.length-1]
}
export const section=s=>chunkAt(cycle(s),false).name

// Calling with an explicit chunk keeps separate, crack-free road edges at
// the two junctions. The circular pipe uses arc distance, not a camera roll.
export function frame(s,branch=false,lane=0,h=0,out={},chunk=null){
 const m=chunk?clamp(s,chunk.s,chunk.end):cycle(s)
 const c=chunk||chunkAt(m,branch)
 const pos=clamp((m-c.s)*(c===low?branchRatio:1),0,c.count),i=Math.min(c.count-1,Math.floor(pos)),t=pos-i
 const a=c.meters[i],b=c.meters[i+1]
 const x=mix(a.x,b.x,t),y=mix(a.y,b.y,t),z=mix(a.z,b.z,t)
 const fx=mix(a.fx,b.fx,t),fy=mix(a.fy,b.fy,t),fz=mix(a.fz,b.fz,t)
 let lx=mix(a.lx,b.lx,t),ly=mix(a.ly,b.ly,t),lz=mix(a.lz,b.lz,t)
 let ux=mix(a.ux,b.ux,t),uy=mix(a.uy,b.uy,t),uz=mix(a.uz,b.uz,t)
 let dx=lane,dy=h
 let kl=mix(a.kl,b.kl,t),ku=mix(a.ku,b.ku,t)
 if(c===pipe){
  const curvature=smooth(Math.min(m-c.s,c.end-m)/16)/RADIUS
  if(curvature>1e-6){
   const r=1/curvature,angle=lane*curvature,ca=Math.cos(angle),sa=Math.sin(angle)
   dx=(r-h)*sa;dy=r-(r-h)*ca
   out.x=x+dx*lx+dy*ux;out.y=y+dx*ly+dy*uy;out.z=z+dx*lz+dy*uz
   // A bending tube is longer on the outside wall. Express its curvature in
   // the driver's own rolled frame so speed follows the actual surface.
   const along=kl*dx+ku*dy,roll=ku*ca-kl*sa
   kl=Math.abs(lane)>.5?(along-roll*h)/lane:kl;ku=roll
   let vx=lx*ca+ux*sa,vy=ly*ca+uy*sa,vz=lz*ca+uz*sa
   ux=ux*ca-lx*sa;uy=uy*ca-ly*sa;uz=uz*ca-lz*sa
   lx=vx;ly=vy;lz=vz
  }else{out.x=x+dx*lx+dy*ux;out.y=y+dx*ly+dy*uy;out.z=z+dx*lz+dy*uz}
 }else{
  out.x=x+dx*lx+dy*ux;out.y=y+dx*ly+dy*uy;out.z=z+dx*lz+dy*uz
 }
 out.fx=fx;out.fy=fy;out.fz=fz;out.lx=lx;out.ly=ly;out.lz=lz;out.ux=ux;out.uy=uy;out.uz=uz
 out.kl=kl;out.ku=ku;out.a=Math.atan2(fx,fz)
 return out
}

// Integrate across the fork in physical distance. Only lane position selects
// a route. No teleport on crossing or when backing up over the join.
export function advance(p,metres){
 const s0=cycle(p.s),sign=metres>=0?1:-1
 if(p.branch){
  const d=(sign>0?high.end-s0:high.s-s0)*branchRatio
  if(sign>0?metres>=d:metres<d){
    p.s+=d/branchRatio+(metres-d)
    p.lane+=kitchenCenter;p.branch=false
  }else p.s+=metres/branchRatio
 }else if(s0>=high.s&&s0<high.end){
   if(s0+metres>=high.end||s0+metres<high.s)p.lane+=diningCenter
   p.s+=metres
 }else{
   const d=sign>0?high.s-s0:high.end-s0
   if(d*sign>=0&&(sign>0?metres>=d:metres<d)){
     p.branch=p.lane>2.2;p.lane-=p.branch?kitchenCenter:diningCenter
     p.s+=d+(metres-d)/(p.branch?branchRatio:1)
   }else p.s+=metres
 }
 if(inPipe(p.s))p.lane=wrap(p.lane,CIRCLE)
}

export const swingAt=(j,t)=>Math.sin(t*hazards[j][3]+j*1.73)*hazards[j][2]

// A noodle follows the road between its two sockets, including around the
// cylinder seam. Interpolate physical lanes across the offset at a fork.
// The last callback argument is progress along the strand, from zero to one.
export function traceTether(a,b,line,time=0){
 if(!shareRoad(a,b))return
 const d=gap(a.s,b.s),branch=a.branch||b.branch
 const x=a.lane+laneOrigin(a.s,a.branch),dx=roadSide(a,b)
 const n=clamp(Math.ceil(Math.hypot(d,dx)*.19),4,18)
 let px=a.x+a.ux,py=a.y+a.uy,pz=a.z+a.uz
 const q={}
 for(let i=1;i<=n;i++){
   const t=i/n,m=cycle(a.s+t*d)
   let x1,y1,z1
   if(i===n){
     x1=b.x+b.ux;y1=b.y+b.uy;z1=b.z+b.uz
   }else{
     const arc=Math.sin(Math.PI*t),wave=TAU*t*2.5-11*time
     const height=mix(a.h||0,b.h||0,t)+1+arc*(.79+.24*Math.sin(wave))
     let lane=x+t*dx-laneOrigin(m,branch)+arc*.23*Math.cos(wave)
     if(!inPipe(m))lane=clamp(lane,-widthAt(m,branch),widthAt(m,branch))
     frame(m,branch,lane,height,q)
     x1=q.x;y1=q.y;z1=q.z
   }
   line(px,py,pz,x1-px,y1-py,z1-pz,t)
   px=x1;py=y1;pz=z1
 }
}
setCourse(courses[0].id)
