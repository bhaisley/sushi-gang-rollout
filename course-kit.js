// Authoring tools for every course. A course is a closed ribbon made of named
// sections. Each section is a list of analytic pieces which are resampled by
// arc length. Nothing here knows about rendering, so the host and the tests
// build exactly the same road as the browser.
export const TAU=Math.PI*2
export const clamp=(x,a,b)=>x<a?a:x>b?b:x
export const mix=(a,b,t)=>a+(b-a)*t
export function smooth(x){x=clamp(x,0,1);return x*x*(3-2*x)}
// Every delivery tube shares one bore. The fork lane offsets are shared too,
// so weapons, drafting and the computer drivers behave alike on all courses.
export const RADIUS=14.5
export const CIRCLE=TAU*RADIUS
export const WIDTH=9.25
export const cutCenter=7,mainCenter=-4.8
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const norm=v=>{let m=Math.hypot(...v);return v.map(x=>x/m)}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const linear=(a,b,t)=>a.map((x,k)=>mix(x,b[k],t))
const subtract=(a,b)=>a.map((x,k)=>x-b[k])
const distance=(a,b)=>Math.hypot(...subtract(a,b))

// Evaluate the analytic tangent and authored banking. The vertical helix
// carries a continuous axis through both places its tangent points straight up.
export function basis(point,tangent,bank=0,up=[0,1,0]){
 const f=norm(tangent),side=norm(cross(up,f)),c=Math.cos(bank),s=Math.sin(bank)
 const l=norm(side.map((x,i)=>x*c+cross(f,side)[i]*s))
 return {point,f,l}
}
export function cubic(a,b,c,d,bank0=0,bank1=0,peak=0){
 return t=>{
  let u=1-t
  const p=a.map((v,k)=>v*u*u*u+3*b[k]*u*u*t+3*c[k]*u*t*t+d[k]*t*t*t)
  const f=a.map((v,k)=>(b[k]-v)*u*u+2*(c[k]-b[k])*u*t+(d[k]-c[k])*t*t)
  return basis(p,f,mix(bank0,bank1,smooth(t))+peak*16*u*u*t*t)
 }
}
export const line=(a,b)=>t=>basis(linear(a,b,t),subtract(b,a))
// A full vertical loop. It enters at point p along the horizontal heading f and
// leaves parallel, moved sideways so the two ends of the ring never touch.
export function loopTheLoop(p,f,radius=30,shift=36){
 const l=[f[2],0,-f[0]]
 return t=>{
  const a=t*TAU,s=Math.sin(a),c=Math.cos(a),x=shift*smooth(t),dx=shift*6*t*(1-t)
  return basis(
   [p[0]+l[0]*x+f[0]*radius*s,p[1]+radius*(1-c),p[2]+l[2]*x+f[2]*radius*s],
   [l[0]*dx+f[0]*c*radius*TAU,s*radius*TAU,l[2]*dx+f[2]*c*radius*TAU],0,
   [-f[0]*s,c,-f[2]*s])
 }
}
// The belt rolls once around its own centre line while it runs straight on.
export function twist(a,b,turns=1){
 const f=subtract(b,a)
 return t=>basis(linear(a,b,t),f,turns*TAU*smooth(t))
}
// A smooth road through a list of way points. Each is [x,y,z,bank]. Tangents
// at the ends are headings, so neighbouring sections always join cleanly.
export function spline(points,from,to,tension=.5){
 const n=points.length,at=points.map(p=>p.slice(0,3)),bank=points.map(p=>p[3]||0)
 const gaps=at.slice(1).map((p,i)=>distance(at[i],p))
 const heading=at.map((p,i)=>i===0?norm(from):i===n-1?norm(to):
  norm(linear(subtract(p,at[i-1]).map(x=>x/gaps[i-1]),subtract(at[i+1],p).map(x=>x/gaps[i]),gaps[i-1]/(gaps[i-1]+gaps[i]))))
 return at.slice(1).map((p,i)=>{
  const k=gaps[i]*tension*.74,a=at[i]
  return cubic(a,a.map((x,j)=>x+heading[i][j]*k),p.map((x,j)=>x-heading[i+1][j]*k),p,bank[i],bank[i+1])
 })
}
// Shift a point onto the centre of one of the two roads at a junction.
export const beside=(p,f,lane)=>[p[0]+f[2]*lane,p[1],p[2]-f[0]*lane,...p.slice(3)]

// Resample by physical arc length. Segment boundaries are placed at whole
// metres for deterministic line crossings and interpolation at high speed.
export function sample(pieces){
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

