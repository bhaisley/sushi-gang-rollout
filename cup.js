// The cups: four courses back to back in each. Everything follows from the
// points carried into a race and its finishing order, so the two ends of an
// online room always agree and looking at the table twice changes nothing.
import {courses} from './courses/index.js'
import {placeNumber,RACERS} from './sim.js'
export const points=[15,12,10,8,6,5,4,3,2,1]
export const cupRaces=4
// The id is also what the setup screen remembers.
export const cups=[{id:'cup',name:'Roll Cup'},{id:'cup2',name:'Dragon Cup'}]
export const cupIndex=id=>cups.findIndex(c=>c.id===id)
export const newCup=(set=0)=>({set:Math.max(0,set),race:0,points:Array(RACERS).fill(0)})
export const cupCourses=set=>courses.slice(set*cupRaces,(set+1)*cupRaces)
export function cleanCup(cup){
 if(!cup||!Number.isInteger(cup.race)||cup.race<0||cup.race>=cupRaces||!Array.isArray(cup.points)||cup.points.length!==RACERS)return null
 const most=points[0]*cup.race,set=cup.set??0
 if(!cups[set])return null
 return {set,race:cup.race,points:cup.points.map(n=>Number.isInteger(n)&&n>=0&&n<=most?n:0)}
}
export function cupTable(cup,list){
 const gained=Array(RACERS).fill(0),total=[...cup.points],finish=[]
 list.forEach((p,k)=>{
  // Cars that share a place share its points.
  gained[p.i]=points[placeNumber(list,k)-1]
  total[p.i]+=gained[p.i];finish[p.i]=k
 })
 const order=[...list].sort((a,b)=>total[b.i]-total[a.i]||finish[a.i]-finish[b.i])
 const last=cup.race===cupRaces-1
 return {order,gained,total,last,champion:order[0],next:last?null:{set:cup.set,race:cup.race+1,points:total}}
}
export const cupName=cup=>cups[cup.set].name
export const cupCourse=cup=>courses[cup.set*cupRaces+cup.race]
