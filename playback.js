// The host owns the entire race. Between snapshots, draw everyone on one
// course clock. Interpolate road coordinates rather than chord-cutting across
// a loop. Never interpolate a reset, a rescue cut or a change of deck.
import {clamp,frame,laneDelta,laneOrigin,wrap,CIRCLE,inPipe,mix} from './sky-track.js'

// Sideways metres between two poses of one car, or NaN when it was rescued,
// popped or changed decks in between and the two must not be blended.
function across(old,next){
 if(!old||old.cutID!==next.cutID||!!old.dead!==!!next.dead||Math.abs(old.s-next.s)>11)return NaN
 // Both branches have their own lane origin. Convert to the common
 // cross-section before blending so the path does not leap at either seam.
 const from=laneOrigin(old.s,old.branch),to=laneOrigin(next.s,next.branch)
 if(from&&to&&from!==to)return NaN
 const delta=laneDelta(old,next)+to-from
 return Math.abs(delta)>9?NaN:delta
}
export function slide(old,next,p,ratio){
 Object.assign(p,next)
 if(old&&old.s===next.s&&old.lane===next.lane&&old.h===next.h)return p
 const delta=across(old,next)
 if(Number.isNaN(delta))return p
 const from=laneOrigin(old.s,old.branch)
 p.s=mix(old.s,next.s,ratio)
 p.branch=!!(old.branch||next.branch)&&!!laneOrigin(p.s)
 p.lane=old.lane+from+delta*ratio-laneOrigin(p.s,p.branch)
 if(inPipe(p.s))p.lane=wrap(p.lane,CIRCLE)
 p.h=mix(old.h||0,next.h||0,ratio)
 if(next.yaw!==undefined)p.yaw=old.yaw+wrap(next.yaw-old.yaw,2*Math.PI)*ratio
 if(next.tilt!==undefined)p.tilt=mix(old.tilt,next.tilt,ratio)
 return frame(p.s,p.branch,p.lane,p.h,p)
}
export function playback(g){
 const view={...g,drivers:[],balls:[],cones:[]}
 let samples=[],clock=0,delay=.034
 function push(state){
   if(state.t===samples.at(-1)?.t)return
   if(!samples.length||state.t<clock||state.t-clock>.2){
     samples=[state];clock=state.t
     return
   }
   const spacing=state.t-samples.at(-1).t
   delay=mix(delay,clamp(spacing*1.28,.025,.079),.18)
   samples.push(state)
   while(samples.length>8)samples.shift()
 }
 function draw(dt){
   if(samples.length<2||g.count>0||g.done)return g
   const last=samples.at(-1)
   clock=Math.min(last.t,clock+dt*clamp(1+6*(last.t-delay-clock),.75,1.38))
   while(samples.length>2&&samples[1].t<=clock)samples.shift()
   const a=samples[0],b=samples[1],q=clamp((clock-a.t)/(b.t-a.t),0,1)
   view.t=clock;view.count=g.count;view.leader=b.leader;view.pickups=b.pickups
   view.events=b.events.filter(e=>e.t<=clock)
   for(const key of ['drivers','balls','cones']){
     const list=view[key],previous=a[key],next=b[key]
     for(let j=0;j<next.length;j++){
       const from=key==='balls'&&previous[j]?.id!==next[j].id?previous.find(v=>v.id===next[j].id):previous[j]
       slide(from,next[j],list[j]??={},q)
     }
     list.length=next.length
   }
   return view
 }
 return {push,draw}
}

// Online, a guest's race runs ahead of the last news from the host. When news
// arrives the cars are corrected at once, but drawn where they were, and that
// gap closes in a moment. Events get their own numbers, so each one that was
// guessed here and then confirmed by the host is only heard once.
const guessed=new Set(['fire','special','boost','brace','check','drift','slide','trick','stunt','rocket','jump','land','skid','inverted','grab','cone','bump','graze'])
export function shadow(g,me){
 const view={...g,drivers:g.drivers.map(p=>({...p})),balls:[],cones:g.cones.map(c=>({...c})),events:[]}
 let gaps=new Map(),before=new Map(),shots=new Map(),number=0
 const pose=({s,lane,h,yaw,branch,cutID,dead})=>({s,lane,h,yaw,branch,cutID,dead})
 function mark(){
  before=new Map()
  view.drivers.forEach((p,i)=>before.set('p'+i,pose(p)))
  view.cones.forEach((c,i)=>before.set('c'+i,pose(c)))
  for(const b of view.balls)before.set(b.id,pose(b))
 }
 function gapOf(key,next){
  const old=before.get(key),x=across(old,next)
  if(Number.isNaN(x))return
  const gap={s:old.s-next.s,x:-x,h:(old.h||0)-(next.h||0),yaw:next.yaw===undefined?0:wrap(old.yaw-next.yaw,2*Math.PI)}
  if(Math.abs(gap.s)+Math.abs(gap.x)+Math.abs(gap.h)+Math.abs(gap.yaw)>.002)gaps.set(key,gap)
 }
 function settle(){
  gaps=new Map()
  g.drivers.forEach((p,i)=>gapOf('p'+i,p))
  g.cones.forEach((c,i)=>gapOf('c'+i,c))
  for(const b of g.balls)gapOf(b.id,b)
 }
 function put(key,next,out){
  Object.assign(out,next)
  const gap=gaps.get(key)
  if(!gap)return out
  const x=next.lane+laneOrigin(next.s,next.branch)+gap.x
  out.s=next.s+gap.s
  out.branch=!!laneOrigin(out.s,true)&&(laneOrigin(next.s,next.branch)?!!next.branch:x>2.2)
  out.lane=x-laneOrigin(out.s,out.branch)
  if(inPipe(out.s))out.lane=wrap(out.lane,CIRCLE)
  out.h=(next.h||0)+gap.h
  if(next.yaw!==undefined)out.yaw=next.yaw+gap.yaw
  return frame(out.s,out.branch,out.lane,out.h,out)
 }
 function draw(dt){
  const k=Math.exp(-dt*11)
  for(const [key,gap] of gaps){
   gap.s*=k;gap.x*=k;gap.h*=k;gap.yaw*=k
   if(Math.abs(gap.s)+Math.abs(gap.x)+Math.abs(gap.h)+Math.abs(gap.yaw)<.002)gaps.delete(key)
  }
  for(const key of ['t','count','leader','changes','done','openAir'])view[key]=g[key]
  g.drivers.forEach((p,i)=>put('p'+i,p,view.drivers[i]))
  g.cones.forEach((c,i)=>put('c'+i,c,view.cones[i]))
  const live=new Map()
  view.balls=g.balls.map(b=>{const o=put(b.id,b,shots.get(b.id)||{});live.set(b.id,o);return o})
  shots=live;view.pickups=g.pickups
  view.events=view.events.filter(e=>view.t-e.t<2.85)
  return view
 }
 // Sure events come from the host. The rest are this driver's own actions,
 // which should not wait for the round trip.
 function hear(e,sure){
  if(!sure&&(e.i!==me||!guessed.has(e.type)))return
  const twin=view.events.find(o=>o.type===e.type&&o.i===e.i&&(sure?o.guess&&Math.abs(o.at-e.t)<.3:Math.abs(o.at-e.t)<.1))
  if(twin){
   if(sure)twin.guess=false
   return
  }
  view.events.push({...e,at:e.t,t:Math.max(e.t,view.t),id:++number,guess:!sure})
 }
 return {view,mark,settle,draw,hear}
}
