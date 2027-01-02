// Shared 60 Hz simulation for the browser and the private two-device host.
import {
 clamp,smooth,mix,cycle,wrap,gap,frame,advance,inPipe,laneDelta,widthAt,shareRoad,roadGap,roadSide,
 markers as M,path,LENGTH,section,CIRCLE,RADIUS,boostStrips,hazards,swingAt,jumps,flows,slicks,openEdges,loops,activeCourse,gridLane,ROWS,branchRatio,kitchenCenter,diningCenter
} from './sky-track.js'

const gravity=9.81
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const nonzero=(value,fallback)=>Math.abs(value)<.001?fallback:value
const near3=(a,b,r)=>(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2<r*r
function record(g,type,p,extra={}){
 g.events.push({type,i:p.i,x:p.x,y:p.y,z:p.z,s:p.s,lane:p.lane,branch:p.branch,
  t:g.t,id:++g.seq,...extra})
}
function place(q){return frame(q.s,q.branch,q.lane,q.h||0,q)}
const routeDelta=(p,q)=>gap(p.s,q.s)*(p.branch&&q.branch?branchRatio:1)
const live=p=>!p.dead&&!p.launch&&!p.finish
const rival=(p,q)=>p!==q&&live(q)&&!q.editing
const onSameRoad=(p,q)=>!!p.branch===!!q.branch
// The basic ball follows its own lane into the fork. A targeted special
// can steer into its victim's lane before the decks physically separate.
const ballistic={same:onSameRoad,gap:routeDelta,side:laneDelta}
const guided={same:shareRoad,gap:roadGap,side:roadSide}
const signOf=x=>x<0?-1:1
const aimRadius=77

export function skyInit(g){
 g.sky=true
 g.path=path
 g.obstacles=[]
 g.ramps=[]
 g.pickups=activeCourse.pickups(M).map(([s,lane,branch=false],i)=>place({s,lane,at:lane,branch,k:i%5,ready:0}))
 g.cones=activeCourse.cones(M).map(([s,lane,branch=false])=>place({s,lane,h:0,branch,s0:s,lane0:lane,branch0:branch,
    r:1.1,vx:0,vz:0,vy:0,ds:0,dx:0,tilt:0,twist:0,ready:0,reset:0}))
}

export function skySpawn(g,p){
 // Two cars per row. For a new contest the front row rotates by seed.
 const row=(Math.floor(p.i/2)+2+(g.cfg.seed||0))%ROWS
 Object.assign(p,{s:-5-6.5*row,lane:gridLane(row,p.i%2?-1:1),h:0,vy:0,v:0,branch:false,
  lv:0,yaw:0,turn:0,drift:0,area:'Starting grid',wrong:false,sign:'',inverted:false,upside:false,
  check:0,checkSide:0,checkCD:0,brace:0,braceCD:0,checkNear:0,braceNow:0,kick:0,bodyHit:0,shovedUntil:0,
  boost:0,dash:0,draft:false,warning:0,hurt:0,stun:0,wall:0,crash:0,cutID:0,
  dodge:0,hover:0,grabCD:0,slide:0,slideTime:0,trick:0,trickSide:0,tricked:false,slick:false,fireTime:0,shield:0,telegraph:0,lap:1,pad:-1,nearMiss:0,cd:0})
 p.progress=p.s
 place(p)
}

export function skyPrompt(g,p){
 if(!live(p))return
 for(const b of g.pickups)if(b.ready<=g.t&&onSameRoad(b,p)&&Math.abs(routeDelta(p,b))<10&&Math.abs(laneDelta(p,b))<5.3&&near3(p,b,10))return b
}

function grant(g,p){
 const k=(p.pops-1+p.char*2+(g.cfg.seed||0)+3)%5
 p.bag=[k,...p.bag.filter(a=>a!==k)].slice(0,5)
 p.attack=true
 record(g,'earn',p,{k})
}
function pop(g,p,source){
 if(p.dead||p.finish)return
 if(source&&source!==p){
  source.pops++;source.score+=3;grant(g,source)
 }
 record(g,'pop',p,{by:source?.i??-1})
 p.dead=2.8;p.hp=0;p.v=p.lv=p.vy=p.spin=p.stuck=p.soy=p.boost=p.dodge=p.hurt=0
 p.launch=null;p.hook=-1;p.hookTime=0;p.draft=false;p.warning=0;p.sign=''
 p.slide=p.slideTime=p.trick=0;p.tricked=false
 p.throttle=p.braking=p.check=p.brace=p.kick=p.checkNear=p.braceNow=p.telegraph=0;p.inverted=p.upside=p.uy<0
}
function returnToRoad(g,p,revive){
 // Preserve the exact along-track checkpoint, even on a stacked crossing.
 // Select the nearest safe lateral slot at that checkpoint, never gain metres.
 const width=widthAt(cycle(p.s),p.branch)
 const wanted=clamp(p.lane,-width+2,width-2)
 let chosen=wanted,score=Infinity
 for(let lane of [wanted,0,-2.4,2.4,-5.8,5.8]){
  if(Math.abs(lane)>width-1.4)continue
  let metric=Math.abs(lane-wanted)
  for(const q of g.drivers)if(rival(p,q)&&onSameRoad(p,q)&&Math.abs(gap(p.s,q.s))<5&&Math.abs(q.lane-lane)<3)metric+=20
  if(metric<score){chosen=lane;score=metric}
 }
 Object.assign(p,{lane:chosen,h:0,v:revive||p.uy<-.3?23:0,lv:0,vy:0,turn:0,yaw:0,wall:0,stun:0,launch:null,
  dead:0,inv:revive?2.8:.45,dash:revive?0:p.dash,stuck:0,soy:0,spin:0,hover:0,
  boost:0,dodge:0,kick:0,check:0,brace:0,bodyHit:0,shovedUntil:0,hook:-1,hurt:0,braking:0,warning:0,wrong:false,slide:0,slideTime:0,trick:0,tricked:false,throttle:0,crash:0,telegraph:0})
 if(revive)p.hp=3
 p.cutID++
 place(p)
 if(revive)record(g,'revive',p)
}
function knock(g,source,p){
 if(!live(p))return
 const d=signOf(p.lane)
 p.launch={by:source.i,t:0,from:p.lane,dir:d,height:p.h}
 p.inv=2;p.v=0;p.lv=0;p.hp=Math.max(1,p.hp);p.hook=-1
 record(g,'swing',source,{target:p.i})
}
function damage(g,p,q,k=-1){
 if(!q||!rival(p,q)||q.inv>0||q.dodge>0||q.hurt>0&&k<0)return false
 record(g,'hit',q,{by:p.i,k})
 p.hits++;p.score++;q.hurt=.34
 q.hp-=k===4?2:1
 q.v*=k===4?.48:.84
 q.lv+=clamp(k>=0?roadSide(p,q):laneDelta(p,q),-3,3)*2.25
 if(k===0){q.stuck=2.5/recovery(q);q.v*=.44}
 if(k===1){q.soy=1.08/recovery(q);q.spin=1.12/recovery(q);q.v*=.52}
 if(k===2&&q.hp>0){p.hook=q.i;p.hookTime=3.4}
 if(k===3)knock(g,p,q)
 else if(q.hp<=0)pop(g,q,p)
 return true
}
const reaches=[116,116,46,148,24]
export function specialRange(p){
 if(!p.bag?.length)return 0
 return p.mix?Math.min(...p.bag.map(k=>reaches[k])):reaches[p.bag[0]]
}
export function specialDistance(p,q){
 return Math.hypot(roadGap(p,q),roadSide(p,q),(q.h||0)-(p.h||0))
}
export function aimSpecial(g,p){
 if(!p.attack||!p.bag?.length||!live(p))return
 return aim(g,p,specialRange(p))
}
function aim(g,p,range=0){
 let best=Infinity,target
 const space=range?guided:ballistic
 const facing=Math.cos(p.yaw||0)<0?-1:1
 for(const q of g.drivers){
  if(!rival(p,q)||!space.same(p,q))continue
  const d=facing*space.gap(p,q),side=Math.abs(space.side(p,q))
  if(range){
   if(q.inv>0||q.dodge>0||d< -58||specialDistance(p,q)>range)continue
  }else{
   if(d< -1.1||d>(g.cfg.expert?185:g.openAir&&q===g.drivers[g.leader]?168:aimRadius))continue
   if(side>Math.min(19,4.6+.36*Math.max(d,0)))continue
  }
  const score=Math.abs(d)*(g.cfg.expert&&q.i===g.leader?.6:1)+side*(range?.65:1.6)+(d<-.7?32:0)+(q.inv>0?62:0)
  if(score<best){best=score;target=q}
 }
 return target
}
function fire(g,p,k,selected){
 const practice=k<0&&p.s<0&&Math.abs(p.v)<2&&p.throttle<=0
 const q=practice?undefined:selected||aim(g,p)
 const space=k>=0?guided:ballistic
 const dir=k>=0&&q?signOf(roadGap(p,q)):Math.cos(p.yaw||0)<0?-1:1
 if(k>=0&&!q)return
 record(g,k<0?'fire':'special',p,{k,target:q?.i??-1})
 p.shots++
 if(k===2||k===4){damage(g,p,q,k);return}
 const speed=k===3?146:k>=0?129:Math.max(p.v+(g.cfg.expert?72:62),108)
 const d=q?Math.max(1,Math.abs(space.gap(p,q))):0
 const t=q?Math.max(.065,d/Math.max(10,speed-dir*q.v)):1
 const side=q?clamp(space.side(p,q)/t+(q.lv||0)*.4,-36,36):Math.sin(p.yaw)*speed*.68
 const b={id:++g.seq,i:p.i,k,s:p.s,branch:p.branch,lane:p.lane,h:p.h+1.25,life:0,bounces:0,
    practice,hit:[],target:q?.i??-1,ds:speed*dir,dx:side,vx:0,vy:0,vz:0,throwH:p.h}
 // A projectile fired on the seam needs a steering step before committing.
 const m=cycle(b.s)
 if(k<0||Math.abs(m-M.fork)>1.31&&Math.abs(m-M.join)>1.31)advance(b,1.3*dir)
 place(b)
 g.balls.push(b)
}

function playWeapons(g,p,u,dt){
 if(!live(p))return
 if(p.hook>=0){
   const q=g.drivers[p.hook]
   if(!q||!rival(p,q)||(p.hookTime-=dt)<0||!shareRoad(p,q)||q.dodge)p.hook=-1
   else if(u.swing||p.ai&&p.hookTime<1.64){knock(g,p,q);p.hook=-1}
   else{
     q.v+=clamp(p.v-q.v-roadGap(p,q)*2,-58,50)*dt
     q.lv-=clamp(roadSide(p,q)*3,-34,34)*dt
     q.warning=Math.max(.01,p.hookTime-1.64)
   }
 }
 const near=skyPrompt(g,p)
 if(near&&(u.grab||p.ai)&&Math.abs(p.v)>3){
  near.ready=g.t+5.2
  if(p.bag.length>=5)p.bag.pop()
  p.bag.push(near.k)
  record(g,'grab',p,{k:near.k})
 }
 if(u.mix)p.mix=!p.mix
 p.cd-=dt
 if(p.attack&&(u.special||p.ai&&!g.cfg.expert&&p.cd<-.2&&aim(g,p))){
  const target=aimSpecial(g,p)
  if(!target||target.inv>0){
    if(!p.ai)record(g,'wait',p)
  }else{
    p.attack=false
    const used=p.bag.splice(0,p.mix?p.bag.length:1)
    for(const k of used)fire(g,p,k,target)
    p.mix=false
  }
 }
 const pro=p.ai&&g.cfg.expert
 // Outside the final sprint, skilled drivers occasionally hold their
 // shot to stay in a faster wake instead of slowing every nearby rival.
 if(pro&&g.leader>=0&&p.i!==g.leader&&g.drivers[g.leader].s-p.s>57&&p.s<LENGTH*g.cfg.laps-112){
   const q=aim(g,p)
   if(q&&q.i!==g.leader&&Math.sin(g.t*2+p.char)<.44)return
 }
 if(p.cd<=0&&(p.ai?g.t>(pro?1.15:2.15)+(.19*p.i)%1&&Math.sin(g.t*1.8+p.char*3.3)>(pro?-.65:-.44)&&aim(g,p):u.shoot)){
  fire(g,p,-1)
  // Ten cars share the road, so a computer leaves a real pause between shots.
  p.cd=p.ai?(pro?1.9+.06*(p.char%3):2.05+.12*(p.char%3))+.33*Math.sin(p.shots*.83+p.char):.22
 }
}

// A guided projectile should enter its target's actual lane through the
// fork. A returning boomerang on the other branch must first round a merge,
// never aim straight through the gap between the two decks.
function forkVector(b,q){
 const m=cycle(b.s),t=cycle(q.s)
 const inside=t>=M.fork&&t<M.join
 if(!inside)return
 if(m<M.fork||m>=M.join){
   const to=m<M.fork?Math.max(.4,M.fork-m):Math.min(-.4,M.join-m)
   const x=q.branch?clamp(q.lane+kitchenCenter,4.17,8.8):clamp(q.lane+diningCenter,-8.2,1.04)
   return {along:to,across:x-b.lane}
 }
 if(!onSameRoad(b,q)){
   const a=b.branch?branchRatio:1,z=q.branch?branchRatio:1
   const earlier=(m-M.fork)*a+(t-M.fork)*z
   const later=(M.join-m)*a+(M.join-t)*z
   return {along:later*.79<earlier?M.join+1-m:M.fork-1-m,across:-b.lane}
 }
}
function moveBalls(g,dt){
 for(let b of g.balls){
  const space=b.k>=0?guided:ballistic
  b.life+=dt
  const p=g.drivers[b.i]
  if(b.k===3&&!b.returning&&(b.life>2.78||b.life>(b.returnAt??Infinity)))b.returning=true
  const q=b.returning?p:g.drivers[b.target]
  const ox=b.x,oy=b.y,oz=b.z
  let height=.89+Math.abs(Math.sin(b.life*8.4))*.81+b.throwH*Math.max(0,1-b.life*1.8)
  if(q&&live(q)&&(space.same(b,q)||b.returning)&&(b.returning||!q.dodge)){
   const d=space.gap(b,q),side=space.side(b,q)
   if(b.k>=0){
    // Pursue in distance, cylindrical arc and altitude. A long-range
    // boomerang remains outbound until it connects or runs out of range.
    const speed=b.returning?164:b.k===3?146:129
    const anticipate=clamp(Math.hypot(d,side)/speed,0,.36)
    const via=forkVector(b,q)
    const along=via?.along??(d+q.v*Math.cos(q.yaw||0)*anticipate)
    const across=via?.across??(side+q.lv*anticipate*.73)
    const factor=speed/Math.max(.6,Math.hypot(along,across))
    if(!(b.bouncedUntil>b.life)){b.ds=along*factor;b.dx=across*factor}
    const target=q.h+1.18+.24*Math.sin(b.life*14)
    height=b.h+clamp(target-b.h,-dt*47,dt*47)
   }else if(d>1)b.dx+=clamp(side*1.1-b.dx,-34,34)*dt
   if(b.returning&&space.same(b,q)&&Math.abs(d)<3&&Math.abs(side)<3){b.gone=true;record(g,'return',p);continue}
  }else if(b.k>=0&&!b.returning&&b.target>=0){
   b.target=-1
   if(b.k===3)b.returnAt=b.life+.21
  }
  b.lane+=b.dx*dt
  advance(b,b.ds*dt)
  const m=cycle(b.s),width=widthAt(m,b.branch)-.47
  if(!inPipe(m)&&Math.abs(b.lane)>width){
   b.dx*=-.88;b.lane=clamp(b.lane,-width,width)
   b.bounces++;record(g,'bounce',p)
  }
  b.h=height
  place(b)
  b.vx=(b.x-ox)/dt;b.vy=(b.y-oy)/dt;b.vz=(b.z-oz)/dt
  for(const o of g.cones){
   if(o.h>2.5||!onSameRoad(o,b)||Math.abs(gap(b.s,o.s))>2.1)continue
   if(!near3(o,b,2.16)||b.obstacle===o.s0)continue
   b.obstacle=o.s0;b.bounces++;b.dx=signOf(b.lane-o.lane)*36;b.ds*=.92;b.bouncedUntil=b.life+.12
   record(g,'bounce',p)
  }
  if(b.practice)continue
  for(const q of g.drivers){
   if(!rival(p,q)||q.inv>0||b.hit.includes(q.i)||!space.same(b,q))continue
   const d=space.gap(b,q),side=Math.abs(space.side(b,q)),tt=d/nonzero(b.ds-q.v,.01)
   if(tt>0&&tt<.44&&side<8)q.warning=Math.max(.05,Math.min(q.warning||1,tt))
   if(Math.abs(d)>2.55||side>2.16||Math.abs(b.h-q.h-1.1)>2.2||!near3(b,q,3.25))continue
   b.hit.push(q.i)
   damage(g,p,q,b.k)
   if(b.k!==3){b.gone=true;break}
   b.target=-1;if(!b.returning)b.returnAt=b.life+.27
  }
 }
 g.balls=g.balls.filter(b=>!b.gone&&b.life<(b.k===3?5.85:b.k>=0?3.7:3.15)&&b.bounces<7)
}

function toys(g,dt){
 for(let b of g.pickups){b.lane=b.at+Math.sin(g.t*1.65+b.s)*2.12;place(b)}
 for(let c of g.cones){
  if(!c.reset)continue
  if(c.reset<g.t&&g.drivers.every(p=>Math.abs(gap(c.s0,p.s))>5)){
   Object.assign(c,{s:c.s0,lane:c.lane0,branch:c.branch0,ds:0,dx:0,h:0,vy:0,tilt:0,twist:0,reset:0})
  }else{
   advance(c,c.ds*dt)
   c.lane+=c.dx*dt;c.h+=c.vy*dt;c.vy-=27*dt
   if(c.h<0){c.h=0;c.vy=Math.abs(c.vy)>2?Math.abs(c.vy)*.39:0}
   const drag=Math.exp(-dt*(c.h>0?.98:3.14))
   c.ds*=drag;c.dx*=drag
   if(c.h>0)c.tilt+=c.twist*dt
   else c.tilt+=wrapAngle(1.55-c.tilt)*dt*10
  }
  place(c)
 }
}
function scatter(g,p){
 if(p.h>2||Math.abs(p.v)<1)return
 for(const c of g.cones){
  if(c.ready>g.t||c.h>2.3||Math.abs(gap(p.s,c.s))>2.75||!onSameRoad(c,p)||!near3(p,c,2.6))continue
  c.ds=p.v*1.15+signOf(p.v)*5
  c.dx=signOf(laneDelta(p,c))*(Math.abs(p.v)*.45+3)
  c.vy=6+Math.abs(p.v)*.27;c.twist=5+Math.abs(p.v)*.55;c.ready=g.t+.66;c.reset=g.t+9.1
  const before=p.v
  if(!p.dodge)p.v*=.74
  record(g,'cone',p,{before,after:p.v})
 }
}

function computer(g,p,m){
 const seed=g.cfg.seed||0,lap=Math.max(0,Math.floor(p.s/LENGTH)),style=p.char,pro=!!g.cfg.expert
 const quick=(style+lap+seed*3)%5<(pro?3:2),roll=(style+lap+seed)%(pro?6:3)!==2
 let lane=((style*3+lap)%7-3)*1.63+1.8*Math.sin(m*.024+p.i*2)
 let tow,nearest=154
 if(pro){
   // Equal engines, different decisions. Look through the next bend, tuck
   // into another driver's wake, then pick the clear side for a pass.
   const bend=path[(Math.floor(m)+21)%LENGTH].kl
   lane=clamp(bend*232+(style-4.5)*.36,-5.8,5.8)
   for(const q of g.drivers){
     if(!rival(p,q)||!onSameRoad(p,q)||q.v<16)continue
     const d=routeDelta(p,q)
     if(d>0&&d<nearest){nearest=d;tow=q}
   }
   if(tow){
     if(nearest<8.5)lane=tow.lane+(tow.lane<0?3.33:-3.33)
     else lane=mix(lane,tow.lane,.78)
   }
 }
 if(m<90)lane=p.i%2?-3.84:4.77
 if(m>M.fork-57&&m<M.fork)lane=quick?6.7:-2.8
 if(p.branch)lane=1.25*Math.sin(m*.047+style)
 if(m>M.join-30&&m<M.join)lane=0
 if(m>M.pipe-45&&m<M.pipe+3)lane=0
 if(m>M.pipe+(pro?-6:3)&&m<M.out-60)lane=roll?CIRCLE*.5+(style-4.5)*(pro?.7:.4):Math.sin(m*.05+p.i)*6.7
 const inTube=inPipe(m)
 if(!inTube){
  for(const [s,x,w,alt] of boostStrips){
   const d=gap(m,s)
   if(d>-.6&&d<(pro?59:46)&&p.branch===alt&&s>90&&!(m>M.fork-58&&m<M.fork))lane=x
  }
 }
 for(let j=0;j<hazards.length;j++){
  const [s,alt]=hazards[j],d=gap(m,s)
  if(d<=-2||d>45||p.branch!==alt||style===3&&!pro)continue
  const x=swingAt(j,g.t+d/Math.max(p.v,20))
  if(Math.abs(lane-x)<3.9)lane=-signOf(x)*(p.branch?3.9:5.4)
 }
 for(const c of g.cones){
  const d=gap(m,c.s)
  if(d<=0||d>31||p.branch!==c.branch||Math.abs(lane-c.lane)>2.8)continue
  lane=c.lane+signOf(lane-c.lane)*3.5
 }
 const w=widthAt(m,p.branch)
 if(!inTube)lane=clamp(lane,-w+1.58,w-1.58)
 const diff=inTube?wrap(lane-p.lane,CIRCLE):lane-p.lane
 let turn=clamp(diff*(inTube?.128:.238)-p.lv*.017,-1,1)
 if(pro){
  if(p.dash)p.lastRecharge=g.t
  const ready=g.t-(p.lastRecharge||0)
  const final=p.s>g.cfg.laps*LENGTH-135
  const threatened=p.incoming>0&&p.incoming<.35||p.stuck||p.soy||p.v<18
  const launch=p.s<26&&g.t>.12+.045*(style%4)
  const raceBurst=p.boost<.19&&ready>(tow?.47:1.08)
  const boost=!p.dash&&(launch||g.t>1.1&&(threatened||final||raceBurst))
  const target=aimSpecial(g,p)
  const special=!!target&&target.inv<=0&&p.cd<.33&&(routeDelta(p,target)>0||Math.abs(routeDelta(p,target))<31&&target.v>p.v)
  const mix=special&&p.bag.length>1&&!p.mix&&target.hp>1
  const swing=p.hook>=0&&p.hookTime<2.93
  return {gas:1,turn,boost,special,mix,swing}
 }
 let boost=!p.dash&&g.t>1.3&&(p.incoming>.05&&Math.sin(p.char*3.19+g.t)>.35||p.v<16||m>LENGTH-112||Math.sin(g.t*1.58+p.i*2+style)>.90)
 return {gas:1,turn,boost}
}

function hint(p,m){
 const {cut,main,cutHint,loopHint,finalHint,hints=[]}=activeCourse
 if(p.wrong)return 'Wrong way'
 if(p.slide)return p.slideTime>.55?'Straighten to launch!':'Hold the drift…'
 if(p.uy<.21&&p.v<24)return 'Hold {gas}!'
 for(const c of loops)if(m>c.s-98&&m<c.s+12)return loopHint
 if(m>M.fork-106&&m<M.fork){
   // Account for momentum at the end of a tap. A second instruction to
   // keep steering would take a driver through the edge before the fork.
   const x=p.lane+p.lv*.17
   if(x>3.1&&(p.turn>.08||m>M.fork-48&&p.turn>-.08))return cut+' · straighten!'
   if(x< -3.1&&(p.turn<-.08||m>M.fork-48&&p.turn<.08))return main+' · straighten!'
   return 'Tap {left} '+cut+' / {right} '+main
 }
 if(p.branch&&m<M.fork+142)return cutHint
 if(m>M.pipe-7&&m<M.out-111){
   if(p.uy<-.71)return Math.abs(p.turn)>.26?'Release steering!':p.boost?'Ceiling boost!':'Ceiling ride'
   if(m<M.pipe+128)return 'Hold {left} or {right} to roll'
 }
 if(m>M.out-111&&m<M.out-7&&(Math.abs(p.turn)>.19||Math.abs(p.lane)>9))return 'Straighten to exit'
 for(const [from,to,text] of hints)if(m>M[from[0]]+from[1]&&m<M[to[0]]+to[1])return text
 if(m>LENGTH-133&&p.s>0)return finalHint
 return ''
}

// A tap of the brake in a turn breaks the tail loose. Holding the turn on the
// gas charges one of two launches, paid out when the driver straightens up.
// Wet and icy surfaces charge faster, straight road charges slowly.
export const slideTiers=[.55,1.35]
function drift(g,p,u,steer,gas,dt,tube){
 if(!p.slide){
  if((u.brake>0||gas<-.04)&&Math.abs(steer)>.5&&p.v>20&&!tube&&p.h<.05&&!p.spin&&!p.stuck){
   p.slide=signOf(steer);p.slideTime=0;record(g,'drift',p)
  }
  return
 }
 const slipped=tube||p.v<13||p.spin||p.stuck||p.h>1.6
 if(!slipped&&steer*p.slide>.2){
  if(gas>0)p.slideTime+=dt*(p.slick?1.5:p.kl*p.slide>.004?1:.45)
  return
 }
 const tier=slipped?0:slideTiers.filter(t=>p.slideTime>t).length
 if(tier){
  p.boost=Math.max(p.boost,tier>1?.88:.46)
  p.v+=clamp(78-p.v,0,tier*3.4)
  record(g,'slide',p,{k:tier})
 }
 p.slide=p.slideTime=0
}
// Roll the car once in the air. Land after the full turn for a boost. Landing
// on its side only scrubs some speed, so trying costs very little.
function stunt(g,p,u,dt){
 if(p.trick){
  p.trick=Math.max(0,p.trick-dt)
  if(!p.trick)p.tricked=true
 }else if(airborne(p)&&!p.tricked&&(p.ai?g.cfg.expert&&p.char%2===0&&p.vy<9:u.check)){
  p.trick=.55;p.trickSide=Math.sign(u.turn||0)||1;record(g,'trick',p)
 }
}
function touchdown(g,p){
 if(p.tricked){
  p.boost=Math.max(p.boost,.95);p.v+=clamp(80-p.v,0,6);p.score++
  record(g,'stunt',p)
 }else if(p.trick)p.v*=.9
 p.trick=0;p.tricked=false
}
// Moving belts and currents carry a grounded car. Puddles and ice loosen it.
const within=(p,m,[s,len,lane,width,branch=false])=>!!p.branch===!!branch&&m>=s&&m<=s+len&&Math.abs(inPipe(m)?wrap(p.lane-lane,CIRCLE):p.lane-lane)<=width*.5
function surface(g,p,m,dt){
 const wet=p.h<.3&&slicks.some(z=>within(p,m,z))
 if(wet&&!p.slick&&p.v>18)record(g,'slick',p)
 p.slick=wet
 if(p.h>.3)return
 for(const z of flows)if(within(p,m,z)){
  const [,,,,,push,side]=z
  if(p.v<84)p.v+=push*dt
  p.lane+=side*dt
 }
}

// Resolve a timed body check in road coordinates. In the tube, impulse is
// carried as angular momentum around the circumference. On the guardrails
// it reflects, while the low branch and exposed bridges are true drop-offs.
const airborne=p=>p.jump>0&&p.h>1.2
const exposed=m=>openEdges.some(([a,b])=>m>a&&m<b)
const armor=p=>p.tune?.armor||1
const recovery=p=>p.tune?.recover||1
function sideChecks(g,inputs,dt){
 const cars=g.drivers.filter(live)
 for(const p of cars){
   const u=inputs[p.i]||{}
   p.checkNear=p.braceNow=0
   if(p.check>0){
     if(p.check>.28&&p.check-dt<=.28)p.kick+=p.checkSide*16
     p.check=Math.max(0,p.check-dt)
     if(!p.check&&!p.checked){p.v*=.8;record(g,'miss',p)}
   }
   for(const k of ['brace','checkCD','braceCD','bodyHit'])p[k]=Math.max(0,(p[k]||0)-dt)
   let best=64
   for(const q of cars){
     if(!rival(p,q)||!onSameRoad(p,q)||Math.abs(q.h-p.h)>2.1)continue
     const d=routeDelta(p,q),side=laneDelta(p,q)
     if(Math.abs(d)>3.74||Math.abs(side)<.45||Math.abs(side)>6.4)continue
     if((q.telegraph||q.check&&!q.checked)&&q.checkSide===-Math.sign(side))p.braceNow=Math.sign(side)
     if(q.dodge||q.inv>.4)continue
     const metric=side*side+1.55*d*d
     if(metric<best){best=metric;p.checkNear=Math.sign(side)}
   }
   if(!p.braceCD&&!p.check&&(p.ai?p.braceNow&&Math.sin(g.t*4+p.char)>(g.cfg.expert?-.35:.1):u.brace)){
     p.brace=.42;p.braceCD=2;record(g,'brace',p)
   }
   // CPU drivers telegraph a check before committing to a side.
   const canCheck=!p.checkCD&&!airborne(p)&&!p.brace&&!p.bodyHit&&Math.abs(p.v)>2
   let aggressive=false
   if(p.ai){
     if(!canCheck||!p.checkNear||p.checkNear!==p.checkSide)p.telegraph=0
     if(p.telegraph){
       p.telegraph=Math.max(0,p.telegraph-dt)
       aggressive=!p.telegraph
     }else if(canCheck&&p.checkNear&&g.t>2.7&&Math.cos(g.t*3.1+p.char*1.84)>.39){
       p.telegraph=.16;p.checkSide=p.checkNear
     }
   }
   if(canCheck&&(p.ai?aggressive:u.check)){
     p.checkSide=(!p.ai&&Math.sign(u.turn||0))||p.checkNear||1
     // A human attacking another human winds up for twelve extra ticks.
     // Give a child watching the other side of the screen the same chance
     // to read the attack that they get when a computer rival leans in.
     const duel=!p.ai&&g.cfg.players>1&&cars.some(q=>{
       if(p===q||q.ai||!onSameRoad(p,q)||Math.abs(q.h-p.h)>2.1)return false
       const side=p.checkSide*laneDelta(p,q)
       return side>.2&&side<6.6&&Math.abs(routeDelta(p,q))<4.2
     })
     p.check=duel?.48:.28;p.checkCD=2;p.checked=false
     p.kick+=p.checkSide*(duel?3.25:17)
     record(g,'check',p,{side:p.checkSide})
   }
 }
 for(const p of cars){
  if(!p.check||p.checked||p.check>.12)continue
  for(const q of cars){
   if(!rival(p,q)||!onSameRoad(p,q)||q.bodyHit||q.dodge||q.inv>.4||Math.abs(q.h-p.h)>2.1)continue
   const side=laneDelta(p,q),d=routeDelta(p,q)
   if(p.checkSide*side<0||Math.abs(side)>4.35||Math.abs(d)>2.94)continue
   const rebound=q.brace>0,winner=rebound?q:p,loser=rebound?p:q
   const tube=inPipe(loser.s)
   const impulse=(rebound?-1.16:1)*p.checkSide*armor(winner)/armor(loser)
   loser.kick=impulse*(tube?88:44)
   loser.v*=1-.33/armor(loser)
   loser.bodyHit=.56;loser.hurt=.34;loser.shoveBy=winner.i;loser.shovedUntil=g.t+(tube?1.7:.66)
   winner.v+=3.6;winner.kick*=.23
   q.check=p.check=0;p.checked=q.checked=true;p.braceNow=q.braceNow=p.telegraph=q.telegraph=0
   winner.hits++;winner.score++
   record(g,rebound?'rebound':'smack',winner,{target:loser.i})
   break
  }
 }
}

function stepCar(g,p,u,dt,cars){
 if(p.dead){
  p.dead=Math.max(0,p.dead-dt*recovery(p)*(g.cfg.expert?1.2:1))
  if(!p.dead)returnToRoad(g,p,true)
  return
 }
 if(p.launch){
  const a=p.launch,t=Math.min(1,(a.t+=dt)/1.04)
  const width=widthAt(cycle(p.s),p.branch)
  p.h=a.height*(1-t)+Math.sin(t*Math.PI)*8.2
  p.lane=mix(a.from,a.dir*(width+4),t)
  place(p)
  if(t>=1)pop(g,p,g.drivers[a.by])
  return
 }
 for(const key of ['inv','spin','soy','stuck','jump','boost','dash','dodge','hurt','crash','stun','nearMiss'])p[key]=Math.max(0,p[key]-dt)
 if(g.t<.72)p.inv=Math.max(p.inv,.72-g.t)
 const car=cars[p.model],tune=p.tune||{speed:car[1],accel:car[2],turn:car[3],grip:car[4]},auto=p.ai||p.finish,m=cycle(p.s),tube=inPipe(m)
 if(auto)u=computer(g,p,m)
 if(u.reset&&!auto){returnToRoad(g,p,false);return}
 const w=widthAt(m,p.branch)
 let gas=clamp(u.gas||0,-1,1),steer=clamp(u.turn||0,-1,1)
 if(u.boost&&p.dash<=0&&!p.finish){
   p.boost=1;p.inv=Math.max(p.inv,.5);p.dodge=.5;p.dash=6;p.stuck=0;p.stun=0
   p.v+=Math.min(18,Math.max(1,78-p.v));record(g,'boost',p)
 }
 p.draft=false
 if(p.v>13)for(const q of g.drivers){
  if(!rival(p,q)||!onSameRoad(p,q)||q.v<18)continue
  const d=routeDelta(p,q)
  const isolated=g.openAir&&q.i===g.leader
  const reach=g.cfg.expert?164:isolated?245:35
  const tolerance=g.cfg.expert?5.5:g.openAir?6.2:4
  if(d>3&&d<reach&&Math.abs(laneDelta(p,q))<tolerance){p.draft=true;break}
 }
 p.throttle=gas;p.braking=gas<-.04&&p.v>.9?-gas:0
 surface(g,p,m,dt)
 if(!auto)drift(g,p,u,steer,gas,dt,tube)
 stunt(g,p,u,dt)
 const speed=Math.abs(p.v),grip=tune.grip,boost=p.boost>0
 const familyAI=p.ai&&!g.cfg.expert
 const limit=(50+(tune.speed-22)*1.13)*(familyAI?.93+.009*(p.char%4):1)
 const power=26+(tune.accel-16)*1.14
 // Engine torque against rolling drag, quadratic aero drag and the component
 // of world gravity parallel to this exact road tangent.
 let thrust=gas*power*(familyAI?.95:1)
 if(p.braking||p.v<0&&gas>0)thrust*=2.03
 let drag=p.v*(.041+speed*power/(limit*limit)+(gas===0?.42:0))
 if(p.v<0)drag+=p.v*1.93
 if(p.stuck||p.soy){drag+=Math.max(0,p.v)*1.76;steer*=.37}
 if(p.stun){drag+=Math.max(0,p.v)*.57;steer*=.32}
 // Everyone behind gets a tail wind which grows with the gap to the leader.
 // It is the same for people and computers and never moves a car by itself.
 const lead=g.drivers[g.leader],behind=lead&&!p.finish?clamp((lead.s-p.s-40)/220,0,1):0
 const wind=gas>0?behind*(g.cfg.expert?3.2:8.5):0
 const grade=p.fy*Math.cos(p.yaw)+p.ly*Math.sin(p.yaw)
 p.v+=dt*(thrust+wind-drag-grade*gravity+(boost?49:0)+(p.draft?(g.cfg.expert?25.8:g.openAir?23.4:11.25):0))
 if(!gas&&Math.abs(p.v)<.08&&Math.abs(grade)<.14)p.v=0
 p.turn+=(steer-p.turn)*(1-Math.exp(-dt*(tube?10:14)))
 const assisted=auto||g.cfg.assist!==false
 if(!tube){
  const gripTurn=(.33+tune.turn*.047)*(p.slide?1.26:1)
  if(assisted){
   // A drift swings wide, so a held turn carries it round the bend.
   let target=(p.turn-p.slide*.6)*gripTurn
   if(!auto&&Math.abs(steer)<.045&&p.shovedUntil<=g.t){
    const edge=Math.abs(p.lane)-(w-2.4)
    target=-signOf(p.lane)*clamp(edge*.15,0,.33)*signOf(p.v)
   }
   p.yaw=wrapAngle(p.yaw+wrapAngle(target-p.yaw)*(1-Math.exp(-dt*(9+4*grip))))
  }else{
   // Manual mode integrates the steering angle against road curvature.
   // The nose can turn all the way around and drive backwards round a lap.
   const yawRate=p.turn*tune.turn*(p.slide?1.14:1)*clamp(p.v/10,-1,1)
   p.yaw=wrapAngle(p.yaw+dt*(yawRate-p.kl*p.v*Math.cos(p.yaw)))
  }
 }else p.yaw+=wrapAngle(p.turn*.56-p.yaw)*(1-Math.exp(-dt*9))
 const targetLV=tube?p.turn*clamp(p.v*.68,-16,38):p.v*Math.sin(p.yaw)
 p.lv+=(targetLV-p.lv)*(1-Math.exp(-dt*(p.h>.35?3:(12+grip*4)*(p.slick?.27:p.slide?.72:1))))-dt*gravity*p.ly
 const dy=tube?.81:1
 const ds=p.v*Math.cos(p.yaw*dy)*dt/clamp(1-p.kl*p.lane-p.ku*p.h,.64,1.54)
 const old=p.s
 p.lane+=(p.lv+p.kick)*dt
 p.kick*=Math.exp(-dt*(p.check?6:tube?1.52:4.4))
 if(tube)p.lane=wrap(p.lane,CIRCLE)
 // A field at either mouth smoothly unwinds a wall ride before the flat
 // bridge. Directional input is free along the rest of the closed cylinder.
 const reach=ds>=0?M.out-m:m-M.pipe
 if(tube&&reach<88){
  const strength=smooth((88-reach)/68)
  const freq=Math.abs(p.v)*strength*4.5/Math.max(6,reach-16)
  p.lane*=Math.exp(-freq*dt)
  p.lv*=Math.exp(-freq*dt)
 }
 advance(p,ds)
 const m1=cycle(p.s),w1=widthAt(m1,p.branch)
 // Downforce is proportional to speed. At crawl speed an inverted car
 // loses contact and falls away from the ribbon for a rescue.
 const reaction=gravity*p.uy+p.ku*p.v*p.v+(tube?p.lv*p.lv/RADIUS:0)+Math.max(p.v,0)**2*.021
 if(p.uy<-.35&&reaction<-.45&&!p.jump&&!p.inv){
  p.hover+=dt;p.h+=dt*(1.4+8*p.hover);p.lv*=.88
  if(p.hover>.52){place(p);pop(g,p);return}
 }else{
  p.hover=0
  if(p.h>0||p.vy>0){
    p.h+=p.vy*dt;p.vy-=dt*25
    if(p.h<=0){
     if(p.vy< -5){p.landed=g.t;p.v+=signOf(p.v)*2.8;record(g,'land',p)}
     p.h=0;p.vy=0;touchdown(g,p)
    }
  }
 }
 if(!inPipe(m1)){
   const edge=w1-1.16
   if(Math.abs(p.lane)>edge){
    p.wall+=dt
    if(p.shovedUntil>g.t&&p.kick*p.lane>0&&!p.inv){
      if(exposed(m1)){
        if(Math.abs(p.lane)>w1+1.25){place(p);pop(g,p,g.drivers[p.shoveBy]);return}
      }else{
        p.lane=clamp(p.lane,-edge,edge)
        p.kick*=-.69;p.lv*=-.34;p.v*=.86;p.shovedUntil=0;p.crash=.3
        record(g,'bump',p,{wall:true})
      }
    }else if(p.wall<.42||auto||p.inv||m1>M.pipe-45&&m1<M.pipe+17||m1>M.out-17&&m1<M.out+10){
      p.lane=clamp(p.lane,-edge,edge)
      p.lv*=.2
      if(!p.inv)p.v*=Math.exp(-dt*.59)
      if(!p.crash&&p.wall<.04&&speed>7){p.crash=.31;record(g,'bump',p)}
    }else if(Math.abs(p.lane)>w1+1.1){
      place(p);pop(g,p);return
    }
   }else p.wall=0
 }else p.wall=0
 place(p)
 p.progress=p.s
 p.wrong=ds<-.065&&p.s>0||p.s< -12-6.5*ROWS
 p.lap=clamp(Math.floor(p.s/LENGTH)+1,1,g.cfg.laps)
 p.area=p.s<0?'Starting grid':p.branch?'Kitchen cut':section(p.s)
 p.inverted=p.upside=p.uy<-.6
 p.sign=hint(p,m1)
 if(p.s>=LENGTH*g.cfg.laps&&!p.finish){
   const travelled=p.s-old
   // Measure the crossing within this tick, including a slow crawl.
   p.finish=g.t-dt*(travelled>0?clamp((p.s-LENGTH*g.cfg.laps)/travelled,0,1):0)
   record(g,'finish',p)
 }
 if(p.finish)return
 for(let j=0;j<boostStrips.length;j++){
   const [s,x,width,branch,len]=boostStrips[j]
   if(ds<=0||p.v<2||branch!==p.branch||m1<s||m1>s+len||p.h>1.8)continue
   let side=tube?wrap(p.lane-x,CIRCLE):p.lane-x
   if(Math.abs(side)>width*.5||p.pad===j)continue
   p.pad=j;p.boost=Math.max(p.boost,.79);p.v+=clamp(77-p.v,0,11);record(g,'boost',p)
 }
 for(const [s,x,width] of jumps){
   if(p.jump||p.v<12||Math.abs(p.lane-x)>width*.5||m1<s||m1>s+3.8)continue
   p.jump=1.85;p.vy=16.4;p.v+=2;record(g,'jump',p)
 }
 for(let j=0;j<hazards.length;j++){
   const [s,alt]=hazards[j]
   if(p.branch!==alt||Math.abs(m1-s)>2.5||p.h>2.8||p.inv>0||p.crash)continue
   const diff=p.lane-swingAt(j,g.t)
   if(Math.abs(diff)<2.74){
    p.crash=.58;p.v*=1-.48/armor(p);p.lv+=signOf(diff)*13/armor(p);p.stun=.33/recovery(p)
    record(g,'bump',p,{hazard:j})
   }else if(Math.abs(diff)<4.2&&!p.nearMiss){
    p.nearMiss=.58;p.v+=3.2;record(g,'graze',p)
   }
 }
 scatter(g,p)
 playWeapons(g,p,u,dt)
}

function collide(g){
 for(let i=0;i<g.drivers.length;i++)for(let j=i+1;j<g.drivers.length;j++){
   const p=g.drivers[i],q=g.drivers[j]
   if(!rival(p,q)||!live(p)||!onSameRoad(p,q)||p.dodge||q.dodge)continue
   const d=routeDelta(p,q),side=laneDelta(p,q)
   if(Math.abs(d)>3.64||Math.abs(side)>2.55||!near3(p,q,3.86)||Math.abs(p.h-q.h)>1.9)continue
   const extent=2.55*Math.sqrt(Math.max(0,1-(d/3.64)**2))
   if(Math.abs(side)>extent)continue
   const gap=.5*(extent-Math.abs(side)),sign=signOf(nonzero(side,p.i%2?-1:1))
   p.lane-=sign*gap;q.lane+=sign*gap
   if(gap>.04){
    const delta=(q.v-p.v)*.15
    q.v-=delta;p.v+=delta
    p.lv-=sign*3/armor(p);q.lv+=sign*3/armor(q)
    if(gap>.35&&!p.crash){p.crash=.16;record(g,'bump',p)}
   }
   place(p);place(q)
 }
}

export function skyStep(g,inputs,dt,cars){
 // In Family the long wake appears only beyond the tube, if one car
 // has broken away by about three seconds. To benefit, steer in line and
 // stay close enough. This changes forward thrust, never race distance.
 const lead=g.drivers[g.leader]
 g.openAir=!!(!g.cfg.expert&&lead&&!lead.finish&&lead.s>M.late&&g.drivers.every(q=>q===lead||lead.s-q.s>160))
 toys(g,dt)
 sideChecks(g,inputs,dt)
 for(const p of g.drivers){p.incoming=p.warning;p.warning=0}
 for(const p of g.drivers)stepCar(g,p,inputs[p.i]||{},dt,cars)
 collide(g)
 moveBalls(g,dt)
 g.done=g.drivers.every(p=>p.ai||p.finish)
}
