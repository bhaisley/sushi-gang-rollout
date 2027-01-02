// Counter Escape. The restaurant itself lives in the sky-*.js modules; this is
// its lighting, its gates and the stops of the tour.
import {Batch,ink,red,brass,lemon,teal,pink} from '../sky-paint.js'
import {smooth} from '../course-kit.js'
import {halos,weather} from './kit.js'
import {makeDish} from '../sky-food.js'
import {buildVenue,animateVenue,focusVenue} from '../sky-venue.js'
export const look={
 id:'counter',indoors:true,background:0x493654,fog:[0x9f787e,.00175],far:610,
 sun:[0xffe7c9,2.73],sunFrom:[68,119,-64],center:[-34,32,-155],reach:370,
 sky:[0x87bdff,0xd19293,.84],shine:.77,
 eye:[-8,76,-192],min:[-307,-58,-551],max:[271,165,249]
}
export const edgeLight=(s,branch,M)=>s<M.loop?lemon:s<M.exit?teal:s<M.fork?brass:branch?pink:s<M.join?lemon:s<M.out?teal:brass
export const gates=M=>[
 [0,'COUNTER ESCAPE',red,12,{finish:true}],
 [M.loop-14,'CONVEYOR LOOP',0x267fb8,12,{tint:'#58f3f3'}],
 [M.fork-14,'FORK',red,13,{split:['← KITCHEN','DINING →']}],
 [M.join+22,'RIDE THE WALLS',0x138bab,12,{tint:'#77ffdb'}],
 [M.out+33,'TEA BAR',0x138bab,12,{tint:'#9ae358'}],
 [M.home+163,'LAST ORDER',red,12]
]
export const curves=M=>[[M.fork+6,M.join-6],[M.out+19,M.city],[M.city,M.home],[M.home+31,M.length-25]]
const menu=['salmon','maki','shrimp','egg','roe','maki','tuna','shrimp']
export function sushiOrder(stage,pivot,kind){
 const dish=makeDish(kind,.34,1)
 dish.position.y=.93;pivot.add(dish)
 const b=new Batch(pivot,stage.toy)
 b.cyl(ink,0,.46,0,2.61,.86)
 b.cyl(red,0,.53,0,2.66,.52)
 b.box(lemon,0,.52,-2.61,1.2,.39,.14)
 b.finish('Sliding sushi order')
}
export const hazard=(stage,pivot,j)=>sushiOrder(stage,pivot,menu[j%8])
// Lantern light catches the haze of a busy kitchen.
export function build(stage){
 buildVenue(stage)
 halos(stage,stage.root.userData.lanterns.map(([x,y,z,r])=>[x,y,z,r*6.4,0xff9a4a]),.2,260)
 weather(stage,{count:170,size:.1,colors:[0xffd89a,0xffb765,0xfff0cf],box:[64,34,64],fall:-.5,sway:2.2,opacity:.7})
}
export const animate=animateVenue,focus=focusVenue
// The downhill face of the conveyor loop stands immediately beside the
// banked dining bridge. Lift along the bank while clearing its rollers.
export function camera(position,m,up,M){
 const bridge=smooth(1-Math.abs(m-M.city-167)/56)
 const dz=-11.44-16*(1-bridge)-position.z
 if(!bridge||dz<=0)return false
 position.z+=dz;position.y+=dz*(.27-up.z/up.y)
 return true
}
// at(s,lane,height,branch) is a point on the road, d swings slowly from -1 to 1.
export const stops=[
 ['The starting grid','Ten drivers. One winner. Draft behind a rival and boost past.',(at,M,d)=>({eye:at(-39+d*1.1,-2.6+2.8*d,12.8+d*.7),target:at(-11,0,.09),angle:48})],
 ['Conveyor loop','Keep the gas down for the full loop. The green stripes give a lift.',(at,M,d)=>{const target=at(M.loop+96,0,0);target[1]-=21;return {eye:[-160+d*7.5,47,19+d*17],target,angle:61}}],
 ['Kitchen cut','Take the left fork and slip between the moving plates.',(at,M,d)=>({eye:at(M.fork+19,-.1+d*4.6,6+d,true),target:at(M.fork+74,-.75,1.71,true),angle:48})],
 ['Delivery tube','Steer up a wall. Release the steering on the ceiling to stay there.',(at,M,d)=>({eye:at(M.pipe+57+d*14,1,12),target:at(M.pipe+143,-1.4,15),angle:71})],
 ['Lucky cat bend','When the cat waves, save a special for the last straight.',(at,M,d)=>({eye:[-179+d*7.5,23.5,-155+d*5],target:[-165,24,-211],angle:46})]
]
