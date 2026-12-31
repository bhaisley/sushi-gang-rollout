// In-world wayfinding. Painted onto the actual belt or tube in surface
// coordinates, so arrows remain aligned at speed, upside down and in split.
import * as T from './vendor/three.module.js'
import {Batch,ink,cream,brass,red,teal,lemon} from './sky-paint.js'
import {markers as M,frame,CIRCLE,widthAt,hazards} from './sky-track.js'

const PI=Math.PI
const hot=0xf24c42,amber=0xffa11f
const vertex=(s,x,h=.058,lane=false)=>{
 const p=frame(s,lane,x,h)
 return [p.x,p.y,p.z]
}
function arrow(b,s,x,angle,w,l,col,solid=false,h=.054){
 const u=Math.sin(angle),v=Math.cos(angle)
 const pt=(a,d,height)=>vertex(s+d*v-a*u,x+a*v+d*u,height)
 for(let j=0;j<2;j++){
  const color=j?col:ink,height=h+j*(solid?.016:.045)
  const wing=w*(j?.5:.584),tail=w*(j?.163:.232),tip=l*(j?.5:.58),butt=-l*(j?.47:.545)
  const middle=l*(j?.21:.118),side=l*(j?-.04:-.15)
  for(const d of [-1,1]){
    const parts=solid?1:3
    const head=t=>pt(d*wing*t,tip+(side-tip)*t,height)
    const end=t=>pt(d*wing*t,middle+(side-l*.22-middle)*t,height)
    for(let k=0;k<parts;k++){
      const a=k/parts,z=(k+1)/parts
      b.quad(color,head(a),head(z),end(z),end(a))
    }
  }
  if(solid)b.quad(color,pt(-tail,butt,height),pt(-tail,l*.27,height),pt(tail,l*.27,height),pt(tail,butt,height))
 }
}
function fork(stage){
 const b=new Batch(stage.root,stage.glow)
 for(let i=0;i<4;i++){
   const s=325+10*i
   const x=4.42+i*.76,z=-2.9-i*.63
   arrow(b,s,x,.22,4.15,9.63,hot,true)
   arrow(b,s,z,-.16,5.36,9.63,teal,true)
 }
 for(let s=324;s<M.fork;s+=3){
   const x=Math.min(2.2,(s-324)*.088)
   b.quad(cream,vertex(s,x-.13),vertex(s+1.91,x-.13),vertex(s+1.91,x+.13),vertex(s,x+.13))
 }
 for(let s=325;s<M.fork;s+=.94){
   for(const d of [-1,1]){
     const a=d*(widthAt(s)-1.31),r=d*(widthAt(s+.94)-1.31)
     b.quad(d>0?hot:teal,vertex(s,a),vertex(s+.94,r),vertex(s+.94,r-d*.38),vertex(s,a-d*.38))
   }
 }
 b.finish('Kitchen and dining split',false)
}
function tube(stage){
 const b=new Batch(stage.root,stage.glow)
 for(let d of [-1,1]){
   for(let j=0;j<2;j++)arrow(b,728+j*9,d*(3.6+j*.71),d*.55,4.23,7.4,teal,true)
   // The direction of the trail is measured in radians around the cylinder.
   // Its first section climbs to the ceiling. The last returns to the belt.
   for(let j=0;j<9;j++){
     const x=8.13+j*3.64
     arrow(b,M.pipe+23+j*5.41,d*x,d*.83,3.76,5.79,j<4?teal:lemon,false,.045)
   }
   for(let j=0;j<8;j++){
     const x=CIRCLE/2-7.31-j*4.08
     arrow(b,M.out-75+j*5.56,d*x,-d*.82,3.1,5.48,0x98ffac,false,.045)
   }
 }
 b.finish('Tube wall trails',false)
}
function caution(stage){
 const b=new Batch(stage.root,stage.glow)
 for(let i=0;i<hazards.length;i++){
   const [s,alt,swing]=hazards[i]
   const half=Math.min(widthAt(s,alt)-1.39,swing+2.83)
   const count=Math.ceil(half)
   for(let j=0;j<count;j++){
     const a=-half+j*2*half/count,c=-half+(j+1)*2*half/count
     const q=(x,v)=>vertex(s+v,x,.109,alt)
     const dark=j%2===0?0x332431:amber
     b.quad(dark,q(a,-6.2),q(c,-6.2),q(c+.69,-5.27),q(a+.69,-5.27))
   }
   for(const side of [-1,1]){
     const x=(half-.6)*side
     const q=(v,n)=>vertex(s+v,x+side*n,.094,alt)
     b.quad(amber,q(-4.5,0),q(-4.5,.29),q(1.62,.29),q(1.62,0))
   }
 }
 b.finish('Serving tray warning tape',false)
}
function curveBoards(stage){
 // Repeated reflector boards on the outer edge of the steeper banks.
 for(const [start,end] of [[M.fork+6,M.join-6],[M.out+19,M.city],[M.city,M.home],[M.home+31,M.length-25]]){
   const b=new Batch(stage.root,stage.glow)
   for(let s=start;s<end;s+=16){
     const base=frame(s)
     if(Math.abs(base.kl)<.008)continue
     const direction=Math.sign(base.kl)
     const p=frame(s,false,-direction*(widthAt(s)+1.9))
     b.at(p)
     b.box(ink,0,.43,0,.42,2.68,.58)
     b.box(ink,0,2.01,0,2.95,1.86,.58,0,direction*.58)
     const v=(x,y)=>[direction*(x*.83-.28),y+2.01,-.42-x*.549]
     for(let i=0;i<2;i++){
       const x=i*.98-.83
       const color=s>M.home?lemon:cream
       b.quad(color,v(x,-.69),v(x+.55,-.69),v(x+1.21,0),v(x+.66,0))
       b.quad(color,v(x,.69),v(x+.55,.69),v(x+1.21,0),v(x+.66,0))
     }
   }
   const o=b.finish('Apex arrows',false)
   if(o){
     o.userData.serviceRange=132
     stage.arrowBoards.push({o,start,end})
   }
 }
}
function signals(stage){
 const b=new Batch(stage.root,stage.toy).at(frame(0))
 const light=new Batch(stage.root,stage.glow).at(frame(0))
 for(let d of [-1,1]){
   const x=11.89*d
   b.box(ink,x,4.03,-.89,1.56,4.53,1.13)
   for(let j=0;j<3;j++){
     const y=5.44-j*1.39
     b.cyl(0x23344c,x,y,-1.52,.648,.48,PI*.5)
     light.cyl(red,x,y,-1.81,.52,.27,PI*.5)
   }
 }
 stage.pods=b.finish('Grid light housings')
 stage.startLamps=light.finish('Grid lights',false)
 stage.signal=-1
}
export function routeSigns(stage){
 stage.arrowBoards=[]
 fork(stage);tube(stage);caution(stage);curveBoards(stage);signals(stage)
}
const lamp=new T.Color()
export function changeLights(stage,g){
 const phase=g.count>1.9?1:g.count>.92?2:g.count>0?3:4
 if(stage.signal===phase)return
 const colors=stage.startLamps.geometry.attributes.color
 for(let j=0;j<6;j++){
   const cell=j%3
   lamp.set(cell>=phase?0x371627:phase===4?0x3bff91:0xff4334)
   if(cell<phase)lamp.multiplyScalar(3)
   for(let k=colors.count*j/6;k<colors.count*(j+1)/6;k++)colors.setXYZ(k,lamp.r,lamp.g,lamp.b)
 }
 colors.needsUpdate=true;stage.signal=phase
}
