// Counter Escape. Run with node sky-test.mjs. Tests share the deterministic
// browser/server simulation. No display, browser, sockets or packages needed.
import assert from 'node:assert/strict'
import {start,step,ranking,driverName,prompt,names} from './web/sim.js'
import {frame,advance,markers as M,clamp,LENGTH,branchRatio,CIRCLE,laneDelta,lowRoute,highRoute,
  traceTether,swingAt,boostStrips,hazards,inPipe,wrap,laneOrigin,roadGap,roadSide} from './web/sky-track.js'
import {aimSpecial,specialRange,specialDistance} from './web/sky.js'
import {skyCamera} from './web/sky-art.js'
import {PerspectiveCamera,Vector3} from './web/vendor/three.module.js'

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
// Keep all ten drivers, park unused slots outside the measured interval.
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
   advanceFrames(g,[gas,gas],17)
   assert(!event(g,'smack')&&q.braceNow===-1)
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
 // A close human check gives at least 0.33 s of readable warning.
 // Pair every attacker with every other defender on the real front row.
 for(const a of names.keys())for(const b of names.keys())if(a!==b){
   for(const braceAt of [27,69,75]){
     const g=start({players:2,chars:[a,b],seed:3,laps:1,assist:true})
     g.count=0
     let warning=0
     for(let tick=0;tick<81;tick++){
       advanceFrames(g,[{gas:1,check:tick===51},{gas:1,brace:tick===braceAt}])
       if(g.drivers[1].braceNow)warning++
     }
     assert(event(g,braceAt===69?'rebound':'smack'),names[a]+' vs '+names[b]+' at '+braceAt)
     if(braceAt===27)assert(warning>=20)
   }
 }
 info('90 different driver pairs, anticipated, reactive and late brace timing')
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

// Follow the on-screen prompts after a short reaction delay, including
// opposite-side entries. Keep the accelerator down throughout.
function instructions(){
 for(const tube of [true,false])for(const side of [-1,1])for(const wait of [6,14]){
   const {g,p}=fixture([[tube?697:253,-6*side,84]])
   let press=0,release=0,roof=false,pad=false
   for(let j=1;j<540&&p.s<(tube?M.out:403)&&!p.dead;j++){
     if(!press&&p.sign.startsWith(tube?'Hold {left}':'Tap '))press=j+wait
     const cue=tube?'Release steering!':side===1?'Kitchen':'Dining'
     if(press&&!release&&p.sign.startsWith(cue))release=j+wait
     const turn=press&&j>=press&&(!release||j<release)?side:0
     advanceFrames(g,[{...gas,turn}])
     roof||=p.s>M.pipe&&p.uy<-.9
     pad||=p.pad===6
   }
   assert(press&&release&&!p.dead)
   if(tube)assert(roof&&pad&&p.s>=M.out&&!event(g,'bump'))
   else assert(p.s>=403&&p.branch===(side>0))
 }
 info('Prompt-driven fork choice, wall ride, ceiling boost and safe exit at full throttle')
}
function cameras(){
 const {g,p,q}=fixture([[1848,-8,54],[M.pipe+156,CIRCLE/2,54]])
 g.cfg.assist=false
 const a=new PerspectiveCamera(),b=new PerspectiveCamera()
 const center=new Vector3()
 const draw=(cam,p,g)=>{
  skyCamera(cam,p,g,dt,624,348)
  cam.updateMatrixWorld()
  return center.set(p.x+p.ux*1.53,p.y+p.uy*1.53,p.z+p.uz*1.53).project(cam)
 }
 for(const yaw of [0,.21,1.57,2.62,-2.62]){
   p.yaw=yaw;p.cutID++
   const v=draw(a,p,g)
   assert(Math.abs(v.x)<.035&&v.y>-.39&&v.y<-.08&&a.userData.cut)
   a.userData.cut=false
   draw(a,p,g);assert(!a.userData.cut)
   draw(b,q,g);assert(b.up.y<-.98)
   b.userData.cut=false
   p.dead=2.8;draw(a,p,g)
   assert(a.userData.cut&&a.getWorldDirection(center).dot(new Vector3(p.fx,p.fy,p.fz))>.75)
   draw(b,q,g);assert(!b.userData.cut&&b.up.y<-.98)
   p.dead=0
 }
 position(p,14.8,-10.73);p.dead=1.5;p.yaw=-2.26
 for(const [w,h] of [[720,450],[640,768],[384,512],[390,844]]){
   skyCamera(a,p,g,dt,w,h)
   a.updateMatrixWorld()
   // Flag tips relative to the floating tray and its matching camera lift.
   for(const x of [-4.85,4.85]){
     const flag=frame(p.s,false,p.lane+x,3.58)
     center.set(flag.x,flag.y,flag.z-.3).project(a)
     assert(Math.abs(center.x)<.98&&Math.abs(center.y)<.94,'rescue fits '+w+'x'+h)
   }
 }
 info('Independent cameras, manual U-turn framing, portrait rescues and inverted second view')
}

function race(){
 for(let players=1;players<=4;players++){
   const g=start({players,laps:1,seed:0,assist:true})
   assert.equal(g.drivers.length,10)
   assert.equal(g.drivers.filter(p=>p.ai).length,10-players)
   assert.equal(new Set(g.drivers.map(driverName)).size,10)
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
   assert.equal(loops.size,10,'ten competitors use the loop')
   assert(ceilings.size>=1,'computer drivers take the ceiling path')
   info(players+' local + '+(10-players)+' computers, ten loop riders, '+ceilings.size+' ceiling rider'+(ceilings.size===1?'':'s'),g.t.toFixed(2)+' s')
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
   if(ranking(g).indexOf(p)>=5)lastSixth=p.s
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
 for(let char=0;char<10;char++){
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
 // Somebody who saves their weapons for the second half can still win from
 // the middle of the field. Look for such a race instead of fixing one seed.
 let run
 for(let n=0;n<40&&!run;n++){
  const r=contest(n%10,Math.floor(n/10)*3,false,650)
  if(r.won&&r.lastSixth>700&&r.cut&&r.ceiling&&r.tookLead?.s>LENGTH*.6)run=r
 }
 assert(run,'a late comeback is possible')
 info(run.name+' late comeback', 'sixth or lower at '+Math.round(run.lastSixth)+' m, took first at '+Math.round(run.tookLead.s)+' m, won in '+run.finish.toFixed(3)+' s')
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

function junctionShots(){
 let shots=0,returns=0
 for(const cut of [false,true]){
  const x=laneOrigin(M.fork,cut),ratio=cut?branchRatio:1
  near(laneOrigin(M.fork+LENGTH,cut),x)
  near(laneOrigin(M.join,cut),0)
  const cases=[
    [357,378,x,0,false,cut,9+12*ratio],
    [680,700,0,x,cut,false,17*ratio+3],
    [702,681,x,0,false,cut,-5-16*ratio],
    [377,357,0,x,cut,false,-11*ratio-9]
  ]
  for(const [a,b,left,right,from,to,d] of cases)for(const v of [0,23,54,70])for(let k=0;k<5;k++){
    const {g,p,q}=fixture([[a,left,v,from],[b,right,v,to]])
    p.attack=true;p.bag=[k]
    near(roadGap(p,q),d);near(roadGap(q,p),-d)
    near(roadSide(p,q),0);near(specialDistance(p,q),Math.abs(d))
    assert.equal(aimSpecial(g,p),q)
    if(k===2)traceTether(p,q,(x,y,z,dx,dy,dz)=>assert(Math.hypot(dx,dy,dz)<8))
    advanceFrames(g,[{...gas,special:true},gas])
    advanceFrames(g,[gas,gas],90)
    assert.equal(p.hits,1);shots++
    if(k===3){assert(event(g,'return'));returns++}
  }
 }
 const {g,p,q}=fixture([[390,0,42],[400,0,42,true]])
 p.attack=true;p.bag=[3]
 assert.equal(aimSpecial(g,p),undefined)
 traceTether(p,q,()=>assert.fail('tether across disconnected decks'))
 info('Both junction mouths, separate deck isolation, '+shots+' hits and '+returns+' returns')
}

// Optional controlled playtests. Run with node sky-test.mjs --trials.
// Each policy uses the ordinary 60 Hz inputs. Steering decisions and taps
// update every five ticks. No driver, item or target is moved by the policy.
const total=(rows,k)=>rows.reduce((a,r)=>a+r[k],0)
const mean=(rows,k)=>+(total(rows,k)/rows.length).toFixed(2)
function strategy(g,p,policy,last,frameNumber){
 const {cut,manual,attack,defence=true}=policy
 if(policy.hold)return gas
 // Retain held controls; tap edge actions only at the next decision.
 if(frameNumber%5!==0)return {gas:1,turn:last.turn,shoot:attack}
 const m=p.s,L=laneTarget(g,p,cut)
 let turn
 if(inPipe(m)){
   const side=wrap(L-p.lane-p.lv*.151,CIRCLE)
   turn=m<M.out-94?clamp(side*.18,-1,1):0
 }else if(manual){
   const target=clamp(Math.atan2(L-p.lane,Math.max(10,p.v*.35)),-.44,.44)
   turn=clamp(((target-p.yaw)*3.9+p.kl*p.v)/p.tune.turn,-1,1)
 }else turn=clamp(.3*(L-p.lane)-p.lv*.024,-1,1)
 const brace=!!(defence&&p.braceNow&&!p.braceCD)
 const check=!!(attack&&p.checkNear&&!p.checkCD&&!brace&&(!turn||Math.sign(turn)===p.checkNear))
 const boost=!!(!p.dash&&!p.boost&&g.t>.11&&(p.warning>0||p.v<25||m>LENGTH-153||p.soy||p.stuck||m>1240))
 return {gas:1,turn,shoot:!!attack,boost,check,brace,
   grab:!!(attack&&prompt(g,p)),swing:!!(attack&&p.hook>=0),special:!!(attack&&aimSpecial(g,p))}
}
function laneTarget(g,p,cut){
 const m=p.s
 if(m<38)return p.i%2?-3.3:5.9
 if(m>M.exit-17&&m<M.fork)return cut?6.58:-3.6
 if(inPipe(m))return CIRCLE/2-.09
 if(m<M.pipe&&m>M.join)return 0
 for(let j=0;j<hazards.length;j++){
   const [s,alt]=hazards[j],d=(s-m)*(alt?branchRatio:1)
   if(p.branch!==alt||d< -3||d>40)continue
   const x=swingAt(j,g.t+d/Math.max(23,p.v))
   return (x<0?1:-1)*(p.branch?3.21:4.41)
 }
 for(const [s,x,w,alt,len] of boostStrips){
   if(!x||m<M.exit||s<=M.out&&s>=M.pipe)continue
   if(p.branch===alt&&m>s-46&&m<s+len*.5)return x
 }
 return 0
}

function runTrial(char,seed,policy,braceAt){
 const duet=braceAt!==undefined
 const g=start({players:duet?2:1,chars:duet?[4,2]:[char],laps:1,assist:!policy.manual,seed,expert:!!policy.expert})
 const [p,q]=g.drivers
 let held=[],seq=0,first,split,grid
 const r={pilot:driverName(p),seed,late:0,photo:0,top:0,cut:0,route:0,plates:0,shots:0,hits:0,
    smack:0,miss:0,checked:0,counter:0,cpuShots:0,cpuBoost:0}
 for(let k=0;k<7800;k++){
  const changes=g.changes,inputs=[]
  for(let i=0;i<g.cfg.players;i++){
    let u=strategy(g,g.drivers[i],policy,held[i]||gas,k)
    if(duet&&g.t<1.45){
       const tick=Math.round(g.t*hz)
       u={gas:1,check:i===0&&tick===51,brace:i===1&&tick===braceAt}
    }
    inputs.push(u)
  }
  held=inputs
  // The live UI shows results as soon as all humans finish. For elapsed
  // gaps only, keep stepping until all AI cross too. Finished cars are
  // excluded from new attacks, drafting and collisions by the game itself.
  if(g.done)g.done=false
  step(g,inputs,dt)
  if(!first){
   const front=g.drivers[g.leader]
   if(g.changes>changes){
    if(front.s>LENGTH*.75)r.late++
    if(front.s>LENGTH-150)r.photo=1
   }
   if(front?.finish)first=front.finish
  }
  if(!p.finish){
    if(!split&&p.s>=M.fork){split=g.t;r.cut=+p.branch}
    if(split&&!r.route&&p.s>=M.join)r.route=g.t-split
    if(p.s>M.pipe&&p.s<M.out&&p.uy<-.89)r.top=1
  }
  if(duet&&!grid&&g.t>1.237)grid=[p.v,q.v].map(x=>+x.toFixed(2))
  for(const e of g.events)if(e.id>seq){
   if(e.i===0){
    if(e.type==='fire')r.shots++
    if(e.type==='smack')r.smack++
    if(e.type==='miss')r.miss++
    if(e.type==='rebound')r.counter++
    if(e.type==='bump'&&e.hazard!==undefined)r.plates++
   }
   if(e.type==='hit'&&e.by===0)r.hits++
   if(e.type==='smack'&&e.target===0)r.checked++
   if(!first&&g.drivers[e.i]?.ai){
     if(e.type==='fire')r.cpuShots++
     if(e.type==='boost')r.cpuBoost++
   }
  }
  seq=g.seq
  if(g.drivers.every(d=>d.finish))break
 }
 const finish=ranking(g)
 assert(finish.length===10&&finish.every(d=>d.finish),'all ten drivers must finish')
 const rank=finish.indexOf(p)+1
 return {...r,rank,win:+(rank===1),time:p.finish,first,gap:finish[1].finish-first,
  changes:g.changes,grid,qTime:+q.finish.toFixed(3),qRank:finish.indexOf(q)+1}
}

// Isolate each signature on its stock chassis. Matching initial conditions
// separate driver handling from the tactics and timing of the race trials.
function drill(char){
 const fresh=(s=0,lane=0,v=0,cut=false)=>{
   const g=start({players:1,chars:[char],assist:false}),p=g.drivers[0]
   g.drivers.length=1;g.cones=[];g.count=0
   position(p,s,lane,v,cut)
   return {g,p}
 }
 const a=fresh(),b=fresh(12,0,42),c=fresh(M.fork+84,0,45,true),d=fresh(4,0,42),e=fresh(M.pipe+27,7,54)
 while(a.p.v<30&&a.g.t<2)advanceFrames(a.g,[gas])
 advanceFrames(b.g,[{gas:1,turn:1}],18)
 c.g.t=2*Math.PI/1.54
 advanceFrames(c.g,[gas])
 assert(event(c.g,'bump')?.hazard===0)
 while(!d.p.dead&&d.g.t<4)advanceFrames(d.g,[{gas:1,turn:1}])
 assert(d.p.dead)
 const time=d.g.t
 while(d.p.dead&&d.g.t<time+4)advanceFrames(d.g,[gas])
 advanceFrames(e.g,[gas],82)
 return {pilot:names[char],launch:+a.g.t.toFixed(3),angle:+(b.p.yaw*180/Math.PI).toFixed(1),
  impact:+c.p.v.toFixed(2),revive:+(d.g.t-time).toFixed(3),fast:+e.p.v.toFixed(2)}
}

function trials(){
 console.log('Stock drivers. Launch to 30 m/s (s), full manual turn for 0.30s at 42 m/s (degrees),')
 console.log('45 m/s plate exit (m/s), pop recovery (s), 1.37s straight pull from 54 m/s (m/s).')
 console.table(names.map((_,i)=>drill(i)))
 const attack={cut:true,attack:true},hard={...attack,expert:true}
 const policies={
  'Family gas only':{hold:true},
  'Family no attack':{cut:true},'Family Kitchen':attack,'Family Dining':{...attack,cut:false},
  'Family manual':{...attack,manual:true},
  'Expert no attack':{cut:true,expert:true},'Expert Kitchen':hard,'Expert Dining':{...hard,cut:false},
  'Expert manual':{...hard,manual:true},'Expert no brace':{...hard,defence:false}
 }
 const races={},combat={}
 console.log('Three grid rows per pilot, 18 one-lap races per policy. Time, winner margin (gap) and fork split (route) in seconds.')
 console.log('Late counts last-quarter lead changes. Photo counts races with a lead change in the last 150m.')
 for(const [key,policy] of Object.entries(policies)){
  const rows=[]
  for(let j=0;j<6;j++)for(let seed of [0,1,2])rows.push(runTrial(j,seed,policy))
  const means=fields=>Object.fromEntries(fields.map(k=>[k,mean(rows,k)]))
  races[key]={wins:total(rows,'win'),...means(['time','rank','gap','changes','late','route','plates']),
    photo:total(rows,'photo'),cut:total(rows,'cut'),ceiling:total(rows,'top')}
  combat[key]=means(['shots','hits','smack','miss','checked','counter','cpuShots','cpuBoost'])
 }
 console.table(races)
 console.log('Combat averages. CPU shots and boosts include all AI until the first finisher.')
 console.table(combat)
 console.log('Maki checks at 0.85s. Front-row two-player Dining, no later human attacks.')
 console.log('Brace time, speeds 1.25s after launch, then Kani finish and both ranks.')
 const grid=[]
 for(const seed of [1,4])for(const braceAt of [-1,41,69]){
   const r=runTrial(4,seed,{cut:false},braceAt)
   grid.push({seed,brace:braceAt===-1?'none':+(braceAt/hz).toFixed(3),maki:r.grid[0],kani:r.grid[1],
      kaniTime:r.qTime,kaniRank:r.qRank,makiRank:r.rank})
 }
 console.table(grid)
}
if(process.argv.includes('--trials'))trials()
else{geometry();attacks();targeting();junctionShots();rollChecks();motion();instructions();cameras();race();pacedLaps()}
