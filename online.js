// Online rooms for two to four friends. The host's browser runs the race with
// the rules in room.js and everyone else connects straight to it. Guests send
// numbered inputs, the host answers with what really happened, and each guest
// predicts its own car in between so steering never waits for the network.
import {start,step,clamp,RACERS} from './sim.js'
import {frame} from './sky-track.js'
import {shadow} from './playback.js'
import {createRoom,mostSeats,cleanRace,cleanCar,selectCar,seat,vacate,present,canStart,runCommand,mind,advance} from './room.js'

// Raise this whenever messages or the simulation change. Two versions in one
// room would drift apart, so they are told to reload instead.
export const protocol=2
const letters='ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const codeLength=6
const random=n=>crypto.getRandomValues(new Uint8Array(n))
export const cleanCode=s=>[...String(s).toUpperCase().slice(0,40)].filter(c=>letters.includes(c)).slice(0,codeLength).join('')
export function newCode(){
 let code=''
 // Skip the few byte values that would favour the first letters.
 while(code.length<codeLength)for(const b of random(12))if(b<letters.length*8&&code.length<codeLength)code+=letters[b%letters.length]
 return code
}
const newToken=()=>Array.from(random(20),b=>b.toString(16).padStart(2,'0')).join('')

// ---- Snapshots. Every number the simulation keeps, as whole numbers. ----
// name:scale. Whatever follows from the others, such as x, y and z, stays out.
const table=text=>text.trim().split(/\s+/).map(w=>{const [key,scale]=w.split(':');return [key,Number(scale)||1]})
const carNumbers=table(`s:4096 lane:4096 h:4096 v:1024 vy:1024 lv:1024 yaw:8192 turn:4096 kick:1024
 dash:960 boost:960 warning:960 incoming:960 brace:960 check:1000000 checkCD:960 braceCD:960 spin:960 stuck:960 soy:960
 inv:960 dead:960 cd:960 jump:960 hookTime:960 bodyHit:960 hurt:960 stun:960 wall:960 crash:960 dodge:960 hover:960
 slideTime:960 trick:960 telegraph:960 nearMiss:960 rev:960
 finish:1000000 shovedUntil:1000 skidAt:1000 lastRecharge:1000 landed:1000
 hp shots hits pops score hook cutID pad shoveBy checkSide checkNear braceNow slide trickSide throttle:127 braking:127`)
const carFlags='ai branch wrong inverted upside draft attack mix tricked slick skidding checked wasInverted'.split(' ')
const coneNumbers=table('s:1024 lane:1024 h:1024 vy:256 ds:256 dx:256 tilt:512 twist:256 ready:960 reset:960')
const ballNumbers=table('i k s:4096 lane:1024 h:1024 life:960 bounces target ds:256 dx:256 throwH:256 bouncedUntil:960')
const ballFlags=['branch','practice','returning']
const kinds='fire special boost bounce brace bump check cone drift earn finish grab graze hit inverted jump land lead miss pop rebound return revive rocket skid slick slide smack stunt swing trick wait'.split(' ')
const extras=table('by target k side past hazard before:8 after:8')
const whole=n=>Number.isFinite(n)?clamp(Math.round(n),-1e9,1e9)+0:0
const flags=(o,names)=>names.reduce((n,k,i)=>n|(o[k]?1<<i:0),0)
// Timers count down in sixtieths of a second, sixteen parts each. Rounding them
// up, then a hair down again, keeps the tick on which each of them runs out.
const take=(o,list)=>list.map(([k,f])=>f===960?whole(Math.ceil((o[k]||0)*f-1e-6)):whole((o[k]||0)*f))
const carInts=p=>{
 const a=p.launch
 return [...take(p,carNumbers),flags(p,carFlags),p.bag.reduceRight((n,k)=>n*6+k+1,0),
  ...a?[1,whole(a.t*960),whole(a.from*1024),whole(a.height*1024),a.by,a.dir]:[0,0,0,0,0,0]]
}
const coneInts=c=>[...take(c,coneNumbers),+!!c.branch]
const ballInts=(b,g)=>[...take(b,ballNumbers),flags(b,ballFlags),b.hit.reduce((n,i)=>n|1<<i,0),
 b.returnAt===undefined?0:1+whole(b.returnAt*960),1+g.cones.findIndex(c=>c.s0===b.obstacle)]
const eventInts=(e,t)=>[kinds.indexOf(e.type),e.i,whole(e.x*16),whole(e.y*16),whole(e.z*16),e.s===undefined?0:1,whole((e.s||0)*64),whole((e.lane||0)*64),
 +!!e.branch,whole((t-e.t)*1000),+!!e.wall,...extras.flatMap(([k,f])=>e[k]===undefined?[0,0]:[1,whole(e[k]*f)])]
const held=['shoot','brake']
export function freeze(g,tick,inputs){
 const people=g.drivers.slice(0,g.cfg.players)
 return {tick,seq:g.seq,t:g.t,
  rows:[[whole(g.t*1e6),whole(Math.max(0,g.count)*1e4),g.seq,g.leader,g.changes,+!!g.openAir|(g.done?2:0),
    ...people.flatMap((_,i)=>[whole((inputs[i]?.turn||0)*127),whole((inputs[i]?.gas||0)*127),flags(inputs[i]||{},held)])],
   ...g.drivers.map(carInts),...g.cones.map(coneInts),g.pickups.map(b=>whole(b.ready*960))],
  balls:new Map(g.balls.map(b=>[b.id,ballInts(b,g)])),events:g.events.filter(e=>kinds.includes(e.type))}
}
const index=n=>clamp(n,0,RACERS-1)
export function thaw(g,snap,inputs){
 const [head,...rows]=snap.rows
 g.t=head[0]/1e6;g.count=head[1]/1e4;g.seq=head[2];g.leader=clamp(head[3],-1,RACERS-1);g.changes=head[4];g.openAir=!!(head[5]&1);g.done=!!(head[5]&2)
 for(let i=0;i<g.cfg.players;i++){
  const [turn,gas,bits]=head.slice(6+i*3)
  inputs[i]={turn:clamp(turn/127,-1,1),gas:clamp(gas/127,-1,1)}
  held.forEach((k,n)=>inputs[i][k]=!!(bits&1<<n))
 }
 const give=(o,list,v)=>{list.forEach(([k,f],n)=>o[k]=v[n]/f-(f===960&&v[n]>0?1e-7:0));return list.length}
 const mark=(o,names,bits)=>names.forEach((k,n)=>o[k]=!!(bits&1<<n))
 g.drivers.forEach((p,i)=>{
  const v=rows[i];let n=give(p,carNumbers,v)
  p.hook=clamp(p.hook,-1,RACERS-1);p.shoveBy=index(p.shoveBy);p.hp=clamp(p.hp,0,3)
  mark(p,carFlags,v[n++])
  p.bag=[];for(let b=v[n++];b>0&&p.bag.length<5;b=Math.floor(b/6))p.bag.push(clamp(b%6-1,0,4))
  p.launch=v[n]?{t:v[n+1]/960,from:v[n+2]/1024,height:v[n+3]/1024,by:index(v[n+4]),dir:v[n+5]}:null
  p.landed||=undefined;p.progress=p.s
  frame(p.s,p.branch,p.lane,p.h,p)
 })
 g.cones.forEach((c,i)=>{
  const v=rows[RACERS+i],n=give(c,coneNumbers,v)
  c.branch=!!v[n]
  frame(c.s,c.branch,c.lane,c.h,c)
 })
 rows[RACERS+g.cones.length].forEach((v,i)=>g.pickups[i].ready=v/960)
 g.balls=[...snap.balls].map(([id,v])=>{
  const b={id,vx:0,vy:0,vz:0};let n=give(b,ballNumbers,v)
  b.i=index(b.i);b.k=clamp(b.k,-1,4);b.target=clamp(b.target,-1,RACERS-1)
  mark(b,ballFlags,v[n++])
  const hit=v[n++],back=v[n++],cone=v[n++]
  b.hit=g.drivers.map((_,i)=>i).filter(i=>hit&1<<i)
  if(back)b.returnAt=(back-1)/960
  if(cone)b.obstacle=g.cones[cone-1]?.s0
  return frame(b.s,b.branch,b.lane,b.h,b)
 })
 g.events=[]
}
function readEvent(v,id,t){
 const e={type:kinds[v[0]],i:index(v[1]),x:v[2]/16,y:v[3]/16,z:v[4]/16,branch:!!v[8],t:t-v[9]/1000,id}
 if(v[5]){e.s=v[6]/64;e.lane=v[7]/64}
 if(v[10])e.wall=true
 extras.forEach(([k,f],n)=>{if(v[11+n*2])e[k]=k==='before'||k==='after'||k==='hazard'?v[12+n*2]/f:clamp(v[12+n*2],-1,RACERS-1)})
 return e
}
// Only what changed since a snapshot the guest already has goes over the wire,
// as short numbers behind a bit mask. A lost packet never needs a resend.
function writer(){
 let bytes=new Uint8Array(2048),n=0
 const byte=b=>{if(n===bytes.length){const more=new Uint8Array(n*2);more.set(bytes);bytes=more}bytes[n++]=b}
 const count=v=>{v>>>=0;while(v>127){byte(v&127|128);v>>>=7}byte(v)}
 const signed=v=>count(v<0?-2*v-1:2*v)
 function row(now,old){
  const masks=[]
  now.forEach((v,i)=>{if(v!==(old?.[i]||0))masks[i>>3]|=1<<(i&7)})
  const groups=Math.ceil(now.length/8)
  for(let j=0;j<groups;j+=8){let top=0;for(let k=0;k<8;k++)if(masks[j+k])top|=1<<k;byte(top)}
  for(const m of masks)if(m)byte(m)
  now.forEach((v,i)=>{if(masks[i>>3]&1<<(i&7))signed(v-(old?.[i]||0))})
 }
 return {byte,count,signed,row,done:()=>bytes.slice(0,n)}
}
function reader(bytes){
 let n=0
 const byte=()=>{if(n>=bytes.length)throw Error('Short message');return bytes[n++]}
 const count=()=>{let v=0,f=1,b;do{b=byte();v+=(b&127)*f;f*=128}while(b>127&&f<2**36);return v}
 const signed=()=>{const v=count();return v%2?-(v+1)/2:v/2}
 function row(size,old){
  const groups=Math.ceil(size/8),tops=[],out=[]
  for(let j=0;j<groups;j+=8)tops.push(byte())
  const masks=Array.from({length:groups},(_,j)=>tops[j>>3]&1<<(j&7)?byte():0)
  for(let i=0;i<size;i++)out.push((old?.[i]||0)+(masks[i>>3]&1<<(i&7)?signed():0))
  return out
 }
 return {byte,count,signed,row}
}
const shapes=g=>[6+3*g.cfg.players,...g.drivers.map(()=>carNumbers.length+8),...g.cones.map(()=>coneNumbers.length+1),g.pickups.length]
const ballSize=ballNumbers.length+4,eventSize=11+2*extras.length
const NEWS=1,INPUT=2,FINAL=3,STOP=4
export function pack(snap,base,round,type=NEWS,newest=0,arrived=0){
 const w=writer()
 w.byte(type);w.byte(round&255);w.count(snap.tick);w.count(base?snap.tick-base.tick:0)
 // When the guest's latest input got here. Its clock follows this.
 w.count(newest);w.signed(newest-arrived)
 snap.rows.forEach((r,i)=>w.row(r,base?.rows[i]))
 w.count(snap.balls.size)
 let last=0
 for(const [id,b] of snap.balls){w.count(id-last);last=id;w.row(b,base?.balls.get(id))}
 const fresh=snap.events.filter(e=>base?e.id>base.seq:snap.t-e.t<.3).slice(-60)
 w.count(fresh.length)
 for(const e of fresh){w.count(e.id);w.row(eventInts(e,snap.t))}
 return w.done()
}
export function unpack(bytes,g,find){
 const r=reader(bytes)
 const type=r.byte(),round=r.byte(),tick=r.count(),back=r.count(),newest=r.count(),arrived=newest-r.signed()
 const base=back?find(tick-back):null
 if(back&&!base)return
 const rows=shapes(g).map((n,i)=>r.row(n,base?.rows[i])),balls=new Map()
 let id=0
 for(let n=Math.min(200,r.count());n>0;n--){id+=r.count();balls.set(id,r.row(ballSize,base?.balls.get(id)))}
 const t=rows[0][0]/1e6,events=[]
 for(let n=Math.min(60,r.count());n>0;n--){const id=r.count(),v=r.row(eventSize);if(kinds[v[0]])events.push(readEvent(v,id,t))}
 return {type,round,tick,newest,arrived,rows,balls,events,seq:rows[0][2],t}
}
// ---- Inputs. Each packet repeats whatever the host has not confirmed. ----
const taps=['shoot','brake','grab','mix','boost','check','brace','special','swing','reset']
const tidy=u=>({turn:Math.round(clamp(u.turn||0,-1,1)*127),gas:Math.round(clamp(u.gas||0,-1,1)*127),bits:flags(u,taps)})
function drive({turn,gas,bits}){
 const u={turn:clamp(turn/127,-1,1),gas:clamp(gas/127,-1,1)}
 taps.forEach((k,i)=>u[k]=!!(bits&1<<i))
 return u
}
function packInputs(round,ack,tick,get){
 const w=writer(),runs=[]
 for(let n=tick;n>Math.max(ack,tick-40);n--){
  const u=get(n),last=runs.at(-1)
  if(last&&u&&last.u.turn===u.turn&&last.u.gas===u.gas&&last.u.bits===u.bits)last.n++
  else if(u)runs.push({n:1,u})
  else break
 }
 w.byte(INPUT);w.byte(round&255);w.count(ack);w.count(tick);w.count(runs.length)
 for(const {n,u} of runs){w.count(n);w.signed(u.turn);w.signed(u.gas);w.count(u.bits)}
 return w.done()
}
const HZ=60,DT=1/HZ
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

// ---- The host. A link is {send(data,fast), close(), onmessage, onclose}. ----
export function createHost({code=newCode(),car,now=performance.now(),on={}}){
 // Own time. It skips over stalls here, so a slow moment on this device does
 // not look like silence from every guest.
 let time=1,last=now,debt=0,sent='',beat=0,finished=-1,stopped=false,hidden=false,pending=[],history=[]
 const room=createRoom('',code,newToken(),car,{size:mostSeats,patience:3000,clock:()=>time})
 const links=new Set(),stats={bytes:0,packets:0,snapshots:0}
 const people=()=>room.tokens.map((t,i)=>({here:!!t,away:!!t&&i>0&&!present(room,i),ready:!!room.marks[i],...room.cars[i]}))
 const info=()=>({m:'room',round:room.round,active:!!room.g,paused:room.paused,hidden:hidden&&room.paused,waiting:room.waiting,cars:room.cars,seats:people()})
 const say=(l,data)=>{const text=JSON.stringify(data);stats.bytes+=text.length+60;l.link.send(text)}
 const racing=i=>!!room.g&&room.racers[i]&&room.racers[i]===room.tokens[i]
 function refuse(l,why){
  say(l,{m:'no',why});l.seat=-1;links.delete(l)
  setTimeout(()=>l.link.close(),400)
 }
 function begin(l){
  Object.assign(l,{ack:0,newest:0,arrived:0,inputs:new Map(),cur:null,late:0})
  if(racing(l.seat))say(l,{m:'race',round:room.round,cfg:room.g.cfg})
 }
 function hello(l,d){
  if(d.v!==protocol)return refuse(l,'version')
  let i=typeof d.token==='string'&&d.token.length===40?room.tokens.indexOf(d.token):-1
  if(i<1){
   i=room.tokens.findIndex((t,j)=>j&&!t)
   // A seat whose driver has been gone for a while may be given away.
   if(i<0&&!room.g)i=room.tokens.findIndex((t,j)=>j&&!present(room,j)&&time-room.last[j]>15000)
   if(i<0)return refuse(l,'full')
   room.tokens[i]=newToken();room.marks[i]=false
   selectCar(room,i,cleanCar(d.car,room.cars[i]))
  }else for(const other of links)if(other.seat===i)refuse(other,'moved')
  l.seat=i;room.loaded[i]=false;seat(room,i)
  say(l,{...info(),m:'hi',seat:i,token:room.tokens[i]})
  begin(l);on.join?.(i)
 }
 function text(l,raw){
  const d=JSON.parse(raw)
  if(!d||typeof d!=='object'||Array.isArray(d))return
  if(l.seat===undefined)return d.a==='hello'?hello(l,d):undefined
  const i=l.seat
  if(d.a==='ping')return say(l,{m:'pong',t:Number(d.t)||0})
  if(d.a==='back')return void seat(room,i)
  if(d.a==='away')room.interrupted[i]=true
  if(d.a==='leave'){vacate(room,i);l.seat=-1;links.delete(l);setTimeout(()=>l.link.close(),200);return on.leave?.(i)}
  if(d.a==='car')selectCar(room,i,cleanCar(d.car,room.cars[i]))
  if(d.a==='ready'||d.a==='edit')runCommand(room,i,{action:d.a})
  if(d.a==='loaded'&&d.round===room.round&&racing(i)){
   if(room.loaded[i])return
   room.loaded[i]=true;l.ack=0
   if(room.g.done)finish(l)
   else if(stopped)halt(l)
  }
 }
 function inputs(l,bytes){
  const r=reader(bytes)
  if(r.byte()!==INPUT||r.byte()!==(room.round&255)||!racing(l.seat))return
  const ack=r.count(),newest=r.count()
  let runs=r.count(),n=newest
  if(ack>room.ticks||newest>room.ticks+240||newest<room.ticks-120||runs>40)return
  l.ack=Math.max(l.ack,ack)
  if(newest>l.newest){l.newest=newest;l.arrived=room.ticks}
  while(runs-->0){
   const many=r.count(),u={turn:r.signed(),gas:r.signed(),bits:r.count()&1023}
   for(let k=0;k<many&&k<40;k++,n--){
    if(n<=room.ticks-40||l.inputs.has(n))continue
    l.inputs.set(n,u)
    // Too late to steer with, but a tapped button still counts.
    if(n<=room.ticks)l.late|=u.bits
   }
  }
 }
 function receive(l,data){
  // Generous for a real guest at 60 messages a second, tight for a flood.
  const size=typeof data==='string'?data.length:data?.byteLength??1e9
  l.budget-=1+size/400
  if(l.budget<-400)return refuse(l,'flood')
  if(l.budget<0||size>1500||l.seat===-1)return
  if(l.seat!==undefined)room.last[l.seat]=time
  try{typeof data==='string'?text(l,data):l.seat>0&&inputs(l,new Uint8Array(data))}catch{}
 }
 function accept(link){
  if(links.size>=8)return link.close()
  const l={link,seat:undefined,budget:300,since:time}
  links.add(l)
  link.onmessage=data=>receive(l,data)
  link.onclose=()=>{
   links.delete(l)
   if(l.seat>0){room.interrupted[l.seat]=true;on.drop?.(l.seat)}
  }
 }
 // What a guest holds for this tick, or its last held pedals for a moment.
 function steer(l,n){
  const u=l.inputs.get(n)
  if(u){l.cur=u;l.at=n}
  l.inputs.delete(n-60)
  const bits=(l.late||0)|(u?.bits??(l.cur?l.cur.bits&3:0));l.late=0
  return l.cur&&n-l.at<27?drive({...l.cur,bits}):{}
 }
 function finish(l){
  finished=room.round
  l.link.send(pack(freeze(room.g,room.ticks,[]),null,room.round,FINAL))
 }
 // Everyone stops on the same picture, whatever got lost on the way.
 const halt=l=>l.link.send(pack(freeze(room.g,room.ticks,pending),null,room.round,STOP))
 function broadcast(){
  const snap=freeze(room.g,room.ticks,pending)
  history.push(snap)
  if(history.length>64)history.shift()
  stats.snapshots++
  for(const l of links)if(l.seat>0&&racing(l.seat)&&room.loaded[l.seat]){
   const bytes=pack(snap,l.ack?history.find(s=>s.tick===l.ack):null,room.round,NEWS,l.newest,l.arrived)
   stats.bytes+=bytes.length+60;stats.packets++
   l.link.send(bytes,true)
  }
 }
 function run(at,read){
  const gap=clamp(at-last,0,250);last=at;time+=gap
  for(const l of links){
   l.budget=Math.min(300,l.budget+gap*.2)
   if(l.seat===undefined&&time-l.since>10000)refuse(l,'slow')
  }
  room.silence=room.g&&room.ticks?1800:6000
  mind(room)
  debt=room.g&&!room.paused&&!room.waiting?debt+gap:0
  const before=room.ticks
  while(debt>=1000/HZ-.01){
   debt-=1000/HZ
   const own=read()
   pending=room.tokens.map(()=>({}));pending[0]=own
   for(const l of links)if(l.seat>0&&racing(l.seat))pending[l.seat]=steer(l,room.ticks+1)
   if(!advance(room,pending))break
   on.step?.(room.g)
   if(room.ticks%2===0&&!room.g.done)broadcast()
  }
  if(room.g?.done&&finished!==room.round){
   finished=room.round
   for(const l of links)if(l.seat>0&&racing(l.seat)&&room.loaded[l.seat])finish(l)
   on.finish?.()
  }
  const now=JSON.stringify(info())
  if(now!==sent||time-beat>500){
   const fresh=now!==sent
   sent=now;beat=time
   for(const l of links)if(l.seat>0)say(l,info())
   if(fresh)on.room?.(info())
  }
  const still=!!room.g&&room.ticks>0&&!room.g.done&&(room.paused||!!room.waiting)
  if(still&&!stopped){
   // The stop may differ from the last news of the same tick, so nothing
   // later is told as a change to either.
   history=[]
   for(const l of links)if(l.seat>0&&racing(l.seat)&&room.loaded[l.seat])halt(l)
  }
  stopped=still
  return room.ticks-before
 }
 return {room,code,stats,links,accept,run,info,people,get game(){return room.g},
  select(car){selectCar(room,0,cleanCar(car,room.cars[0]))},
  canStart:()=>canStart(room),
  command(action,cfg){
   const round=room.round
   if(action==='pause')hidden=cfg==='hidden'
   runCommand(room,0,{action,cfg,round,loaded:action==='loaded'})
   if(room.round!==round){
    history=[];debt=0;sent=''
    if(room.g)for(const l of links)if(l.seat>0)begin(l)
   }
   return room.round!==round
  },
  close(){
   for(const l of links){say(l,{m:'bye'});const {link}=l;link.onclose=()=>{};setTimeout(()=>link.close(),400)}
   links.clear()
  }}
}

// ---- A guest. ----
export function createGuest({token,car,clock=()=>performance.now(),on={}}){
 let link=null,last=clock(),silent=0,ping=0,rtt=80,state=null,round=-1
 let g=null,view=null,loaded=false,live=false,over=false,started=false
 let tick=0,at=0,base=null,baseAt=0,inbox=null,history=new Map(),others=[],heard=0,news=[]
 const mine=new Map(),phases=[],stats={bytes:0,packets:0,down:0,snaps:0,errors:[],rivals:[],lead:0}
 const me={seat:-1,token}
 const say=data=>{const text=JSON.stringify(data);stats.bytes+=text.length+60;link?.send(text)}
 const frozen=()=>!state||state.paused||!!state.waiting
 function message(d){
  if(d.m==='hi'){
   me.seat=clamp(Number(d.seat)||1,1,mostSeats-1);me.token=String(d.token).slice(0,40);round=-1;state=null
   on.welcome?.(me)
  }
  if(d.m==='no')return on.refused?.(String(d.why))
  if(d.m==='bye')return on.bye?.()
  if(d.m==='pong'){const t=clock()-d.t;if(t>=0&&t<5000)rtt+=(t-rtt)*.3}
  if(d.m==='hi'||d.m==='room'){
   if(!Array.isArray(d.cars)||!Array.isArray(d.seats)||d.cars.length!==mostSeats)return
   const was=state
   state={round:Number(d.round)||0,active:!!d.active,paused:!!d.paused,hidden:!!d.hidden,waiting:['lost','load'].includes(d.waiting)?d.waiting:'',
    cars:d.cars.map((c,i)=>cleanCar(c,{char:i})),seats:Array.from({length:mostSeats},(_,i)=>({here:!!d.seats[i]?.here,away:!!d.seats[i]?.away,ready:!!d.seats[i]?.ready}))}
   // After any stop the host's clock continues from a new moment.
   if(was&&!frozen()&&(was.paused||was.waiting)){live=false;phases.length=0}
   if(!same(was,state))on.room?.(state)
  }
  if(d.m==='race'){
   round=Number(d.round)||0;g=view=null;loaded=live=over=started=false
   on.race?.(cleanRace(d.cfg),round)
  }
 }
 function snapshot(bytes){
  if(!g||over||bytes[1]!==(round&255))return
  const s=unpack(bytes,g,n=>history.get(n))
  if(!s||s.type===NEWS&&s.tick<=(base?.tick||0))return
  started=true;base=s;baseAt=last;history.set(s.tick,s);stats.snaps++
  for(const n of history.keys())if(n<s.tick-180)history.delete(n)
  for(const e of s.events)if(e.id>heard){news.push(e);heard=e.id}
  const sent=mine.get(s.newest)?.sent
  if(sent!==undefined&&s.type===NEWS){
   phases.push({phase:s.arrived-sent*HZ/1000,when:last})
   while(phases[0].when<last-1300)phases.shift()
  }
  inbox=s
 }
 function attach(next){
  link=next;silent=0
  link.onmessage=data=>{
   silent=0
   stats.down+=(typeof data==='string'?data.length:data.byteLength)+60
   try{
    if(typeof data==='string'){
     const d=data.length<8000&&JSON.parse(data)
     if(d&&typeof d==='object')message(d)
    }else snapshot(new Uint8Array(data))
   }catch(e){on.trouble?.(e)}
  }
  link.onclose=()=>{if(link===next){link=null;on.drop?.()}}
  say({a:'hello',v:protocol,token:me.token||undefined,car})
 }
 const inputsAt=n=>{
  const list=[...others]
  list[me.seat]=mine.has(n)?drive(mine.get(n)):others[me.seat]
  return list
 }
 // Go back to what the host says, then drive the same inputs again.
 function correct(){
  const s=inbox;inbox=null
  const was=g.drivers.map(p=>({s:p.s,lane:p.lane,cut:p.cutID,branch:p.branch}))
  view.mark()
  thaw(g,s,others)
  // The replay film and the sounds both want the host's own events.
  g.events=news
  on.news?.(g)
  for(const e of news)view.hear(e,true)
  g.events=news=[]
  const target=s.tick+rtt*HZ/1000+3
  const still=frozen()||s.type!==NEWS,steady=live&&!still&&tick>=s.tick&&tick-s.tick<=90
  if(!steady){live=!still;tick=at=live?Math.round(target):s.tick}
  for(let n=s.tick+1;n<=tick;n++)go(n)
  for(const n of mine.keys())if(n<s.tick-60)mine.delete(n)
  view.settle()
  // How far off the prediction was, in metres, for the curious and the tests.
  if(steady)g.drivers.forEach((p,i)=>{
   const old=was[i],list=i===me.seat?stats.errors:stats.rivals
   if(p.cutID===old.cut&&p.branch===old.branch&&list.push(Math.hypot(p.s-old.s,p.lane-old.lane))>6000)list.shift()
  })
  stats.lead=tick-s.tick
 }
 function go(n){
  g.events=[]
  step(g,inputsAt(n),DT)
  for(const e of g.events)view.hear(e,false)
 }
 function run(now,read){
  const gap=clamp(now-last,0,250);last=now;silent+=gap;ping+=gap
  if(link&&ping>500){ping=0;say({a:'ping',t:clock()})}
  // A slow host goes quiet while it builds a course, in the lobby too. Only
  // hang up quickly once a race is running.
  if(link&&silent>(state?.active&&started?8000:45000)){const old=link;link=null;old.close();on.drop?.()}
  if(!g||!loaded||over)return view?.view
  if(inbox)correct()
  if(live&&!frozen()){
   // Aim to have each input reach the host just before it is needed.
   // After a stop or a stall the old timings promise too much. Never run
   // further ahead than the round trip explains.
   const most=base.tick+(now-baseAt+rtt+200)*HZ/1000
   const want=phases.length?Math.min(most,now*HZ/1000+Math.max(...phases.map(p=>p.phase))+2.5):at+gap*HZ/1000
   const off=want-at
   if(Math.abs(off)>30){at=Math.max(want,base.tick);if(at<tick)tick=Math.floor(at);else tick=Math.max(tick,Math.floor(at)-12)}
   else at+=gap*HZ/1000*(1+clamp(off*.04,-.08,.12))
   let moved=false
   while(tick+1<=at){
    if(tick-base.tick>75){at=tick;break}
    tick++;moved=true
    mine.set(tick,{...tidy(read()),sent:now})
    go(tick)
   }
   if(moved){
    const bytes=packInputs(round,base.tick,tick,n=>mine.get(n))
    stats.bytes+=bytes.length+60;stats.packets++
    link?.send(bytes,true)
   }
  }
  if(base?.type===FINAL){
   over=true;view.draw(10);on.finish?.()
   return view.view
  }
  return view.draw(gap/1000)
 }
 return {me,hooks:on,stats,attach,run,say,get state(){return state},get rtt(){return rtt},get lag(){return silent},get linked(){return !!link},get sim(){return g},
  // Call once the course is ready. Returns the race to draw.
  begin(cfg){
   g=start(cfg);view=shadow(g,me.seat)
   history.clear();mine.clear();phases.length=0;base=inbox=null;news=[];heard=0;others=[];tick=at=0;live=false
   return view.view
  },
  loaded(){loaded=true;say({a:'loaded',round})},
  close(){const old=link;link=null;if(old){old.onclose=()=>{};try{old.send('{"a":"leave"}')}catch{}setTimeout(()=>old.close(),400)}}}
}

// ---- PeerJS. Its public server introduces the browsers, nothing more. ----
const prefix='sushi-gang-rollout-'
let library
function peerLibrary(){
 return library??=new Promise((ok,no)=>{
  const s=document.createElement('script')
  s.src=new URL('./vendor/peerjs.min.js',import.meta.url)
  s.onload=()=>ok(window.Peer);s.onerror=()=>{library=null;s.remove();no(problem('library'))}
  document.head.append(s)
 })
}
const problem=code=>Object.assign(new Error(code),{code})
// The STUN server PeerJS ships with. It tells a browser its public address.
// There is no relay, so two strict networks may not find a path.
// A test broker on this machine needs neither.
const options=where=>({debug:0,...where,config:{iceServers:where?.host?[]:[{urls:'stun:stun.l.google.com:19302'}]}})
async function openPeer(id,where){
 const Peer=await peerLibrary(),peer=new Peer(id,options(where))
 return new Promise((ok,no)=>{
  const fail=e=>{clearTimeout(timer);peer.destroy();no(problem(e?.type||'network'))}
  const timer=setTimeout(fail,15000)
  peer.once('error',fail)
  peer.once('open',()=>{clearTimeout(timer);peer.off('error',fail);peer.on('error',()=>{});ok(peer)})
 })
}
// Two lanes over one connection. Menus and results arrive in order. Inputs and
// snapshots may get lost, because a newer one is always right behind.
function laneLink(conn){
 const link={onmessage(){},onclose(){}}
 const fast=conn.peerConnection.createDataChannel('race',{negotiated:true,id:99,ordered:false,maxRetransmits:0})
 fast.binaryType='arraybuffer'
 let shut=false
 const done=()=>{if(!shut){shut=true;link.onclose()}}
 const hear=data=>{if(!shut&&(typeof data==='string'||data instanceof ArrayBuffer))link.onmessage(data)}
 fast.onmessage=e=>hear(e.data)
 conn.on('data',hear);conn.on('close',done);conn.on('error',()=>{})
 conn.on('iceStateChanged',s=>{if(s==='failed'||s==='closed')done()})
 link.send=(data,quick)=>{
  if(shut)return
  try{
   if(quick&&fast.readyState==='open'){if(fast.bufferedAmount<60000)fast.send(data)}
   else if(conn.open)conn.send(typeof data==='string'?data:data.buffer)
  }catch{}
 }
 link.close=()=>{try{conn.close()}catch{}done()}
 return link
}
export async function hostOnline({car,where,on}){
 let peer,code
 for(let tries=0;!peer;tries++){
  code=newCode()
  try{peer=await openPeer(prefix+code,where)}
  catch(e){if(e.code!=='unavailable-id'||tries>3)throw e}
 }
 const host=createHost({code,car,on})
 peer.on('connection',conn=>{
  // Guests use plain text and bytes. Anything else is not this game.
  if(conn.serialization!=='raw')return conn.close()
  const link=laneLink(conn)
  conn.on('open',()=>host.accept(link))
 })
 // Friends already here stay connected without the introduction server. It is
 // needed again only for someone new.
 let shut=false
 peer.on('disconnected',()=>setTimeout(()=>{if(!shut&&!peer.destroyed&&peer.disconnected)peer.reconnect()},2500))
 const {close}=host
 host.close=()=>{shut=true;close();setTimeout(()=>peer.destroy(),700)}
 return host
}
export async function joinOnline({code,token,car,where,on={}}){
 let peer,shut=false,settled=false,retrying=false
 const guest=createGuest({token,car,on:{...on,
  drop(){if(settled&&!shut)again()},
  bye(){close();on.gone?.('closed')}}})
 async function dial(limit){
  if(!peer||peer.destroyed||peer.disconnected){peer?.destroy();peer=await openPeer('guest-'+newToken().slice(0,24),where)}
  await new Promise((ok,no)=>{
   const conn=peer.connect(prefix+code,{serialization:'raw',reliable:true}),link=laneLink(conn)
   const stop=why=>{clearTimeout(timer);peer.off('error',fail);conn.close();no(problem(why))}
   const fail=e=>stop(e?.type||'network'),timer=setTimeout(()=>stop('blocked'),limit)
   peer.on('error',fail)
   conn.on('open',()=>{clearTimeout(timer);peer.off('error',fail);guest.attach(link);ok()})
  })
 }
 const close=()=>{shut=true;guest.close();setTimeout(()=>peer?.destroy(),700)}
 // The seat is kept. Keep trying for a while before giving up.
 async function again(){
  if(retrying)return
  retrying=true;on.retry?.()
  const until=Date.now()+25000
  let why='lost',missing=0
  while(!shut&&Date.now()<until&&missing<4){
   try{await dial(8000);break}catch(e){why=e.code;if(why==='peer-unavailable')missing++}
   await new Promise(r=>setTimeout(r,1500))
  }
  retrying=false
  if(!shut&&!guest.linked){close();on.gone?.(why==='peer-unavailable'?'closed':'lost')}
 }
 await new Promise((ok,no)=>{
  const fail=e=>{close();no(e)}
  const {welcome,refused}=guest.hooks
  guest.hooks.welcome=me=>{settled=true;ok();welcome?.(me)}
  guest.hooks.refused=why=>{
   if(!settled)return fail(problem(why))
   shut=true;close();refused?.(why)
  }
  dial(15000).then(()=>setTimeout(()=>settled||fail(problem('blocked')),8000),fail)
 })
 guest.leave=close
 return guest
}
