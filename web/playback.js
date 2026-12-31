// The host owns the entire race. Between snapshots, draw everyone on one
// course clock. Interpolate road coordinates rather than chord-cutting across
// a loop. Never interpolate a reset, a rescue cut or a change of deck.
import {clamp,frame,laneDelta,laneOrigin,wrap,CIRCLE,inPipe,mix} from './sky-track.js'

export function slide(old,next,p,ratio){
 Object.assign(p,next)
 if(!old||old.cutID!==next.cutID||!!old.dead!==!!next.dead||
   Math.abs(old.s-next.s)>11||old.s===next.s&&old.lane===next.lane&&old.h===next.h)return p
 // Both branches have their own lane origin. Convert to the common
 // cross-section before blending so the path does not leap at either seam.
 const from=laneOrigin(old.s,old.branch),to=laneOrigin(next.s,next.branch)
 if(from&&to&&from!==to)return p
 const delta=laneDelta(old,next)+to-from
 if(Math.abs(delta)>9)return p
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
