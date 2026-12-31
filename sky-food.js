// Small countertop still lifes, all sculpted here. Metres refer to the toy
// race scale. Plates have a 16-unit diameter and sit at local y=0.
import * as T from './vendor/three.module.js'
import {Batch,solidMaterial,cream,red,ink,navy,brass,lemon,pink} from './sky-paint.js'

const PI=Math.PI,tau=2*PI,{sin,cos}=Math
const ivory=0xfff5d9,rice=0xfffbed,shiso=0x429c38,wasabi=0xafe73a,seaweed=0x162d32,black=0x0d1427,
 salmon=0xff6742,fat=0xffc791,tuna=0xe82e50,lacquer=0xd71d26,egg=0xffc717,jade=0x58bfae,china=0xfdf4df
const glaze={salmon:0x087b98,tuna:0x243366,maki:0xf54839,egg:0x206c74,shrimp:0x3a4dc8,roe:0x227e47,uramaki:0xe85676}
const regular=new Map()
function cached(key,build){
 if(!regular.has(key))regular.set(key,build())
 return regular.get(key)
}
function spin(b,c,x,z,section,segments){
 const shape=cached('s'+segments+section,()=>new T.LatheGeometry(section.map(p=>new T.Vector2(...p)),segments))
 b.mesh(shape,c,x,0,z,1,1,1)
}
function ring(b,c,x,y,z,r,w,n=20){
 spin(b,c,x,z,[[r-w*.82,y],[r,y+w*.52],[r+w*.64,y],[r,y-w*.51],[r-w*.82,y]],n)
}
function chunky(b,c,x,y,z,w,h,d,angle=0,lod=0){
 const cols=lod?8:14,rows=lod?5:8
 const shape=cached('rice'+cols,()=>{
  const g=new T.SphereGeometry(1,cols,rows)
  const p=g.attributes.position
  for(let k=0;k<p.count;k++){
   let squash=v=>Math.sign(v)*Math.pow(Math.abs(v),.48)
   p.setXYZ(k,squash(p.getX(k)),squash(p.getY(k)),squash(p.getZ(k)))
  }
  g.computeVertexNormals()
  return g
 })
 b.mesh(shape,c,x,y,z,w*.5,h*.5,d*.5,0,angle)
}
function plate(b,c,lod){
 const n=lod?14:24
 spin(b,c,0,0,lod?[[.001,.03],[4,.03],[8,1.11],[8,1.49],[.001,.98]]:[
  [.001,.39],[3.38,.25],[3.57,.035],[4.01,.035],[4.19,.31],[5.76,.48],[7.44,.93],
  [7.96,1.28],[8,1.53],[7.85,1.66],[7.52,1.64],[6.79,1.31],[5.49,1],[.001,.97]
 ],n)
 if(lod)return
 spin(b,china,0,0,[[.01,1],[5.47,1.01],[6.52,1.27],[6.93,1.45],[6.93,1.48],[.01,1.06]],n)
 ring(b,brass,0,1.59,0,7.91,.13,n)
 ring(b,china,0,1.32,0,7.99,.095,n)
}
function leaf(b,x,z,a,lod){
 const mid=1.19
 const p=(u,v)=>[x+u*cos(a)-v*sin(a),mid+.1*Math.abs(u)+.07*Math.abs(v),z+u*sin(a)+v*cos(a)]
 for(let d of [-1,1]){
  for(let i=0;i<6;i++){
   const k=i/6,t=(i+1)/6
   const edge=(n,w)=>p((n-.5)*6.4,d*Math.sin(n*PI)*2.13*w)
   b.quad(d>0?shiso:0x67b440,p((k-.5)*6.4,0),edge(k,1),edge(t,.81),p((t-.5)*6.4,0))
   if(!lod&&i>0&&i<5)b.rod(wasabi,p((k-.5)*5.8-.48,0),edge(t,.79),.034)
  }
 }
}
function riceBlock(b,x,z,lod){
 chunky(b,ivory,x,2.28,z,3.84,2.51,7.15,0,lod)
 if(lod)return
 // Offset rice grains around the visible skirt of a cohesive rounded base.
 for(let d of [-1,1])for(let i=0;i<5;i++){
   const ox=d*(1.73-.23*Math.abs(i-2)/2)
   b.dot((i+d)%3===0?0xf0dfbb:rice,x+ox,2.04+.21*sin(i*3.81),z+(i-2)*1.41,.31,.35,.5,0,0,sin(i)*.48)
 }
 for(let d of [-1,1])for(let i=0;i<4;i++)b.dot(rice,x+(i-1.5)*.71,2+.19*cos(i),z+d*3.28,.47,.45,.31)
}
function fish(b,x,z,maguro,lod){
 const skin=maguro?tuna:salmon,light=maguro?0xff8392:fat
 const pos=(u,v,h=0)=>{
  v=Math.max(-1,Math.min(1,v))
  const r=2.14-(v**4)*.42+.15*sin(v*3)
  return [x+r*u+.17*sin(v*3.4),3.71+.44*(1-u*u)-.82*v**4+.17*v+h,z+v*4.14]
 }
 const bands=lod?4:6
 for(let i=0;i<bands;i++){
  const v=i/bands*2-1,w=(i+1)/bands*2-1
  for(let j=0;j<4;j++){
   const s=j*.5-1,t=s+.5
   b.quad(skin,pos(s,v),pos(s,w),pos(t,w),pos(t,v))
   if(!lod&&i<bands-1){
    const curve=u=>w-.05+Math.abs(u)*.14+.047*u
    b.quad(light,pos(s,curve(s)-.044,.045),pos(s,curve(s)+.02,.048),pos(t,curve(t)+.02,.048),pos(t,curve(t)-.044,.045))
   }
   if(!i||i===bands-1){
    const d=i?1:-1
    b.quad(skin,pos(s,d),pos(t,d),pos(t,d,-.53),pos(s,d,-.53))
   }
  }
  for(let d of [-1,1]){
   b.quad(skin,pos(d,v),pos(d,w),pos(d,w,-.78),pos(d,v,-.78))
   if(!lod)b.quad(light,pos(d,w-.012,.014),pos(d,w+.012,.014),pos(d,w+.054,-.71),pos(d,w+.012,-.71))
  }
 }
}
function nigiri(b,kind,lod){
 if(!lod)leaf(b,2,2.11,.67,lod)
 for(let d of [-1,1]){
  const x=d*2.24,z=d*.61
  riceBlock(b,x,z,lod)
  if(kind==='egg'){
    chunky(b,egg,x,3.98,z,4.02,1.58,7.87,0,lod)
    chunky(b,seaweed,x,3.02,z,4.29,3.93,2.01,0,lod)
    b.box(seaweed,x,4.87,z,3.72,.19,1.92)
    if(!lod){
     b.box(0xffdd3b,x,4.68,z+2.94,3.04,.16,.17)
     for(let k of [-1,1])b.box(0xed8124,x,3.96,z+k*3.93,2.89,.24,.038)
    }
  }else if(kind==='shrimp'){
    chunky(b,0xffdfb4,x,3.58,z,4.24,1.16,7.56,0,lod)
    for(let j=0;j<5;j+=lod?2:1){
     const a=z-3.09+1.35*j
     b.dot(0xff7850,x,3.85-.043*j,a,2.14-.079*j,.68,.56)
     if(!lod)b.dot(0xffc495,x,3.95-.023*j,a+.33,1.92-.073*j,.52,.36)
    }
    for(let k of [-1,1])b.dot(0xf1462f,x+k*.73,4.16,z+4.1,.68,.54,1.69,-.58,k*.58)
  }else fish(b,x,z,kind==='tuna',lod)
 }
 if(!lod){
   b.oval(wasabi,-3.84,1.45,3.51,.92,.72,.91)
   b.dot(0xd4fa4c,-3.73,1.97,3.48,.48,.48,.44)
 }
}
function roll(b,kind,lod){
 const count=kind==='roe'?2:3
 for(let j=0;j<count;j++){
  const x=count===2?j*5.42-2.71:(j===2?0:j?2.86:-2.86)
  const z=count===2?0:j===2?-3.02:1.65
  b.cyl(kind==='uramaki'?rice:seaweed,x,3.08,z,2.72,4.11)
  b.cyl(kind==='uramaki'?seaweed:rice,x,5.08,z,kind==='uramaki'?1.87:2.39,.25)
  if(kind==='roe'){
    for(let i=0;i<(lod?4:22);i++){
      const a=i*2.396,r=2.25*Math.sqrt(i/(lod?4:22))
      b.dot(i%3?0xff6c12:0xf33421,x+cos(a)*r,5.71-.18*r,z+sin(a)*r,lod?1.14:.61)
    }
  }else{
   b.box(salmon,x-.42,5.26,z+.3,1.74,.34,1.84)
   b.box(wasabi,x+.88,5.29,z+.12,.79,.38,1.95)
   b.box(shiso,x,5.25,z-.98,1.41,.31,.54)
   if(!lod)for(let i=0;i<10;i++){
    const a=i*tau/10
    b.dot(i%3?rice:ivory,x+1.99*cos(a),5.15,z+1.99*sin(a),.38,.21,.49,0,a)
   }
  }
 }
}
function cup(b,lod){
 spin(b,jade,0,0,[[.01,.43],[3.01,.03],[3.64,.04],[3.88,.88],[4.48,2.5],[5.03,11.7],[4.88,11.86],[4.62,11.7],[4.39,2.6],[.01,2.34]],lod?12:24)
 if(!lod)ring(b,cream,0,11.77,0,4.93,.17)
 b.cyl(0x759827,0,10.79,0,4.61,.33)
 if(!lod){
   for(let j=0;j<3;j++)ring(b,j===0?cream:0x116661,0,1.8+j*.44,0,4.35+j*.046,.14)
   for(let i=0;i<11;i++)b.dot(i%2?0xafcd46:0xc8d958,3.7*sin(i*.22),10.99,3.7*cos(i*.22),.13+.085*(i%3),.07,.21)
 }
}
function sauce(b,lod){
 spin(b,0x2b1422,0,0,[[.02,0],[5.08,.06],[5.32,.86],[4.9,4],[4.05,9.01],[2.75,13.6],[2.5,14],[.01,14.1]],lod?10:20)
 b.cyl(lacquer,0,14.29,0,2.86,1.79)
 b.cyl(0xf93b26,0,15.12,0,3.95,1.13)
 b.box(lacquer,0,15.01,0,10.62,.95,1.28)
 if(!lod){
   b.box(black,0,14.89,0,10.76,.41,.51)
   b.oval(0xffd96c,0,7,-4.3,2.74,2.38,.27,.19)
   b.dot(red,0,7,-4.54,2.12,1.87,.21,.19)
   b.oval(cream,-1.2,7.2,-4.75,.45,.89,.18,.19)
 }
}
function miso(b,lod){
 spin(b,lacquer,0,0,[[.01,.12],[3.26,.04],[3.47,1.32],[5.12,1.84],[6.61,3.47],[7.19,5.84],[7.22,7.35],[6.97,7.44],[6.73,7.12],[6.08,2.98],[.01,1.68]],lod?14:24)
 if(!lod){
  ring(b,black,0,7.3,0,7.17,.31)
  ring(b,brass,0,6.71,0,7.17,.13)
 }
 b.cyl(0xb36629,0,6.29,0,6.75,.25)
 if(!lod){
   for(let j=0;j<3;j++)b.box(rice,3.32*cos(j*2.17),6.41,3.32*sin(j*2.17),2.21,.63,2.13,.16,j*.7)
   for(let j=0;j<5;j++)b.oval(seaweed,3.5*cos(j*1.33+.93),6.45,3.5*sin(j*1.33+.93),1.4,.21,.58,.21,j*2.31)
   for(let j=0;j<9;j++)ring(b,shiso,3*cos(j*2),6.64,4.41*sin(j*3.31),.54,.19,9)
 }
}
function sticks(b,lod){
 b.box(china,0,.59,-4.64,6.12,1.18,2.1)
 for(let d of [-1,1]){
  b.rod(0xe9b675,[d*1.27,.52,11.3],[d*.67,2.21,-11.3],.49)
  b.rod(lacquer,[d*1.03,.47,11.6],[d*1.14,.96,4.8],.56)
  b.rod(brass,[d*1.04,.69,8.4],[d*1.1,.71,7.95],.58)
 }
}
export const plateKinds=['salmon','maki','shrimp','tuna','egg','roe','uramaki']
export function singleNigiri(b,maguro=false){
 riceBlock(b,0,0,0)
 fish(b,0,0,maguro,0)
}
export function drawDish(b,kind,lod=0){
 if(kind==='tea')return cup(b,lod)
 if(kind==='soy')return sauce(b,lod)
 if(kind==='miso')return miso(b,lod)
 if(kind==='chopsticks')return sticks(b,lod)
 plate(b,glaze[kind]||red,lod)
 if(['maki','roe','uramaki'].includes(kind))roll(b,kind,lod)
 else nigiri(b,kind,lod)
}
export function makeDish(kind='salmon',scale=1,lod=0){
 const o=new T.Group(),mat=solidMaterial()
 mat.userData.paint=true;mat.roughness=.34;mat.metalness=.052
 const b=new Batch(o,mat)
 drawDish(b,kind,lod);b.finish('Counter dish · '+kind)
 o.scale.setScalar(scale)
 return o
}
