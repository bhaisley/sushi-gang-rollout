// Neon Night Market. Wet asphalt, paper lanterns and a wall of neon.
import {red,lemon,teal,pink,brass} from '../sky-paint.js'
import {sushiOrder} from './counter.js'
import {sky} from './kit.js'
export const look={
 id:'market',indoors:false,background:0x140f33,fog:[0x2b1d52,.0021],far:2100,
 sun:[0x9fb4ff,1.15],sunFrom:[-60,120,70],center:[0,20,-180],reach:390,
 sky:[0x7a78ff,0xc05a8c,.95],shine:.95,slick:'puddle',
 eye:[10,60,-180],min:[-420,-10,-640],max:[420,400,320],
 road:{base:'#2b3146',edge:'#171a33',bright:'#ff3f8e',roughness:.5,metalness:.12},short:{base:'#5b3350',edge:'#2f1d3d',bright:'#ffb52e',roughness:.52},
}
export const edgeLight=(s,branch,M)=>branch?lemon:s<M.fork?pink:s<M.join?teal:s<M.city?brass:s<M.home?pink:teal
export const gates=M=>[
 [0,'NIGHT MARKET',0xff3f8e,12,{finish:true}],
 [M.fork-14,'FORK',red,13,{split:['← ALLEY','ROOFTOPS →']}],
 [M.twist-22,'NOODLE TWIST',0x7a3df0,12,{tint:'#ff8cf0'}],
 [M.city+40,'SKYLINE',0x138bab,12,{tint:'#58f3f3'}],
 [M.home+300,'LAST CALL',red,12]
]
export const curves=M=>[[M.sweep+20,M.exit],[M.fork+6,M.join-6],[M.city+20,M.city+500],[M.city+500,M.home],[M.home+31,M.length-25]]
export const hazard=(stage,pivot,j)=>sushiOrder(stage,pivot,['maki','shrimp','roe','tuna','egg','salmon','maki'][j%7])
export function build(stage){
 sky(stage,{zenith:0x070818,high:0x1b1450,horizon:0x7a2f86,ground:0x120c28,image:'market-pano',bottom:-3,top:30})
}
export const stops=[
 ['Lantern street','Squeeze the gas just before GO! for a rocket start.',(at,M,d)=>({eye:at(-39+d*1.1,-2.6+2.8*d,12.8+d*.7),target:at(-11,0,.09),angle:48})],
 ['Puddle corner','Wet road slides. Tap Brake in the turn to drift, straighten to boost.',(at,M,d)=>({eye:at(M.sweep+20,3+d*3,9),target:at(M.sweep+80,0,0),angle:56})],
 ['Back alley','The left lane cuts under the rooftops, past the food carts.',(at,M,d)=>({eye:at(M.fork+19,-.1+d*4,6+d,true),target:at(M.fork+74,-.75,1.7,true),angle:50})],
 ['Noodle Twist','The whole road rolls over. Keep the gas down.',(at,M,d)=>({eye:at(M.twist-30,4+d*3,10),target:at(M.twist+70,0,0),angle:60})],
 ['Lantern bend','Drift the last turn and save a special for the finish.',(at,M,d)=>({eye:at(M.home+200,5,16+d*2),target:at(M.home+290,0,0),angle:58})]
]
