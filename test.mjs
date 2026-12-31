// Offline contract and race regressions. No network or installed libraries.
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {start,step,names,raceNumbers,chassis,playerColors,tuning,ranking} from './web/sim.js'
import {playback} from './web/playback.js'
import {markers,LENGTH,laneOrigin,frame,CIRCLE} from './web/sky-track.js'
const source=dirname(fileURLToPath(import.meta.url))
const web=join(source,'web')
const text=f=>readFileSync(join(web,f),'utf8')
const playerCount=6
assert.match(text('index.html'),/<title>Sushi Gang Rollout<\/title>/)
for(const f of readdirSync(web).filter(n=>n.endsWith('.js'))){
 for(const m of text(f).matchAll(/from ['"](\..*?)['"]/g)){
   const path=resolve(web,m[1])
   assert(existsSync(path),'Missing '+path)
 }
}
const audio=text('sound.js')
const files=new Set([...audio.matchAll(/(?:load|loopPart)\(['"]([\w-]+)['"]/g)].map(m=>m[1]))
for(const f of audio.match(/themes=\[(.*?)\]/)[1].matchAll(/'([\w-]+)'/g))files.add(f[1])
for(const f of files)assert(statSync(join(web,f+'.mp3')).size>8000,'Missing audio '+f)
assert(files.size>=8)
console.log('✓ Local modules, title and '+files.size+' original audio files')
for(const x of [names,raceNumbers,chassis,playerColors])assert.equal(new Set(x).size,6)
for(let n=1;n<=4;n++){
 for(let i=0;i<6;i++){
  const pick=Array.from({length:n},(_,j)=>(i+j)%6)
  const cfg={players:n,chars:pick,models:pick.map(k=>chassis[k]),paint:pick.map(k=>playerColors[k])}
  const g=start(cfg)
  assert.equal(g.drivers.length,playerCount)
  assert.equal(new Set(g.drivers.map(p=>p.char)).size,6)
  assert.equal(new Set(g.drivers.map(p=>p.paint)).size,6)
  assert.deepEqual(g.drivers.slice(0,n).map(p=>p.char),pick)
  assert(g.drivers.every(p=>p.model===chassis[p.char]&&p.paint===playerColors[p.char]))
  assert.deepEqual(g.drivers.map(p=>p.ai),[0,1,2,3,4,5].map(k=>k>=n))
 }
}
{
 const g=start({players:4,chars:[2,3,4,5],models:[1,1,1,1],paint:[4,4,4,4]})
 assert.deepEqual(g.drivers.slice(0,4).map(p=>[p.model,p.paint]),Array.from({length:4},()=>[1,4]))
 assert.equal(new Set(g.drivers.map(p=>p.paint)).size,3)
}
const base=chassis.map((m,c)=>tuning(c,m))
for(const k of Object.keys(base[0]))assert(new Set(base.map(v=>v[k])).size>=4)
for(let c=0;c<6;c++)for(let m=0;m<6;m++)assert(Object.values(tuning(c,m)).every(k=>k>0&&Number.isFinite(k)))
console.log('✓ 24 player/CPU lineups, all 36 driver and chassis pairings, six tuning curves')
await import('./sky-test.mjs')
const results=[]
for(let i=0;i<6;i++){
 const first=start({players:1,assist:true,chars:[i],seed:0})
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
 assert(loop&&ceiling&&first.done,names[i]+' did not complete the inversions')
 assert.equal(ranking(first).length,6)
 results.push(names[i]+' '+driver.finish.toFixed(2)+' s')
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
 assert.equal(room.g.drivers.filter(p=>p.ai).length,4)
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
