// Neon Night Market. Wet asphalt, paper lanterns and a wall of neon around
// one enormous bowl of ramen. The pieces live in the market-*.js files.
import {red,lemon,teal,pink,brass,ink,cream,Batch} from '../sky-paint.js'
import {sky,weather} from './kit.js'
import {markers as M} from '../sky-track.js'
import {makeCity,steam,pools,glows} from './market-kit.js'
import {ground,terrace,streets,columns,billboards,canal,cables} from './market-city.js'
import {roofToys} from './market-roofs.js'
import {wetRoad,moon,wishes} from './market-wet.js'
import {stalls,strings,curb,tables,alley,vents,octopus,lanternTower,plaza} from './market-street.js'
import {ramen} from './market-bowl.js'
import {horizon} from './market-sky.js'
export const look={
 id:'market',indoors:false,background:0x140f33,fog:[0x3d2670,.0023],far:2100,
 sun:[0xa9b4ff,1.5],sunFrom:[-60,120,70],center:[0,20,-180],reach:390,
 sky:[0x8f86ff,0xd0609c,1.15],shine:.95,slick:'puddle',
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
// Runaway food carts. Every side is a front, and all have the same bright hem.
export function hazard(stage,pivot,j){
 const b=new Batch(pivot,stage.toy),n=new Batch(pivot,stage.glow),{sin,cos,PI}=Math
 b.cyl(ink,0,.5,0,2.5,.5);n.cyl(0xffd34d,0,.84,0,2.62,.24);b.cyl(red,0,1.15,0,2.45,.5)
 for(let i=0;i<4;i++){const a=i*PI/2+PI/4;b.cyl(ink,2.1*cos(a),.5,2.1*sin(a),.5,.36,PI/2,a);b.cyl(brass,2.3*cos(a),.5,2.3*sin(a),.22,.4,PI/2,a)}
 for(let i=0;i<12;i++){const a=i*PI/6;b.oval(i%2?cream:red,2.44*cos(a),1.3,2.44*sin(a),.64,.42,.2,0,PI/2-a)}
 if(j%3===0){
  // Dumplings on a griddle.
  b.cyl(ink,0,1.6,0,2.2,.4)
  for(let i=0;i<7;i++){const a=i*PI/3,q=i===6?0:1.4,x=q*cos(a),z=q*sin(a);b.oval(0xe08a36,x,2.2,z,.78);b.oval(0x7a3418,x,2.5,z,.66,.5,.66);b.oval(0xfff0c8,x+.1,2.94,z,.36,.12,.22);b.dot(0x4fd68a,x-.2,2.93,z+.1,.12)}
 }else if(j%3===1){
  // Bamboo steamers full of buns.
  for(const y of [1.75,2.3])b.cyl(y<2?0xe0a868:0xf0c27a,0,y,0,2,.42),b.cyl(0x9a5a34,0,y+.24,0,2.05,.1)
  for(let i=0;i<4;i++){const a=i*PI/2+.4;b.oval(i%2?0xffc2d4:cream,1*cos(a),2.75,1*sin(a),.84,.62,.84);b.dot(i%2?pink:0xe0a868,1*cos(a),3.35,1*sin(a),.2)}
 }else{
  // A bowl of noodles which should not be moving.
  b.cyl(0x2456c4,0,1.9,0,1.9,1);b.cyl(cream,0,2.42,0,2.1,.2);b.cyl(0xffb84d,0,2.5,0,1.85,.14)
  for(let i=0;i<5;i++)b.rod(0xffe28a,[-1.3,2.62,-.8+i*.4],[1.2,2.68,-.6+i*.35],.17)
  b.oval(cream,.7,2.75,.5,.72,.3,.5);b.oval(0xff9a2e,.7,2.98,.5,.36,.16,.28);b.box(0x1b3038,-.8,3,-1,1.1,1,.12,.2)
 }
 b.finish('Runaway food cart');n.finish('Cart lights',false)
}
export function build(stage){
 sky(stage,{zenith:0x0b0a2a,high:0x2a1a6a,horizon:0x9a3f9a,ground:0x1c1340,image:'market-pano',paint:horizon,bottom:-3,top:30})
 moon(stage,[-.97,.235,.1])
 const city=makeCity(stage)
 ground(stage);canal(stage,city)
 ramen(stage,city);roofToys(stage,city)
 octopus(stage,city,-196,15.4,84,2.62)
 lanternTower(stage,city,-157,13,-350,0)
 // Streets at road height: home bend, start, puddle corner and crossroads.
 terrace(stage,city,2236,M.length+M.fork+2,(s,side)=>s>2290&&s<2490&&side>0?26:33)
 terrace(stage,city,M.fork+64,M.fork+262,(s,side)=>12.5,true)
 stalls(stage,city,[[4,136,1],[4,136,-1],[2500,2636,1],[2500,2636,-1],[150,478,1],[168,215,-1],[270,500,-1],[2260,2480,-1],[2255,2340,1]])
 plaza(city,112,-345,22.3,71)
 curb(city,[[6,136,1],[6,136,-1],[150,430,1],[150,430,-1],[2280,2630,1],[2280,2630,-1]])
 tables(city,[[2262,18],[2300,-19],[2350,18],[2372,20],[2398,19],[2424,18],[2450,19],[2476,20],[228,20],[246,22],[2492,24]])
 strings(stage,city,[[34,0],[78,1],[122,2],[176,3],[232,0],[290,1],[345,2],[398,3],[446,0],[2270,1],[2318,2],[2392,3],[2446,0],[2496,1],[2540,2],[2584,3],[M.join-84,1],[1180,2,false,16],[1290,0,false,16],[1420,1,false,16],[1560,3,false,16],[1700,2,false,16],[1830,0,false,16],[1950,1,false,16],[2160,3,false,16]])
 alley(stage,city);vents(stage,city)
 billboards(stage,city,[[590,-29,11,24,'slurp'],[668,-30,10,24,'octo'],[752,-28,12,22,'roll'],[1150,-30,13,26,'tuna'],[1262,-30,12,26,'slurp'],[1385,-30,12,26,'octo'],[1500,-29,12,24,'roll'],[1610,30,12,24,'tuna'],[1745,30,12,24,'slurp'],[1870,30,12,24,'octo'],[2010,30,12,24,'roll'],[2120,-28,12,22,'tuna']])
 streets(stage,city);wetRoad(stage);wishes(stage)
 columns(stage,city)
 cables(stage,city,[[56,24],[150,25],[320,25],[470,26],[1225,27],[1470,27],[1655,26],[1900,27],[2200,26],[2560,25]])
 city.finish()
 pools(stage,city.pools);steam(stage,city.steam);glows(stage,city.halo)
 weather(stage,{count:380,size:.05,stretch:34,colors:[0xbfd0ff,0xffb8e6,0x9fe8ff],box:[64,34,64],fall:42,sway:.3,opacity:.42})
}
export const stops=[
 ['Lantern street','Squeeze the gas just before GO! for a rocket start.',(at,M,d)=>({eye:at(-38+d*1.1,-3+3*d,9.5+d*.7),target:at(-4,0,2.4),angle:54})],
 ['Puddle corner','Wet road slides. Tap Brake in the turn to drift, straighten to boost.',(at,M,d)=>({eye:at(M.sweep+42,5+d*3,9),target:at(M.sweep+104,-7,5),angle:60})],
 ['Back alley','The left lane cuts under the rooftops, past the food carts.',(at,M,d)=>({eye:at(M.fork+60,d*3,6.5+d*.6,true),target:at(M.fork+116,-1,2.6,true),angle:58})],
 ['Noodle Twist','The whole road rolls over. Keep the gas down.',(at,M,d)=>({eye:[286+d*6,80+d*3,-92],target:[214,52,-232],angle:62})],
 ['Lantern bend','Drift the last turn and save a special for the finish.',(at,M,d)=>({eye:[-88+d*5,52,-284],target:[-150,31,-382],angle:62})]
]
