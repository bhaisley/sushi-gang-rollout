import {frame,markers} from './sky-track.js'
import {focusDemo} from './sky-art.js'
export const stops=[
 ['The starting grid','Six drivers. One winner. Draft behind a rival and boost past.'],
 ['Conveyor loop','Keep the gas down for the full loop. The green stripes give a lift.'],
 ['Kitchen cut','Take the left fork and slip between the moving plates.'],
 ['Delivery tube','Steer up a wall. Release the steering on the ceiling to stay there.'],
 ['Lucky cat bend','When the cat waves, save a special for the last straight.']
]
// The tour is shot on the same moving track and grid used for racing.
export function tourCamera(c,g,w,h,t,reduced){
 const which=g.tour,d=reduced?0:Math.sin(t*.38),v=w/h<1.1
 const at=(s,l,height,low=false)=>{const p=frame(s,low,l,height);return [p.x,p.y,p.z]}
 let eye,target,angle=49
 if(which===0){
   eye=at(-39+d*1.1,-2.6+2.8*d,12.8+d*.7);target=at(-11,0,.09)
   angle=48
 }else if(which===1){
   eye=[-160+d*7.5,47,19+d*17];target=at(markers.loop+96,0,0)
   target[1]-=21;angle=61
 }else if(which===2){
   eye=at(markers.fork+19,-.1+d*4.6,6+d,true)
   target=at(markers.fork+74,-.75,1.71,true)
   angle=48
 }else if(which===3){
   eye=at(markers.pipe+57+d*14,1,12)
   target=at(markers.pipe+143,-1.4,15)
   angle=71
 }else{
   eye=[-179+d*7.5,23.5,-155+d*5];target=[-165,24,-211]
   angle=46
 }
 c.position.set(...eye)
 c.up.set(0,1,0);c.lookAt(...target)
 c.fov=v&&which===0?Math.min(78,63+Math.max(0,.72-w/h)*48):angle;c.near=.56;c.far=660;c.aspect=w/h
 c.setViewOffset(w,h,v?0:-w*.243,h*(v?(which===0?.35:.32):.055),w,h)
 c.updateProjectionMatrix()
 focusDemo(c,w)
}
