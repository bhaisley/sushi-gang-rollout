// Big Tuna Harbor. Sunrise over the wharves and a glass road under the sea.
import {red,lemon,teal,brass,cream} from '../sky-paint.js'
import {sushiOrder} from './counter.js'
import {sky,water} from './kit.js'
export const look={
 id:'harbor',indoors:false,background:0xffb58a,fog:[0xf2b9a0,.0011],far:2100,
 sun:[0xffd9a8,3.1],sunFrom:[120,92,-70],center:[-20,0,-110],reach:390,
 sky:[0x9fd4ff,0xc99a86,1],shine:.9,slick:'ice',glass:0x9ff0ff,
 eye:[0,60,-100],min:[-420,-2,-560],max:[420,400,360],
 road:{base:'#4a5560',edge:'#22384a',bright:'#18a8c9'},short:{base:'#5f8fa6',edge:'#2c5468',bright:'#e9fbff',roughness:.5}
}
export const edgeLight=(s,branch,M)=>branch?cream:s<M.loop?lemon:s<M.exit?0xff8b2e:s<M.join?teal:s<M.city?brass:lemon
export const gates=M=>[
 [0,'BIG TUNA HARBOR',0x1789b5,12,{finish:true}],
 [M.loop-14,'CRANE LOOP',0xe2782a,12,{tint:'#ffb04d'}],
 [M.fork-14,'FORK',red,13,{split:['← ICE HOUSE','WHARF →']}],
 [M.join+22,'DIVE! DIVE!',0x138bab,12,{tint:'#77ffdb'}],
 [M.out+33,'BREAKWATER',0x138bab,12,{tint:'#9ae3ff'}],
 [M.home+190,'HOME PORT',red,12]
]
export const curves=M=>[[M.fork+6,M.join-6],[M.out+19,M.city],[M.city,M.home],[M.home+31,M.length-25]]
export const hazard=(stage,pivot,j)=>sushiOrder(stage,pivot,['tuna','salmon','shrimp','roe','tuna','maki','shrimp','salmon'][j%8])
export function build(stage){
 sky(stage,{zenith:0x3f78b8,high:0x8fb9dc,horizon:0xffc79a,ground:0x2f6f86,image:'harbor-pano',bottom:-2,top:34})
 water(stage,{y:2,color:0x1f7d92})
}
export const stops=[
 ['Morning auction','Draft behind a rival, then boost past on the wharf.',(at,M,d)=>({eye:at(-39+d*1.1,-2.6+2.8*d,12.8+d*.7),target:at(-11,0,.09),angle:48})],
 ['Crane loop','Keep the gas down all the way around.',(at,M,d)=>({eye:at(M.loop-52,12+d*3,9),target:at(M.loop+80,0,20),angle:64})],
 ['Ice house','Green belts carry you forward. Ice makes you slide.',(at,M,d)=>({eye:at(M.fork+19,-.1+d*4,6+d,true),target:at(M.fork+74,-.75,1.7,true),angle:50})],
 ['Undersea tube','Ride the walls and the ceiling along the sea bed.',(at,M,d)=>({eye:at(M.pipe+157+d*14,1,12),target:at(M.pipe+243,-1.4,15),angle:71})],
 ['Gull pier','Fly off the ramps and press Roll Check to spin.',(at,M,d)=>({eye:at(M.city+230,4+d*3,13),target:at(M.city+300,0,0),angle:58})]
]
