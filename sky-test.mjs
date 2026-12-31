// Counter Escape. Run with node sky-test.mjs. Tests share the deterministic
// browser/server simulation. No display, browser, sockets or packages needed.
import assert from 'node:assert/strict'
import {start,step,ranking,driverName,prompt} from './web/sim.js'
import {frame,advance,markers as M,clamp,LENGTH,branchRatio,CIRCLE,laneDelta,lowRoute,highRoute,traceTether} from './web/sky-track.js'
import {aimSpecial,specialRange,specialDistance} from './web/sky.js'

const hz=60,dt=1/hz
const info=(message,...data)=>console.log('✓',message,...data)
const near=(a,b,epsilon=1e-5)=>assert(Math.abs(a-b)<epsilon,`${a} differs from ${b}`)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const gas={gas:1}
function advanceFrames(g,inputs,n=1){for(let k=0;k<n;k++)step(g,inputs,dt)}
const event=(g,type,i)=>g.events.find(e=>e.type===type&&(i===undefined||i===e.i))
function position(p,s,lane=0,v=0,branch=false){
  Object.assign(p,{s,progress:s,lane,branch,v,lv:0,yaw:0,h:0,vy:0})
  frame(s,branch,lane,0,p)
  return p
}
// Keep all six drivers, park unused slots outside the measured interval.
function fixture(positions=[[10,0],[34,0]]){
  const g=start({players:4,laps:1,assist:true,seed:0})
  g.t=6;g.count=0;g.pickups=[];g.cones=[]
  for(const p of g.drivers){
    p.ai=false
    position(p,...(positions[p.i]||[1730+10*p.i,0]))
  }
  return {g,p:g.drivers[0],q:g.drivers[1],r:g.drivers[2]}
}
function geometry(){
 let maxError=0
 for(let s=.14;s<LENGTH;s+=.48){
  const a=frame(s),b=frame(s+.05)
  for(const xyz of ['f','u','l']){
    const len=Math.hypot(...['x','y','z'].map(k=>a[xyz+k]))
    maxError=Math.max(maxError,Math.abs(1-len))
  }
  near(a.fx*a.ux+a.fy*a.uy+a.fz*a.uz,0,.001)
  assert(a.ux*b.ux+a.uy*b.uy+a.uz*b.uz>.995,'no frame flips')
 }
 assert(maxError<.001)
 near(distance(frame(0),frame(LENGTH-.005)),.005,.0001)
 const top=frame((M.loop+M.exit)/2)
 assert(top.uy<-.99&&top.y>73&&frame(152).fy>.96)
 const a=frame(M.pipe+100,false,CIRCLE/2),b=frame(M.pipe+100,false,-CIRCLE/2)
 near(distance(a,b),0)
 assert(a.uy<-.999&&a.y>42)
 near(laneDelta({s:800,lane:CIRCLE/2-.5},{s:800,lane:-CIRCLE/2+.5}),1)
 const crossing=Array.from({length:M.home-M.city},(_,i)=>frame(M.city+i)).find(v=>Math.abs(v.x+64)<.8&&Math.abs(v.z+2)<.8)
 const under=frame(M.exit+46)
 assert(crossing&&crossing.y-under.y>23&&Math.hypot(crossing.x-under.x,crossing.z-under.z)<1.3)
 for(const lane of [-6,0,2.19,2.21,7]){
   const p={s:M.fork-1,lane,branch:false,h:0}
   const check=d=>{
     const a=frame(p.s,p.branch,p.lane)
     advance(p,d)
     const b=frame(p.s,p.branch,p.lane)
     assert(distance(a,b)<Math.abs(d)*1.45+1e-5,'fork and merge must be continuous')
   }
   check(1);assert.equal(p.branch,lane>2.2)
   const n=p.branch?lowRoute.count:highRoute.count
   for(let i=0;i<n;i++)check(1)
   check(1);near(p.s,M.join+1,.0001);near(p.lane,lane)
   for(let i=0;i<n+2;i++)check(-1)
   near(p.s,M.fork-1,.0001);near(p.lane,lane)
   assert(!p.branch)
 }
 near(branchRatio,lowRoute.count/highRoute.count)
 assert(lowRoute.count+95<highRoute.count)
 info('Closed 3D track, frame continuity, inverted loop, ceiling, stacked crossing, bidirectional fork',LENGTH+' m',lowRoute.count+' m kitchen / '+highRoute.count+' m dining')
}

function attacks(){
 {
   const {g,p}=fixture([[12,0]])
   advanceFrames(g,[{shoot:true}]);advanceFrames(g,[{}],50)
   assert.equal(p.shots,1)
   advanceFrames(g,[{shoot:true}],60);assert.equal(p.shots,6)
   advanceFrames(g,[{}],24);assert.equal(p.shots,6)
 }
 {
   const {g,p,q}=fixture([[43,0],[59,0]])
   g.pickups=[frame(43,false,0,0,{s:43,lane:0,at:0,k:0,branch:false,ready:0})]
   assert(prompt(g,p))
   advanceFrames(g,[{grab:true}]);assert.equal(p.bag.length,0)
   p.v=20;advanceFrames(g,[gas]);assert.equal(p.bag.length,0)
   advanceFrames(g,[{...gas,grab:true}]);assert.equal(p.bag.length,1)
   advanceFrames(g,[{special:true}]);assert.equal(p.shots,0)
   q.hp=1;advanceFrames(g,[{shoot:true}]);advanceFrames(g,[{}],14)
   assert(q.dead&&p.pops===1&&p.score===4&&p.attack)
   assert(!g.drivers[2].attack)
   position(g.drivers[2],p.s+25,0)
   const parts=p.bag.length
   advanceFrames(g,[{mix:true,special:true}])
   assert(!p.attack&&parts===2&&p.bag.length===0)
   const shots=p.shots
   advanceFrames(g,[{special:true}]);assert.equal(shots,p.shots)
 }
 for(const k of [0,1,2,4]){
   const {g,p,q}=fixture()
   p.bag=[k];p.attack=true
   advanceFrames(g,[{special:true}]);advanceFrames(g,[{}],18)
   assert(event(g,'hit',1),'special '+k+' connects')
   if(k===0)assert(q.stuck>1.5)
   if(k===1)assert(q.soy>.55&&q.spin>.55&&!p.soy)
   if(k===2){
     assert(p.hook===1&&q.s<34)
     advanceFrames(g,[{swing:true}]);advanceFrames(g,[{}],30)
     assert(q.launch&&q.h>7)
     advanceFrames(g,[{}],34);assert(q.dead&&p.pops===1&&p.attack)
   }
   if(k===4)assert(q.hp===1&&!q.dead,'an untouched car survives the hammer')
 }
 {
   const {g,p,q}=fixture()
   p.bag=[4];p.attack=true;q.hp=2
   advanceFrames(g,[{special:true}]);assert(q.dead&&p.pops===1,'previous damage makes the hammer pop')
 }
 {
   // A third driver traverses the outbound path with a dodge shield. Its
   // timeout makes a second hit possible specifically on the inbound trip.
   const {g,p,q,r}=fixture([[10,0],[34,0],[22,0]])
   r.inv=.30;p.bag=[3];p.attack=true
   advanceFrames(g,[{special:true}])
   let far=0,inbound=false,returnHit=false,launched=false
   for(let k=0;k<136;k++){
     advanceFrames(g,[{}])
     const b=g.balls[0]
     if(b){far=Math.max(far,b.s);if(b.ds<0)inbound=true}
     if(inbound&&r.launch)returnHit=true
     if(q.launch&&q.h>7)launched=true
   }
   assert(launched&&far>45&&inbound&&returnHit&&event(g,'return'))
   assert(p.pops===2&&q.dead&&r.dead)
 }
 {
   const {g,p,q}=fixture([[865,CIRCLE/2,38],[889,CIRCLE/2,32]])
   advanceFrames(g,[{shoot:true},gas])
   advanceFrames(g,[gas,gas],9);assert(q.warning>0)
   advanceFrames(g,[gas,{...gas,boost:true}])
   assert(q.inv>.45&&q.dash>5.9&&q.boost>.95)
   advanceFrames(g,[gas,gas],31)
   assert.equal(q.hp,3);assert.equal(p.hits,0)
 }
 {
   const {g,p,q}=fixture([[M.exit+46,0,0],[M.city+96,0,0]])
   p.bag=[4];p.attack=true
   advanceFrames(g,[{shoot:true,special:true}]);advanceFrames(g,[{}],39)
   assert(q.hp===3&&p.attack&&!p.hits,'weapons stay on the correct deck')
 }
 info('Tap and hold, moving grab, private pop charge, combo gate, five specials, outbound and return hits, dodging')
}
function rollChecks(){
 for(const brace of [false,true]){
   const {g,p,q}=fixture([[15,-2,35],[15,2,35]])
   advanceFrames(g,[{...gas,check:true},gas])
   assert(p.check>0&&p.checkSide===1&&p.checkCD===2)
   advanceFrames(g,[gas,gas],6)
   assert(q.braceNow===-1)
   if(brace){
     advanceFrames(g,[gas,{...gas,brace:true}]);assert(q.brace>.4&&q.braceCD===2)
   }
   advanceFrames(g,[gas,gas],6)
   const e=event(g,brace?'rebound':'smack')
   assert(e&&e.i===(brace?1:0)&&e.target===(brace?0:1))
   assert(brace?p.v<q.v:q.v<p.v)
   advanceFrames(g,[gas,gas],32)
   assert(!p.dead&&!q.dead&&g.events.some(e=>e.wall),'guardrail must rebound the impact')
 }
 {
   const {g,p,q}=fixture([[387,-.6,35],[387,3.4,35]])
   advanceFrames(g,[{...gas,check:true},gas]);advanceFrames(g,[gas,gas],50)
   assert(event(g,'smack')&&q.dead&&p.pops===1&&p.attack)
   const mark=q.s,cut=q.cutID
   for(let j=0;q.dead&&j<200;j++)advanceFrames(g,[gas,gas])
   assert(!q.dead&&q.hp===3&&q.cutID===cut+1&&q.inv>1.9)
   near(q.s,mark)
 }
 {
   const {g,p,q}=fixture([[867,-2,43],[867,2,43]])
   advanceFrames(g,[{...gas,check:true},gas])
   let up=false
   for(let k=0;k<100;k++){advanceFrames(g,[gas,gas]);up||=q.uy<-.9}
   assert(event(g,'smack')&&up&&!q.dead,'a check carries angular momentum to the ceiling')
 }
 {
   const a=fixture([[15,0,35]]),b=fixture([[15,0,35]])
   advanceFrames(a.g,[{...gas,turn:-1,check:true}]);advanceFrames(b.g,[{...gas,turn:-1}])
   assert(a.p.checkSide===-1)
   advanceFrames(a.g,[gas],17);advanceFrames(b.g,[gas],17)
   assert(event(a.g,'miss')&&a.p.v/b.p.v<.83)
   advanceFrames(a.g,[{check:true}]);assert(!a.p.check&&a.p.checkCD>1)
 }
 info('Roll Check, delayed brace, rebound, wall and open edge, pipe momentum, miss cost and cooldown')
}

function motion(){
 {
   const {g,p}=fixture([[65,0,0]])
   advanceFrames(g,[{gas:-1}],25)
   assert(p.wrong&&p.v<0&&p.s<65)
   advanceFrames(g,[{reset:true}]);assert(!p.wrong&&p.v===0)
 }
 {
   const {g,p}=fixture([[4,0,42]])
   advanceFrames(g,[{...gas,turn:-1}],102)
   assert(p.dead&&event(g,'pop'),'deliberate off-road steering is not masked')
 }
 for(const s of [(M.loop+M.exit)/2,M.pipe+125]){
   const {g,p}=fixture([[s,s>M.pipe?CIRCLE/2:0]])
   advanceFrames(g,[{}],38)
   assert(p.dead&&p.h>1,'insufficient speed loses inverted contact')
   let frames=0
   while(p.dead&&frames++<190)advanceFrames(g,[{}])
   assert(!p.dead&&p.inv>0&&p.hp===3)
   advanceFrames(g,[gas],20);assert(p.s>s&&!p.dead)
 }
 for(let side of [-1,1]){
   const {g,p}=fixture([[M.join+6,side*6,54]])
   let top=false,wall=false
   for(let i=0;p.s<M.out+6&&i<800;i++){
     const turn=p.s<M.out-82?side:0
     advanceFrames(g,[{...gas,turn}])
     top||=p.uy<-.98;wall||=Math.abs(p.uy)<.1
     assert(!p.dead,'the tube prompt must be safe to follow')
   }
   assert(top&&wall&&p.s>M.out&&p.uy>.9&&Math.abs(p.lane)<1.8)
 }
 {
   const {g,p}=fixture([[15,2.3,45]])
   const cone=start({players:1}).cones[0]
   g.cones=[cone]
   advanceFrames(g,[gas],48)
   const hit=event(g,'cone')
   assert(hit&&hit.after>23&&hit.after<hit.before)
   assert(cone.s-cone.s0>14&&cone.h>2&&cone.tilt>3)
 }
 for(const [s,lane] of [[M.out+354,0],[M.home+23,-3]]){
   const {g,p}=fixture([[s,lane,52]])
   let peak=0,air=0
   for(let j=0;j<116;j++){
     advanceFrames(g,[gas]);peak=Math.max(peak,p.h)
     if(p.h>0)air+=dt
   }
   assert(peak>5&&air>1.22&&event(g,'land')&&!p.dead)
 }
 info('Reverse and recovery, gravity, full left and right tube rolls, exit guide, airborne cone and both landings')
}

function race(){
 for(let players=1;players<=4;players++){
   const g=start({players,laps:1,seed:0,assist:true})
   assert.equal(g.drivers.length,6)
   assert.equal(g.drivers.filter(p=>p.ai).length,6-players)
   assert.equal(new Set(g.drivers.map(driverName)).size,6)
   const loops=new Set(),ceilings=new Set()
   const inputs=Array.from({length:players},()=>gas)
   for(let i=0;!g.done&&i<hz*108;i++){
     advanceFrames(g,inputs)
     for(const p of g.drivers){
       assert(Number.isFinite(p.x+p.y+p.z+p.v+p.h+p.s))
       if(p.uy<-.87&&p.s<M.exit)loops.add(p.i)
       if(p.uy<-.87&&p.s>M.pipe&&p.s<M.out)ceilings.add(p.i)
     }
   }
   assert(g.done&&g.drivers.slice(0,players).every(p=>p.finish>0))
   assert.equal(loops.size,6,'six competitors use the loop')
   assert(ceilings.size>=1,'computer drivers take the ceiling path')
   info(players+' local + '+(6-players)+' computers, six loop riders, '+ceilings.size+' ceiling rider'+(ceilings.size===1?'':'s'),g.t.toFixed(2)+' s')
 }
}


// Replays operate exclusively through steering and buttons after start().
// Hold back on weapons through most of the split to test a genuine late comeback.
function contest(char,seed,expert,holdBack=0){
 const g=start({players:1,chars:[char],laps:1,assist:true,seed,expert})
 const p=g.drivers[0]
 let last=0,lastSixth=-100,tookLead,peak=0,ceiling=false,cut=false,defended=false
 let cpuShots=0,cpuBoosts=0,drafting=false
 const attacks=[]
 for(let k=0;k<5400&&!g.done;k++){
   const active=p.s>holdBack
   const u={gas:1,turn:0,shoot:active,special:active&&p.attack,
     boost:active&&!p.dash&&(p.warning>.01||p.v<24||p.s>2050),
     check:active&&p.checkNear&&!p.checkCD&&!p.braceNow,brace:active&&p.braceNow&&!p.braceCD}
   if(p.s>305&&p.s<365)u.turn=clamp(.3*(6.7-p.lane)-p.lv*.02,-1,1)
   if(p.s>765&&p.s<1005)u.turn=clamp(.11*(45.05-p.lane)-p.lv*.014,-1,1)
   const before=g.leader
   advanceFrames(g,[u])
   if(ranking(g).indexOf(p)===5)lastSixth=p.s
   peak=Math.max(peak,p.v)
   cut||=p.branch
   ceiling||=p.s>M.pipe&&p.s<M.out&&p.uy<-.94
   drafting||=g.drivers.some(q=>q.ai&&q.draft)
   for(const e of g.events)if(e.id>last){
     if((e.type==='pop'||e.type==='hit')&&e.by===0||e.type==='smack'&&e.i===0)
       attacks.push({target:e.i||e.target,t:e.t,s:p.s,action:e.type})
     if(e.i!==0&&e.type==='fire')cpuShots++
     if(e.i!==0&&e.type==='boost')cpuBoosts++
     if(e.i!==0&&e.type==='brace')defended=true
   }
   last=g.seq
   if(before>0&&g.leader===0)tookLead={s:p.s,attack:attacks.findLast(e=>e.target===before&&g.t-e.t<1.15)}
 }
 assert(p.finish>0&&g.done&&peak>76)
 return {name:driverName(p),lastSixth,finish:p.finish,won:g.leader===0,tookLead,
   changes:g.changes,peak,cut,ceiling,hits:p.hits,pops:p.pops,cpuShots,cpuBoosts,drafting,defended}
}
function pacedLaps(){
 const means=[]
 for(let char=0;char<6;char++){
  const trials=[]
  for(let j=0;j<5;j++){
    const g=start({players:1,chars:[char],laps:1}),p=g.drivers[0]
    // An isolated stock-chassis pace check at five plate cycle offsets.
    g.drivers.length=1;g.cones=[]
    position(p,0);g.t=j*.75
    for(let k=0;k<4800&&!g.done;k++)advanceFrames(g,[gas])
    assert(g.done&&p.finish>0);trials.push(p.finish-j*.75)
  }
  means.push(trials.reduce((a,b)=>a+b,0)/trials.length)
 }
 const spread=100*(Math.max(...means)/Math.min(...means)-1)
 assert(spread>2&&spread<11)
 info('Stock pace by pilot, five hazard phases each',means.map(v=>v.toFixed(2)).join(' / ')+' s, '+spread.toFixed(1)+'% spread')
 const run=contest(5,1,false,650)
 assert(run.won&&run.lastSixth>900&&run.cut&&run.ceiling&&run.tookLead.s>LENGTH-150&&run.tookLead.attack)
 info(run.name+' late comeback', 'sixth at '+Math.round(run.lastSixth)+' m, '+run.tookLead.attack.action+' on leader at '+
   Math.round(run.tookLead.attack.s)+' m, took first at '+Math.round(run.tookLead.s)+' m, won in '+run.finish.toFixed(3)+' s')
 const hard=contest(4,5,true,1140)
 assert(hard.cpuBoosts>=16&&hard.cpuShots>=10&&hard.drafting&&hard.changes>0)
 info('Expert rivals',hard.cpuShots+' shots, '+hard.cpuBoosts+' boosts, '+hard.changes+' lead changes')
}

function targeting(){
 const range=[116,116,46,148,24]
 for(let k=0;k<5;k++){
  const {g,p,q}=fixture([[1100,0,38],[1100+range[k]+4,0,57]])
  p.bag=[k];p.attack=true
  assert.equal(specialRange(p),range[k])
  assert.equal(aimSpecial(g,p),undefined)
  advanceFrames(g,[{special:true},gas])
  assert(p.attack&&p.shots===0,'out of range retains the charge')
  position(q,p.s+range[k]-.05,0,57)
  assert.equal(aimSpecial(g,p),q)
  advanceFrames(g,[{special:true},gas])
  assert(!p.attack&&p.shots===1)
  let seconds=0
  while(p.hits===0&&seconds<3){advanceFrames(g,[gas,gas]);seconds+=dt}
  assert(p.hits===1,'full range shot '+k)
  if(k===3){
    assert(seconds>1.02,'full outbound trip must survive beyond one second')
    advanceFrames(g,[gas,gas],92)
    assert(event(g,'return')&&p.pops===1)
  }
 }
 {
   const {g,p,q}=fixture([[110,0],[50,0]])
   p.bag=[3,4];p.attack=true
   assert.equal(aimSpecial(g,p),undefined)
   position(q,55)
   assert.equal(aimSpecial(g,p),q)
   p.mix=true
   assert.equal(specialRange(p),24)
   assert.equal(aimSpecial(g,p),undefined)
   position(q,124)
   q.inv=1;assert.equal(aimSpecial(g,p),undefined)
 }
 {
   const {g,p,q}=fixture([[-18,0],[-5,0]])
   advanceFrames(g,[{shoot:true}],138)
   assert(p.shots>=9&&!p.hits&&q.hp===3,'no repeated parked knockouts on the grid')
   position(p,15);position(q,29)
   advanceFrames(g,[{shoot:true}],96)
   assert(p.pops===1&&q.dead,'stationary shots work off the grid')
 }
 {
   const {g,p,q}=fixture([[20,0],[40,0]])
   q.h=5;q.vy=3;frame(q.s,q.branch,q.lane,q.h,q)
   p.bag=[0];p.attack=true
   advanceFrames(g,[{special:true}]);advanceFrames(g,[{}],14)
   assert(q.h>4&&q.stuck,'homing tracks an airborne target')
 }
 {
   const {g,p,q}=fixture([[800,40,53],[834,-42,53]])
   p.bag=[1];p.attack=true
   assert(specialDistance(p,q)<36,'target by the shorter arc at the seam')
   assert.equal(aimSpecial(g,p),q)
   advanceFrames(g,[{special:true},gas]);advanceFrames(g,[gas,gas],36)
   assert(q.soy&&q.uy<-.75,'homing connects inverted')
 }
 {
   const {g,p}=fixture([[10,2.3],[66,2.3]])
   p.bag=[3];p.attack=true;g.cones=[start({players:1}).cones[0]]
   advanceFrames(g,[{special:true}]);advanceFrames(g,[{}],79)
   assert(event(g,'bounce')&&event(g,'return')&&p.hits===1)
 }
 {
   const {p,q}=fixture([[807,CIRCLE/2-.4,56],[849,-CIRCLE/2+.7,52]])
   let count=0,last=null
   traceTether(p,q,(x,y,z,dx,dy,dz)=>{
     if(last)near(distance(last,{x,y,z}),0)
     last={x:x+dx,y:y+dy,z:z+dz};count++
     assert(last.y>40,'a noodle does not cut across the tube')
   },1.3)
   assert(count>=4&&count<=18)
   near(last.x,q.x+q.ux);near(last.y,q.y+q.uy);near(last.z,q.z+q.uz)
 }
 {
   // Fire at a dining target while entering the kitchen. The boomerang
   // must make the turn independently, then round a junction to come back.
   const {g,p,q}=fixture([[355,6,40],[405,0,40]])
   p.attack=true;p.bag=[3]
   advanceFrames(g,[{special:true},gas]);advanceFrames(g,[gas,gas],118)
   assert(p.branch&&!q.branch&&p.hits===1&&p.pops===1&&event(g,'return'))
 }
 info('All range limits, moving targets, grid safety, airborne and inverted pursuit, ricochet and 3D noodle')
}
geometry();attacks();targeting();rollChecks();motion();race();pacedLaps()
