// Authoritative race state for the two devices. No sockets or third-party
// services are needed to run the lobby, rejoin and race regression tests.
import {start,step,clamp,playerColors,chassis} from './web/sim.js'
import {courseById} from './web/courses/index.js'

function safe(n,max,def=0){return Number.isInteger(n)&&n>=0&&n<=max?n:def}
function game(r,cfg){
 r.g=start({players:2,laps:safe(cfg.laps,5,1),models:r.cars.map(c=>c.model),paint:r.cars.map(c=>c.paint),chars:r.cars.map(c=>c.char),assist:cfg.assist!==false,expert:!!cfg.expert,course:courseById(cfg.course).id,seed:r.round%3})
 r.round++;r.loaded=[false,false];r.inputs=[{},{}];r.paused=false
}
const signature=char=>({char,model:chassis[char],paint:playerColors[char]})
export function selectCar(r,i,car){
 if(!car||r.g)return
 const char=safe(car.char,5,r.cars[i].char),old=r.cars[i]
 // The unoccupied seat can always move. Two simultaneous choices for the
 // same driver return the second player to their entire previous loadout.
 if(char===r.cars[1-i].char){
  if(r.tokens[1-i])return
  r.cars[1-i]=signature(old.char)
 }
 const next={char,model:safe(car.model,5,chassis[char]),paint:safe(car.paint,15,playerColors[char])}
 if(i&&(old.char!==char||old.model!==next.model||old.paint!==next.paint))r.ready=false
 r.cars[i]=next
}
function present(r,i){
 return !!r.tokens[i]&&!r.interrupted[i]&&Date.now()-r.last[i]<4000
}
export function seat(r,i){
 r.last[i]=Date.now();r.interrupted[i]=false
 const info={seat:i,token:r.tokens[i],cars:r.cars,active:!!r.g,ready:r.ready,joined:!!r.tokens[1]}
 if(!i){info.url=r.url;info.code=r.code}
 return info
}
export function hold(r){
 r.paused=true
 r.inputs=[{},{}]
}
export function runCommand(r,i,d){
 if(r.interrupted[i])return
 const g=r.g
 selectCar(r,i,d.car)
 if(!g&&i&&d.action==='ready')r.ready=true
 if(!g&&i&&d.action==='edit')r.ready=false
 if(d.action==='start'&&!i&&r.ready&&present(r,1)&&d.cfg&&d.round===r.round)game(r,d.cfg)
 if(d.round!==r.round||!g)return
 if(d.loaded)r.loaded[i]=true
 if(!i){
  if(d.action==='lobby'){r.g=null;r.round++;r.paused=false;r.ready=false;return}
  if(d.action==='pause')hold(r)
  if(d.action==='resume'&&present(r,1))r.paused=false
 }
 if(r.paused)return
 let a=d.u||{},u=r.inputs[i]
 u.turn=clamp(Number(a.turn)||0,-1,1);u.gas=clamp(Number(a.gas)||0,-1,1);u.brake=clamp(Number(a.brake)||0,0,1)
 u.shoot=!!a.shoot;u.tap||=u.shoot
 for(let k of ['grab','mix','boost','check','brace','special','swing','reset'])u[k]||=!!a[k]
}
export function snapshot(r,d){
 const {round,paused,ready,cars,g}=r
 let response={round,paused,ready,cars,joined:!!r.tokens[1],away:!!r.tokens[1]&&!present(r,1)}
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
 if(!present(r,0)||!present(r,1)){hold(r);return}
 if(!r.loaded.every(Boolean))return
 const u=r.inputs.map((v,i)=>Date.now()-r.last[i]>450?{}:{...v,shoot:v.tap||v.shoot})
 step(r.g,u,1/60)
 for(const v of r.inputs)for(const k of ['grab','boost','check','brace','special','swing','reset','mix','tap'])v[k]=false
}
export function createRoom(url,code,token,car){
 const room={url,code,tokens:[token,null],cars:[signature(4),signature(2)],last:[Date.now(),0],interrupted:[false,false],round:0,tries:0,ready:false}
 selectCar(room,0,car)
 return room
}
