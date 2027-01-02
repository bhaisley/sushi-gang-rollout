// Moonlight Station. A ribbon of light between the stars and the craters, with
// a rabbit who pounds mochi in the middle. The pieces live in moon-*.js.
import * as T from '../vendor/three.module.js'
import {red} from '../sky-paint.js'
import {markers as M} from '../sky-track.js'
import {sky,weather} from './kit.js'
import {survey,buildLand,rocks} from './moon-land.js'
import {nebula,space} from './moon-sky.js'
import {station} from './moon-station.js'
import {rabbit} from './moon-rabbit.js'
import {crowd,saucers,rockets,camp,satellites,hazard} from './moon-folk.js'
const mint=0x5dffc9,violet=0xa98bff,gold=0xffcf5a
export {hazard}
export const look={
 id:'moon',indoors:false,background:0x0a0c30,fog:[0x1c1c58,.00042],far:2100,
 sun:[0xfff0d6,3.7],sunFrom:[-95,88,112],center:[0,30,-120],reach:310,
 sky:[0xa9b4f0,0x8a80a8,.85],shine:.8,slick:'ice',
 eye:[10,110,-110],min:[-420,-40,-560],max:[440,420,360],
 road:{base:'#3b4470',edge:'#1d2350',bright:'#23c9a4',roughness:.6,metalness:.1},short:{base:'#5a4a86',edge:'#2c2358',bright:'#ffb52e',roughness:.6}
}
export const edgeLight=(s,branch,M)=>branch?gold:s<M.orbit+30?mint:s<M.fork?0x8fdcff:s<M.dock?violet:s<M.twist?gold:s<M.dive?mint:s<M.crater?violet:s<M.home?mint:0x8fdcff
export const gates=M=>[
 [0,'MOONLIGHT STATION',0x6a5ae0,12,{finish:true}],
 [M.fork-14,'FORK',red,13,{split:['← CARGO BAY','PROMENADE →']}],
 [M.join+22,'DOCKING RING',0x4b46b8,12,{tint:'#ffcf5a'}],
 [M.twist-10,'MÖBIUS MAKI',0x1fae98,12,{tint:'#6dffd2'}],
 [M.crater-14,'LOW GRAVITY',0x4b46b8,12,{tint:'#bda2ff'}],
 [M.home+190,'LAST ORBIT',0x1fae98,12,{tint:'#ffcf5a'}]
]
export const curves=M=>[[M.orbit+20,M.exit],[M.fork+6,M.join-6],[M.dive+20,M.crater],[M.crater,M.home],[M.home+31,M.length-25]]
// The sun lights the whole course, but only things near a camera cast shade.
function shadows(stage,range=100){
 const list=[],seen=new Map();let now=0
 stage.root.updateMatrixWorld(true)
 stage.root.traverse(o=>{
  if(!o.isMesh||!o.castShadow||o.isInstancedMesh||o.userData.course&&!['Edge carpentry','Main conveyor','Short cut'].includes(o.name))return
  o.geometry.boundingSphere||o.geometry.computeBoundingSphere()
  const s=o.geometry.boundingSphere;list.push([o,s.center.clone().applyMatrix4(o.matrixWorld),s.radius+range])
 })
 stage.updates.push(()=>{now++})
 stage.views.push(c=>{
  if(!seen.has(c))seen.set(c,{p:new T.Vector3(),at:0})
  const own=seen.get(c);own.p.copy(c.position);own.at=now
  for(const [o,q,d] of list){o.castShadow=false;for(const e of seen.values())if(now-e.at<3&&q.distanceToSquared(e.p)<d*d){o.castShadow=true;break}}
 })
}
export function build(stage){
 const land=survey()
 sky(stage,{zenith:0x04051a,high:0x0a0b2c,horizon:0x1f1c5c,ground:0x14123c,paint:nebula,bottom:-14,top:74,fade:.5,turn:1.9,gain:.9})
 space(stage);buildLand(stage,land);rocks(stage,land)
 const {yard,spots}=station(stage,land,edgeLight)
 rabbit(stage);camp(stage,yard,land,spots);rockets(stage,yard,land);satellites(stage,yard);saucers(stage)
 yard.finish();crowd(stage,spots);shadows(stage)
 // Fine moon dust glitters around the cars near the ground.
 weather(stage,{count:210,size:.13,shape:new T.CircleGeometry(.5,5),colors:[0xffffff,0xbfeaff,0xffe7b0],box:[64,30,64],fall:-.7,sway:1.6,opacity:.8})
}
export const stops=[
 ['Launch deck','Squeeze the gas just before GO! and lift off towards the Earth.',(at,M,d)=>({eye:at(-39+d*1.1,-2.6+2.8*d,12.8+d*.7),target:at(-11,0,2.2),angle:52})],
 ['Cargo bay','The left lane drops through the bay. Mind the floating crates.',(at,M,d)=>({eye:at(M.fork+42,d*3,8+d*.6,true),target:at(M.fork+112,-1,2.4,true),angle:60})],
 ['Docking ring','The great wheel never stops turning. Drive straight through it.',(at,M,d)=>({eye:at(M.join-34,34+d*5,20),target:at(M.dock+70,4,4),angle:64})],
 ['Möbius Maki','Two half rolls with a ceiling ride between them. Keep the gas down.',(at,M,d)=>({eye:[238+d*6,150+d*3,-196],target:[140,98,-368],angle:60})],
 ['Crater hop','Long jumps, low gravity. Press Roll Check in the air to spin.',(at,M,d)=>({eye:at(M.crater+452,15+d*4,13),target:[4,46,-96],angle:72})]
]
