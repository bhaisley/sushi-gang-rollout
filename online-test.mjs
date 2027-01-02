// Online rooms without a network. Messages go through a pretend connection
// with delay, jitter, loss and reordering, on a pretend clock, so a whole
// race between three browsers takes a second or two.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {start,step,ranking} from './web/sim.js'
import {createHost,createGuest,freeze,thaw,pack,unpack,cleanCode,newCode,codeLength} from './web/online.js'
import {cleanRace} from './web/room.js'
import {LENGTH} from './web/sky-track.js'
import {cupTable} from './web/cup.js'

let now=0,queue=[],chance=7
const random=()=>(chance=chance*16807%2147483647)/2147483647
const later=(ms,f)=>queue.push({at:now+ms,f})
// The reliable lane keeps its order, the fast one may drop and overtake.
function wire({delay=45,jitter=12,loss=.03}={}){
 const ends=[{},{}]
 ends.forEach((end,i)=>{
  const other=ends[1-i];let clear=0
  Object.assign(end,{open:true,onmessage(){},onclose(){},
   send(data,fast){
    if(!end.open||end.cut)return
    if(fast&&random()<loss)return
    let at=delay+random()*jitter+(fast&&random()<.03?40:0)
    if(!fast){clear=Math.max(clear,now+at);at=clear-now}
    later(at,()=>other.open&&!end.cut&&other.onmessage(typeof data==='string'?data:data.slice().buffer))
   },
   close(){if(!end.open)return;end.open=false;later(delay,()=>{if(other.open){other.open=false;other.onclose()}});end.onclose()}})
 })
 return ends
}
const players=[]
let host
function open(car={char:4}){
 now=Math.ceil(now)+1000;queue=[];players.length=0
 host=createHost({code:'ABC234',car,now});host.idle=false
 host.read=()=>({gas:1,turn:0})
}
function join(car,net,token){
 const p={got:[],room:null}
 p.guest=createGuest({token,car,clock:()=>now,on:{
  welcome:me=>p.seat=me.seat,refused:why=>p.refused=why,bye:()=>p.bye=true,drop:()=>p.dropped=true,
  room:s=>p.room=s,trouble:e=>{throw e},finish:()=>p.finished=true,
  race(cfg,round){p.round=round;p.cfg=cfg;later(p.slow??120,()=>{p.view=p.guest.begin(cfg);p.guest.loaded()})}}})
 p.read=()=>({gas:1,turn:0})
 const [a,b]=wire(net)
 p.end=a;p.far=b
 b.onmessage=()=>{};host.accept(b);p.guest.attach(a)
 players.push(p);pass(.3);return p
}
// Everyone draws about 60 frames a second, each with its own rhythm.
function pass(seconds,each){
 const until=now+seconds*1000
 let next=[0,...players].map(()=>now+random()*16)
 while(now<until){
  now++
  if(queue.some(e=>e.at<=now))for(const e of queue.filter(e=>e.at<=now).sort((a,b)=>a.at-b.at)){queue.splice(queue.indexOf(e),1);e.f()}
  while(next.length<players.length+1)next.push(now)
  if(next[0]<=now){next[0]+=15+random()*3.4;if(!host.idle)host.run(now,host.read);each?.()}
  players.forEach((p,i)=>{if(next[i+1]<=now){next[i+1]+=15+random()*3.4;if(!p.idle)p.guest.run(now,()=>p.read(p.view))}})
 }
}
const ready=()=>{for(const p of players)p.guest.say({a:'ready'});pass(.4)}
const go=cfg=>{assert(host.command('start',{laps:1,...cfg}),'start refused');host.command('loaded');pass(.6)}

// Snapshots carry everything the simulation keeps between two ticks.
{
 const silent=new Set('x y z a fx fy fz lx ly lz ux uy uz kl ku i id char paint model tune stars strikes impX impZ editing drift area sign grabCD fireTime shield lap progress upside inverted shoveBy'.split(' '))
 let bytes=0,count=0,cars=0,exact=0,worst=0
 for(const course of ['counter','market','harbor','peak','sakura','canyon','onsen','moon']){
  const cfg=cleanRace({players:3,laps:1,course,expert:course==='peak',chars:[1,2,3]})
  const g=start(cfg),copy=start(cfg),keep=new Map(),inputs=[]
  for(let n=1;n<60*20;n++){
   for(let i=0;i<3;i++)inputs[i]={gas:1,turn:Math.round(Math.sin(n*.03+i)*90)/127,shoot:n%40<20,boost:n%90===i,check:n%70===i,brace:n%110===i,grab:n%9===0,special:n%50===i,swing:n%77===i,mix:n%200===i,brake:n%300<8,reset:n%2500===999}
   step(g,inputs,1/60)
   if(n%2)continue
   const snap=freeze(g,n,inputs),old=n>20?keep.get(n-10):null,wire=pack(snap,old,1)
   keep.set(n,snap);keep.delete(n-20)
   if(old){bytes+=wire.length;count++}
   const back=unpack(wire,copy,t=>keep.get(t))
   assert.deepEqual(back.rows,snap.rows);assert.deepEqual(back.balls,snap.balls)
   if(n%50)continue
   // Carry on from the copy for a quarter of a second. Nothing may drift.
   thaw(copy,back,[])
   const truth=structuredClone(g)
   for(let k=0;k<15;k++){step(truth,inputs,1/60);step(copy,inputs,1/60)}
   truth.drivers.forEach((p,i)=>{
    const q=copy.drivers[i]
    for(const key in p)assert(silent.has(key)||key==='launch'||key==='bag'||key in q,'Snapshots forget '+key)
    const same=Object.keys(p).every(key=>silent.has(key)||(typeof p[key]==='number'?Math.abs(p[key]-(q[key]||0))<.15:typeof p[key]==='boolean'?!!q[key]===p[key]:true))
    cars++;if(same&&String(p.bag)===String(q.bag))exact++
    if(p.cutID===q.cutID)worst=Math.max(worst,Math.abs(p.s-q.s))
   })
  }
 }
 // Cars that touch may still go either way after rounding, and ten cars touch often.
 assert(exact/cars>.94&&worst<1.3,exact+' of '+cars+' cars matched, worst '+worst)
 console.log('✓ Online snapshots keep every field, continue like the original and take '+Math.round(bytes/count)+' bytes')
}

{
 for(let n=0;n<200;n++)assert.match(newCode(),/^[A-HJ-KMNP-Z2-9]{6}$/)
 assert.equal(cleanCode(' abc-234<b>'),'ABC234');assert.equal(cleanCode('#join=').length<codeLength,true)
}

// Four seats, one code. Drivers stay different and nobody starts early.
{
 open({char:4})
 const a=join({char:4}),b=join({char:0,model:1,paint:12}),c=join({char:0})
 pass(.5)
 assert.deepEqual(players.map(p=>p.seat),[1,2,3])
 assert.equal(new Set(host.room.cars.map(c=>c.char)).size,4)
 assert.deepEqual(host.room.cars[2],{char:0,model:1,paint:12})
 const d=join({char:5});pass(.5)
 assert.equal(d.refused,'full');players.pop()
 a.guest.say({a:'car',car:{char:0}});pass(.3)
 assert.equal(a.room.cars[1].char,2)
 a.guest.say({a:'car',car:{char:5}});pass(.3)
 assert.equal(c.room.cars[1].char,5)
 assert(!host.command('start',{laps:1}),'started without Ready')
 a.guest.say({a:'ready'});b.guest.say({a:'ready'});pass(.3)
 assert(!host.canStart()&&a.room.seats[1].ready)
 c.guest.say({a:'ready'});pass(.3)
 a.guest.say({a:'car',car:{char:3}});pass(.3)
 assert(!host.canStart(),'a new driver needs a new Ready')
 a.guest.say({a:'ready'});pass(.3)
 // A leaver frees the seat for somebody else, and only the host starts.
 b.guest.say({a:'leave'});pass(.3);players.splice(1,1)
 a.guest.say({a:'start',action:'start',cfg:{laps:1}});pass(.3)
 assert(!host.game)
 const e=join({char:0});pass(.4)
 assert.equal(e.seat,2)
 // The same room with another version, and a wrong first word.
 const [x,y]=wire();let told
 x.onmessage=m=>told=JSON.parse(m);host.accept(y);x.send('{"a":"hello","v":0}');pass(.3)
 assert.equal(told.why,'version')
 const [q,r]=wire();told=null;q.onmessage=m=>told=m;host.accept(r);q.send('{"a":"ready"}');pass(.3)
 assert.equal(told,null)
 pass(10.5)
 assert.equal(JSON.parse(told).why,'slow')
 console.log('✓ Online seats, full room, driver contention, readiness, leaving and version mismatch')
}

// Nothing a guest sends may break the room or touch another seat.
{
 open();const a=join({char:1}),b=join({char:2});pass(.4)
 const cars=JSON.stringify(host.room.cars)
 for(const junk of ['','null','[]','{','5','"x"','{"a":"__proto__"}','{"__proto__":{"evil":1},"a":"car","car":{"__proto__":{"evil":1}}}',
  '{"a":"car","car":{"char":"<b>","model":-1,"paint":1e9}}','{"a":"car","seat":0,"car":{"char":99}}','{"a":"start"}','{"a":"lobby"}','{"a":"loaded","round":"x"}',
  '{"a":"hello","token":{"length":40}}','x'.repeat(1400),'x'.repeat(90000)])a.end.send(junk)
 for(let n=0;n<60;n++)a.end.send(Uint8Array.from({length:n*9%400},()=>random()*256),true)
 a.end.send(new Uint8Array(40000));pass(2)
 assert.equal({}.evil,undefined)
 assert.equal(host.room.cars[0].char,JSON.parse(cars)[0].char);assert.equal(host.room.cars[2].char,2)
 assert(host.room.cars.every(c=>c.char>=0&&c.char<6&&c.model>=0&&c.model<6&&c.paint>=0&&c.paint<16))
 ready();go()
 pass(4)
 b.read=()=>({gas:-1,brake:1})
 host.read=()=>({})
 // Inputs from the far future, the past and for a seat that is not theirs.
 for(let n=0;n<50;n++)a.end.send(Uint8Array.from([2,1,0,255,255,255,255,n,1,40,254,1,254,1,255,7]),true)
 pass(2)
 assert(host.game.t>2&&host.game.drivers.every(p=>Number.isFinite(p.s+p.v+p.lane)))
 // A flood is cut off. Everyone else keeps driving.
 for(let n=0;n<4000;n++)a.end.send('{"a":"ping","t":1}')
 const t=host.game.t
 pass(3)
 assert.equal(a.refused,'flood');assert(host.game.t>t&&b.room)
 console.log('✓ Hostile, oversized, malformed and flooding messages')
}

// Feel. The guest's own car answers at once and the correction stays small.
function weave(k){let n=0;return p=>{n++;return {gas:1,turn:Math.sin(n*.021+k)*.5,shoot:n%40<20,boost:n%200===9,grab:n%7===0,special:n%90===3}}}
{
 open();const nets=[{delay:25,jitter:8,loss:0},{delay:70,jitter:25,loss:.04},{delay:120,jitter:40,loss:.08}]
 const [a,b,c]=nets.map((net,i)=>join({char:i},net))
 ;[a,b,c].forEach((p,i)=>p.read=weave(i+1));host.read=weave(0)
 pass(.5);ready();go({course:'market'})
 // Press at the same moment on the slowest line, and watch the next frame.
 pass(5)
 while(c.view.drivers[3].dead||c.view.drivers[3].launch||c.view.drivers[3].stuck||c.view.drivers[3].soy)pass(.2)
 const before=c.view.drivers[3].turn;c.read=()=>({gas:1,turn:before>0?-1:1});pass(.05)
 assert(Math.abs(c.view.drivers[3].turn-before)>.2,'steering waited for the network')
 c.read=weave(3)
 const up=host.stats.bytes,at=host.game.t,sent=players.map(p=>p.guest.stats.bytes)
 for(const p of players){p.guest.stats.errors.length=0;p.heard=new Map();p.leads=[]}
 pass(14,()=>{for(const p of players){p.leads.push(p.guest.stats.lead);for(const e of p.view.events)p.heard.set(e.id,e)}})
 const secs=host.game.t-at,rate=(host.stats.bytes-up)*8/secs/1000
 assert(secs>13.5,'the race stalled')
 assert(rate<1200,'host sends '+rate+' kbit/s')
 players.forEach((p,i)=>{
  const list=p.guest.stats.errors.sort((x,y)=>x-y),mid=list[list.length>>1],high=list[Math.floor(list.length*.95)]
  p.report=mid.toFixed(3)+' / '+high.toFixed(2)+' / '+list.at(-1).toFixed(1)
  const r=p.guest.stats.rivals.sort((x,y)=>x-y);p.rivals=r[Math.floor(r.length*.95)].toFixed(2)
  assert(mid<.05,'line '+i+' usually corrects by '+mid);assert(high<1.6,'line '+i+' corrects by '+high)
  // Each event is heard once. Two shots of one car are .2 s apart.
  const shots=[...p.heard.values()].filter(e=>e.type==='fire'&&e.i===i+1).map(e=>e.at).sort((x,y)=>x-y)
  shots.forEach((t,k)=>assert(!k||t-shots[k-1]>.15,'a shot was heard twice'))
  const truth=host.game.drivers[i+1].shots
  assert(shots.length>20&&shots.length<=truth)
 })
 console.log('✓ Online prediction. Host sends '+Math.round(rate)+' kbit/s to three guests, each sends '+Math.round((a.guest.stats.bytes-sent[0])*8/secs/1000)+'. Own car corrected by (median / 95% / most) '+players.map(p=>p.report+' m').join(', ')+' and the others (95%) '+players.map(p=>p.rivals+' m').join(', ')+' at 60, 170 and 280 ms')
 // Hold still for a moment and everyone agrees about everything.
 for(const p of players)p.read=()=>({});host.read=()=>({});pass(1)
 host.command('pause');pass(1)
 for(const p of players){
  assert(p.room.paused)
  p.view.drivers.forEach((q,i)=>{const h=host.game.drivers[i];assert(Math.abs(q.s-h.s)<.02&&Math.abs(q.lane-h.lane)<.02&&q.hp===h.hp&&q.pops===h.pops,'car '+i+' differs after a pause')})
 }
 const t=host.game.t;pass(1);assert.equal(host.game.t,t)
 host.command('resume');pass(1);assert(host.game.t>t+.8&&a.view.t>t+.8)
}

// A slow host says nothing while it builds the course. Guests stay on the line,
// then the race starts for everybody. Later the same silence means trouble.
{
 open();const p=join({char:5});ready()
 const quiet=on=>{host.idle=on;p.end.cut=p.far.cut=on}
 quiet(true);pass(30);quiet(false);pass(.5)
 assert(!p.dropped,'The guest hung up in the lobby')
 p.slow=22000;assert(host.command('start',{laps:1,course:'market'}));pass(.3)
 quiet(true);pass(20);quiet(false)
 assert(!p.dropped,'The guest hung up on a loading host')
 host.command('loaded');pass(7)
 assert(host.room.g.t>.5&&p.guest.sim.t>.5,'The late race starts')
 assert(!host.room.g.drivers[1].ai)
 quiet(true);pass(9);assert(p.dropped)
 console.log('✓ Guests wait for a host that loads slowly')
}

// Somebody drops, the others wait three seconds, the computer takes over and
// the driver returns to the same car with the pass kept in the tab.
{
 open();const a=join({char:1}),b=join({char:2})
 pass(.4);ready();go();pass(5)
 const t=host.game.t
 b.end.cut=b.far.cut=true;b.idle=true
 pass(2.4);assert.equal(host.room.waiting,'lost');assert(a.room.seats[2].away)
 const stop=host.game.t;assert(stop-t<2.3)
 pass(3.2);assert.equal(host.room.waiting,'');assert(host.game.drivers[2].ai&&host.game.t>stop)
 pass(3);assert(host.game.drivers[2].s>20)
 const back=join({char:2},undefined,b.guest.me.token);pass(1.2)
 assert.equal(back.seat,2);assert(!host.game.drivers[2].ai&&back.view.t>stop)
 assert(Math.abs(back.view.drivers[2].s-host.game.drivers[2].s)<16)
 // A stranger with a made up pass gets a seat of their own and waits there.
 const late=join({char:3},undefined,'f'.repeat(40));pass(.5)
 assert.equal(late.seat,3);assert(late.room.active&&!late.round)
 // A hidden tab says so itself. Coming back is enough.
 back.guest.say({a:'away'});pass(.5);assert(host.room.interrupted[2])
 pass(1);assert(host.game.drivers[2].ai,'a second stop so soon should not hold everyone up')
 back.guest.say({a:'back'});pass(.5);assert(!host.game.drivers[2].ai)
 back.guest.say({a:'leave'});pass(.3);assert(host.game.drivers[2].ai&&!host.room.tokens[2])
 host.close();pass(.5);assert(a.bye)
 console.log('✓ Dropping out, a short wait, the computer at the wheel, return by token and a closed room')
}

// A whole cup race, its points on both ends, and the next one.
{
 open();const a=join({char:1});pass(.4);ready()
 const cup={race:0,set:0,points:Array(10).fill(0)}
 go({laps:1,cup,course:'peak'})
 assert.equal(host.game.cfg.course,'counter')
 host.read=()=>({gas:1,boost:true});a.read=()=>({gas:1,boost:true})
 pass(4)
 // Nobody needs to watch the whole lap. Put both people near the line.
 for(const p of host.game.drivers.slice(0,2))Object.assign(p,{s:LENGTH-150,branch:false,lane:p.i?4:-4,launch:null,dead:0,cutID:p.cutID+1})
 for(let n=0;n<40&&!a.finished;n++)pass(1)
 assert(host.game.done&&a.finished,'the race never ended')
 assert.deepEqual(ranking(a.view).map(p=>[p.i,p.finish]),ranking(host.game).map(p=>[p.i,Math.round(p.finish*1e6)/1e6]))
 const one=cupTable(host.game.cfg.cup,ranking(host.game)),two=cupTable(a.cfg.cup,ranking(a.view))
 assert.deepEqual(one.total,two.total);assert.equal(one.next.race,1)
 const round=a.round
 go({laps:1,cup:one.next})
 assert(a.round>round&&a.cfg.course==='market'&&a.cfg.cup.race===1);assert.deepEqual(a.cfg.cup.points,one.total)
 pass(4);assert(a.view.t>.5&&!a.view.done)
 host.command('lobby');pass(.4);assert(!a.room.active)
 console.log('✓ Online Roll Cup, equal results on both ends, the next race and back to the lobby')
}

// Stops and stalls. Old timings must not send a guest far ahead, and the
// picture everyone stops on must not disturb the news that follows.
{
 open();const a=join({char:1},{delay:60,jitter:30,loss:.05}),b=join({char:2});pass(.4);ready();go({laps:5});pass(3)
 let lead=0
 const watch=seconds=>{pass(.5);pass(seconds,()=>lead=Math.max(lead,a.guest.stats.lead))}
 for(let n=0;n<7;n++){host.command('pause');pass(.3+n*.2);host.command('resume');watch(.8)}
 host.idle=true;pass(3);host.idle=false;watch(1)
 assert(lead<30,'a guest ran '+lead+' ticks ahead')
 // The computer takes over in the same moment as a pause.
 for(let n=0;n<4;n++){
  let done=false
  pass(.3,()=>{if(done||host.room.ticks%2)return;done=true;host.room.racers[2]=n%2?host.room.tokens[2]:'';host.command('pause')})
  pass(.5);host.command('resume');pass(.5)
  assert.equal(a.guest.sim.drivers[2].ai,host.game.drivers[2].ai,'a guest disagrees about who drives')
 }
 // Someone who comes back during a pause sees where the cars stand.
 host.command('pause');pass(.3);b.end.close();pass(.3)
 const back=join({char:2},undefined,b.guest.me.token);pass(.5)
 assert(back.room.paused&&Math.abs(back.view.drivers[0].s-host.game.drivers[0].s)<.1)
 // A newcomer picks a driver and gets ready while the others still race.
 const c=join({char:3});c.guest.say({a:'car',car:{char:5}});c.guest.say({a:'ready'})
 a.guest.say({a:'car',car:{char:0}});pass(.4)
 assert.equal(host.room.cars[3].char,5);assert.equal(host.room.cars[1].char,1);assert(host.canStart())
 // The pass of a seat that was given away leads to another seat.
 host.command('lobby');pass(.3);b.end.close();back.end.close();a.end.close();c.end.close();players.length=0
 pass(17)
 const d=join({char:0}),e=join({char:3},undefined,a.guest.me.token)
 assert.deepEqual([d.seat,e.seat],[1,2]);assert.notEqual(e.guest.me.token,a.guest.me.token)
 console.log('✓ Online pauses, stalls, late arrivals and seats that changed hands')
}
