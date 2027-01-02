// Offline contract and race regressions. No network or installed libraries.
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {start,step,names,raceNumbers,chassis,playerColors,tuning,ranking,cars} from './web/sim.js'
import {playback} from './web/playback.js'
import {markers,LENGTH,laneOrigin,frame,CIRCLE} from './web/sky-track.js'
const source=dirname(fileURLToPath(import.meta.url))
const web=join(source,'web')
const text=f=>readFileSync(join(web,f),'utf8')
import {deployment} from './web/platform.js'
const playerCount=10
for(const address of ['https://bhaisley.github.io/sushi-gang-rollout/','https://example.org/','http://127.0.0.1:9000/sushi-gang-rollout/']){
 assert.deepEqual(deployment(new URL(address)),{hosted:true,local:false,guest:false})
}
for(const host of ['127.0.0.1','localhost'])assert(deployment(new URL('http://'+host+':8766/')).local)
for(const ip of ['10.0.0.3','172.20.1.4','192.168.1.12'])assert(deployment(new URL('http://'+ip+':8766/')).guest)
assert(existsSync(join(web,'.nojekyll')))
for(const [,href] of text('index.html').matchAll(/(?:src|href)="([^"]+)"/g)){
 assert(!href.startsWith('/')&&existsSync(join(web,href)),'Non-portable web asset '+href)
}
console.log('✓ GitHub Pages title, local launcher, private LAN and relative assets')
// Keep the printable reference and the guide's screenshots available offline.
for(const file of ['README.md','PLAYTEST.md','RENDERING.md']){
 const md=readFileSync(join(source,file),'utf8')
 for(const [,href] of md.matchAll(/\]\(([^)]+)\)/g)){
   const local=href.split('#')[0]
   if(!local||/^https?:/.test(local))continue
   assert(existsSync(join(source,decodeURIComponent(local))),file+' needs '+local)
 }
}
assert.equal(readFileSync(join(source,'Sushi Gang Rollout Controls.pdf')).subarray(0,5).toString(),'%PDF-')
console.log('✓ Guide links, screenshots and printable controls')
assert.match(text('index.html'),/<title>Sushi Gang Rollout<\/title>/)
for(const f of readdirSync(web).filter(n=>n.endsWith('.js'))){
 for(const m of text(f).matchAll(/from ['"](\..*?)['"]/g)){
   const path=resolve(web,m[1])
   assert(existsSync(path),'Missing '+path)
 }
}
const labels=readFileSync(join(web,'shop-print.png'))
assert.deepEqual([labels.readUInt32BE(16),labels.readUInt32BE(20)],[2048,1484])
const audio=text('sound.js')
const files=new Set([...audio.matchAll(/(?:load|loopPart)\(['"]([\w-]+)['"]/g)].map(m=>m[1]))
for(const f of audio.match(/themes=\[(.*?)\]/)[1].matchAll(/'([\w-]+)'/g))files.add(f[1])
for(const f of files)assert(statSync(join(web,f+'.mp3')).size>8000,'Missing audio '+f)
assert(files.size>=8)
console.log('✓ Local modules, title and '+files.size+' original audio files')
for(const x of [names,raceNumbers,chassis,playerColors])assert.equal(new Set(x).size,10)
assert.deepEqual(chassis.map(i=>cars[i][0]),['Seaweed RC','Tempura GP','Claw Crusher','Leaf Climber','Salmon GT','Shark Dash','Takoyaki Van','Bubble Buggy','Omelet Rod','Bento Rally'])
for(let n=1;n<=4;n++){
 for(let i=0;i<10;i++){
  const pick=Array.from({length:n},(_,j)=>(i+j)%10)
  const cfg={players:n,chars:pick,models:pick.map(k=>chassis[k]),paint:pick.map(k=>playerColors[k])}
  const g=start(cfg)
  assert.equal(g.drivers.length,playerCount)
  assert.equal(new Set(g.drivers.map(p=>p.char)).size,10)
  assert.equal(new Set(g.drivers.map(p=>p.paint)).size,10)
  assert.deepEqual(g.drivers.slice(0,n).map(p=>p.char),pick)
  assert(g.drivers.every(p=>p.model===chassis[p.char]&&p.paint===playerColors[p.char]))
  assert.deepEqual(g.drivers.map(p=>p.ai),Array.from({length:10},(_,k)=>k>=n))
 }
}
{
 const g=start({players:4,chars:[2,3,4,5],models:[1,1,1,1],paint:[4,4,4,4]})
 assert.deepEqual(g.drivers.slice(0,4).map(p=>[p.model,p.paint]),Array.from({length:4},()=>[1,4]))
 assert.equal(new Set(g.drivers.map(p=>p.paint)).size,7)
}
const base=chassis.map((m,c)=>tuning(c,m))
for(const k of Object.keys(base[0]))assert(new Set(base.map(v=>v[k])).size>=4)
for(let c=0;c<10;c++)for(let m=0;m<10;m++)assert(Object.values(tuning(c,m)).every(k=>k>0&&Number.isFinite(k)))
console.log('✓ 40 player/CPU lineups, all 100 driver and chassis pairings, ten tuning curves')
await import('./sky-test.mjs')
await import('./course-test.mjs')
await import('./online-test.mjs')
const results=[]
// A rival may knock the driver out inside the tube. Another starting order is allowed then.
for(let i=0;i<10;i++)for(let seed=0;;seed++){
 const first=start({players:1,assist:true,chars:[i],seed})
 const driver=first.drivers[0]
 let loop=false,ceiling=false
 for(let n=0;n<60*130&&!first.done;n++){
   const m=driver.s%LENGTH
   step(first,[{gas:1,turn:m>markers.pipe+27&&m<markers.pipe+122?1:0}],1/60)
   if(driver.inverted){
     if(m<markers.exit)loop=true
     if(m>markers.pipe&&m<markers.out)ceiling=true
   }
 }
 assert(first.done&&first.drivers.length===10)
 if(!(loop&&ceiling)&&seed<3)continue
 assert(loop&&ceiling,names[i]+' did not complete the inversions')
 assert.equal(ranking(first).length,10)
 results.push(names[i]+' '+driver.finish.toFixed(2)+' s')
 break
}
console.log('✓ One-lap runs in traffic, steering onto the tube ceiling, '+results.join(', '))


// Test real client rendering coordinates near both ends of each fork.
// Playback must also wrap the circumference at the top of the delivery tube.
{
 function sample(a,b){
   const g={count:0,done:false},timeline=playback(g)
   for(const [obj,t] of [[a,1],[b,1.05]]){
     const d=frame(obj.s,!!obj.branch,obj.lane,0,{...obj,h:0})
     timeline.push({t,drivers:[d],balls:[d],cones:[d],events:[],pickups:[]})
   }
   return timeline.draw(.022)
 }
 for(let branch of [true,false])for(let seam of [markers.fork,markers.join])for(let dir of [1,-1]){
   const x=branch?6:-4
   function car(s){
    const center=laneOrigin(s,branch)
    return {s,lane:x-center,branch:!!center&&branch}
   }
   const snapshot=sample(car(seam-dir*1.41),car(seam+dir*1.41))
   for(const k of ['drivers','cones','balls']){
    const p=snapshot[k][0]
    assert(Math.abs(p.s-seam)<.41)
    assert(Math.abs(p.lane+laneOrigin(p.s,p.branch)-x)<.001)
   }
 }
 const s=markers.pipe+55
 const ceiling=sample({s,lane:CIRCLE/2-.91},{s:s+1,lane:-CIRCLE/2+.91}).drivers[0]
 assert(ceiling.uy<-.99)
 console.log('✓ PYH interpolation in both directions at four fork boundaries and on the tube ceiling')
}

// Exercise the actual host simulation without binding any network sockets.
{
 const {createRoom,seat,runCommand,snapshot,away,tick}=await import('./room.js')
 const room=createRoom('loopback','sample','first')
 const send=(i,d)=>runCommand(room,i,{round:room.round,loaded:true,...d})
 for(const char of [2,5,3,0,1,4,2]){
  send(0,{car:{char}})
  assert.equal(room.cars[0].char,char)
  assert.notEqual(room.cars[1].char,char)
 }
 room.tokens[1]='second'
 const info=seat(room,1)
 assert.equal('code' in info,false)
 assert.equal('url' in info,false)
 send(1,{car:{char:3,model:4,paint:9},action:'ready'})
 send(1,{car:{char:2,model:2,paint:2}})
 assert.deepEqual(room.cars[1],{char:3,model:4,paint:9})
 send(1,{action:'edit'})
 send(0,{action:'start',cfg:{laps:1}})
 assert.equal(room.g,undefined)
 send(1,{action:'ready'})
 send(0,{action:'start',cfg:{laps:1}})
 assert.deepEqual(room.g.drivers.slice(0,2).map(p=>p.char),[2,3])
 assert.equal(room.g.drivers.filter(p=>p.ai).length,8)
 const startCount=room.g.count
 send(0,{u:{gas:1,shoot:1}})
 tick(room)
 assert.equal(room.g.count,startCount)
 send(1,{u:{gas:1}})
 for(let j=0;j<260;j++)tick(room)
 const t=room.g.t,shots=room.g.drivers[0].shots
 assert(t>1&&shots>0)
 away(room,1,room.round)
 send(0,{action:'resume'})
 tick(room)
 assert(room.paused&&snapshot(room,{}).away)
 assert.equal(room.g.t,t)
 assert.deepEqual(room.inputs,[{},{}])
 assert(seat(room,1).active)
 send(0,{action:'resume'})
 tick(room)
 assert(room.g.t>t)
 assert.equal(room.g.drivers[0].shots,shots)
 room.last[1]-=4100
 tick(room)
 assert(room.paused&&snapshot(room,{}).away)
 seat(room,1)
 send(0,{action:'lobby'})
 assert(!room.g&&!room.ready)
 send(1,{action:'ready'})
 send(0,{action:'start',cfg:{laps:2,expert:true}})
 assert(room.g.cfg.expert&&room.g.cfg.laps===2)
 away(room,0,room.round-1)
 assert(!room.paused)
}
console.log('✓ PYH driver contention, readiness, start barrier, refresh, lost connection, return and rematch')

// Meter the same pair in both orders, with both finishing inside one tick.
// Distinct drivers coast through separate lanes. The target fractions set
// their starting distances using the simulator's one-tick rolling drag.
import {deadHeat,placeNumber,clockUnit} from './web/sim.js'
import {award,elapsed,wins} from './web/prizes.js'
import {finishFilm} from './web/finish.js'
function finalTick(chars,fractions,vel=[48,48]){
 const dt=1/60,g=start({players:2,chars,laps:1,assist:false})
 g.t=45;g.count=-45
 for(const p of g.drivers){
   if(p.ai){p.dead=2.7;continue}
   const speed=vel[p.char],limit=50+(p.tune.speed-22)*1.13,power=26+(p.tune.accel-16)*1.14
   const ds=(speed-dt*speed*(.461+speed*power/(limit*limit)))*dt
   p.v=speed
   p.s=p.progress=LENGTH-ds*fractions[p.char]
   p.lane=p.i===0?-4.5:4.5
   frame(p.s,false,p.lane,0,p)
 }
 step(g,[{},{}],dt)
 assert(g.done)
 for(const p of g.drivers.slice(0,2)){
   const t=45+dt*fractions[p.char]
   assert(Math.abs(p.finish-t)<1e-9,'interpolated crossing '+p.finish+' vs '+t)
 }
 return [g,ranking(g)]
}
for(const roster of [[0,1],[1,0]]){
 for(const fractions of [[.18,.93],[.647,.24],[.14,.141]]){
   const [g,list]=finalTick(roster,fractions)
   assert.equal(list[0].char,+(fractions[1]<fractions[0]))
   assert.equal(placeNumber(list,1),2)
   assert(!deadHeat(list[0],list[1]))
   assert.notEqual(elapsed(list[0],list),elapsed(list[1],list))
 }
 const [g,list]=finalTick(roster,[.5,.5],[23,67])
 assert(deadHeat(list[0],list[1]))
 assert.equal(clockUnit(list[0].finish),clockUnit(list[1].finish))
 assert.deepEqual(list.slice(0,3).map((d,i)=>placeNumber(list,i)),[1,1,3])
 assert.equal(elapsed(list[0],list),elapsed(list[1],list))
 const before=[wins(0),wins(1)]
 award(g,list,[0,1])
 assert.deepEqual([wins(0),wins(1)],before.map(n=>n+1))
}
console.log('✓ Same-tick finishes, reversed slots, sub-millisecond rank and two shared first-place trophies')

{
 const g=start({players:1,laps:1,chars:[0],assist:true})
 const film=finishFilm()
 for(let j=0;j<9200&&!g.done;j++){
   step(g,[{gas:1,shoot:true,boost:!g.drivers[0].dash}],1/60)
   film.record(g)
 }
 assert(g.done&&film.ready)
 assert(film.count<=334,'bounded replay size')
 const original=JSON.stringify({...g,path:[]})
 const clip=film.open(g)
 assert.equal(clip.first,ranking(g)[0].finish)
 assert.equal(clip.winner,ranking(g)[0].i)
 assert(Math.abs(clip.first-clip.start-10)<.001)
 for(const time of [clip.end,clip.start,clip.first,clip.start+4.114,clip.end]){
    const movie=clip.read(time)
    assert.equal(movie.t,time)
    assert.notEqual(movie.drivers,g.drivers)
    assert(movie.drivers.every(p=>Number.isFinite(p.x+p.y+p.z+p.lane+p.uy)))
    assert(movie.events.every(e=>e.t<=time))
 }
 assert.equal(JSON.stringify({...g,path:[]}),original)
}
console.log('✓ Bounded replay, seeks across the winning move and unchanged race state')
