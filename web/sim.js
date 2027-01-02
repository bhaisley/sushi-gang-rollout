import {skyInit,skySpawn,skyStep,skyPrompt} from './sky.js'
import {setCourse,courses,RACERS} from './sky-track.js'
export const cars=[
 // name, top speed, acceleration, turn speed, rough grip, length, width, tire radius, axle distances, tread
 ['Shark Dash',25,21,2.7,.56,2.8,1.68,.37, .87,-.85,.32],
 ['Salmon GT',29,18,2.1,.52,3.65,2.02,.43,1.12,-1.12,.4],
 ['Claw Crusher',23,19,2.25,.9,3.55,2.18,.77,1.22,-1.19,.73],
 ['Tempura GP',32,16,1.92,.43,4.1,1.74,.48,1.36,-1.26,.48],
 ['Leaf Climber',22,22,2.5,1.05,3.35,1.96,.64,1.18,-1.17,.54],
 ['Seaweed RC',27,23,2.45,.71,3.45,1.85,.48,1.12,-1.19,.48],
 ['Takoyaki Van',24,20,2.5,.66,3.3,1.9,.46,1.12,-1.1,.42],
 ['Bubble Buggy',26,21,2.35,.88,3.35,2,.6,1.2,-1.12,.52],
 ['Omelet Rod',30,17,2.05,.5,3.8,1.86,.47,1.32,-1.2,.44],
 ['Bento Rally',26,20,2.4,.8,3.5,1.94,.52,1.15,-1.15,.46]
]
export {courses,RACERS}
export const colors=['#ff493e','#16baff','#ffac16','#845bff','#2bcc76','#ff64ab','#0bc9c1','#e65518','#ff8019','#93e622','#ffc7da','#f4f7ff','#39465e','#7750ad','#3560ff','#bc8a42']
export const names=['Nori','Ebi','Kani','Wasabi','Maki','Same','Tako','Fugu','Tamago','Musubi']
export const defaults=[4,2,0,1,3,5,6,7,8,9]
export const playerColors=[4,2,0,9,13,1,5,6,14,11]
export const raceNumbers=['07','22','33','46','01','88','08','29','05','62']
export const chassis=[5,3,2,4,1,0,6,7,8,9]
// Pilot traits are strongest on the matching chassis. A chassis swap shifts the same curves.
export const traits=[
 ['Quick turns',26.5,20.2,2.64,.78,.94,.99],
 ['Rocket launch',27.5,23.0,2.28,.7,1.02,1.02],
 ['Heavy hitter',26.8,19.1,2.13,.87,1.29,.98],
 ['Fast recovery',26.1,20.4,2.32,.81,1.01,1.23],
 ['All-rounder',27.2,20.4,2.35,.72,1.05,1.03],
 ['Top speed',28.9,18.9,2.13,.62,.98,.95],
 ['Eight-arm grip',26.6,20.1,2.44,.9,1,1.02],
 ['Puff guard',26.5,20.9,2.3,.76,1.18,1.06],
 ['Smooth cruiser',27.7,19.3,2.2,.66,1.01,1],
 ['Steady hands',26.9,19.9,2.38,.79,1.1,1.1]
]
export function tuning(char,model){
 const stock=cars[chassis[char]],m=cars[model]
 const [,speed,accel,turn,grip,armor,recover]=traits[char]
 return {
  speed:speed+(m[1]-stock[1])*.27,accel:accel+(m[2]-stock[2])*.37,turn:turn+(m[3]-stock[3])*.31,
  grip:Math.max(.48,grip+(m[4]-stock[4])*.41),armor:armor+(m[7]-stock[7])*.23,recover
 }
}

export function roster(chars,count=RACERS){
 const order=[]
 for(let id of [...chars,...defaults])if(Number.isInteger(id)&&names[id]&&!order.includes(id))order.push(id)
 return Array.from({length:count},(_,i)=>order[i%order.length])
}
export const driverName=p=>names[p.char]
export const clamp=(a,b,c)=>Math.max(b,Math.min(a,c))
export const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
export const special=['Sticky Rice','Soy Splat','Noodle Lasso','Tempura','Mochi Hammer']
export function start(cfg){
 const preview=Boolean(cfg.preview)
 const players=preview?1:clamp(Math.floor(cfg.players||1),1,4)
 cfg={...cfg,players,bots:preview?0:RACERS-players,laps:clamp(Math.floor(cfg.laps||1),1,5),mode:'race',room:3}
 const cast=roster((cfg.chars||defaults).slice(0,cfg.players))
 const g={cfg:JSON.parse(JSON.stringify(cfg)),preview,rev:0,t:0,count:preview?0:2.85,drivers:[],balls:[],events:[],seq:0,done:false,leader:-1,changes:0}
 if(preview){g.cones=[];g.pickups=[];g.path=[]}
 else{cfg.course=setCourse(cfg.course).id;g.cfg.course=cfg.course;skyInit(g)}
 for(let i=0;i<players+cfg.bots;i++){
   const ai=i>=cfg.players,id=i,char=cast[i]
   const spawn={x:0,y:0,z:0,a:0}
   g.drivers.push({...spawn,i,id,char,ai,paint:ai?playerColors[char]:cfg.paint?.[i]??i,model:ai?chassis[char]:cfg.models?.[i]??chassis[char],dash:0,boost:0,draft:false,warning:0,wrong:false,brace:0,check:0,checkSide:0,checkCD:0,braceCD:0,checkNear:0,braceNow:0,v:0,y:0,vy:0,turn:0,hp:3,progress:0,finish:0,spin:0,
    stars:[],strikes:0,shots:0,hits:0,pops:0,score:0,stuck:0,soy:0,inv:0,dead:0,cd:0,jump:0,impX:0,impZ:0,hook:-1,hookTime:0,
    attack:false,bag:[],mix:false,editing:false})
 }
 const seen=new Set()
 for(const p of g.drivers){
   p.tune=tuning(p.char,p.model)
   if(g.sky)skySpawn(g,p)
   // Keep deliberate matching paint jobs. Signature trim, numbers and
   // character silhouettes still identify each human. Computer drivers take unused colors.
   while(p.ai&&seen.has(p.paint))p.paint=(p.paint+3)%colors.length
   seen.add(p.paint)
 }
 return g
}
function event(g,type,p,extra={}){
 g.events.push({type,i:p.i,x:p.x,z:p.z,y:p.y,t:g.t,id:++g.seq,...extra})
}

export const prompt=skyPrompt
export function step(g,inputs,dt){
 if(g.done||g.preview)return
 const waiting=g.count>0
 // Squeeze the gas just before GO! for a rocket start. Holding it through the
 // whole countdown is fine too. It simply gives an ordinary launch.
 if(waiting)for(const p of g.drivers)if(!p.ai)p.rev=inputs[p.i]?.gas>0?(p.rev||0)+dt:0
 g.count-=dt
 if(g.count>0)return
 if(waiting)for(const p of g.drivers)if(p.rev>.04&&p.rev<.8){
   p.boost=.85;p.v=Math.max(p.v,9);event(g,'rocket',p)
 }
 g.t+=dt
 g.events=g.events.filter(e=>g.t-e.t<2.85)
 skyStep(g,inputs,dt,cars)
 const leader=ranking(g)[0]
 if(g.leader!==leader.i){
  if(g.leader>=0&&g.t>.7){
   g.changes++
   event(g,'lead',leader,{past:g.leader})
  }
  g.leader=leader.i
 }
 for(let p of g.drivers){
   if(p.inverted&&!p.wasInverted&&!p.dead&&!p.launch)event(g,'inverted',p)
   p.wasInverted=p.inverted
   const skid=p.v>18&&(p.braking>.4||Math.abs(p.turn)>.78&&Math.abs(p.lv)>10)
   if(skid&&!p.skidding&&g.t-(p.skidAt||-5)>2.4){p.skidAt=g.t;event(g,'skid',p)}
   p.skidding=skid
 }
}
// Six decimal places absorb insignificant floating-point differences
// between engines. The rank of a car is fixed when its center crosses.
// Driver ID only orders the pictures of co-winners on the shared podium.
export const clockUnit=seconds=>Math.round(seconds*1e6)
export const deadHeat=(a,b)=>!!a.finish&&!!b.finish&&clockUnit(a.finish)===clockUnit(b.finish)
export function placeNumber(order,index){
 while(index>0&&deadHeat(order[index],order[index-1]))index--
 return index+1
}
export function ranking(g){
 return [...g.drivers].sort((a,b)=>{
   if(a.finish&&b.finish)return clockUnit(a.finish)-clockUnit(b.finish)||a.char-b.char
   if(a.finish||b.finish)return a.finish?-1:1
   return b.progress-a.progress||a.i-b.i
 })
}
