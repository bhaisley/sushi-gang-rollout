import {frame,markers,activeCourse} from './sky-track.js'
import {focusDemo} from './sky-art.js'
import {sceneFor} from './scenes/index.js'
export const stopsFor=id=>sceneFor(id).stops
// The tour is shot on the same moving track and grid used for racing.
export function tourCamera(c,g,w,h,t,reduced){
 const stops=stopsFor(activeCourse.id),which=g.tour%stops.length
 const d=reduced?0:Math.sin(t*.38),v=w/h<1.1
 const at=(s,l,height,low=false)=>{const p=frame(s,low,l,height);return [p.x,p.y,p.z]}
 const {eye,target,angle=49}=stops[which][2](at,markers,d)
 c.position.set(...eye)
 c.up.set(0,1,0);c.lookAt(...target)
 c.fov=v&&which===0?Math.min(78,63+Math.max(0,.72-w/h)*48):angle;c.near=.56;c.aspect=w/h
 c.setViewOffset(w,h,v?0:-w*.243,h*(v?(which===0?.35:.32):.055),w,h)
 focusDemo(c,w)
}
