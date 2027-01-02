import * as T from './vendor/three.module.js'
import {names,raceNumbers,clockUnit,deadHeat} from './sim.js'
import {badges,accents} from './badges.js'
import {courseById} from './courses/index.js'

const key='rolloutTrophiesV1'
const defaults=()=>names.map(()=>({wins:0,bests:{}}))
let records
try{records=JSON.parse(localStorage.getItem(key))}catch{}
// Drivers who joined the table later start with an empty shelf. Everybody else keeps theirs.
const shelf=(saved,good,empty)=>empty.map((e,i)=>Array.isArray(saved)&&good(saved[i])?saved[i]:e)
records=shelf(records,a=>a?.bests&&typeof a.bests==='object'&&Number.isInteger(a.wins)&&a.wins>=0,defaults())

const category=cfg=>[...(cfg.course&&cfg.course!=='counter'?[cfg.course]:[]),cfg.expert?'expert':'family',cfg.laps,cfg.assist===false?'manual':'assist'].join('-')
export function placeSummary(cfg){
 return (cfg.course?courseById(cfg.course).name+' · ':'')+(cfg.expert?'Expert':'Family')+' · '+cfg.laps+(cfg.laps===1?' lap':' laps')+' · '+(cfg.assist===false?'Manual':'Steering help')
}
// Finishing order uses the simulation's interpolated crossing times. Give
// a close pair the extra digit so side-by-side finishes remain legible.
export function elapsed(driver,order){
 const time=clockUnit(driver.finish)/1e6
 let digits=2
 for(const other of order){
   if(!other.finish||other.i===driver.i||Math.abs(other.finish-driver.finish)>=.1)continue
   digits=Math.max(digits,3)
   if(deadHeat(driver,other))continue
   const next=clockUnit(other.finish)/1e6
   while(digits<6&&next.toFixed(digits)===time.toFixed(digits))digits++
 }
 return time.toFixed(digits)+'s'
}
export const wins=i=>records[i].wins
// Cups won live beside the older records, which keep their format.
const cupKey='rolloutCupsV1'
let cups
try{cups=JSON.parse(localStorage.getItem(cupKey))}catch{}
cups=shelf(cups,n=>Number.isInteger(n)&&n>=0,names.map(()=>0))
export function awardCup(champion,views){
 if(champion.ai||!views.includes(champion.i))return
 cups[champion.char]++
 try{localStorage.setItem(cupKey,JSON.stringify(cups))}catch{}
}
export function award(g,list,views){
 const record=category(g.cfg),rewards=[]
 for(let d of list){
  if(!views.includes(d.i)||!d.finish||d.ai)continue
  const trophy=records[d.char],before=trophy.bests[record]
  if(deadHeat(list[0],d))trophy.wins++
  if(!before||d.finish<before){
   trophy.bests[record]=d.finish
   rewards.push({i:d.i,improved:!!before,mark:d.finish})
  }
 }
 try{localStorage.setItem(key,JSON.stringify(records))}catch{}
 return rewards
}
export const cup='<svg class="cup" viewBox="0 0 64 64" aria-label="First place" fill="none" stroke="#18142e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M17 16H5Q5 35 25 36M47 16H59Q59 35 39 36" stroke="#26152a" stroke-width="10"/><path d="M17 16H5Q5 35 25 36M47 16H59Q59 35 39 36" stroke="#ffbd29" stroke-width="4"/><path fill="#ffb11c" d="M15 9H49Q52 31 36 41L37 49H27L28 41Q12 31 15 9Z"/><path fill="#ffe456" stroke="none" d="M17 12H40Q43 29 30 38Q15 31 17 12Z"/><path fill="#ffd762" d="M12 6H52V13H12ZM23 47H41V52H23Z"/><path fill="#f46630" d="M17 51H47L51 59H13Z"/><path d="M28 24l5-4v12m-4 0h8" stroke-width="4"/><path stroke="#fffef0" d="M17 9h12m-9 9q0 7 3 10"/></svg>'
export function cabinet(cfg){
 return '<div class="cabinet">'+names.map((n,i)=>{
  const best=records[i].bests[category(cfg)]
  return '<article style="--pilot:'+accents[i]+'">'+badges[i]+'<h3>'+n+' #'+raceNumbers[i]+'</h3>'+
   '<div class="tally '+(wins(i)?'gold':'')+'">'+cup+' '+wins(i)+(wins(i)===1?' win':' wins')+(cups[i]?' · '+cups[i]+(cups[i]===1?' cup':' cups'):'')+'</div><small>'+(best?'Best · '+Number(best).toFixed(2)+' s':'No time yet')+'</small></article>'
 }).join('')+'</div>'
}

// Cut-paper confetti falls in the room around the car, at different depths.
const paper=new T.BoxGeometry(.089,.188,.009)
const foil=new T.MeshStandardMaterial({metalness:.33,roughness:.35})
const swatches=[0xffcf26,0xff673e,0xd9314c,0xe9fff8,0x08ccbb,0x84c7ff,0xffc618]
export function celebrate(scene){
 const n=146,mesh=new T.InstancedMesh(paper,foil,n),o=new T.Object3D()
 mesh.name='Confetti';mesh.frustumCulled=false;mesh.userData.effects=true
 for(let i=0;i<n;i++)mesh.setColorAt(i,new T.Color(swatches[i%7]))
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 return {
  update(t){
   for(let j=0;j<n;j++){
     const time=(t*(.69+.31*Math.sin(j*149))+.1134*j)%3.4
     const a=2.4*j,r=2.5+(j%8)*.18
     const x=Math.sin(a)*r+.37*Math.cos(t*2+j*.7)
     const z=Math.cos(a)*r+.24*Math.sin(t*2.73+j)
     o.position.set(x,7.88-2.6*time,z)
     o.rotation.set(a+time*4.6,j+time*4,time*3.89)
     o.scale.setScalar((.72+.25*Math.sin(j))*Math.min(1,(3.4-time)*4))
     mesh.setMatrixAt(j,(o.updateMatrix(),o.matrix))
   }
   mesh.instanceMatrix.needsUpdate=true
  },
  dispose(){mesh.removeFromParent();mesh.dispose()}
 }
}
