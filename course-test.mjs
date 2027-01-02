// The eight courses, the newer driving moves and the two cups. Run with
// node course-test.mjs. It uses the same simulation as the browser.
import assert from 'node:assert/strict'
import {start,step,ranking} from './web/sim.js'
import {courses} from './web/courses/index.js'
import * as track from './web/sky-track.js'
import {slideTiers} from './web/sky.js'
import {newCup,cleanCup,cupTable,cupCourse,cupRaces,cups,points} from './web/cup.js'

const dt=1/60
const info=message=>console.log('✓',message)
// One car alone at a chosen spot, everybody else parked out of reach.
function solo(course,s,{lane=0,v=0,assist=true}={}){
 const g=start({players:1,laps:1,assist,course,seed:3})
 g.t=6;g.count=0;g.pickups=[];g.cones=[]
 for(const p of g.drivers){
  const at=p.i?track.LENGTH*.5+s+p.i*12:s
  p.ai=false
  Object.assign(p,{s:at,progress:at,lane:p.i?0:lane,v:p.i?0:v,branch:false,lv:0,yaw:0,h:0,vy:0})
  track.frame(at,false,p.lane,0,p)
 }
 return {g,p:g.drivers[0]}
}
const heard=new WeakMap()
function drive(g,input,frames,each){
 const seen=heard.get(g)||[];heard.set(g,seen)
 for(let k=0;k<frames;k++){
  const last=Math.max(0,...g.events.map(e=>e.id))
  step(g,[typeof input==='function'?input(k):input],dt)
  seen.push(...g.events.filter(e=>e.id>last&&!e.i))
  if(each?.(k)===false)break
 }
 return seen
}

assert.deepEqual(courses.map(c=>c.id),['counter','market','harbor','peak','sakura','canyon','onsen','moon'])
assert.equal(courses.length,cups.length*cupRaces)
for(const c of courses){
 track.setCourse(c.id)
 assert.equal(track.activeCourse.id,c.id)
 assert(track.LENGTH>2200&&track.LENGTH<3000)
 // The closed road never jumps or folds, across the start line included. Lane
 // zero moves to the middle of a branch at each end of the fork.
 for(let s=0;s<track.LENGTH;s++){
  const a=track.frame(s,false,0,0),shift=track.laneOrigin(s,false)-track.laneOrigin(track.cycle(s+1),false)
  const b=track.frame(s+1,false,shift,0)
  assert(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<1.35,c.id+' gap at '+s)
  assert(a.fx*b.fx+a.fy*b.fy+a.fz*b.fz>.98,c.id+' kink at '+s)
  assert(a.ux*b.ux+a.uy*b.uy+a.uz*b.uz>.97,c.id+' roll at '+s)
 }
 assert(track.markers.fork<track.markers.join&&track.markers.join<track.LENGTH)
}
info('Eight closed courses with continuous roads')

for(const c of courses){
 const g=start({players:1,laps:1,assist:true,course:c.id,seed:5})
 g.drivers[0].ai=true
 // A race normally ends once every person is home. Let everybody finish here.
 for(let k=0;k<60*150&&!g.drivers.every(p=>p.finish);k++){g.done=false;step(g,[{}],dt)}
 const times=g.drivers.map(p=>p.finish)
 assert(times.every(t=>t>25&&t<140),c.id+' finish times '+times)
 assert(g.drivers.every(p=>[p.x,p.y,p.z,p.v,p.lane].every(Number.isFinite)))
}
info('Ten computer drivers finish every course')

for(const c of courses)for(let seed=0;seed<10;seed++){
 const g=start({players:4,laps:1,course:c.id,seed})
 for(const p of g.drivers){
  assert(Math.abs(p.lane)<track.widthAt(track.cycle(p.s))-1.2&&p.s<-3)
  assert(Math.abs(track.frame(p.s).uy-1)<.02,c.id+' grid is level')
  for(const q of g.drivers)assert(p===q||Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)>4)
 }
}
info('Ten separate level grid slots on every course')

{
 const a=start({players:1,laps:1,course:'peak',seed:9}),b=start({players:1,laps:1,course:'peak',seed:9})
 const input=k=>({gas:1,turn:Math.sin(k/40),brake:k%140<4?1:0,check:k%200===0})
 // Two rooms on different courses may take turns in one process.
 const other=start({players:1,laps:1,course:'harbor',seed:2})
 for(let k=0;k<900;k++){step(a,[input(k)],dt);step(other,[{gas:1}],dt);step(b,[input(k)],dt)}
 assert.deepEqual(a.drivers,b.drivers)
}
info('Races on different courses do not disturb each other')

{
 const {g,p}=solo('counter',track.LENGTH*0+20,{v:40})
 const quick=drive(g,k=>({gas:1,turn:1,brake:k===2?1:0}),8)
 assert(quick.some(e=>e.type==='drift')&&p.slide===1)
 p.slideTime=slideTiers[1]+.01
 drive(g,{gas:1,turn:1},1)
 const v=p.v,events=drive(g,{gas:1,turn:0},2)
 assert.equal(events.find(e=>e.type==='slide')?.k,2)
 assert(p.v>v&&p.boost>.5&&!p.slide)
}
{
 const {g,p}=solo('counter',20,{v:40})
 drive(g,k=>({gas:1,turn:1,brake:k===2?1:0}),8)
 assert(p.slide)
 const boost=p.boost,events=drive(g,{gas:1,turn:0},2)
 assert(!events.some(e=>e.type==='slide'&&e.k>0),'A short drift pays nothing')
 assert(p.boost<=boost)
}
info('A held drift pays out when the driver straightens up')

{
 track.setCourse('peak')
 const [ramp,lane]=track.jumps[0]
 const {g,p}=solo('peak',ramp-30,{v:56,lane})
 let spun=false
 const events=drive(g,()=>({gas:1,check:p.h>1.5&&!spun&&(spun=true)}),240,()=>!(spun&&p.h<.05&&!p.trick&&!p.tricked))
 const types=events.map(e=>e.type)
 assert(types.includes('trick')&&types.includes('stunt'),types.join())
 assert(p.boost>.4)
}
info('A finished air spin gives a boost on landing')

{
 // Gas pressed just before the lights change launches the car, gas held from
 // the beginning does not.
 const launch=from=>{
  const g=start({players:1,laps:1,assist:true,course:'counter',seed:1})
  const seen=[]
  for(let k=0;k<600&&seen.length<1&&g.t<1;k++){
   const last=Math.max(0,...g.events.map(e=>e.id))
   step(g,[{gas:g.count<=from?1:0}],dt)
   seen.push(...g.events.filter(e=>e.id>last&&!e.i&&e.type==='rocket'))
  }
  return seen.length
 }
 const hits=[.1,.25,.4,.6,.8,1.2,2,9].map(launch)
 assert(hits.some(Boolean)&&!hits.at(-1),'rocket start window '+hits)
}
info('A well timed start is rewarded')

for(let set=0;set<cups.length;set++){
 let cup=newCup(set)
 for(let n=0;n<cupRaces;n++){
  assert.equal(cupCourse(cup).id,courses[set*4+n].id)
  assert.deepEqual(cleanCup(cup),cup)
  const g=start({players:1,laps:1,course:cupCourse(cup).id,seed:n})
  g.drivers.forEach((p,i)=>{p.finish=40+i})
  const list=ranking(g),table=cupTable(cup,list)
  assert.deepEqual(table.gained,points)
  assert.deepEqual(table.total,points.map(x=>x*(n+1)))
  assert.equal(table.next?.set??set,set)
  assert.deepEqual(cupTable(cup,list).total,table.total,'Looking twice changes nothing')
  assert.equal(table.last,n===cupRaces-1)
  cup=table.next
 }
 assert.equal(cup,null)
}
{
 for(const bad of [null,{},{race:-1,points:Array(10).fill(0)},{race:9,points:Array(10).fill(0)},{race:1,points:[1,2]},{race:.5,points:Array(10).fill(0)},{set:2,race:0,points:Array(10).fill(0)},{race:0,points:[0,0,0,0,0,0]}])assert.equal(cleanCup(bad),null)
 assert.deepEqual(cleanCup({race:1,points:[15,99,-4,'7',5,NaN,0,1,2,3]}).points,[15,0,0,0,5,0,0,1,2,3])
}
info('Both cups add up over four races')
track.setCourse('counter')
