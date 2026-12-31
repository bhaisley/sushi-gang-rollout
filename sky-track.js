// Counter Escape. Distances are metres along a closed ribbon. The shorter
// branch has its own metric and shares only its endpoints with the high road.
// Numerical integration is independent of rendering and also runs on Node.
export const TAU=Math.PI*2
export const clamp=(x,a,b)=>x<a?a:x>b?b:x
export const mix=(a,b,t)=>a+(b-a)*t
export function smooth(x){x=clamp(x,0,1);return x*x*(3-2*x)}
export const RADIUS=14.5
export const CIRCLE=TAU*RADIUS
export const WIDTH=9.25
export const gridLane=(row,side)=>(row===0?2.1:row===1?5.25:3.2)*side
export const kitchenCenter=7,diningCenter=-4.8
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const norm=v=>{let m=Math.hypot(...v);return v.map(x=>x/m)}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const linear=(a,b,t)=>a.map((x,k)=>mix(x,b[k],t))
const subtract=(a,b)=>a.map((x,k)=>x-b[k])
const distance=(a,b)=>Math.hypot(...subtract(a,b))

// Evaluate the analytic tangent and authored banking. The vertical helix
// carries a continuous axis through both places its tangent points straight up.
function basis(point,tangent,bank=0,up=[0,1,0]){
 const f=norm(tangent),side=norm(cross(up,f)),c=Math.cos(bank),s=Math.sin(bank)
 const l=norm(side.map((x,i)=>x*c+cross(f,side)[i]*s))
 return {point,f,l}
}
function cubic(a,b,c,d,bank0=0,bank1=0,peak=0){
 return t=>{
  let u=1-t
  const p=a.map((v,k)=>v*u*u*u+3*b[k]*u*u*t+3*c[k]*u*t*t+d[k]*t*t*t)
  const f=a.map((v,k)=>(b[k]-v)*u*u+2*(c[k]-b[k])*u*t+(d[k]-c[k])*t*t)
  return basis(p,f,mix(bank0,bank1,smooth(t))+peak*16*u*u*t*t)
 }
}
const line=(a,b)=>t=>basis(linear(a,b,t),subtract(b,a))
function helix(t){
 const a=t*TAU,s=Math.sin(a),c=Math.cos(a)
 return basis([-100+36*smooth(t),14+30*(1-c),-48+30*s],[216*t*(1-t),s*30*TAU,c*30*TAU],0,[0,c,-s])
}

// Resample by physical arc length. Segment boundaries are placed at whole
// metres for deterministic line crossings and interpolation at high speed.
function sample(pieces){
 const raw=[],meters=[]
 let length=0
 for(const piece of pieces){
  for(let j=raw.length?1:0;j<=512;j++){
   const pt=piece(j/512)
   if(raw.length)length+=distance(pt.point,raw[raw.length-1].point)
   raw.push({...pt,s:length})
  }
 }
 const count=Math.round(length)
 for(let j=0,k=1;j<=count;j++){
  const s=j*length/count
  while(k<raw.length-1&&raw[k].s<s)k++
  let a=raw[k-1],b=raw[k],t=(s-a.s)/(b.s-a.s)
  const f=norm(linear(a.f,b.f,t)),u=norm(cross(f,linear(a.l,b.l,t))),l=norm(cross(u,f))
  const [x,y,z]=linear(a.point,b.point,t)
  meters.push({x,y,z,a:Math.atan2(f[0],f[2]),fx:f[0],fy:f[1],fz:f[2],lx:l[0],ly:l[1],lz:l[2],ux:u[0],uy:u[1],uz:u[2],f,l,u})
 }
 for(let i=0;i<=count;i++){
  const a=Math.max(0,i-2),b=Math.min(count,i+2),p=meters[i]
  const change=subtract(meters[b].f,meters[a].f)
  p.kl=dot(change,p.l)/(b-a)
  p.ku=dot(change,p.u)/(b-a)
 }
 for(const p of meters){delete p.f;delete p.l;delete p.u}
 return {meters,count}
}

const start=sample([line([-100,14,-155],[-100,14,-48])])
const loop=sample([helix])
const exit=sample([line([-64,14,-48],[-64,14,18])])
const high=sample([
 cubic([-68.8,14,18],[-68.8,14,79],[-56,32,119],[24,32,119],0,-.14,-.42),
 cubic([24,32,119],[111,32,119],[130.8,14,85],[130.8,14,24],-.14,0,-.51)
])
const low=sample([
 cubic([-57,14,18],[-57,14,56],[-30,7,61],[6,7,61],0,-.07,-.45),
 cubic([6,7,61],[74,7,61],[119,14,70],[119,14,24],-.07,0,-.38)
])
const inrun=sample([line([126,14,24],[126,14,-21])])
const pipe=sample([line([126,14,-21],[126,14,-366])])
const skyline=sample([
 cubic([126,14,-366],[126,14,-419],[92,45,-450],[48,45,-450],0,-.31,-.39),
 cubic([48,45,-450],[4,45,-450],[-30,63,-420],[-30,59,-363],-.31,.09,-.46),
 cubic([-30,59,-363],[-30,55,-307],[33,21,-320],[33,22,-258],.09,.1,.28),
 cubic([33,22,-258],[33,23,-208],[-5,39,-216],[-5,45,-163],.1,-.08,.25),
 cubic([-5,45,-163],[-5,50,-119],[12,35,-135],[12,36,-85],-.08,.08,-.18)
])
const overpass=sample([
 cubic([12,36,-85],[12,37,-32],[-11,39,-2],[-60,39,-2],.08,.29,.16),
 cubic([-60,39,-2],[-110,39,-2],[-188,25,-9],[-188,18,-88],.29,.24,.26)
])
const home=sample([
 cubic([-188,18,-88],[-188,13,-158],[-212,12,-258],[-151,12,-258],.24,.28,.29),
 cubic([-151,12,-258],[-112,12,-258],[-100,14,-228],[-100,14,-200],.28,0,.49),
 line([-100,14,-200],[-100,14,-155])
])
const corners=[start,loop,exit,high,inrun,pipe,skyline,overpass,home]
let total=0
for(let p of corners){p.s=total;total+=p.count;p.end=total}
low.s=high.s;low.end=high.end
export const LENGTH=total
export const markers={start:0,loop:loop.s,exit:exit.s,fork:high.s,join:inrun.s,pipe:pipe.s,out:skyline.s,city:overpass.s,home:home.s,length:total}
export const TRACK_CHUNKS=corners.concat(low)
export const lowRoute=low
export const highRoute=high
export const branchRatio=low.count/high.count
export const cycle=s=>s-Math.floor(s/total)*total
export const gap=(a,b)=>cycle(b-a+total/2)-total/2
export const wrap=(a,c)=>a-c*Math.floor(a/c+.5)
export function inPipe(s){s=cycle(s);return s>=pipe.s+16&&s<=pipe.end-16}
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
 if(s>=pipe.s&&s<pipe.end){
   const t=clamp(Math.min(s-pipe.s,pipe.end-s)/16,0,1)
   return mix(WIDTH,CIRCLE/2,smooth(t))
 }
 return WIDTH+2.55*smooth(1-Math.min(Math.abs(s-high.s),Math.abs(s-high.end))/36)
}

export function chunkAt(s,branch){
 if(branch&&s>=high.s&&s<high.end)return low
 for(const c of corners)if(s<c.end)return c
 return home
}
export function section(s){
 s=cycle(s)
 if(s<loop.s)return 'Sushi counter'
 if(s<exit.s)return 'Conveyor loop'
 if(s<high.s)return 'Order split'
 if(s<inrun.s)return 'Dining rail'
 if(s<pipe.s)return 'Dispatch'
 if(s<skyline.s)return 'Delivery tube'
 if(s<overpass.s)return 'Tea bar'
 if(s<home.s)return 'Dining bridge'
 return 'Last order'
}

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
 if(c===pipe){
  const curvature=smooth(Math.min(m-c.s,c.end-m)/16)/RADIUS
  if(curvature>1e-6){
   const r=1/curvature,angle=lane*curvature,ca=Math.cos(angle),sa=Math.sin(angle)
   dx=(r-h)*sa;dy=r-(r-h)*ca
   let x=lx*ca+ux*sa,y=ly*ca+uy*sa,z=lz*ca+uz*sa
   ux=ux*ca-lx*sa;uy=uy*ca-ly*sa;uz=uz*ca-lz*sa
   lx=x;ly=y;lz=z
   out.x=mix(a.x,b.x,t)-dx;out.y=mix(a.y,b.y,t)+dy;out.z=mix(a.z,b.z,t)
  }else{out.x=x-dx;out.y=y+dy;out.z=z}
 }else{
  out.x=x+dx*lx+dy*ux;out.y=y+dx*ly+dy*uy;out.z=z+dx*lz+dy*uz
 }
 out.fx=fx;out.fy=fy;out.fz=fz;out.lx=lx;out.ly=ly;out.lz=lz;out.ux=ux;out.uy=uy;out.uz=uz
 out.kl=mix(a.kl,b.kl,t);out.ku=mix(a.ku,b.ku,t);out.a=Math.atan2(fx,fz)
 return out
}
export const path=Array.from({length:total},(_,s)=>frame(s,false,0,0,{s,lane:0}))
export const lowPath=Array.from({length:low.count},(_,i)=>frame(low.s+i/branchRatio,true,0,0,{s:low.s+i/branchRatio,lane:0}))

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

export const boostStrips=[
 // metre, lane, width, branch, length
 [64,0,18,false,8],[exit.s+13,0,18,false,7],
 [high.s+71,4,6,false,9],[high.s+190,-4,6,false,10],
 [pipe.s+70,CIRCLE/2,13,false,10],[pipe.s+160,0,7,false,8],[pipe.s+222,CIRCLE/2,16,false,9],
 [skyline.s+66,-4.25,5,false,9],[skyline.s+282,3.9,5,false,8],
 [overpass.s+65,-4.3,6,false,7],[overpass.s+206,4.6,6,false,9],
 [home.s+6,-3,6,false,10],[total-101,3.7,6,false,8],[total-40,-3.7,6,false,8]
]
export const hazards=[
 [high.s+84,true,3.45,1.54],[high.s+172,true,3.18,2.01],[high.s+248,true,3.01,1.85],
 [pipe.s+112,false,5,1.1],[pipe.s+226,false,5.2,1.43],[skyline.s+216,false,6.8,1.92],
 [home.s+118,false,6.6,1.9],[total-67,false,6.6,1.44]
]
export const swingAt=(j,t)=>Math.sin(t*hazards[j][3]+j*1.73)*hazards[j][2]
export const jumps=[[skyline.s+358,0,8],[home.s+27,-3,7]]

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
