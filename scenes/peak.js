// Wasabi Peak. Tea terraces, a frozen cave, blossoms and steaming pools.
import {red,lemon,teal,pink,brass,cream} from '../sky-paint.js'
import {sushiOrder} from './counter.js'
import {sky} from './kit.js'
export const look={
 id:'peak',indoors:false,background:0xa9cdf0,fog:[0xbfd3ee,.0012],far:2100,
 sun:[0xfff1da,3.1],sunFrom:[90,120,60],center:[-10,50,-30],reach:390,
 sky:[0xa8d8ff,0xc9c2d8,1.05],shine:.85,slick:'ice',
 eye:[0,110,-20],min:[-500,-2,-500],max:[500,500,460],
 road:{base:'#4b5160',edge:'#2b3350',bright:'#e8453c'},short:{base:'#5d86a8',edge:'#2d4f74',bright:'#dff6ff',roughness:.5}
}
export const edgeLight=(s,branch,M)=>branch?0x9ff2ff:s<M.climb?lemon:s<M.fork?0x8fe36a:s<M.summit?teal:s<M.out?cream:s<M.home?pink:brass
export const gates=M=>[
 [0,'WASABI PEAK',0x3f9e4d,12,{finish:true}],
 [M.climb+300,'TEA TERRACES',0x3f9e4d,12,{tint:'#a4f07a'}],
 [M.fork-14,'FORK',red,13,{split:['← ICE CAVE','RIDGE →']}],
 [M.summit+340,'THE SUMMIT',red,12,{tint:'#ffffff'}],
 [M.out+20,'BIG AIR!',0xe0559a,12,{tint:'#ffb3dd'}],
 [M.home+240,'HOT SPRINGS',red,12,{tint:'#ffc634'}]
]
export const curves=M=>[[M.climb+20,M.exit],[M.fork+6,M.join-6],[M.summit+10,M.out],[M.out+20,M.home],[M.home+31,M.length-25]]
export const hazard=(stage,pivot,j)=>sushiOrder(stage,pivot,['egg','maki','salmon','roe','shrimp','tuna','maki','egg'][j%8])
export function build(stage){
 sky(stage,{zenith:0x2f6fc2,high:0x7fb6ea,horizon:0xe9eefc,ground:0x8fb79a,image:'peak-pano',bottom:-4,top:34})
}
export const stops=[
 ['Mountain inn','It is a long climb. Draft the car ahead to save speed.',(at,M,d)=>({eye:at(-39+d*1.1,-2.6+2.8*d,12.8+d*.7),target:at(-11,0,.09),angle:48})],
 ['Tea terraces','Hit every green stripe on the way up.',(at,M,d)=>({eye:at(M.climb+150,6+d*3,14),target:at(M.climb+240,0,0),angle:58})],
 ['Ice cave','The short cut is slippery. Steer early.',(at,M,d)=>({eye:at(M.fork+19,-.1+d*4,6+d,true),target:at(M.fork+74,-.75,1.7,true),angle:50})],
 ['The summit','Press Roll Check in the air. Land the spin for a boost.',(at,M,d)=>({eye:at(M.summit+400,5+d*3,13),target:at(M.summit+480,0,0),angle:60})],
 ['The big drop','Four ramps in a row, down to the hot springs.',(at,M,d)=>({eye:at(M.out+30,6+d*3,15),target:at(M.out+130,0,0),angle:62})]
]
