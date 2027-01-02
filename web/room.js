// The rules of a room: who sits where, who is ready, and the race itself.
// The Mac launcher runs it for PYH on one Wi-Fi. Online, the same file runs in
// the host's browser. It knows nothing about sockets, so tests can drive it.
import {start,step,clamp,defaults,playerColors,chassis,names,cars} from './sim.js'
import {courseById} from './courses/index.js'
import {cleanCup,cupCourse} from './cup.js'

export const mostSeats=4
const safe=(n,max,def=0)=>Number.isInteger(n)&&n>=0&&n<=max?n:def
const list=v=>Array.isArray(v)?v.slice(0,mostSeats):[]
// Race settings from another device. Everything else in the message is dropped.
export function cleanRace(cfg){
 const cup=cleanCup(cfg?.cup)
 return {players:clamp(safe(cfg?.players,mostSeats,1),1,mostSeats),laps:clamp(safe(cfg?.laps,5,1),1,5),
  chars:list(cfg?.chars).map((c,i)=>safe(c,names.length-1,defaults[i])),
  models:list(cfg?.models).map(m=>safe(m,cars.length-1)),paint:list(cfg?.paint).map(c=>safe(c,15)),
  assist:cfg?.assist!==false,expert:!!cfg?.expert,
  course:cup?cupCourse(cup).id:courseById(cfg?.course).id,cup,seed:safe(cfg?.seed,9)}
}
export function cleanCar(car,old){
 const char=safe(car?.char,names.length-1,old.char)
 return {char,model:safe(car?.model,cars.length-1,chassis[char]),paint:safe(car?.paint,15,playerColors[char])}
}
const signature=char=>({char,model:chassis[char],paint:playerColors[char]})
const blank=r=>r.tokens.map(()=>({}))
function game(r,cfg){
 const players=r.tokens.reduce((n,t,i)=>t?i+1:n,1),grid=r.cars.slice(0,players)
 r.g=start(cleanRace({...cfg,players,chars:grid.map(c=>c.char),models:grid.map(c=>c.model),paint:grid.map(c=>c.paint),seed:r.round%10}))
 // A free seat between two people belongs to the computer.
 for(let i=0;i<players;i++)r.g.drivers[i].ai=!r.tokens[i]
 r.round++;r.ticks=0;r.racers=[...r.tokens];r.loaded=r.tokens.map(()=>false)
 r.gone=r.tokens.map(()=>r.clock());r.inputs=blank(r);r.paused=false;r.waiting=''
}
// Whoever arrives online during a race picks a driver and gets ready for the
// next one. Everyone in the race is busy until it ends.
const busy=(r,i)=>!!r.g&&(r.patience===Infinity||r.racers[i]===r.tokens[i])
export function selectCar(r,i,car){
 if(!car||busy(r,i))return
 const old=r.cars[i],next=cleanCar(car,old)
 // An unoccupied seat can always move. Two simultaneous choices for the
 // same driver return the second player to their entire previous loadout.
 const other=r.cars.findIndex((c,j)=>j!==i&&c.char===next.char)
 if(other>=0){
  if(r.tokens[other])return
  r.cars[other]=signature(old.char)
 }
 if(old.char!==next.char||old.model!==next.model||old.paint!==next.paint)r.marks[i]=false
 r.cars[i]=next
}
export function present(r,i){
 return !!r.tokens[i]&&!r.interrupted[i]&&r.clock()-r.last[i]<r.silence
}
const guests=r=>r.tokens.map((t,i)=>i).filter(i=>i&&r.tokens[i])
// The launcher waits for both devices. Online, whoever is here decides and
// the computer starts for anyone who dropped out.
export const canStart=r=>r.patience===Infinity?r.ready&&guests(r).every(i=>present(r,i)):guests(r).every(i=>r.marks[i]||!present(r,i))
export function seat(r,i){
 r.last[i]=r.clock();r.interrupted[i]=false
 const info={seat:i,token:r.tokens[i],cars:r.cars,active:!!r.g,ready:r.ready,joined:guests(r).length>0}
 if(!i){info.url=r.url;info.code=r.code}
 return info
}
export function vacate(r,i){
 r.tokens[i]=null;r.marks[i]=false
 if(r.patience===Infinity)hold(r)
}
export function hold(r){
 r.paused=true
 r.inputs=blank(r)
}
const once=['grab','mix','boost','check','brace','special','swing','reset']
export function runCommand(r,i,d){
 if(r.interrupted[i])return
 const g=r.g
 selectCar(r,i,d.car)
 if(i&&!busy(r,i)&&['ready','edit'].includes(d.action))r.marks[i]=d.action==='ready'
 if(d.action==='start'&&!i&&canStart(r)&&d.cfg&&d.round===r.round)game(r,d.cfg)
 if(d.round!==r.round||!g)return
 if(d.loaded)r.loaded[i]=true
 if(!i){
  if(d.action==='lobby'){r.g=null;r.round++;r.paused=false;r.waiting='';r.marks.fill(false);return}
  if(d.action==='pause')hold(r)
  if(d.action==='resume'&&(r.patience!==Infinity||guests(r).every(i=>present(r,i))&&guests(r).length))r.paused=false
 }
 if(r.paused)return
 let a=d.u||{},u=r.inputs[i]
 u.turn=clamp(Number(a.turn)||0,-1,1);u.gas=clamp(Number(a.gas)||0,-1,1);u.brake=clamp(Number(a.brake)||0,0,1)
 u.shoot=!!a.shoot;u.tap||=u.shoot
 for(let k of once)u[k]||=!!a[k]
}
export function snapshot(r,d){
 const {round,paused,ready,cars,g}=r,others=guests(r)
 let response={round,paused,ready,cars,joined:others.length>0,away:others.some(i=>!present(r,i))}
 if(!g)return response
 const {rev,drivers,balls,t,count,done,events,pickups}=g
 response.state={leader:g.leader,changes:g.changes,cones:g.cones,rev,drivers,balls,t,count,done,events,pickups}
 if(round!==d.round||d.rev!==rev)response.cfg=g.cfg
 return response
}
export function away(r,i,round){
 if(!r.g||r.g.done||r.round!==round)return
 r.interrupted[i]=true
 hold(r)
}
export function tick(r){
 if(!r?.g||r.paused||r.g.done)return
 if(!r.tokens.every((t,i)=>present(r,i))){hold(r);return}
 if(!r.loaded.every(Boolean))return
 const u=r.inputs.map((v,i)=>r.clock()-r.last[i]>450?{}:{...v,shoot:v.tap||v.shoot})
 step(r.g,u,1/60)
 for(const v of r.inputs)for(const k of [...once,'tap'])v[k]=false
}
// Online nobody waits long for a missing friend. Hold the race for a moment,
// then let the computer take the wheel until they are back.
export function mind(r){
 const g=r.g,now=r.clock()
 if(!g||g.done)return
 r.waiting=''
 g.drivers.slice(0,g.cfg.players).forEach((p,i)=>{
  if(!r.tokens[i]||r.racers[i]!==r.tokens[i])return p.ai=true
  if(r.loaded[i]&&(!i||present(r,i))){r.gone[i]=0;p.ai=false;return}
  if(!r.gone[i]){
   r.gone[i]=now
   // A connection that keeps dropping may not stop the others every time.
   if(r.ticks&&now-r.stopped<20000)return p.ai=true
   if(r.ticks)r.stopped=now
  }
  if(p.ai)return
  // The first wait covers a slow phone still building the course.
  if(now-r.gone[i]<(r.ticks||r.interrupted[i]?r.patience:r.loading))r.waiting=r.ticks?'lost':'load'
  else p.ai=true
 })
}
export function advance(r,inputs){
 if(!r.g||r.paused||r.waiting||r.g.done)return false
 step(r.g,inputs,1/60);r.ticks++
 return true
}
export function createRoom(url,code,token,car,{size=2,patience=Infinity,clock=Date.now}={}){
 const fill=v=>Array(size).fill(v)
 const room={url,code,tokens:[token,...fill(null).slice(1)],cars:defaults.slice(0,size).map(signature),last:[clock(),...fill(0).slice(1)],
  interrupted:fill(false),marks:fill(false),racers:fill(null),loaded:fill(false),gone:fill(0),
  round:0,ticks:0,tries:0,stopped:-Infinity,paused:false,waiting:'',patience,loading:25000,silence:4000,clock,
  // Everyone who joined has pressed Ready, and there is someone to race.
  get ready(){const all=guests(this);return all.length>0&&all.every(i=>this.marks[i])}}
 selectCar(room,0,car)
 return room
}
